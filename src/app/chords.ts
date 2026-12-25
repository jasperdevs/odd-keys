/** What the names of chords mean. */
import { midiOf } from "./score.ts";

/** How far each key is above the root. */
export const chordKinds: Record<string, number[]> = { "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], dim: [0, 3, 6], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus4: [0, 5, 7], sus2: [0, 2, 7] };
export function chordOf(name: string): number[] {
  const [, root, kind] = /^([A-G][#b]?)([^/]*)/.exec(name)!;
  const base = midiOf(`${root}4`) % 12;
  return chordKinds[kind].map((up) => (base + up) % 12);
}
