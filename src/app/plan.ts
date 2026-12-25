/** The day, in the order of a piano lesson: warm up, something new while you are fresh, a song you know, training, and then only fun.
    Teachers mostly agree on this order. The minutes are a rough guide, and nothing ends when they are over. */
import type { Goal } from "./goals.ts";
import { starsOf } from "./stars.ts";

export interface Item { id: Goal; to: string; title: string; about: string; /** For a day of 30 minutes. */ minutes: number }

/** The song that waited longest. One with 3 stars rests for two weeks. */
export function songAgain<T extends { id: string }>(songs: T[], played: Record<string, { at: number; speed: number; right: number }>, at = Date.now()): T | undefined {
  return songs.filter(({ id }) => played[id] && (starsOf(played[id]) < 3 || at - played[id].at > 14 * 86_400_000)).sort((a, b) => played[a.id].at - played[b.id].at)[0];
}
/** A long day has room for all of it. A short one has three things, and what comes third changes from day to day, so that nothing is always left out. */
export function planDay(all: (Item | null)[], long: boolean, day: number): Item[] {
  const there = all.filter((one) => one !== null);
  if (long || there.length <= 3) return there;
  const fixed = there.filter(({ id }) => id === "warm" || id === "new"), others = there.filter((one) => !fixed.includes(one));
  const first = day % others.length;
  const chosen = new Set([...others.slice(first), ...others.slice(0, first)].slice(0, 3 - fixed.length));
  return there.filter((one) => fixed.includes(one) || chosen.has(one));
}
/** On a long day, new things have an end: after the warm-up and about 10 minutes of them, the next part is what is offered first. The lessons stay open. */
export function moveOn(plan: Item[], done: Goal[], minutes: number, long: boolean): Item | null {
  if (!long || !done.includes("new") || minutes < 18) return null;
  return plan.find(({ id }) => id !== "warm" && id !== "new" && !done.includes(id)) ?? null;
}
