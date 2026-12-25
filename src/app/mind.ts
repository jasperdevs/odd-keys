/** What OddKeys knows about one player. It learns from every key, only on this computer.
    Two parts work together:
    - Memory: each note, letter, and chord has its own half-life. It grows when you still know it after a while, and shrinks when you don't.
    - A small network, one layer deep: every kind of difficulty (a jump, a black key, both hands, a high speed) has a weight.
      Before each key it says how likely you are to get it right, and after it, it corrects its weights by how wrong that was.
    A bigger network would need the data of thousands of players, and nobody sends us theirs. This one is useful after a few minutes. */
import type { Hand, Note, Score } from "./score.ts";

export interface Mind {
  /** Weight, and how often it was corrected. */
  weights: Record<string, [weight: number, times: number]>;
  /** Half-life in days, when it was asked last, and how often. */
  memory: Record<string, [half: number, at: number, times: number]>;
  /** "note:F4>note:G4": how often the second was pressed for the first. Fades. */
  mixed: Record<string, number>;
  seen: number;
}
export type Trait = string | [name: string, amount: number];
export const blank = (): Mind => ({ weights: {}, memory: {}, mixed: {}, seen: 0 });

const DAY = 86_400_000;
const between = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value));
const squash = (value: number) => 1 / (1 + Math.exp(-value));
const START = 1.1;

/** How much of it is still there, from 0 to 1. Something new is 0. */
export function recall(mind: Mind, item: string, at: number): number {
  const known = mind.memory[item];
  return known ? 2 ** (-Math.max(0, at - known[1]) / DAY / Math.max(0.05, known[0])) : 0;
}
const parts = (traits: Trait[], item?: string): [string, number][] => [["always", 1], ...traits.map((one): [string, number] => (typeof one === "string" ? [one, 1] : one)), ...(item ? [[item, 1] as [string, number]] : [])];

/** How likely this goes well without help, from 0 to 1. */
export function chance(mind: Mind, traits: Trait[], item?: string, at = Date.now()): number {
  let sum = START;
  for (const [name, amount] of parts(traits, item)) sum += (mind.weights[name]?.[0] ?? 0) * amount;
  if (item) sum -= mind.memory[item] ? 1.6 * (1 - recall(mind, item, at)) : 0.7;
  return squash(sum);
}

/** One key later: corrects the weights, and the memory of the item. "slow" means right, but only after thinking. */
export function saw(mind: Mind, traits: Trait[], well: boolean, { item, instead, slow = false, at = Date.now() }: { item?: string; instead?: string; slow?: boolean; at?: number } = {}): number {
  const all = parts(traits, item);
  const guess = chance(mind, traits, item, at);
  // Right but slow is not fluent yet.
  const off = (well ? (slow ? 0.8 : 1) : 0) - guess;
  const share = 1 / Math.sqrt(all.length);
  for (const [name, amount] of all) {
    const one = (mind.weights[name] ??= [0, 0]);
    // The first corrections are big, later ones small, but it never stops learning.
    one[0] = between(-4, one[0] + off * amount * share * (0.05 + 0.75 / (1 + one[1] * 0.12)), 4);
    one[1]++;
  }
  if (item) {
    const left = recall(mind, item, at);
    const [half, , times] = mind.memory[item] ?? [0.4, 0, 0];
    // Knowing it after a long pause says much. Knowing it again right away says little.
    const next = well ? half * (1.06 + (slow ? 0.9 : 1.9) * (times ? 1 - left : 0)) : half * 0.5;
    mind.memory[item] = [between(0.1, next, 180), at, times + 1];
    for (const key of Object.keys(mind.mixed)) if (key.startsWith(`${item}>`)) { mind.mixed[key] *= well ? 0.8 : 0.97; if (mind.mixed[key] < 0.2) delete mind.mixed[key]; }
    if (!well && instead && instead !== item) mind.mixed[`${item}>${instead}`] = (mind.mixed[`${item}>${instead}`] ?? 0) + 1;
  }
  mind.seen++;
  return off;
}

/** How often something has to go well today: once if it is known, more often if it is new or shaky. */
export function timesNeeded(mind: Mind, item: string, traits: Trait[] = [], at = Date.now()): number {
  if (!mind.memory[item]) return 3;
  const sure = chance(mind, traits, item, at);
  const [half, , times] = mind.memory[item];
  return sure > 0.88 && half > 2 && times >= 5 ? 1 : sure > 0.75 ? 2 : sure > 0.45 ? 3 : 4;
}
/** What is about to be forgotten or was never sure comes first. */
export const neediest = (mind: Mind, items: string[], traits: (item: string) => Trait[] = () => [], at = Date.now()) =>
  items.map((item) => ({ item, sure: chance(mind, traits(item), item, at) })).sort((a, b) => a.sure - b.sure).map(({ item }) => item);
