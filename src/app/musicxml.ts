/** Opens sheet music from other programs (MusicXML), packed or not. The page is written in the text of score.ts,
    so that it works like every other song. What this text can't say falls as notes instead, like a MIDI file. */
import { paceOf, type Saved } from "./midifile.ts";
import { midiOf, nameOf, read, type Pace, type SongText } from "./score.ts";

/* A small reader for XML: only elements, attributes, and text. Browsers have one, but the tests run without a browser. */
interface Tag { name: string; about: Record<string, string>; inside: Tag[]; text: string }
const signs: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const plain = (text: string) => text.replace(/&(#x?)?(\w+);/g, (all, kind, what) => { if (!kind) return signs[what] ?? all; const code = parseInt(what, kind === "#x" ? 16 : 10); return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : ""; });
function xml(text: string): Tag {
  const top: Tag = { name: "", about: {}, inside: [], text: "" };
  const open = [top];
  const part = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<!DOCTYPE[^[>]*(?:\[[\s\S]*?\])?[^>]*>|<\/([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  for (const [, data, close, name, about, alone, words] of text.matchAll(part)) {
    const here = open[open.length - 1];
    if (close) { if (here.name !== close) throw new Error("This sheet music file is damaged. Export it again."); open.pop(); }
    else if (name) {
      const tag: Tag = { name, about: {}, inside: [], text: "" };
      for (const [, key, a, b] of about.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) tag.about[key] = plain(a ?? b);
      here.inside.push(tag);
      if (!alone) open.push(tag);
    } else here.text += data ?? plain(words ?? "");
  }
  if (open.length > 1) throw new Error("This sheet music file ends too early. Export it again.");
  return top;
}
const all = (tag: Tag | undefined, name: string) => tag?.inside.filter((one) => one.name === name) ?? [];
const get = (tag: Tag | undefined, path: string): Tag | undefined => path.split("/").reduce<Tag | undefined>((at, name) => at?.inside.find((one) => one.name === name), tag);
const say = (tag: Tag | undefined, path: string) => get(tag, path)?.text.trim() ?? "";
const deep = (tag: Tag, name: string): Tag[] => tag.inside.flatMap((one) => [...(one.name === name ? [one] : []), ...deep(one, name)]);

const words = (data: Uint8Array) => new TextDecoder(data[0] === 0xff && data[1] === 0xfe ? "utf-16le" : data[0] === 0xfe && data[1] === 0xff ? "utf-16be" : "utf-8").decode(data);
/** No sheet music is bigger than that. A small file can unpack to one that fills the memory. */
const MOST = 60_000_000;
async function unpack(data: Uint8Array<ArrayBuffer>): Promise<string> {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let end = data.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("This sheet music file is damaged. Export it again.");
  const files = new Map<string, () => Promise<string>>();
  for (let at = view.getUint32(end + 16, true), i = view.getUint16(end + 10, true); i > 0; i--) {
    const [method, size, long, extra, note, from] = [view.getUint16(at + 10, true), view.getUint32(at + 20, true), view.getUint16(at + 28, true), view.getUint16(at + 30, true), view.getUint16(at + 32, true), view.getUint32(at + 42, true)];
    files.set(words(data.subarray(at + 46, at + 46 + long)), async () => {
      const start = from + 30 + view.getUint16(from + 26, true) + view.getUint16(from + 28, true);
      const packed = data.subarray(start, start + size);
      if (!method) return words(packed);
      if (method !== 8) throw new Error("This sheet music file is packed in a way that OddKeys can't open. Export it as .musicxml.");
      const parts: Uint8Array[] = [];
      let sum = 0;
      const reader = new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if ((sum += value.length) > MOST) { void reader.cancel(); throw new Error("This sheet music file is too big."); }
        parts.push(value);
      }
      const whole = new Uint8Array(sum);
      let to = 0;
      for (const one of parts) { whole.set(one, to); to += one.length; }
      return words(whole);
    });
    at += 46 + long + extra + note;
  }
  const list = files.get("META-INF/container.xml");
  const path = list ? deep(xml(await list()), "rootfile")[0]?.about["full-path"] : undefined;
  const file = files.get(path ?? "") ?? [...files].find(([name]) => /\.(musicxml|xml)$/i.test(name) && !name.startsWith("META-INF"))?.[1];
  if (!file) throw new Error("There is no sheet music in this file.");
  return file();
}

const majors = ["Cb", "Gb", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#"];
const minors = ["Abm", "Ebm", "Bbm", "Fm", "Cm", "Gm", "Dm", "Am", "Em", "Bm", "F#m", "C#m", "G#m", "D#m", "A#m"];
const kinds: Record<string, string> = { major: "", minor: "m", dominant: "7", diminished: "dim", "minor-seventh": "m7", "major-seventh": "maj7", "suspended-fourth": "sus4", "suspended-second": "sus2" };
const lengths: [number, string][] = [[192, "w"], [144, "h."], [96, "h"], [72, "q."], [48, "q"], [36, "e."], [24, "e"], [18, "s."], [16, "t"], [12, "s"]];
const alters: Record<string, string> = { "0": "", "1": "#", "-1": "b" };

/** One note, chord, or rest of a voice. */
interface Piece { start: number; ticks: number; names: { name: string; tie: boolean; finger: string }[]; touch: Set<string> }
interface Written { ticks: number; voices: Map<string, Piece[]>; chords: string[]; loud: string; marks: string[]; endings: number[]; opens: boolean; closes: number; ends: boolean; pace: Pace }

export async function openSheet(file: ArrayBuffer, title: string): Promise<Saved> {
  const data = new Uint8Array(file);
  const text = data[0] === 0x50 && data[1] === 0x4b ? await unpack(data) : words(data);
  return fromXml(text, title);
}

export function fromXml(text: string, fallback: string): Saved {
  const root = xml(text).inside.find((one) => one.name.startsWith("score-"));
  if (!root) throw new Error("This is not a sheet music file.");
  if (root.name === "score-timewise") throw new Error("OddKeys can't open this kind of sheet music file. Export it again as MusicXML.");
  const parts = all(root, "part").filter((part) => deep(part, "pitch").length);
  if (!parts.length) throw new Error("There are no notes in this file.");
  // The piano is the part with two staves. Two parts with one staff each are nearly always the two hands.
  const piano = parts.find((part) => all(part, "measure").some((one) => all(one, "attributes").some((about) => Number(say(about, "staves")) === 2)));
  const chosen = piano ? [piano] : parts.slice(0, 2);

  let key = "C", time = null as [number, number] | null;
  /** Why it can't be written as a page. */
  let falls = false;
  const pages: Written[] = [];
  chosen.forEach((part, number) => {
    let division = 1;
    all(part, "measure").forEach((measure, bar) => {
      const page = (pages[bar] ??= { ticks: 0, voices: new Map(), chords: [], loud: "", marks: [], endings: [], opens: false, closes: 0, ends: false, pace: [] });
      let at = 0, last = 0;
      const ticks = (tag: Tag) => Math.round((Number(say(tag, "duration")) / division) * 48 * 1000) / 1000;
      for (const tag of measure.inside) {
        if (tag.name === "attributes") {
          division = Number(say(tag, "divisions")) || division;
          const sharps = get(tag, "key/fifths");
          if (sharps && !bar && !number) key = (say(tag, "key/mode") === "minor" ? minors : majors)[Number(sharps.text) + 7] ?? "C";
          const beats = say(tag, "time/beats").split("+").reduce((sum, one) => sum + Number(one), 0), unit = Number(say(tag, "time/beat-type"));
          if (beats && unit) { if (!time) time = [beats, unit]; else if (time[0] !== beats || time[1] !== unit) falls = true; }
        } else if (tag.name === "backup") at -= ticks(tag);
        else if (tag.name === "forward") at += ticks(tag);
        else if (tag.name === "note") {
          // Small ornament notes take no time, and cue notes are for somebody else.
          if (get(tag, "grace") || get(tag, "cue")) continue;
          const chord = !!get(tag, "chord"), long = ticks(tag);
          const start = chord ? last : at;
          if (!chord) { last = at; at += long; }
          page.ticks = Math.max(page.ticks, at);
          const pitch = get(tag, "pitch");
          if (!pitch) continue;
          const alter = Math.round(Number(say(pitch, "alter")) || 0), step = say(pitch, "step"), octave = Number(say(pitch, "octave"));
          const midi = midiOf(`${step}${octave}`) + alter;
          if (!(midi >= 21 && midi <= 108)) continue;
          const name = alters[alter] !== undefined ? step + alters[alter] + octave : nameOf(midi, alter < 0);
          const hand = chosen.length > 1 ? number : Number(say(tag, "staff") || 1) > 1 ? 1 : 0;
          const voice = `${hand} ${say(tag, "voice") || 1}`;
          const line = page.voices.get(voice) ?? page.voices.set(voice, []).get(voice)!;
          const notations = all(tag, "notations");
          const one = { name, tie: all(tag, "tie").some((tie) => tie.about.type === "start"), finger: notations.flatMap((about) => deep(about, "fingering")).map((about) => about.text.trim()).find((finger) => /^[1-5]$/.test(finger)) ?? "" };
          let piece = line.find((other) => other.start === start && other.ticks === long);
          if (!piece) line.push(piece = { start, ticks: long, names: [], touch: new Set() });
          if (!piece.names.some((other) => midiOf(other.name) === midi)) piece.names.push(one);
          for (const about of notations) {
            for (const [name, touch] of [["staccato", "'"], ["accent", ">"], ["tenuto", "_"], ["fermata", "^"]]) if (deep(about, name).length) piece.touch.add(touch);
          }
        } else if (tag.name === "harmony" && !number) {
          const step = say(tag, "root/root-step"), kind = kinds[say(tag, "kind")];
          if (!step) continue;
          const alter = say(tag, "root/root-alter") || "0", bass = say(tag, "bass/bass-step");
          // A chord that OddKeys doesn't know yet still has its simple form.
          const simple = kind ?? (/^minor/.test(say(tag, "kind")) ? "m" : /^dom/.test(say(tag, "kind")) ? "7" : /dim/.test(say(tag, "kind")) ? "dim" : "");
          page.chords.push(`${step}${alters[alter] ?? ""}${simple}${bass ? `/${bass}${alters[say(tag, "bass/bass-alter") || "0"] ?? ""}` : ""}`);
        } else if (tag.name === "barline" && !number) {
          const again = get(tag, "repeat")?.about, ending = get(tag, "ending")?.about;
          if (again?.direction === "forward") { page.opens = true; page.marks.push("open"); }
          if (again?.direction === "backward") { page.closes = Math.max(2, Number(again.times) || 2); page.marks.push("close"); }
          if (ending?.type === "start") page.endings = (ending.number ?? "1").split(/[\s,]+/).map(Number).filter(Boolean);
          if (ending && ending.type !== "start") page.ends = true;
        }
        const told = (tag.name === "sound" ? [tag] : tag.name === "direction" ? all(tag, "sound") : []).map((sound) => Number(sound.about.tempo)).find((bpm) => bpm > 0);
        if (told) page.pace.push([at, told]);
        if (tag.name === "direction") {
          const mark = deep(tag, "metronome")[0];
          const beat = ({ half: 2, quarter: 1, eighth: 0.5 } as Record<string, number>)[say(mark, "beat-unit")];
          const written = mark && beat ? (Number(say(mark, "per-minute").replace(/[^\d.]/g, "")) || 0) * beat * (get(mark, "beat-unit-dot") ? 1.5 : 1) : 0;
          if (written && !told) page.pace.push([at, written]);
          const loud = deep(tag, "dynamics")[0]?.inside[0]?.name;
          if (loud && !page.loud) page.loud = /^p{3,}$/.test(loud) ? "pp" : /^f{3,}$|^s?fz?$/.test(loud) ? (loud.length > 2 && !loud.includes("s") ? "ff" : "f") : /^(pp|p|mp|mf|f|ff)$/.test(loud) ? loud : "";
        }
      }
    });
  });
  if (!pages.some((page) => page.voices.size)) throw new Error("There are no notes in this file.");
  const signature = time ?? [4, 4] as [number, number];
  const full = (signature[0] * 192) / signature[1];
  for (const page of pages) page.ticks ||= full;
  const pickup = pages.length > 1 && pages[0].ticks < full;
  const name = (say(root, "work/work-title") || say(root, "movement-title") || say(root, "credit/credit-words") || fallback).replace(/\s+/g, " ").slice(0, 80);
  const order = playedOrder(pages);

  const song: SongText = { id: `file-${name}`, title: name, by: all(get(root, "identification"), "creator").find((one) => one.about.type === "composer")?.text.trim().slice(0, 80) || "Your file", key, time: signature, bpm: 100, pickup, loose: true };
  for (const [hand, side] of [[0, "right"], [1, "left"]] as const) {
    const names = [...new Set(pages.flatMap((page) => [...page.voices.keys()]))].filter((voice) => voice.startsWith(`${hand} `)).sort((a, b) => Number(a.slice(2)) - Number(b.slice(2)));
    if (!names.length) continue;
    // A page numbers its voices as it likes. In each bar the first one that plays is the upper one.
    const lines: string[][] = [[], []], rests: string[] = [];
    for (const [bar, page] of pages.entries()) {
      const here = names.map((voice) => page.voices.get(voice)).filter((line) => line?.length) as Piece[][];
      if (here.length > 2) falls = true;
      const silent = page.ticks === full ? "R" : write([], page.ticks) ?? (falls = true, "R");
      for (const row of [0, 1]) lines[row][bar] = here[row] ? write(here[row], page.ticks) ?? (falls = true, "R") : row ? "" : silent;
      rests[bar] = silent;
    }
    song[side] = lines[1].some(Boolean) ? [lines[0].join("|"), lines[1].map((line, bar) => line || rests[bar]).join("|")] : lines[0].join("|");
  }
  if (pages.some((page) => page.chords.length)) song.chords = pages.map((page) => page.chords.join(" ")).join("|");
  if (pages.some((page) => page.loud)) song.dynamics = pages.map((page) => page.loud).join("|");
  const marks: Record<number, string[]> = Object.fromEntries(pages.map((page, bar): [number, string[]] => [bar + 1, [...page.marks, ...(page.endings.length ? [`${page.endings[0]}.`] : [])]]).filter(([, list]) => list.length));
  if (Object.keys(marks).length) song.marks = marks;
  if (order.some((page, at) => page !== at)) song.order = order.map((page) => page + 1).join(" ");
  if (!falls) try { read(song); } catch { falls = true; }

  // The same as plain notes, for when it can't be written.
  const notes: Saved["notes"] = [];
  const open = new Map<string, Saved["notes"][number]>();
  let from = pickup ? full - pages[0].ticks : 0;
  // Whoever jumps back is as fast there as the first time. Before the first number, the first one counts.
  const speeds: Pace = [];
  let speed = pages.find((page) => page.pace.length)?.pace[0][1] ?? 100;
  const enters = pages.map((page) => { const before = speed; speed = page.pace.at(-1)?.[1] ?? speed; return before; });
  for (const page of order) {
    speeds.push([from, enters[page]], ...pages[page].pace.map(([at, bpm]): [number, number] => [from + at, bpm]));
    for (const [voice, line] of pages[page].voices) for (const piece of [...line].sort((a, b) => a.start - b.start)) for (const { name, tie } of piece.names) {
      const id = `${voice[0]} ${name}`, start = Math.round(from + piece.start), before = open.get(id);
      open.delete(id);
      const long = Math.max(3, Math.round(piece.ticks));
      if (before && Math.abs(before[0] + before[1] - start) < 2) { before[1] += long; if (tie) open.set(id, before); continue; }
      const note: Saved["notes"][number] = [start, long, midiOf(name), voice[0] === "1" ? 1 : 0];
      notes.push(note);
      if (tie) open.set(id, note);
    }
    from += pages[page].ticks;
  }
  const seen = new Set<string>();
  const once = notes.sort((a, b) => a[0] - b[0] || a[2] - b[2]).filter(([start, , midi]) => !seen.has(`${start} ${midi}`) && !!seen.add(`${start} ${midi}`));
  const pace = paceOf(speeds, from);
  song.bpm = pace.bpm;
  return { id: song.id, title: name, time: signature, ...pace, notes: once, ...(falls ? { undrawn: true } : { page: song }) };
}

/** A line of one bar in our text, with rests where nobody plays. Null if there is a rhythm that it can't say. */
function write(line: Piece[], ticks: number): string | null {
  const out: string[] = [];
  let at = 0, triplets = 0;
  const rest = (long: number) => {
    // Inside a triplet its rest is one, too.
    while (long > 0) {
      const found = (at % 48) % 12 || long % 12 ? lengths.find(([size]) => size === 16 && size <= long) : lengths.find(([size]) => size <= long && size !== 16 && at % Math.min(48, size) === 0);
      if (!found) return false;
      out.push(`r${found[1]}`);
      if (found[1] === "t") triplets++;
      at += found[0];
      long -= found[0];
    }
    return true;
  };
  for (const piece of [...line].sort((a, b) => a.start - b.start)) {
    // Two notes of one voice that overlap don't fit on one line.
    if (piece.start < at - 0.5) return null;
    if (piece.start > at + 0.5 && !rest(Math.round(piece.start) - at)) return null;
    const length = lengths.find(([size]) => Math.abs(size - piece.ticks) < 0.5);
    if (!length) return null;
    const names = [...piece.names].sort((a, b) => midiOf(a.name) - midiOf(b.name));
    const fingers = names.map((one) => one.finger).join("");
    const same = names.every((one) => one.tie === names[0].tie);
    out.push(names.map((one) => one.name + (one.tie && !same ? "~" : "")).join("+") + length[1] + (same && names[0].tie ? "~" : "") + [...piece.touch].join("") + (fingers.length === names.length ? `/${fingers}` : ""));
    if (length[1] === "t") triplets++;
    at += length[0];
  }
  if (!rest(Math.round(ticks) - at)) return null;
  // A triplet has three notes. Other mixtures of long and short ones can't be drawn.
  return triplets % 3 ? null : out.join(" ");
}

/** The bars as they are played, with repeats and their endings. */
function playedOrder(pages: Written[]): number[] {
  const order: number[] = [];
  /** To which ending each bar belongs. */
  const ending: number[][] = [];
  let now: number[] = [];
  pages.forEach((page, bar) => { if (page.endings.length) now = page.endings; ending[bar] = now; if (page.ends) now = []; });
  let start = 0, round = 1;
  for (let bar = 0; bar < pages.length && order.length < 2000;) {
    const page = pages[bar];
    if (page.opens && bar !== start) { start = bar; round = 1; }
    if (ending[bar].length && !ending[bar].includes(round)) { bar++; continue; }
    order.push(bar);
    // With endings, the last one decides how often it comes.
    const times = Math.max(page.closes, ...(page.closes ? ending.slice(bar + 1, bar + 2).flat() : []));
    if (page.closes && round < times) { round++; bar = start; continue; }
    if (page.closes || (ending[bar].length && !ending[bar + 1]?.length)) { start = bar + 1; round = 1; }
    bar++;
  }
  return order;
}
