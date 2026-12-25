/** Three small things for today. Nothing is lost when you skip a day. */
import { progress, save, today } from "./store.ts";

export type Goal = "warm" | "new" | "song" | "train" | "fun";
export const doneToday = (): Goal[] => (progress.goals.day === today() ? progress.goals.done as Goal[] : []);
export function did(one: Goal): void {
  const done = doneToday();
  if (done.includes(one)) return;
  progress.goals = { day: today(), done: [...done, one] };
  save();
}