/** Two that you take for each other, the most frequent first. Missing one in all directions is not a mix-up, so a pair has to stand out. */
export function mixUps(mind: Mind): [string, string][] {
  const wrong: Record<string, number> = {};
  const pairs = new Map<string, number>();
  for (const [key, times] of Object.entries(mind.mixed)) {
    const [one, other] = key.split(">");
    wrong[one] = (wrong[one] ?? 0) + times;
    const pair = [one, other].sort().join(">");
    pairs.set(pair, (pairs.get(pair) ?? 0) + times);
  }
  return [...pairs.entries()].filter(([pair, times]) => { const [one, other] = pair.split(">"); return times >= 1.8 && times >= 0.55 * ((wrong[one] ?? 0) + (wrong[other] ?? 0)); })
    .sort((a, b) => b[1] - a[1]).map(([pair]) => pair.split(">") as [string, string]);
}
/** What this one gets mixed up with, if anything. */
export function twin(mind: Mind, item: string): string | null {
  const pair = mixUps(mind).find((both) => both.includes(item));
  return pair ? (pair[0] === item ? pair[1] : pair[0]) : null;
}

/** What is difficult about a note: how the hand gets there, and what else goes on. */
export function traitsOf(note: Note, before: Note | undefined, { together = 1, both = false, perSecond }: { together?: number; both?: boolean; perSecond?: number } = {}): Trait[] {
  const out: Trait[] = [`hand:${note.hand}`];
  if (before) { const way = Math.abs(note.midi - before.midi); out.push(`${way === 0 ? "same" : way <= 2 ? "step" : way <= 4 ? "skip" : "jump"}:${note.hand}`); }
  if (together > 1) out.push(`chord:${note.hand}`);
  if (both) out.push("both");
  if ([1, 3, 6, 8, 10].includes(note.midi % 12)) out.push("black");
  if (note.ticks < 48) out.push("short");
  if (note.ticks === 72) out.push("dot");
  if ((note.finger ?? 0) >= 4) out.push(`outer:${note.hand}`);
  if (perSecond) out.push("beat", ["fast", between(-1, Math.log2(perSecond), 3)]);
  return out;
}
/** Every note of a part with its traits, in the order you play them. */
export function lookAt(notes: Note[], speed?: { msPerTick: number }): { note: Note; traits: Trait[] }[] {
  const last: Partial<Record<Hand, Note>> = {};
  const at = new Map<number, Note[]>();
  for (const note of notes) at.set(note.start, [...(at.get(note.start) ?? []), note]);
  return [...at.entries()].sort((a, b) => a[0] - b[0]).flatMap(([, group]) => {
    const both = new Set(group.map((note) => note.hand)).size > 1;
    const out = group.map((note) => ({ note, traits: traitsOf(note, last[note.hand], { together: group.filter((one) => one.hand === note.hand).length, both, perSecond: speed && 1000 / Math.max(60, note.ticks * speed.msPerTick) }) }));
    for (const note of group) last[note.hand] = note;
    return out;
  });
}
/** How well a part will go, on average. */
export function outlook(mind: Mind, notes: Note[], speed?: { msPerTick: number }): number {
  const all = lookAt(notes, speed);
  return all.length ? all.reduce((sum, { note, traits }) => sum + chance(mind, traits, `note:${note.name}`), 0) / all.length : 1;
}
/** The highest speed that will most likely go well, not far from what the lesson suggests. Null as long as it is only a guess. */
export function speedFor(mind: Mind, score: Score, notes: Note[], suggested: number): number | null {
  if ((mind.weights.beat?.[1] ?? 0) < 60 || !notes.length) return null;
  const low = Math.max(0.3, suggested - 0.25);
  for (let speed = Math.min(1, suggested + 0.2); speed > low; speed -= 0.05) {
    if (outlook(mind, notes, { msPerTick: 60000 / (score.bpm * speed) / 48 }) >= 0.86) return Math.round(speed * 20) / 20;
  }
  return Math.round(low * 20) / 20;
}

/** Kinds of difficulty that go worse than the rest, the worst first. */
export function weakSpots(mind: Mind): string[] {
  return Object.entries(mind.weights).filter(([name, [weight, times]]) => /^(step|skip|jump|chord|outer|hand):|^(both|black|short|dot)$/.test(name) && times >= 12 && weight < -0.4).sort((a, b) => a[1][0] - b[1][0]).map(([name]) => name);
}
export function strongSpots(mind: Mind): string[] {
  return Object.entries(mind.weights).filter(([name, [weight, times]]) => /^(step|skip|jump|chord):|^(both|black|short|dot)$/.test(name) && times >= 25 && weight > 0.45).sort((a, b) => b[1][0] - a[1][0]).map(([name]) => name);
}

/** Notices when things go clearly worse than they should: then you are tired, and not worse. */
export class Freshness {
  private drift = 0;
  private count = 0;
  add(off: number) { this.count++; this.drift = this.drift * 0.94 + off * 0.06; }
  get tired() { return this.count >= 50 && this.drift < -0.2; }
  rest() { this.count = 0; this.drift = 0; }
}
