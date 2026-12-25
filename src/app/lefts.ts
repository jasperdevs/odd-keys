/** Other left hands for a song with chord letters: easier ones to begin with, fuller ones for later. */
import { letterOf, midiOf, nameOf, pick, read, type Score } from "./score.ts";
import { chordKinds } from "./chords.ts";

export type Left = "written" | "one" | "chords" | "broken";
export const lefts: { id: Left; label: string }[] = [{ id: "written", label: "As written" }, { id: "one", label: "One low note" }, { id: "chords", label: "Whole chords" }, { id: "broken", label: "Broken chords" }];

const lengths: [number, string][] = [[192, "w"], [144, "h."], [96, "h"], [72, "q."], [48, "q"], [36, "e."], [24, "e"], [12, "s"]];
/** Signs that fill so many ticks. */
function fill(ticks: number): string[] {
  const out: string[] = [];
  while (ticks > 0) { const one = lengths.find(([long]) => long <= ticks); if (!one) return []; out.push(one[1]); ticks -= one[0]; }
  return out;
}
/** The keys of a chord with their right letters, from its lowest key, which is F2 to E3. */
export function keysOf(chord: string): { bass: string; keys: string[] } {
  const [, root, kind, under] = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(chord)!;
  const steps = chordKinds[kind] ?? chordKinds[kind.startsWith("m") && !kind.startsWith("maj") ? "m" : ""];
  const place = (letter: string) => { const midi = midiOf(`${letter}3`); return midi > 52 ? midi - 12 : midi; };
  const low = place(root), from = "CDEFGAB".indexOf(root[0]);
  // With four keys the fifth can go. Nobody misses it.
  const wanted = steps.length > 3 ? [0, 1, 3] : [0, 1, 2];
  const keys = wanted.map((i) => {
    const midi = low + steps[i], letter = "CDEFGAB"[(from + i * 2 - (kind.startsWith("sus") && i === 1 ? (kind === "sus4" ? -1 : 1) : 0)) % 7];
    for (const sign of ["", "#", "b"]) for (const octave of [2, 3, 4]) if (midiOf(`${letter}${sign}${octave}`) === midi) return `${letter}${sign}${octave}`;
    return nameOf(midi, letterOf(low, true).includes("b"));
  });
  return { bass: under ? nameOf(place(under), under.includes("b")) : keys[0], keys };
}

/** The song with another left hand, or null if its chord letters don't say enough. */
export function withLeft(score: Score, style: Left): Score | null {
  if (style === "written") return score;
  const named = score.bars.filter((bar) => bar.chords.length).length;
  if (!score.written || named < score.bars.length * 0.8 || !score.notes.some((note) => note.hand === "r")) return null;
  const three = score.time[0] % 3 === 0;
  const lines: string[] = [];
  for (const [at, bar] of score.bars.entries()) {
    if (!bar.chords.length) { lines.push(fill(bar.ticks).map((one) => `r${one}`).join(" ")); continue; }
    const part = bar.ticks / bar.chords.length;
    const tune = Math.min(...pick(score, "r", at, at).map(({ midi }) => midi), 128);
    // The same letter again only holds the chord for longer.
    const out = bar.chords.map((chord, i) => {
      if (chord === bar.chords[i - 1]) return null;
      const next = bar.chords.findIndex((other, j) => j > i && other !== chord), long = part * ((next < 0 ? bar.chords.length : next) - i);
      const { bass, keys } = keysOf(chord);
      const parts = fill(long);
      if (!parts.length) return "";
      // The hands don't get into each other's way.
      const free = midiOf(keys[2]) < tune;
      const held = (what: string, fingers = "") => parts.map((one, i) => `${what}${one}${i < parts.length - 1 ? "~" : ""}${fingers && `/${fingers}`}`).join(" ");
      if (style === "one" || !free) return held(bass);
      if (style === "chords") return held([bass === keys[0] ? keys[0] : "", ...(bass === keys[0] ? keys.slice(1) : keys)].filter(Boolean).join("+"), "531");
      const beat = score.time[1] === 8 ? 24 : 48, steps = long / beat;
      if (!Number.isInteger(steps) || steps < 2) return held(bass);
      const order = three && steps % 3 === 0 ? [0, 1, 2] : [0, 2, 1, 2], fingers = [5, 3, 1];
      return Array.from({ length: steps }, (_, i) => { const key = order[i % order.length]; return `${i ? keys[key] : bass}${beat === 24 ? "e" : "q"}/${i || bass === keys[0] ? fingers[key] : 5}`; }).join(" ");
    }).filter((one) => one !== null);
    if (out.some((one) => !one)) return null;
    lines.push(out.join(" "));
  }
  const made = read({ id: score.id, title: score.title, by: score.by, bpm: score.bpm, time: score.time, key: score.key, pickup: score.pickup, left: lines.join("|") });
  const mine = score.notes.filter((note) => note.hand === "r").map((note, id) => ({ ...note, id, was: note.id }));
  const ids = new Map(mine.map(({ was, id }) => [was, id]));
  const others = made.notes.map((note) => ({ ...note, id: note.id + mine.length }));
  return {
    ...score, notes: [...mine.map(({ was, ...note }) => { void was; return note; }), ...others],
    bars: score.bars.map((bar, i) => ({ ...bar, signs: [...bar.signs.filter((sign) => sign.hand === "r").map((sign) => ({ ...sign, notes: sign.notes.map((id) => ids.get(id)!) })), ...made.bars[i].signs.map((sign) => ({ ...sign, notes: sign.notes.map((id) => id + mine.length) }))] })),
  };
}
