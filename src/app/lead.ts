/** Learn mode as numbers only: which bars, in which order, and how fast next. */
import { pick, type Hands, type Score } from "./score.ts";

export interface Task { hands: Hands; from: number; to: number; /** Without a beat, at your own pace. */ calm?: boolean; /** The first speed, and the one to reach. */ start: number; goal: number; /** Together with the part before. */ join?: boolean }

/** Small enough to remember: about 16 beats, and not too many moments. */
export function partsOf(score: Score): [number, number][] {
  const beats = (bar: number) => score.bars[bar].ticks / 48, last = score.bars.length - 1;
  const moments = (from: number, to: number) => new Set(pick(score, "b", from, to).map(({ start }) => start)).size;
  const parts: [number, number][] = [];
  for (let from = 0; from <= last;) {
    let to = from, long = beats(from);
    while (to < last && to - from < 7 && long + beats(to + 1) <= 16 && moments(from, to + 1) <= 32) long += beats(++to);
    // One bar alone at the end belongs to the part before it.
    if (to === last - 1) to = last;
    if (moments(from, to)) parts.push([from, to]); else if (parts.length) parts.at(-1)![1] = to;
    from = to + 1;
  }
  return parts;
}
/** What to do with one part, in this order. Each hand first learns its way alone. */
export function tasksOf(score: Score, parts: [number, number][], at: number): Task[] {
  const [from, to] = parts[at];
  const hands = (["r", "l"] as const).filter((hand) => pick(score, hand, from, to).length);
  const alone = hands.length > 1 ? hands.flatMap((hand): Task[] => [{ hands: hand, from, to, calm: true, start: 1, goal: 1 }, { hands: hand, from, to, start: 0.6, goal: 0.7 }]) : [];
  const all: Hands = hands.length > 1 ? "b" : hands[0];
  const whole: Hands = (["r", "l"] as const).every((hand) => score.notes.some((note) => note.hand === hand)) ? "b" : all;
  return [...alone, { hands: all, from, to, calm: true, start: 1, goal: 1 }, { hands: all, from, to, start: 0.6, goal: 1 }, ...(at ? [{ hands: whole, from: parts[at - 1][0], to, start: 0.8, goal: 1, join: true }] : [])];
}
export interface Climb { speed: number; /** Good ones in a row, or with a minus, weak ones. */ row: number; /** How many since the last faster one. */ tries: number; /** Once more without the beat first. */ calm?: boolean; done?: boolean }
const round = (speed: number) => Math.round(speed * 100) / 100;
/** One good run makes it faster. At the goal it takes two, because one can be luck. Two weak ones make it slower. */
export function climb({ speed, row, tries }: Climb, good: boolean, goal: number): Climb {
  if (good) {
    const now = Math.max(1, row + 1);
    if (speed >= goal - 0.001) return now >= 2 || goal < 1 ? { speed, row: now, tries: 0, done: true } : { speed, row: now, tries: tries + 1 };
    return { speed: Math.min(goal, round(speed + 0.1)), row: 0, tries: 0 };
  }
  const now = Math.min(-1, row - 1);
  if (now > -2) return { speed, row: now, tries: tries + 1 };
  return { speed: Math.max(0.5, round(speed - 0.1)), row: 0, tries: tries + 1, calm: true };
}
export interface Kept { /** The notes it belongs to. */ notes: number; at: number; task: number; speed: number; /** The parts that reached full speed. */ known: boolean[] }
export const begun = (notes: number, parts: number): Kept => ({ notes, at: 0, task: 0, speed: 0, known: Array(parts).fill(false) });
/** What was saved, if it still fits this song. */
export function kept(text: string | null, notes: number, parts: number): Kept {
  try {
    const one = JSON.parse(text ?? "") as Kept;
    if (one.notes === notes && one.known?.length === parts && Number.isInteger(one.at) && one.at >= 0 && one.at < parts && Number.isInteger(one.task) && one.task >= 0 && one.speed >= 0) return one;
  } catch { /* nothing yet */ }
  return begun(notes, parts);
}
/** The next part that isn't known. What was left out comes back at the end. Null when all are known. */
export function nextPart(known: boolean[], at: number): number | null {
  for (let i = 1; i <= known.length; i++) { const one = (at + i) % known.length; if (!known[one]) return one; }
  return null;
}
