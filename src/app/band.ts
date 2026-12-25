/** Drums and a bass for any song. It keeps the beat instead of the clicks, and stays simple, so that the piano has the tune. */
import { beatTicks, midiOf, type Score } from "./score.ts";

export type Hit = { start: number; what: "kick" | "snare" | "hat"; loud: number } | { start: number; what: "bass"; midi: number; ticks: number };

/** The lowest octave that small speakers still play. */
const deep = (midi: number) => 36 + (midi % 12);
/** What the bass plays here: the lowest letter of the chord, or without chord letters the lowest key of the left hand. It never adds a note of its own. */
function bassAt(score: Score, bar: number, at: number): number | null {
  const { chords, start, ticks } = score.bars[bar];
  if (chords.length) {
    const name = chords[Math.min(chords.length - 1, Math.floor(((at - start) / ticks) * chords.length))];
    const letter = /\/([A-G][#b]?)$/.exec(name)?.[1] ?? /^[A-G][#b]?/.exec(name)?.[0];
    return letter ? deep(midiOf(`${letter}4`)) : null;
  }
  const down = score.notes.filter((note) => note.hand === "l" && note.start <= at && note.start + note.ticks > at).map((note) => note.midi);
  return down.length ? deep(Math.min(...down)) : null;
}

export function band(score: Score, from = 0, to = score.bars.length - 1): Hit[] {
  const beat = beatTicks(score), full = (score.time[0] * 192) / score.time[1], many = Math.round(full / beat);
  const hits: Hit[] = [];
  for (let bar = from; bar <= to; bar++) {
    const { start, ticks } = score.bars[bar];
    // An upbeat is the end of a bar, so its beats count from the back.
    const missing = bar === 0 && score.pickup ? full - ticks : 0;
    for (let at = 0; at < full; at += beat) {
      if (at < missing || at - missing >= ticks) continue;
      const when = start + at - missing, number = Math.round(at / beat);
      // In three the first beat is heavy and the others are light. In two and four every second one answers.
      const heavy = many % 3 === 0 ? number % 3 === 0 : number % 2 === 0;
      if (heavy) hits.push({ start: when, what: "kick", loud: number ? 0.75 : 1 });
      else hits.push({ start: when, what: "snare", loud: many % 3 === 0 ? 0.35 : 0.8 });
      const step = beat === 72 ? 24 : beat / 2;
      if (beat >= 48) for (let small = 0; small < beat; small += step) if (at - missing + small < ticks) hits.push({ start: when + small, what: "hat", loud: small ? 0.5 : 0.8 });
      if (!heavy) continue;
      const midi = bassAt(score, bar, when);
      const next = many % 3 === 0 ? beat * 3 : beat * 2;
      if (midi !== null) hits.push({ start: when, what: "bass", midi, ticks: Math.min(next, ticks - (at - missing)) * 0.9 });
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}
