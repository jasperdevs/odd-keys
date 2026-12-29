/** Opens a MIDI file, so that any song can be practiced. It knows which keys and when, but not how to write it down, so there is no sheet music. */
import { letterOf, midiOf, nameOf, read, type SongText, type Bar, type Hand, type Note, type Pace, type Score } from "./score.ts";
import { fingersFor } from "./fingering.ts";
import { whichHand } from "./split.ts";

export type Saved = { id: string; title: string; time: [number, number]; bpm: number; notes: [number, number, number, 0 | 1][]; /** Only if the speed changes. */ pace?: Pace; /** The page, if the file had one. */ page?: SongText; /** There was one, but it can't be written here. */ undrawn?: boolean };

export function openMidi(data: ArrayBuffer, title: string): Saved {
  const view = new DataView(data);
  const word = (at: number) => String.fromCharCode(...new Uint8Array(data, at, 4));
  if (data.byteLength < 14 || word(0) !== "MThd") throw new Error("This is not a MIDI file.");
  const division = view.getUint16(12);
  if (!division) throw new Error("This MIDI file is damaged. Download it again.");
  if (division & 0x8000) throw new Error("This MIDI file measures time in film frames. OddKeys can't read that yet.");
  const tracks: { notes: { start: number; end: number; midi: number }[] }[] = [];
  const speeds: Pace = [];
  let time: [number, number] | null = null;
  for (let at = 8 + view.getUint32(4); at + 8 <= data.byteLength;) {
    const size = view.getUint32(at + 4);
    const kind = word(at);
    let i = at + 8;
    at = i + size;
    if (kind !== "MTrk") continue;
    const end = Math.min(at, data.byteLength);
    const number = () => { let value = 0; for (;;) { const byte = view.getUint8(i++); value = (value << 7) | (byte & 127); if (byte < 128) return value; } };
    const notes: { start: number; end: number; midi: number }[] = [];
    const open = new Map<number, number>();
    let now = 0;
    let status = 0, running = 0;
    while (i < end) {
      now += number();
      // A note may leave out its kind, also after a text or a tempo came between.
      if (view.getUint8(i) & 0x80) status = view.getUint8(i++); else status = running;
      if (status >= 0x80 && status < 0xf0) running = status;
      if (status === 0xff) {
        const type = view.getUint8(i++);
        const length = number();
        if (type === 0x51) speeds.push([now, 60_000_000 / ((view.getUint8(i) << 16) | view.getUint16(i + 1))]);
        if (type === 0x58 && !time) time = [view.getUint8(i), 2 ** view.getUint8(i + 1)];
        i += length;
      } else if (status >= 0xf0) i += number();
      else if ((status & 0xe0) === 0xc0) i++;
      else {
        const [a, b] = [view.getUint8(i++), view.getUint8(i++)];
        const type = status & 0xf0;
        if ((status & 15) === 9) continue; // drums
        // Each channel has its own keys: one hand can hold a key that the other one plays.
        const key = (status & 15) * 128 + a, was = open.get(key);
        if ((type === 0x80 || type === 0x90) && was !== undefined) { notes.push({ start: was, end: now, midi: a }); open.delete(key); }
        if (type === 0x90 && b) open.set(key, now);
      }
    }
    // A file can end before its last keys come up.
    for (const [key, start] of open) notes.push({ start, end: now, midi: key % 128 });
    if (notes.length) tracks.push({ notes });
  }
  if (!tracks.length) throw new Error("There are no notes in this file.");
  // Two tracks are nearly always the two hands. More than two are a band, and the piano gets all of it.
  const height = (track: { notes: { midi: number }[] }) => track.notes.reduce((sum, note) => sum + note.midi, 0) / track.notes.length;
  const byTrack = tracks.length === 2;
  if (byTrack) tracks.sort((a, b) => height(b) - height(a));
  const grid = (value: number) => Math.round((value / division) * 48);
  const seen = new Set<string>();
  const notes = tracks.flatMap((track, number) => track.notes.map((note): Saved["notes"][number] => [grid(note.start), Math.max(3, grid(note.end) - grid(note.start)), note.midi, (byTrack ? number : 0) as 0 | 1]))
    .filter(([start, , midi]) => midi >= 21 && midi <= 108 && !seen.has(`${start} ${midi}`) && !!seen.add(`${start} ${midi}`))
    .sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  if (!notes.length) throw new Error("There are no notes for a piano in this file.");
  if (notes.length > 20_000) throw new Error("This file is too long. OddKeys can take 20,000 notes.");
  if (!byTrack) whichHand(notes.map(([start, ticks, midi]) => [start, ticks, midi])).forEach((hand, i) => { notes[i][3] = hand; });
  // Some files say nonsense here. Then it is counted in four.
  const signature: [number, number] = time && time[0] > 0 && time[0] / time[1] <= 8 ? time : [4, 4];
  const full = (signature[0] * 192) / signature[1];
  const skip = Math.floor(notes[0][0] / full) * full;
  const last = notes.reduce((end, [start, ticks]) => Math.max(end, start + ticks), 0) - skip;
  // A file that says nothing about its speed has 120 quarters in a minute.
  return { id: `file-${title}`, title, time: signature, ...paceOf([[0, 120], ...speeds.map(([at, bpm]): [number, number] => [grid(at) - skip, bpm])], last), notes: notes.map(([start, ticks, midi, hand]) => [start - skip, ticks, midi, hand]) };
}

