/** What OddKeys learns about you while you play, and what it changes because of it. */
import { progress, save } from "./store.ts";

export type Skill = "reading" | "timing" | "left" | "right";
const between = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value));

/** The last results count most, and one bad day doesn't change everything. */
export function learned(skill: Skill, share: number) {
  const before = progress.skills[skill];
  progress.skills[skill] = before === undefined ? share : before * 0.8 + share * 0.2;
}
/** What needs practice most, if something does. */
export function weakest(skills = progress.skills): Skill | null {
  const [name, value] = (Object.entries(skills) as [Skill, number][]).sort((a, b) => a[1] - b[1])[0] ?? [null, 1];
  return name && value < 0.88 ? name : null;
}

/** How fast you get pieces, compared with what the lesson suggests. */
export const paced = (speed: number, pace = progress.pace) => between(0.3, Math.round(speed * pace * 20) / 20, 1);
export const nextPace = (pace: number, share: number) => between(0.65, pace + (share >= 0.95 ? 0.05 : share < 0.6 ? -0.1 : share < 0.75 ? -0.05 : 0), 1.35);
export function ran(share: number) { progress.pace = nextPace(progress.pace, share); save(); }

/** How long you usually need for a note. Help comes when it takes you clearly longer than that. */
export function took(ms: number) { if (ms > 150 && ms < 15_000) progress.reading = progress.reading * 0.9 + ms * 0.1; }
export const patience = (reading = progress.reading) => Math.round(between(2500, reading * 2.6, 9000));

/** The next questions of an exercise. What went wrong comes back soon, and what you clearly know ends it early. */
export class Deck {
  private todo: string[];
  private row = 0;
  asked = 0;
  private different: number;
  constructor(todo: string[], different: number) { this.todo = [...todo]; this.different = different; }
  get left() { return this.todo.length; }
  next() { this.asked++; return this.todo.shift(); }
  answer(name: string, well: boolean, ms: number) {
    this.row = well && ms < 1800 ? this.row + 1 : 0;
    if (!well) {
      // Two others first, so that it has to be found again and not only repeated.
      const at = Math.min(2, this.todo.length);
      if (this.asked < 40) this.todo.splice(at, 0, name);
      if (this.todo[at + 1] === name) this.todo.splice(at + 1, 1);
    } else if (this.row >= Math.max(6, this.different + 2)) this.todo = [];
  }
}
