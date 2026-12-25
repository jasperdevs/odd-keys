/** How much you want to put in. It changes how often things come back and how sure they have to be, never what is taught or in which order.
    The check at the end of a lesson stays the same for everybody, except that the thorough one forgives less. */
import { settings } from "./store.ts";

export type EffortName = "relaxed" | "normal" | "thorough";
export interface Effort { label: string; /** Share of right notes, and of good timing, with the beat. */ notes: number; rhythm: number; /** How often in a row that has to go well. */ runs: number; /** Rounds more or less of an exercise. */ more: -1 | 0 | 1; /** One mistake is fine in this many cards of a check. */ forgives: number; /** How many old lessons a warm-up asks for. */ back: number }
export const efforts: Record<EffortName, Effort> = {
  relaxed: { label: "Relaxed", notes: 0.8, rhythm: 0.7, runs: 1, more: -1, forgives: 10, back: 3 },
  normal: { label: "Normal", notes: 0.8, rhythm: 0.7, runs: 2, more: 0, forgives: 10, back: 4 },
  // Not one more run of the same song: once it is good, another day teaches more than another time today.
  thorough: { label: "Thorough", notes: 0.9, rhythm: 0.8, runs: 2, more: 1, forgives: 20, back: 6 },
};
export const effort = (): Effort => efforts[settings.effort] ?? efforts.normal;
