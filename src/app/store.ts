/** What OddKeys remembers, in this browser and nowhere else. */
import { merge } from "./merge.ts";
import { blank, type Mind } from "./mind.ts";
import { type RoomName, rooms } from "./rooms.ts";
import { kinds, type SoundName } from "./voices.ts";
export interface Settings {
  /** Who makes the sound of your own keys. */
  mine: "piano" | "computer";
  /** Where examples are played. */
  examples: "computer" | "piano";
  volume: number;
  /** Which sound this computer makes, and from -1 for dark to 1 for bright. */
  sound: SoundName;
  tone: number;
  /** The room around the piano, and how much of it you hear. 0.5 is as meant. */
  room: RoomName;
  around: number;
  click: boolean;
  /** Drums and a bass with the songs. */
  band: boolean;
  sounds: boolean;
  /** The teacher reads out what is on the screen. */
  voice: boolean;
  /** How quickly the teacher speaks. 1 is normal. */
  voiceSpeed: number;
  /** How loud the teacher is, apart from the piano. */
  voiceVolume: number;
  /** The voice you chose, or nothing for the best one here. */
  voiceName: string;
  /** How long the pauses between two things are, and how slowly a tune to play back comes. 1 is normal. */
  pace: number;
  /** How often things come back, and how sure they have to be. See effort.ts. */
  effort: "relaxed" | "normal" | "thorough";
  letters: boolean;
  /** Before you play: a screen that shows where each hand goes. */
  places: boolean;
  falling: boolean;
  /** How the piano was connected last time. */
  way: "" | "bluetooth" | "cable" | "mic" | "none";
  /** The lowest and the highest key of this piano. Many have fewer than 88. */
  low: number;
  high: number;
  /** How late notes arrive from this piano, in ms. Measured while you play. */
  late: number;
  /** Which piano that is, and what was measured for the others. */
  device: string;
  delays: Record<string, number>;
  /** For the microphone: how far the piano is from the usual pitch, and whether this computer sounds through speakers. */
  cents: number;
  speakers: boolean;
}
export interface Progress {
  /** What was learned about how you play. See mind.ts. */
  mind: Mind;
  /** When a lesson was finished last, and how often. */
  lessons: Record<string, { at: number; times: number }>;
  /** How often the check at the end of a lesson didn't go well yet. */
  tried: Record<string, number>;
  /** Where you stopped in a lesson. */
  open: Record<string, number>;
  /** Checks in a half-done lesson that did not work yet. */
  shaky: Record<string, string[]>;
  /** When you stopped there. */
  paused: Record<string, number>;
  /** The best run of a song: speed and share of right notes. */
  songs: Record<string, { at: number; speed: number; right: number }>;
  /** Notes on the sheet: how well each one is known, from 0 to 5. */
  notes: Record<string, { level: number; at: number }>;
  days: string[];
  minutes: number;
  /** Points for what you did right. They never go down. */
  xp: number;
  /** The most right keys in a row. */
  row: number;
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
  /** Read new music: the level, the best one, how many lines, and how the last ones went. */
  reader: { level: number; best: number; lines: number; row: number };
  /** The same for the ear and for rhythm. */
  ear: Progress["reader"];
  rhythm: Progress["reader"];
  /** What you did of the small goals, on the day it was last. */
  goals: { day: string; done: string[] };
  welcomed: boolean;
  /** The last copy as a file: when, with how many lessons, and until when nobody should ask. */
  copied: { at: number; lessons: number; later: number };
  /** When this was saved last, and when it began: at 0, or when you started over or loaded a copy. */
  touched: number;
  begun: number;
  /** Songs you joined in on, and how big your part was: a few notes, more, or the tune. */
  along: Record<string, { at: number; step: 1 | 2 | 3 }>;
  /** Your own songs: when each was added, or with a minus, removed. */
  own: Record<string, number>;
}

export const isObject = (one: unknown): one is Record<string, unknown> => typeof one === "object" && one !== null && !Array.isArray(one);
const number = (one: unknown) => typeof one === "number" && Number.isFinite(one);
/** Takes only what is of the right kind. The rest is as usual. */
export function known<T extends object>(start: T, given: unknown): T {
  const out = { ...start } as Record<string, unknown>;
  if (isObject(given)) for (const [name, usually] of Object.entries(start)) {
    const one = given[name];
    if (Array.isArray(usually) ? Array.isArray(one) : isObject(usually) ? isObject(one) : typeof one === typeof usually && (typeof one !== "number" || number(one))) out[name] = one;
  }
  return out as T;
}
/** What is inside counts too: one wrong entry would leave every page empty. */
export function whole(progress: Progress): Progress {
  const only = <T>(all: Record<string, T>, ...names: string[]) => Object.fromEntries(Object.entries(all).filter(([, one]) => isObject(one) && names.every((name) => number(one[name]))));
  return { ...progress, ratings: progress.ratings.filter(number), days: progress.days.filter((day) => typeof day === "string"), lessons: only(progress.lessons, "at", "times"), songs: only(progress.songs, "at", "speed", "right"), notes: only(progress.notes, "level", "at") };
}
const load = <T extends object>(name: string, start: T): T => {
  // A newer OddKeys may have saved more than this one knows. That stays.
  try { const saved = JSON.parse(localStorage.getItem(name) ?? "{}"); return { ...(isObject(saved) ? saved : {}), ...known(start, saved) }; } catch { return { ...start }; }
};
/** Called after each save, and when this browser has no more room. */
export const hooks = { saved: () => {}, full: () => {} };
const put = (name: string, text: string) => { try { localStorage.setItem(name, text); return true; } catch { hooks.full(); return false; } };

