/** Small questions about the page, made new each time, so that you learn to look and not to remember the answers. */
import type { Music } from "./steps.ts";

export type Sorting = "line" | "way" | "stay" | "skip" | "length" | "lengths";
export type Moves = "steps" | "mixed";
export interface Card { sheet: Music; right: number; why: string }

/** 0 is middle C, 1 is D, and so on, only white keys. */
const nameAt = (at: number) => `${"CDEFGAB"[((at % 7) + 7) % 7]}${4 + Math.floor(at / 7)}`;
const some = <T,>(all: T[]): T => all[Math.floor(Math.random() * all.length)];
const between = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1));
/** A second note that far away, up or down, that still has a place on the staff. */
const pair = (far: number) => { const one = between(1 + far, 9 - far); const two = one + (Math.random() < 0.5 ? far : -far); return { one, two, sheet: { right: `${nameAt(one)}h ${nameAt(two)}` } }; };

export function cardOf(kind: Sorting): Card {
  switch (kind) {
    case "line": { const at = between(2, 10); const line = at % 2 === 0; return { sheet: { right: `${nameAt(at)}w` }, right: line ? 0 : 1, why: line ? "A line goes through the middle of it." : "It sits between two lines." }; }
    case "way": { const { one, two, sheet } = pair(some([0, 0, 1, 1, 2, 3])); return { sheet, right: one === two ? 1 : two < one ? 0 : 2, why: one === two ? "Both sit at the same height." : two < one ? "The second one is lower." : "The second one is higher." }; }
    case "stay": { const { one, two, sheet } = pair(some([0, 1])); return { sheet, right: one === two ? 0 : 1, why: one === two ? "It's in the same place, so it's the same key." : "It moved to the very next place, so it's a step." }; }
    case "skip": { const { one, two, sheet } = pair(some([1, 2])); const far = Math.abs(one - two) === 2; return { sheet, right: far ? 1 : 0, why: !far ? "It's right beside the first one, so it's a step." : one % 2 === 0 ? "It goes from line to line. The space between them is left out." : "It goes from space to space. The line between them is left out." }; }
    default: {
      const beats = some(kind === "length" ? [1, 2] : [1, 2, 4]);
      const name = nameAt(between(2, 5));
      return { sheet: { right: `${name}${beats === 1 ? "q" : beats === 2 ? "h" : "w"}`, time: [beats, 4] }, right: beats === 1 ? 0 : beats === 2 ? 1 : 2, why: beats === 1 ? "A filled note with a stem is 1 beat." : beats === 2 ? "A hollow note with a stem is 2 beats." : "A hollow note without a stem is 4 beats." };
    }
  }
}

/** Four notes from these keys. "mixed" has at least one skip. A finger number would give the note away, so it is only there as long as the letter is. */
export function lineOf(pool: string[], moves: Moves, seen: Set<string>, fingers = true): string {
  const left = Number(pool[0].slice(-1)) < 4;
  const finger = (at: number) => (left ? pool.length - at : at + 1);
  const known = fingers && (pool.length === 5 || pool[0] === "C4");
  let text = "";
  for (let tries = 0; tries < 60; tries++) {
    let at = Math.floor(Math.random() * pool.length);
    const row = [at];
    while (row.length < 4) {
      const next = at + some(moves === "steps" ? [-1, 1, -1, 1, 0] : [-1, 1, -2, 2, -2, 2]);
      if (next < 0 || next >= pool.length) continue;
      row.push((at = next));
    }
    const far = row.slice(1).map((one, i) => Math.abs(one - row[i]));
    if (new Set(row).size < 2 || (moves === "mixed" && !far.includes(2))) continue;
    text = row.map((one, i) => `${pool[one]}${i ? "" : "q"}${known ? `/${finger(one)}` : ""}`).join(" ");
    if (!seen.has(text)) break;
  }
  seen.add(text);
  return text;
}

/** The same three notes from the bass staff, where they are above the lines. */
export const bassPlaces: Record<string, string> = { C4: "on the first short line above the staff", D4: "right above the first short line", E4: "on the second short line above the staff", F4: "right above the second short line", G4: "on the third short line above the staff" };
/** And from the treble staff, where they are below it. */
export const treblePlaces: Record<string, string> = { B3: "right under the first short line below the staff", A3: "on the second short line below the staff", G3: "right under the second short line below the staff" };
export interface OnStaff { key?: string }
/** Which staff a note stands on. Without a key, middle C and higher stand on the treble staff. */
export const onBass = (name: string, { key }: OnStaff) => key === "bass" || (key !== "treble" && Number(name.at(-1)) < 4);
export const placeOf = (name: string, { key }: OnStaff): string | undefined => (key === "bass" ? bassPlaces[name] : key === "treble" ? treblePlaces[name] : undefined) ?? places[name];
/** How to find a note on the page, starting from something you can see. */
export const places: Record<string, string> = {
  C4: "on a short line of its own, below the staff", D4: "right under the bottom line", E4: "on the bottom line", F4: "in the space right under the G line", G4: "on the line inside the curl",
  A4: "in the space right above the G line", B4: "on the middle line", C5: "in the third space", D5: "on the fourth line", E5: "in the top space", F5: "on the top line", G5: "right above the top line", A5: "on the first short line above the staff", B5: "right above the first short line", C6: "on the second short line above the staff",
  G2: "on the bottom line", A2: "in the lowest space", B2: "on the second line", C3: "in the second space", D3: "on the middle line", E3: "in the space right under the F line", F3: "on the line between the two dots", G3: "in the space right above the F line", A3: "on the top line", B3: "right above the top line",
};
