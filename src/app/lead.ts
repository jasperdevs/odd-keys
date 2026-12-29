/** Learn mode as numbers only: which bars, in which order, and how fast next. */
import { pick, type Hands, type Score } from "./score.ts";

const round = (speed: number) => Math.round(speed * 100) / 100;
export interface Task { hands: Hands; from: number; to: number; /** Without a beat, at your own pace. */ calm?: boolean; /** The first speed, and the one to reach. */ start: number; goal: number; /** Together with the part before. */ join?: boolean; /** One good run could be luck, so it takes two. */ twice?: boolean }

/** How you want to learn a song. */
export interface Plan { /** Bars at a time. 0: what fits the song. */ size: number; /** "each": first alone, then together. */ hands: "each" | Hands; start: number; goal: number; /** Shows which finger goes where first. */ fingers: boolean }
export const usualPlan: Plan = { size: 0, hands: "each", start: 0.6, goal: 1, fingers: true };
export const sizes = [0, 1, 2, 4, 8, 16], starts = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], goals = [0.6, 0.7, 0.8, 0.9, 1];
/** What was saved, or the usual where it says nonsense. */
export function planOf(one: Partial<Plan> | null | undefined): Plan {
  const has = <T>(all: readonly T[], what: unknown, usual: T) => (all.includes(what as T) ? what as T : usual), goal = has(goals, one?.goal, usualPlan.goal);
  return { size: has(sizes, one?.size, usualPlan.size), hands: has(["each", "r", "l", "b"] as const, one?.hands, usualPlan.hands), goal, start: Math.min(goal, has(starts, one?.start, usualPlan.start)), fingers: one?.fingers !== false };
}
const handsIn = ({ hands }: Plan): Hands => (hands === "each" ? "b" : hands);

/** Small enough to remember: about 16 beats, and not too many moments. Or as many bars as you like. */
export function partsOf(score: Score, plan: Plan = usualPlan): [number, number][] {
  const beats = (bar: number) => score.bars[bar].ticks / 48, last = score.bars.length - 1;
  const moments = (from: number, to: number) => new Set(pick(score, handsIn(plan), from, to).map(({ start }) => start)).size;
  const parts: [number, number][] = [];
  for (let from = 0; from <= last;) {
    let to = from, long = beats(from);
    if (plan.size) to = Math.min(last, from + plan.size - 1);
    else while (to < last && to - from < 7 && long + beats(to + 1) <= 16 && moments(from, to + 1) <= 32) long += beats(++to);
    // One bar alone at the end belongs to the part before it.
    if (to === last - 1 && plan.size !== 1) to = last;
    if (moments(from, to)) parts.push([from, to]); else if (parts.length) parts.at(-1)![1] = to;
    from = to + 1;
  }
  return parts;
}
/** What to do with one part, in this order. Each hand first learns its way alone. */
export function tasksOf(score: Score, parts: [number, number][], at: number, plan: Plan = usualPlan): Task[] {
  const [from, to] = parts[at];
  const { start, goal } = plan, usedToo = (hand: Hands) => plan.hands === "each" || plan.hands === "b" || plan.hands === hand;
  const hands = (["r", "l"] as const).filter((hand) => usedToo(hand) && pick(score, hand, from, to).length);
  const alone = hands.length > 1 && plan.hands === "each" ? hands.flatMap((hand): Task[] => [{ hands: hand, from, to, calm: true, start: 1, goal: 1 }, { hands: hand, from, to, start, goal: Math.min(goal, round(start + 0.1)) }]) : [];
  const all: Hands = hands.length > 1 ? "b" : hands[0];
  const whole: Hands = plan.hands === "r" || plan.hands === "l" ? plan.hands : (["r", "l"] as const).every((hand) => score.notes.some((note) => note.hand === hand)) ? "b" : all;
  return [...alone, { hands: all, from, to, calm: true, start: 1, goal: 1 }, { hands: all, from, to, start, goal, twice: true }, ...(at ? [{ hands: whole, from: parts[at - 1][0], to, start: Math.max(start, round(goal - 0.2)), goal, join: true, twice: true }] : [])];
}
export interface Climb { speed: number; /** Good ones in a row, or with a minus, weak ones. */ row: number; /** How many since the last faster one. */ tries: number; /** Once more without the beat first. */ calm?: boolean; done?: boolean }
/** One good run makes it faster. At the goal it takes two, because one can be luck. Two weak ones make it slower. */
export function climb({ speed, row, tries }: Climb, good: boolean, goal: number, twice = goal >= 1, least = 0.5): Climb {
  if (good) {
    const now = Math.max(1, row + 1);
    if (speed >= goal - 0.001) return now >= 2 || !twice ? { speed, row: now, tries: 0, done: true } : { speed, row: now, tries: tries + 1 };
    return { speed: Math.min(goal, round(speed + 0.1)), row: 0, tries: 0 };
  }
  const now = Math.min(-1, row - 1);
  if (now > -2) return { speed, row: now, tries: tries + 1 };
  return { speed: Math.max(least, round(speed - 0.1)), row: 0, tries: tries + 1, calm: true };
}
export interface Kept { /** The notes it belongs to. */ notes: number; at: number; task: number; speed: number; /** The parts that reached the goal. */ known: boolean[]; plan?: Plan }
export const begun = (notes: number, parts: number): Kept => ({ notes, at: 0, task: 0, speed: 0, known: Array(parts).fill(false) });
/** What was saved, if it still fits this song. */
export function kept(text: string | null, notes: number, parts: number): Kept {
  try {
    const one = JSON.parse(text ?? "") as Kept;
    if (one.notes === notes && one.known?.length === parts && Number.isInteger(one.at) && one.at >= 0 && one.at < parts && Number.isInteger(one.task) && one.task >= 0 && one.speed >= 0) return one;
  } catch { /* nothing yet */ }
  return begun(notes, parts);
}
/** Another plan keeps what you know. A bar counts as known if it was in a known part, except when now more is asked. */
export function replan(old: Kept, score: Score, was: Plan, plan: Plan): Kept {
  const before = partsOf(score, was), parts = partsOf(score, plan), more = plan.hands !== was.hands || plan.goal > was.goal;
  const bars = new Set(more ? [] : before.flatMap(([from, to], i) => (old.known[i] ? Array.from({ length: to - from + 1 }, (_, j) => from + j) : [])));
  const bar = before[old.at]?.[0] ?? 0, at = Math.max(0, parts.findIndex(([, to]) => to >= bar));
  return { ...begun(score.notes.length, parts.length), at, plan, known: parts.map(([from, to]) => bars.size > 0 && Array.from({ length: to - from + 1 }, (_, j) => from + j).every((one) => bars.has(one))) };
}
/** The next part that isn't known. What was left out comes back at the end. Null when all are known. */
export function nextPart(known: boolean[], at: number): number | null {
  for (let i = 1; i <= known.length; i++) { const one = (at + i) % known.length; if (!known[one]) return one; }
  return null;
}