export const nothing = (): Progress => ({ mind: blank(), lessons: {}, open: {}, shaky: {}, paused: {}, tried: {}, songs: {}, along: {}, notes: {}, days: [], minutes: 0, xp: 0, row: 0, played: {}, rating: 400, ratings: [], runs: 0, rush: 0, reader: { level: 1, best: 0, lines: 0, row: 0 }, ear: { level: 1, best: 0, lines: 0, row: 0 }, rhythm: { level: 1, best: 0, lines: 0, row: 0 }, goals: { day: "", done: [] }, skills: {}, pace: 1, reading: 1800, from: 0, welcomed: false, copied: { at: 0, lessons: 0, later: 0 }, touched: 0, begun: 0, own: {} });
export const usual = (): Settings => ({ mine: "computer", examples: "computer", volume: 0.8, sound: "grand", tone: 0, room: "studio", around: 0.5, click: true, band: false, sounds: true, voice: true, voiceSpeed: 1, voiceVolume: 1, voiceName: "", pace: 1.5, effort: "normal", letters: true, places: true, falling: false, way: "", low: 21, high: 108, late: 0, device: "", delays: {}, cents: 0, speakers: false });
export const settings = load<Settings>("oddkeys.settings", usual());
// The band is fun now and then, but a song always begins without it.
settings.band = false;
/** Another tab can have an older OddKeys. There the concert hall was a sound and not a room. */
function fit(one: Settings): Settings {
  if ((one.sound as string) === "hall") { one.sound = "grand"; one.room = "hall"; }
  if (!Object.hasOwn(kinds, one.sound)) one.sound = "grand";
  if (!Object.hasOwn(rooms, one.room)) one.room = "studio";
  return one;
}
fit(settings);
// No piano is that small. A wrong key was pressed twice when it was measured.
if (!(settings.low >= 21 && settings.low <= 48)) settings.low = 21;
if (!(settings.high >= 72 && settings.high <= 108)) settings.high = 108;
export const progress = whole(load<Progress>("oddkeys.progress", nothing()));
// Somebody who played before this existed doesn't start from nothing.
if (!progress.xp) progress.xp = 80 * Object.keys(progress.lessons).length;
if (!progress.mind?.weights || !progress.mind.memory || !progress.mind.mixed) progress.mind = blank();
if (!progress.mind.seen) for (const [name, { level, at }] of Object.entries(progress.notes)) if (level > 0) progress.mind.memory[`note:${name}`] = [[0.4, 0.4, 0.8, 1.5, 3, 5][level] ?? 0.4, at, level];
export const saveSettings = () => put("oddkeys.settings", JSON.stringify(settings));
/** What this tab wrote or read last. If something else is there now, another tab was faster. */
const stored = () => { try { return localStorage.getItem("oddkeys.progress"); } catch { return null; } };
let mine = stored();
function joinOthers(there = stored()) {
  if (!there || there === mine) return;
  mine = there;
  try { Object.assign(progress, merge(progress, { ...nothing(), ...JSON.parse(there) })); } catch { /* nothing to take over */ }
}
if (typeof window !== "undefined") window.addEventListener("storage", (event) => {
  // Or the next thing this tab saves would undo what was changed in the other one.
  if (event.key === "oddkeys.settings" && event.newValue) try { Object.assign(settings, fit(known(settings, JSON.parse(event.newValue)))); } catch { /* it stays as it was */ }
  if (event.key === "oddkeys.progress") { joinOthers(event.newValue); joinOthers(); mend(); }
});
/** Two tabs that save at the same moment can overwrite each other. Whoever knows more then writes it again, not both at once. */
let mending: ReturnType<typeof setTimeout> | undefined;
function lacking(): boolean {
  try {
    const there: Progress = { ...nothing(), ...JSON.parse(stored() ?? "{}") };
    return there.begun === progress.begun && (Object.entries(progress.lessons).some(([id, { at, times }]) => { const one = there.lessons[id]; return !one || one.at < at || (one.at === at && one.times < times); })
      || Object.keys(progress.songs).some((id) => !there.songs[id]) || Object.keys(progress.own).some((id) => !(id in there.own)) || progress.days.some((day) => !there.days.includes(day)));
  } catch { return false; }
}
function mend() {
  clearTimeout(mending);
  if (lacking()) mending = setTimeout(() => {
    joinOthers();
    if (!lacking()) return;
    const text = JSON.stringify(progress);
    if (put("oddkeys.progress", text)) mine = text;
    mend();
  }, 30 + Math.random() * 200);
}
export function save(): boolean {
  joinOthers();
  progress.touched = Date.now();
  const text = JSON.stringify(progress);
  const done = put("oddkeys.progress", text);
  if (done) mine = text;
  hooks.saved();
  return done;
}
/** Still learning how OddKeys works. After that, nobody wants to hear again what the low and the high keys do. */
export const isNew = () => Object.keys(progress.lessons).length < 5 && Object.keys(progress.songs).length < 3;
export function forget() { Object.assign(progress, nothing(), { welcomed: true, begun: Date.now() }); Object.assign(settings, { low: 21, high: 108 }); save(); saveSettings(); }

export const today = () => new Date().toLocaleDateString("sv");
export function playedToday() { if (!progress.days.includes(today())) { progress.days.push(today()); save(); } }

/** A day counts from here on. */
export const goal = () => ({ relaxed: 10, normal: 10, thorough: 30 })[settings.effort] * 60_000 || 10 * 60_000;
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
  // A clock can also be set back.
  if (time >= last && time - last < 12_000) progress.played[today()] = (progress.played[today()] ?? 0) + time - last;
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