/** Puts the changes of speed in order. The speed that most of the song has is the one it is known by. */
export function paceOf(all: Pace, end: number): { bpm: number; pace?: Pace } {
  const pace: Pace = [];
  for (const [at, bpm] of [...all].sort((a, b) => a[0] - b[0])) {
    if (!(bpm > 0) || at >= end) continue;
    const start = Math.max(0, at), now = Math.round(Math.max(20, Math.min(300, bpm)) * 10) / 10;
    if (pace.at(-1)?.[0] === start) pace.pop();
    if (pace.at(-1)?.[1] !== now) pace.push([start, now]);
  }
  const long = new Map<number, number>();
  pace.forEach(([start, bpm], i) => long.set(bpm, (long.get(bpm) ?? 0) + (pace[i + 1]?.[0] ?? end) - start));
  const bpm = [...long].sort((a, b) => b[1] - a[1])[0][0];
  return { bpm, ...(pace.length > 1 ? { pace } : {}) };
}

/** A song without any fingers gets the ones that are easiest for the hand. */
function withFingers(score: Score): Score {
  if (score.notes.some(({ finger }) => finger)) return score;
  for (const side of ["r", "l"] as const) { const own = score.notes.filter(({ hand }) => hand === side); fingersFor(own, side).forEach((finger, i) => { if (finger) own[i].finger = finger; }); }
  return { ...score, guessed: true };
}
export function scoreOf(saved: Saved): Score {
  if (saved.page) try { {
    const score = read(saved.page), early = score.pickup ? (score.time[0] * 192) / score.time[1] - score.bars[0].ticks : 0;
    return withFingers({ ...score, bpm: saved.bpm, ...(saved.pace ? { pace: saved.pace.map(([at, bpm]): [number, number] => [Math.max(0, at - early), bpm]) } : {}) });
  } } catch { /* the notes are still there */ }
  const full = (saved.time[0] * 192) / saved.time[1];
  const end = saved.notes.reduce((last, [start, ticks]) => Math.max(last, start + ticks), 0);
  const bars: Bar[] = Array.from({ length: Math.max(1, Math.ceil(end / full - 0.02)) }, (_, i) => ({ start: i * full, ticks: full, signs: [], chords: [] }));
  // Somebody who recorded a chord never pressed all keys in the same instant. What is this close belongs together.
  let beat = -99;
  const together = [...saved.notes].sort((a, b) => a[0] - b[0]).map(([start, ...others]): Saved["notes"][number] => { if (start - beat > 5) beat = start; return [beat, ...others]; });
  const notes: Note[] = together.map(([start, ticks, midi, hand], id) => ({ id, midi, name: nameOf(midi), hand: (hand ? "l" : "r") as Hand, bar: Math.min(bars.length - 1, Math.floor(start / full)), start, ticks }));
  return withFingers({ id: saved.id, title: saved.title, by: "Your file", key: "C", time: saved.time, bpm: saved.bpm, ...(saved.pace ? { pace: saved.pace } : {}), pickup: false, pedal: false, ...(saved.undrawn ? { undrawn: true } : {}), bars, notes, ticks: bars.length * full, written: false });
}
export { letterOf, midiOf };
