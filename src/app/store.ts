/** What OddKeys remembers, in this browser and nowhere else. */
import { blank, type Mind } from "./mind.ts";
export interface Settings {
  /** Who makes the sound of your own keys. */
  mine: "piano" | "computer";
  /** Where examples are played. */
  examples: "computer" | "piano";
  volume: number;
  click: boolean;
  sounds: boolean;
  /** The teacher reads out what is on the screen. */
  voice: boolean;
  /** How quickly the teacher speaks. 1 is normal. */
  voiceSpeed: number;
  /** How loud the teacher is, apart from the piano. */
  voiceVolume: number;
  letters: boolean;
  falling: boolean;
  /** How the piano was connected last time. */
  way: "" | "bluetooth" | "cable" | "none";
  /** The lowest and the highest key of this piano. Many have fewer than 88. */
  low: number;
  high: number;
  /** How late notes arrive from this piano, in ms. Measured while you play. */
  late: number;
}
export interface Progress {
  /** What was learned about how you play. See mind.ts. */
  mind: Mind;
  /** When a lesson was finished last, and how often. */
  lessons: Record<string, { at: number; times: number }>;
  /** Where you stopped in a lesson. */
  open: Record<string, number>;
  /** The best run of a song: speed and share of right notes. */
  songs: Record<string, { at: number; speed: number; right: number }>;
  /** Notes on the sheet: how well each one is known, from 0 to 5. */
  notes: Record<string, { level: number; at: number }>;
  days: string[];
  minutes: number;
  /** How long you played on each day, in ms. */
  played: Record<string, number>;
  /** The rating, the last ones, and from how many runs it comes. */
  rating: number;
  ratings: number[];
  runs: number;
  /** How well each skill goes, from 0 to 1, how fast you get pieces, and how long you need for a note in ms. */
  skills: Partial<Record<"reading" | "timing" | "left" | "right", number>>;
  pace: number;
  reading: number;
  /** The first unit that is new for you. */
  from: number;
  /** The most notes in one Note Rush. */
  rush: number;
  welcomed: boolean;
  /** The last copy as a file: when, with how many lessons, and until when nobody should ask. */
  copied: { at: number; lessons: number; later: number };
}

const load = <T extends object>(name: string, start: T): T => {
  try { return { ...start, ...JSON.parse(localStorage.getItem(name) ?? "{}") }; } catch { return { ...start }; }
};
const put = (name: string, what: object) => { try { localStorage.setItem(name, JSON.stringify(what)); } catch { /* private window: it lasts until you close it */ } };

export const nothing = (): Progress => ({ mind: blank(), lessons: {}, open: {}, songs: {}, notes: {}, days: [], minutes: 0, played: {}, rating: 400, ratings: [], runs: 0, rush: 0, skills: {}, pace: 1, reading: 1800, from: 0, welcomed: false, copied: { at: 0, lessons: 0, later: 0 } });
export const usual = (): Settings => ({ mine: "computer", examples: "computer", volume: 0.8, click: true, sounds: true, voice: true, voiceSpeed: 1, voiceVolume: 1, letters: true, falling: false, way: "", low: 21, high: 108, late: 0 });
export const settings = load<Settings>("oddkeys.settings", usual());
// No piano is that small. A wrong key was pressed twice when it was measured.
if (!(settings.low >= 21 && settings.low <= 48)) settings.low = 21;
if (!(settings.high >= 72 && settings.high <= 108)) settings.high = 108;
export const progress = load<Progress>("oddkeys.progress", nothing());
// Somebody who played before this existed doesn't start from nothing.
if (!progress.mind?.weights || !progress.mind.memory || !progress.mind.mixed) progress.mind = blank();
if (!progress.mind.seen) for (const [name, { level, at }] of Object.entries(progress.notes)) if (level > 0) progress.mind.memory[`note:${name}`] = [[0.4, 0.4, 0.8, 1.5, 3, 5][level] ?? 0.4, at, level];
export const saveSettings = () => put("oddkeys.settings", settings);
export const save = () => put("oddkeys.progress", progress);
export function forget() { Object.assign(progress, nothing(), { welcomed: true }); Object.assign(settings, { low: 21, high: 108 }); save(); saveSettings(); }

export const today = () => new Date().toLocaleDateString("sv");
export function playedToday() { if (!progress.days.includes(today())) { progress.days.push(today()); save(); } }

/** A day counts from here on. */
export const GOAL = 10 * 60_000;
const dayBefore = (day: string, back = 1) => { const date = new Date(`${day}T12:00`); date.setDate(date.getDate() - back); return date.toLocaleDateString("sv"); };
/** Days in a row, until today. As long as today isn't over, yesterday still counts. */
export function streak(days = progress.days, from = today()): number {
  let day = days.includes(from) ? from : dayBefore(from);
  let count = 0;
  while (days.includes(day)) { count++; day = dayBefore(day); }
  return count;
}
/** The last 7 days, today at the end. */
export const week = () => Array.from({ length: 7 }, (_, i) => { const day = dayBefore(today(), 6 - i); return { day, played: progress.days.includes(day) }; });
let last = 0;
/** Counts the time you really play. A longer break doesn't count. */
export function playing() {
  const time = Date.now();
  if (time - last < 12_000) progress.played[today()] = (progress.played[today()] ?? 0) + time - last;
  last = time;
}

const DAY = 86_400_000;
/** A lesson comes back after 1, 3, 7, and then 16 days. */
export const due = (id: string, at = Date.now()) => {
  const last = progress.lessons[id];
  return !!last && at - last.at > [0, 1, 3, 7, 16][Math.min(last.times, 4)] * DAY - DAY / 4;
};
export function knew(name: string, well: boolean) {
  const before = progress.notes[name]?.level ?? 0;
  progress.notes[name] = { level: well ? Math.min(5, before + 1) : Math.max(0, before - 2), at: Date.now() };
}
/** The notes that need it most come first: badly known ones, then those you haven't seen for long. */
export const weakest = (names: string[]) => [...names].sort((a, b) => {
  const need = (name: string) => { const known = progress.notes[name]; return known ? known.level - (Date.now() - known.at) / DAY / 4 : -1; };
  return need(a) - need(b);
});
