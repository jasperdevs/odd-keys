/** Finds a finger for every note. MIDI files never say which one, so without this a song would show keys, but not how to play them.
 *  It looks for the way through the song that is easiest for the hand: how far two fingers reach follows Parncutt and others (1997). */
import { isBlack, type Hand } from "./score.ts";

export interface Key { start: number; ticks: number; midi: number }
/** What is hard for a hand, as numbers. They were chosen by comparing with the songs in the library, where the fingers are known. */
export const costs = { reach: 0.85, far: 2.2, small: 0.56, tight: 2.5, off: 1.76, shift: 1, way: 0.36, weak: 0.05, thumb: 3.6, little: 0.38, same: 6, swap: 2.55, under: 1, held: 6, usual: 2 };
export type Costs = typeof costs;

/** How many half steps two fingers can be apart: at most, in comfort, and relaxed. Less than nothing means that they cross. */
const reach: Record<string, [number, number, number, number, number, number]> = {
  12: [-5, -3, 1, 5, 8, 10], 13: [-4, -2, 3, 7, 10, 12], 14: [-3, -1, 5, 9, 12, 14], 15: [-1, 1, 7, 10, 13, 15],
  23: [1, 1, 1, 2, 3, 5], 24: [1, 1, 3, 4, 5, 7], 25: [2, 2, 5, 6, 8, 10], 34: [1, 1, 1, 2, 2, 4], 35: [1, 1, 3, 4, 5, 7], 45: [1, 1, 1, 2, 3, 5],
};
/** White keys are 1 apart, and a black key lies in the middle between two. */
const spot = (midi: number) => Math.floor(midi / 12) * 7 + [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6][((midi % 12) + 12) % 12];

interface Shape { fingers: number[]; /** Where the thumb lies when the hand rests. */ at: number; cost: number }

