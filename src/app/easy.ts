/** A small part of your own in a real song. The song sounds as it is written, and you add a few long notes that fit to it.
    Your hand stays on five white keys, and only on letters that you know. */
import { songs, type Song } from "../content/songs.ts";
import { withLeft } from "./lefts.ts";
import { beatTicks, midiOf, QUARTER, read, type Note, type Score } from "./score.ts";
import { chordKinds } from "./chords.ts";

/** One note for each bar or so, or more of them. */
export type Few = "one" | "more";
export interface Easy { /** Your part. Its bars are those of the song. */ score: Score; /** What OddKeys plays. */ song: Score; /** Where the thumb goes. */ thumb: string; /** How many places have a note that fits, from 0 to 1. */ share: number; speed: number }

const whites = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5"];
const lengths: [number, string][] = [[192, "w"], [144, "h."], [96, "h"], [72, "q."], [48, "q"], [36, "e."], [24, "e"], [12, "s"]];
function signs(ticks: number): string[] {
  const out: string[] = [];
  while (ticks > 0) { const one = lengths.find(([long]) => long <= ticks); if (!one) break; out.push(one[1]); ticks -= one[0]; }
  return out;
}
/** Nobody has to hurry: this much time lies between two notes, in milliseconds. */
const gaps: Record<Few, number> = { one: 2000, more: 950 };
/** How the beats of a bar can be shared, from few notes to many. */
const shares: Record<number, number[][]> = { 1: [[1]], 2: [[2], [1, 1]], 3: [[3], [2, 1], [1, 1, 1]], 4: [[4], [2, 2], [1, 1, 1, 1]] };

/** The letters of a chord, as numbers from 0 to 11. */
function tones(chord: string): number[] {
  const found = /^([A-G][#b]?)([^/]*)/.exec(chord);
  if (!found) return [];
  const root = midiOf(`${found[1]}4`), kind = found[2];
  return (chordKinds[kind] ?? chordKinds[kind.startsWith("m") && !kind.startsWith("maj") ? "m" : ""]).map((step) => (root + step) % 12);
}
/** How well a key fits to what sounds in that time: more than 0 if it does. */
export function fits(song: Score, bar: number, from: number, to: number, midi: number): number {
  let same = 0, rub = 0, all = 0;
  const { start, ticks, chords } = song.bars[bar];
  for (const note of song.notes) {
    // The pedal holds a note to the end of its bar.
    const end = song.pedal ? Math.max(note.start + note.ticks, song.bars[note.bar].start + song.bars[note.bar].ticks) : note.start + note.ticks;
    const long = Math.min(to, end) - Math.max(from, note.start);
    if (long <= 0) continue;
    all += long;
    const away = (note.midi - midi + 120) % 12;
    if (away === 0) same += long;
    if (away === 1 || away === 11) rub += long;
  }
  const named = chords.length ? tones(chords[Math.min(chords.length - 1, Math.floor(((from - start) / ticks) * chords.length))]) : [];
  if (named.includes(midi % 12)) same += (to - from) * 0.5;
  else if (named.length) rub += (to - from) * 0.25;
  return all && same > rub * 2 ? (same - rub * 2) / (all + to - from) : 0;
}

/** The song with both hands. A tune alone gets its chords, and without chord letters there is nothing to join. */
export function whole(score: Score): Score | null {
  if (!score.written) return null;
  return score.notes.some((note) => note.hand === "l") ? score : withLeft(score, "chords");
}

export function easy(score: Score, few: Few, letters: Set<string>): Easy | null {
  const song = whole(score);
  if (!song) return null;
  const ms = 60000 / song.bpm / QUARTER, beat = beatTicks(song), full = (song.time[0] * 192) / song.time[1];
  const beats = Math.round(full / beat);
  const share = (shares[beats] ?? [[beats]]).findLast((one) => Math.min(...one) * beat * ms >= gaps[few]) ?? [beats];
  // In a quick song the note comes only in every second bar, or in every fourth.
  const every = [1, 2, 4].find((many) => many * full * ms >= gaps[few]) ?? 4;
  const first = song.pickup ? 1 : 0;
  const slots = song.bars.flatMap((bar, at) => {
    if ((at - first) % every !== 0 || at < first || !signs(bar.ticks).length) return [];
    if (bar.ticks !== full) return [{ bar: at, from: bar.start, to: bar.start + bar.ticks }];
    let from = bar.start;
    return share.map((one) => ({ bar: at, from, to: (from += one * beat) }));
  });
  if (!slots.length) return null;
  const places = whites.slice(0, -4).map((_, at) => {
    const keys = whites.slice(at, at + 5).map((name, i) => ({ name, midi: midiOf(name), finger: i + 1 })).filter(({ name }) => letters.has(name[0]));
    let last = 0, sum = 0;
    const picked = slots.map((slot) => {
      const best = keys.map((key) => ({ key, fit: fits(song, slot.bar, slot.from, slot.to, key.midi) })).filter(({ fit }) => fit > 0)
        .map(({ key, fit }) => ({ key, fit: fit - (last ? Math.abs(key.finger - last) * 0.01 : 0) })).sort((a, b) => b.fit - a.fit)[0];
      if (best) { last = best.key.finger; sum += 1 + best.fit; }
      return best?.key ?? null;
    });
    return { at, sum, picked };
  });
  const best = places.reduce((a, b) => (b.sum > a.sum + 0.001 ? b : a));
  const line = song.bars.map((bar, at) => {
    const mine = slots.map((slot, i) => ({ slot, key: best.picked[i] })).filter(({ slot }) => slot.bar === at);
    if (!mine.some(({ key }) => key)) return signs(bar.ticks).map((one) => `r${one}`).join(" ");
    return mine.map(({ slot, key }) => { const parts = signs(slot.to - slot.from); return parts.map((one, i) => (key ? `${key.name}${one}${i < parts.length - 1 ? "~" : ""}/${key.finger}` : `r${one}`)).join(" "); }).join(" ");
  }).join("|");
  const made = read({ id: score.id, title: score.title, by: score.by, bpm: song.bpm, time: song.time, key: "C", pickup: song.pickup, right: line });
  return { score: { ...made, bars: made.bars.map((bar, at) => ({ ...bar, page: song.bars[at].page })) }, song, thumb: whites[best.at], share: best.picked.filter(Boolean).length / slots.length, speed: 1 };
}

/** Whether your letters are enough for the tune. */
export const tuneKnown = (score: Score, letters: Set<string>) => score.notes.filter((note: Note) => note.hand === "r").every(({ name }) => letters.has(name.replace(/\d$/, "")));

/** What most people know by heart comes first. */
const famous = ["ode", "jingle", "canon", "fur-elise", "silent-night", "happy-birthday", "moonlight", "saints", "greensleeves", "mountain-king", "amazing-grace", "blue-danube", "can-can", "korobeiniki", "entertainer", "carol-of-the-bells", "gymnopedie", "turkish-march"];
/** The same tune twice, or a piece that only a lesson needs. */
const twice = new Set(["mary-chords", "first-waltz", "rolling-waltz", "four-chords", "aunt-rhody-lead", "frere-round"]);
const place = (one: Song) => { const at = famous.indexOf(one.id); return at < 0 ? famous.length : at; };
/** The songs in which almost every place has a note that you know. */
export function alongSongs(letters: Set<string>): Song[] {
  return songs.filter((one) => !twice.has(one.id) && (easy(one.score, "one", letters)?.share ?? 0) >= 0.85).sort((a, b) => place(a) - place(b));
}
