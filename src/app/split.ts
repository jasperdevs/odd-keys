/** Which hand plays what, for a file that doesn't say. A hand reaches about an octave, stays near where it was, and the left one plays below the right one. */
export type Struck = [start: number, ticks: number, midi: number];
interface Hand { at: number; since: number; until: number; low: number; high: number }
interface Path { cost: number; left: Hand; right: Hand; back: Path | null; low: number }
/** What each of these costs. Measured with the songs of OddKeys, where the hands are known: 98 of 100 notes are right. */
const W = { side: 0.5, needless: 4, usual: 5, near: 0.5, shift: 0.5, both: 2 };

const REACH = 12, KEPT = 24;
const span = (keys: number[]) => {
  if (keys.length < 2) return 0;
  const wide = keys.at(-1)! - keys[0];
  return (wide > REACH ? 40 + 6 * (wide - REACH) : wide > 9 ? wide - 9 : 0) + (keys.length > 5 ? 40 : 0);
};
const middle = (keys: number[]) => (keys[0] + keys.at(-1)!) / 2;

/** A hand that rested has time to move, so its way counts less. */
const way = (hand: Hand, keys: number[], now: number) => (W.near * Math.abs(middle(keys) - hand.at) + W.shift * (hand.since < 0 ? 0 : Math.max(0, Math.max(hand.high, keys.at(-1)!) - Math.min(hand.low, keys[0]) - 9))) / (1 + Math.min(4, (now - hand.since) / 96));
const moved = (hand: Hand, keys: number[], now: number, until: number): Hand => ({ at: hand.since < 0 ? middle(keys) : (hand.at + middle(keys)) / 2, since: now, until, low: keys[0], high: keys.at(-1)! });
const free = (hand: Hand, keys: number[], now: number) => hand.since >= 0 && now - hand.since <= 48 && hand.until <= now + 5 && Math.max(hand.high, keys.at(-1)!) - Math.min(hand.low, keys[0]) <= REACH;

/** 0 is the right hand and 1 the left, in the order of the notes. */
export function whichHand(notes: Struck[], usual?: Map<number, number>, passes = 2): (0 | 1)[] {
  const order = notes.map((_, i) => i).sort((a, b) => notes[a][0] - notes[b][0] || notes[a][2] - notes[b][2]);
  const groups: number[][] = [];
  for (const i of order) { const last = groups.at(-1); if (last && notes[i][0] - notes[last[0]][0] <= 5) last.push(i); else groups.push([i]); }
  for (const group of groups) group.sort((a, b) => notes[a][2] - notes[b][2]);
  let paths: Path[] = [{ cost: 0, left: { at: 53, since: -999, until: 0, low: 0, high: 127 }, right: { at: 70, since: -999, until: 0, low: 0, high: 127 }, back: null, low: 0 }];
  for (const group of groups) {
    const keys = group.map((i) => notes[i][2]), now = notes[group[0]][0], until = now + Math.max(...group.map((i) => notes[i][1]));
    const next: Path[] = [];
    for (let low = 0; low <= keys.length; low++) {
      const ours = keys.slice(0, low), theirs = keys.slice(low);
      const fixed = span(ours) + span(theirs) + W.side * (ours.filter((key) => key >= 60).length + theirs.filter((key) => key < 60).length) + (usual ? keys.reduce((sum, key, i) => sum + W.usual * Math.abs((usual.get(key) ?? 0.5) - (i < low ? 1 : 0)), 0) : 0);
      for (const path of paths) {
        let { left, right } = path, cost = path.cost + fixed;
        // Only one hand plays here. Could the other one, which played just before and is free, have reached it, too?
        if (!ours.length && free(left, keys, now) || !theirs.length && free(right, keys, now)) cost += W.needless;
        if (ours.length && theirs.length && keys.length < 4 && keys.at(-1)! - keys[0] <= 9) cost += W.both;
        if (ours.length) { cost += way(left, ours, now); left = moved(left, ours, now, until); }
        if (theirs.length) { cost += way(right, theirs, now); right = moved(right, theirs, now, until); }
        if (left.at > right.at) cost += 3 + (left.at - right.at);
        next.push({ cost, left, right, back: path, low });
      }
    }
    paths = next.sort((a, b) => a.cost - b.cost).slice(0, KEPT);
  }
  const hands = notes.map(() => 0 as 0 | 1);
  let path: Path | null = paths[0];
  for (let at = groups.length - 1; at >= 0; at--, path = path!.back) groups[at].forEach((i, place) => { hands[i] = place < path!.low ? 1 : 0; });
  if (!passes) return hands;
  // Where both hands are busy, it's clear which key belongs to which. A pattern that goes on alone stays in the hand that had it there.
  const many = new Map<number, [number, number]>();
  let from = 0, to = 0;
  for (const group of groups) {
    const now = notes[group[0]][0];
    while (notes[groups[from][0]][0] < now - 48) from++;
    while (to < groups.length && notes[groups[to][0]][0] <= now + 48) to++;
    const near = groups.slice(from, to).flat();
    for (const i of group) {
      const key = notes[i][2];
      const away = [0, 1].map((hand) => { const keys = near.filter((one) => hands[one] === hand && notes[one][2] !== key).map((one) => notes[one][2]); return keys.length ? Math.abs(key - keys.reduce((sum, one) => sum + one, 0) / keys.length) : null; });
      if (away[0] === null || away[1] === null) continue;
      // The farther the other hand is, the surer it is.
      const sure = Math.max(0.1, away[1 - hands[i]]! - away[hands[i]]!), one = many.get(key) ?? [0, 0];
      many.set(key, [one[0] + sure, one[1] + sure * hands[i]]);
    }
  }
  return whichHand(notes, new Map([...many].map(([midi, [all, left]]) => [midi, left / all])), passes - 1);
}
