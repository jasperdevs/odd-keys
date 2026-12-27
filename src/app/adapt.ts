/** What OddKeys learns about you while you play, and what it changes because of it. */
import { QUARTER, type Score } from "./score.ts";
import { Freshness, saw, type Trait } from "./mind.ts";
import { progress, save } from "./store.ts";

export type Skill = "reading" | "timing" | "left" | "right";
const between = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value));

/** The last results count most, and one bad day doesn't change everything. */
export function learned(skill: Skill, share: number) {
  const before = progress.skills[skill];
  progress.skills[skill] = before === undefined ? share : before * 0.8 + share * 0.2;
}
/** What needs practice most, if something does. */
export function weakest(skills = progress.skills): Skill | null {
  const [name, value] = (Object.entries(skills) as [Skill, number][]).sort((a, b) => a[1] - b[1])[0] ?? [null, 1];
  return name && value < 0.88 ? name : null;
}

/** How fast you get pieces, compared with what the lesson suggests. */
/** Below half of the speed a tune falls apart into single notes, and the beat is harder to feel, not easier. So nothing starts slower, unless the lesson itself says so. */
export const slowest = (speed: number) => Math.min(0.5, speed);
/** The same for a certain piece. With quarters and longer notes, fewer than about 75 beats in a minute are hard to feel as a beat. Only who asks for slower gets less. Quick notes may go slower. */
export function slowestFor(score: Score, speed: number, beats = 75): number {
  const lengths = score.notes.map(({ ticks }) => ticks).sort((a, b) => a - b), middle = lengths[Math.floor(lengths.length / 2)] ?? 0;
  const calm = middle >= QUARTER ? Math.ceil((beats / score.bpm) * 20 - 0.001) / 20 : 0;
  return Math.min(speed, Math.max(beats < 75 ? 0.4 : 0.5, calm));
}
export const paced = (speed: number, pace = progress.pace) => between(slowest(speed), Math.round(speed * between(0.85, pace, 1.35) * 20) / 20, 1);
export const nextPace = (pace: number, share: number) => between(0.85, pace + (share >= 0.95 ? 0.05 : share < 0.6 ? -0.1 : share < 0.75 ? -0.05 : 0), 1.35);
export function ran(share: number) { progress.pace = nextPace(progress.pace, share); save(); }

/** How long you usually need for a note. Help comes when it takes you clearly longer than that. */
export function took(ms: number) { if (ms > 150 && ms < 15_000) progress.reading = progress.reading * 0.9 + ms * 0.1; }
export const patience = (reading = progress.reading) => Math.round(between(2500, reading * 2.6, 9000));

/** Tells the model what happened, and notices when you get tired. */
export const fresh = new Freshness();
export function notice(traits: Trait[], well: boolean, about: Parameters<typeof saw>[3] = {}) { fresh.add(well, saw(progress.mind, traits, well, about)); }
/** Longer than you usually need: right, but not fluent yet. */
export const isSlow = (ms: number) => ms > Math.max(2500, progress.reading * 1.8);

/** The next questions of an exercise. It asks what teaches most right now: not what you surely know, and not only what is too hard.
    Each one has to go well several times with others in between, and what went wrong comes back soon. */
export class Deck {
  private need = new Map<string, number>();
  private asks = new Map<string, number>();
  private missed = new Map<string, number>();
  private lost = false;
  private now = "";
  asked = 0;
  private items: string[];
  private most: number;
  private chance: (item: string) => number;
  private twin: (item: string) => string | null;
  /** "times" says how often each one has to go well, "most" when it is enough for one day, "chance" how likely it goes well now, "twin" what it gets mixed up with. */
  constructor(items: string[], times: (item: string) => number, most: number, chance: (item: string) => number = () => 0.5, twin: (item: string) => string | null = () => null) {
    this.items = [...new Set(items)];
    this.most = most;
    this.chance = chance;
    this.twin = twin;
    for (const item of this.items) this.need.set(item, times(item));
  }
  private get open() { return this.items.filter((item) => (this.need.get(item) ?? 0) > 0); }
  /** How many come after the one that is asked right now, if all goes well. */
  get left() { return Math.max(0, Math.min(this.most - this.asked, [...this.need.values()].reduce((sum, one) => sum + one, 0) - 1)); }
  next(): string | undefined {
    const open = this.open;
    if (this.asked >= this.most || !open.length) return undefined;
    const ago = (item: string) => this.asked - (this.asks.get(item) ?? -99);
    // Two others first, so that it has to be found again and not only repeated.
    const back = open.filter((item) => this.missed.has(item) && ago(item) > 2).sort((a, b) => ago(b) - ago(a))[0];
    const rested = open.filter((item) => item !== this.now && (!this.missed.has(item) || ago(item) > 2));
    // Three that don't work yet are enough at once. The others wait until these do.
    const begun = this.missed.size >= 3 ? rested.filter((item) => this.asks.has(item)) : [];
    const pool = begun.length ? begun : rested.length ? rested : open.filter((item) => item !== this.now);
    // What you mix up is asked one after the other, because the difference is what has to be learned.
    const other = this.now ? this.twin(this.now) : null;
    // After a mistake something you can do, otherwise something that is just about possible.
    const fits = (item: string) => (this.lost ? -this.chance(item) : Math.abs(this.chance(item) - 0.75)) - Math.min(ago(item), 12) * 0.03 + Math.random() * 0.06;
    const one = back ?? (other && !this.lost && pool.includes(other) ? other : [...pool].sort((a, b) => fits(a) - fits(b))[0]) ?? open[0];
    this.asked++;
    this.asks.set(one, this.asked - 1);
    this.now = one;
    return one;
  }
  answer(item: string, well: boolean) {
    this.lost = !well;
    if (well) { this.need.set(item, Math.max(0, (this.need.get(item) ?? 1) - 1)); this.missed.delete(item); }
    else { this.need.set(item, Math.min(4, Math.max(2, this.need.get(item) ?? 1))); this.missed.set(item, this.asked); }
  }
}
