/** Three small things for today, and stars for songs. Nothing is lost when you skip a day. */
import { progress, save, today } from "./store.ts";

export type Goal = "warm" | "new" | "song" | "train";
export const doneToday = (): Goal[] => (progress.goals.day === today() ? progress.goals.done as Goal[] : []);
export function did(one: Goal): void {
  const done = doneToday();
  if (done.includes(one)) return;
  progress.goals = { day: today(), done: [...done, one] };
  save();
}

/** 1: you can play it. 2: nearly up to speed. 3: at full speed. */
export function starsOf(run: { right: number; speed: number } | undefined): number {
  if (!run || run.right < 0.8 || run.speed < 0.6) return 0;
  return run.right >= 0.95 && run.speed >= 1 ? 3 : run.right >= 0.9 && run.speed >= 0.8 ? 2 : 1;
}
export const nextStar = (stars: number) => ["80% of the notes at 60% speed", "90% of the notes at 80% speed", "95% of the notes at full speed"][stars];
