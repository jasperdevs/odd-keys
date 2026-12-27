/** How a run with the beat is judged. */
/** Steady is what counts. If every note is late by the same small bit, that is the piano, the headphones, or a habit that nobody hears. "offs" and "close" are in the same unit, and so is "most", which is all that is forgiven. */
export function timing(offs: number[], close: number, most: number): { offs: number[]; rhythm: number; late: number; early: number } {
  // Halfway between the early and the late ones, so that too early and too late by turns is not a delay.
  const row = [...offs].sort((a, b) => a - b), at = (share: number) => row[Math.floor((row.length - 1) * share)];
  const middle = offs.length < 5 ? 0 : (at(0.2) + at(0.8)) / 2;
  const shift = Math.min(most, Math.max(-most, middle)), own = offs.map((off) => off - shift);
  return { offs: own, late: own.filter((off) => off > close).length, early: own.filter((off) => off < -close).length, rhythm: own.length ? own.reduce((sum, off) => sum + Math.min(1, Math.max(0, 2 - Math.abs(off) / close)), 0) / own.length : 0 };
}
/** The right keys count most. "held" is null when nothing could be measured. */
export const shareOf = (hit: number, rhythm: number, held: number | null) => hit * (0.6 + 0.3 * rhythm + 0.1 * (held ?? rhythm));