/** The second time it knows what it used most for the same key nearby and for the same pattern, and stays with it. A hand learns one way, not two. */
export function fingersFor(keys: Key[], side: Hand, c: Costs = costs): number[] {
  const first = find(keys, side, c);
  // In a very long file once is enough, or it would take too long to open.
  if (keys.length > 6000) return first;
  const starts = [...new Set(keys.map(({ start }) => start))].sort((a, b) => a - b), at = new Map(starts.map((start, i) => [start, i]));
  const chords = starts.map(() => "");
  for (const { start, midi } of [...keys].sort((a, b) => a.midi - b.midi)) chords[at.get(start)!] += ` ${midi}`;
  const near = keys.map(({ start, midi }) => { const i = at.get(start)!; return `${midi}:${[-2, -1, 0, 1, 2].map((by) => chords[i + by] ?? "")}`; });
  const patterns = new Map<string, number[]>();
  near.forEach((what, i) => { const votes = patterns.get(what) ?? Array<number>(6).fill(0); votes[first[i]]++; patterns.set(what, votes); });
  const byStart = new Map<number, number[]>();
  keys.forEach(({ start }, i) => { const here = byStart.get(start); if (here) here.push(i); else byStart.set(start, [i]); });
  const usual = keys.map(({ start, midi }, i) => {
    const votes = patterns.get(near[i])!.map((one) => one * 2);
    for (let by = Math.max(0, at.get(start)! - 8); by <= Math.min(starts.length - 1, at.get(start)! + 8); by++) for (const other of byStart.get(starts[by])!) if (keys[other].midi === midi) votes[first[other]]++;
    const all = votes.reduce((sum, one) => sum + one, 0);
    return votes.map((one) => (1 - one / all) * c.usual);
  });
  return find(keys, side, c, usual);
}
function find(keys: Key[], side: Hand, c: Costs, usual?: number[][]): number[] {
  const way = side === "r" ? 1 : -1;
  const order = keys.map((key, i) => ({ ...key, i })).sort((a, b) => a.start - b.start || (a.midi - b.midi) * way);
  const moments: (typeof order)[] = [];
  for (const key of order) { const last = moments.at(-1); if (last && last[0].start === key.start) { if (last.at(-1)!.midi !== key.midi) last.push(key); } else moments.push([key]); }
  /** What it costs to go from one finger to another one, or to press both. */
  const reckon = (a: number, from: number, b: number, to: number, chord: boolean) => {
    if (a === b) return from === to ? 0 : c.same + Math.min(6, Math.abs(to - from)) * 0.3;
    if (from === to) return c.swap;
    const [low, high] = a < b ? [a, b] : [b, a], span = (a < b ? to - from : from - to) * way;
    const [least, tight, near, wide, comfort, most] = reach[low * 10 + high];
    let cost = 0;
    if (span < near) cost += (near - span) * c.small + (span < tight ? c.tight : 0) + (span < least ? c.tight * 3 : 0);
    if (span > wide) cost += (span - wide) * c.reach + (span > comfort ? c.far : 0) + (span > most ? c.far * (chord ? 5 : 2) : 0);
    // Only the thumb goes under, and only to a neighbor.
    if (span < 0) cost += low === 1 && !chord ? c.under + (isBlack(a === 1 ? from : to) ? 2 : 0) : 20;
    return cost;
  };
  /** The same two fingers and the same distance come again and again, so each is only worked out once. */
  const table = new Float64Array(6 * 6 * 256 * 8).fill(-1);
  const pair = (a: number, from: number, b: number, to: number, chord: boolean) => {
    const at = (((a * 6 + b) * 256 + to - from + 128) * 8) + (isBlack(from) ? 4 : 0) + (isBlack(to) ? 2 : 0) + (chord ? 1 : 0);
    return table[at] < 0 ? (table[at] = reckon(a, from, b, to, chord)) : table[at];
  };
  const shapes = (moment: typeof order): Shape[] => {
    const all: Shape[] = [], midis = moment.map(({ midi }) => midi), black = midis.some(isBlack) && !midis.every(isBlack);
    const add = (fingers: number[]) => {
      if (fingers.length < Math.min(5, midis.length)) { for (let finger = (fingers.at(-1) ?? 0) + 1; finger <= 5; finger++) add([...fingers, finger]); return; }
      let own = 0;
      fingers.forEach((finger, i) => {
        if (usual) own += usual[moment[i].i][finger];
        if (finger > 3) own += c.weak * (finger - 3);
        if (isBlack(midis[i])) own += finger === 1 ? c.thumb * (black ? 0.5 : 1) : finger === 5 ? c.little * (black ? 0.5 : 1) : 0;
        for (let j = 0; j < i; j++) own += pair(fingers[j], midis[j], finger, midis[i], true);
      });
      const rests = fingers.map((finger, i) => spot(midis[i]) * way - (finger - 1)), from = Math.floor(Math.min(...rests)) - 3, to = Math.ceil(Math.max(...rests)) + 1;
      for (let at = from; at <= to; at++) {
        let off = 0;
        fingers.forEach((finger, i) => { const far = Math.max(0, Math.abs(rests[i] - at) - 0.5); off += far * (finger === 5 && rests[i] > at ? 0.6 : finger === 1 ? 0.8 : 1); });
        all.push({ fingers, at, cost: own + off * c.off });
      }
    };
    add([]);
    return all.sort((a, b) => a.cost - b.cost).slice(0, midis.length > 1 ? 40 : 24);
  };
  let before: { shape: Shape; sum: number; from: number; i: number }[] = [];
  const back: { shape: Shape; from: number }[][] = [];
  moments.forEach((moment, m) => {
    const last = moments[m - 1], gap = last ? moment[0].start - Math.max(...last.map(({ start, ticks }) => start + ticks)) : 0;
    // In a rest the hand has time to move.
    const calm = gap >= 48 ? 0.4 : gap >= 24 ? 0.7 : 1;
    const now = shapes(moment).map((shape) => {
      let best = Infinity, from = -1;
      for (let o = 0; o < before.length; o++) {
        const old = before[o];
        let sum = old.sum;
        if (sum >= best) continue;
        const moved = Math.abs(shape.at - old.shape.at);
        if (moved) sum += (c.shift + moved * c.way) * calm;
        if (sum >= best) continue;
        for (let i = 0; i < shape.fingers.length && sum < best; i++) for (let j = 0; j < old.shape.fingers.length; j++) {
          const a = old.shape.fingers[j], b = shape.fingers[i], was = last[j], is = moment[i];
          // Between two chords only the same key, the same finger and the outer notes matter.
          const alone = old.shape.fingers.length === 1 && shape.fingers.length === 1;
          if (a === b || was.midi === is.midi || alone) sum += pair(a, was.midi, b, is.midi, false) * calm / (alone ? 1 : 2);
          // A finger that still holds its key can't play another one.
          if (a === b && was.midi !== is.midi && was.start + was.ticks > is.start + 6) sum += c.held;
        }
        if (sum < best) { best = sum; from = old.i; }
      }
      return { shape, sum: (m ? best : 0) + shape.cost, from };
    });
    back.push(now.map(({ shape, from }) => ({ shape, from })));
    // The cheapest first: then most of the others need no look.
    before = now.map((one, i) => ({ ...one, i })).sort((a, b) => a.sum - b.sum);
  });
  const found = Array<number>(keys.length).fill(0);
  const sameStart = new Map<number, typeof order>();
  for (const key of order) { const here = sameStart.get(key.start); if (here) here.push(key); else sameStart.set(key.start, [key]); }
  let at = before[0]?.i ?? 0;
  for (let m = moments.length - 1; m >= 0; m--) {
    const { shape, from } = back[m][at];
    for (const key of sameStart.get(moments[m][0].start)!) { const i = moments[m].findIndex(({ midi }) => midi === key.midi); found[key.i] = shape.fingers[i] ?? 0; }
    at = from;
  }
  return found;
}
