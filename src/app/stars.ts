/** Stars for songs, and which of two runs counts. */
export interface Run { right: number; speed: number }

/** 1: you can play it. 2: nearly up to speed. 3: at full speed. */
export function starsOf(run: Run | undefined): number {
  if (!run || run.right < 0.8 || run.speed < 0.6) return 0;
  return run.right >= 0.95 && run.speed >= 1 ? 3 : run.right >= 0.9 && run.speed >= 0.8 ? 2 : 1;
}
export const nextStar = (stars: number) => ["80% of the notes at 60% speed", "90% of the notes at 80% speed", "95% of the notes at full speed"][stars];
/** Whether a run is at least as good as another one. A star is never lost to a faster run with more mistakes. */
export const asGood = (one: Run, other: Run | undefined) => !other || (starsOf(one) !== starsOf(other) ? starsOf(one) > starsOf(other) : one.right * one.speed >= other.right * other.speed);
