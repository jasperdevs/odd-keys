/** Long pieces take a few short days and not one long evening, because spread practice stays better. */
import type { Lesson } from "../content/course.ts";
import type { Step } from "./steps.ts";

/** How many days a lesson is meant for, and how long each one is. */
export function sittings({ minutes }: Pick<Lesson, "minutes">): { days: number; each: number } {
  const days = minutes < 15 ? 1 : Math.ceil(minutes / 12);
  return { days, each: Math.round(minutes / days) };
}
/** From when a stop between two parts is a good idea. */
export const ENOUGH = 8 * 60_000;
const part = (step: Step | undefined) => /^(Part|Bars) \d+/.exec(step && "title" in step ? step.title ?? "" : "")?.[0] ?? "";
/** Whether something new begins here: the next part, or the whole piece after the last part. */
export const newPart = (steps: Step[], at: number) => !!part(steps[at - 1]) && part(steps[at]) !== part(steps[at - 1]);
/** The part before this one with all its hands, to begin the next day with. */
export function lastTime(steps: Step[], at: number): Step | null {
  if (!newPart(steps, at)) return null;
  const name = part(steps[at - 1]);
  const found = steps.slice(0, at).findLast((step) => step.do === "play" && part(step) === name);
  return found ? { ...found, once: true, title: "From last time", text: "Start with the part you learned last time." } as Step : null;
}
