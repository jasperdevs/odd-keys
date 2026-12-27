/** Your progress as a file: to keep it safe, or to take it to another browser. */
import { nothing, usual, type Progress, type Settings } from "./store.ts";

export interface Copy { progress: Progress; settings: Settings; files: unknown[]; saved: string }

export const pack = (progress: Progress, settings: Settings, files: unknown[], saved = new Date().toISOString()) => JSON.stringify({ app: "OddKeys", version: 1, saved, progress, settings, files });

const isObject = (one: unknown): one is Record<string, unknown> => typeof one === "object" && one !== null && !Array.isArray(one);
/** Takes only what OddKeys knows, and only if it is of the right kind. */
function known<T extends object>(start: T, given: unknown): T {
  const out = { ...start } as Record<string, unknown>;
  if (isObject(given)) for (const [name, usually] of Object.entries(start)) {
    const one = given[name];
    if (Array.isArray(usually) ? Array.isArray(one) : isObject(usually) ? isObject(one) : typeof one === typeof usually && (typeof one !== "number" || Number.isFinite(one))) out[name] = one;
  }
  return out as T;
}
export function unpack(text: string): Copy {
  let data: unknown;
  try { data = JSON.parse(text); } catch { data = null; }
  if (!isObject(data) || data.app !== "OddKeys" || !isObject(data.progress)) throw new Error("This is not a copy from OddKeys.");
  if (typeof data.version !== "number" || data.version > 1) throw new Error("This copy is from a newer OddKeys. Reload the page, then try once more.");
  const isFile = (one: unknown) => isObject(one) && typeof one.id === "string" && typeof one.title === "string" && Array.isArray(one.notes);
  const progress: Progress = { ...known(nothing(), data.progress), welcomed: true }, settings: Settings = known(usual(), data.settings);
  // What is inside counts too: one wrong entry would leave every page empty.
  const number = (one: unknown) => typeof one === "number" && Number.isFinite(one);
  const only = <T>(all: Record<string, T>, ...names: string[]) => Object.fromEntries(Object.entries(all).filter(([, one]) => isObject(one) && names.every((name) => number(one[name]))));
  progress.ratings = progress.ratings.filter(number);
  progress.days = progress.days.filter((day) => typeof day === "string");
  progress.lessons = only(progress.lessons, "at", "times");
  progress.songs = only(progress.songs, "at", "speed", "right");
  progress.notes = only(progress.notes, "level", "at");
  const within = (one: number, low: number, high: number) => Math.max(low, Math.min(high, one));
  settings.volume = within(settings.volume, 0, 1);
  settings.voiceVolume = within(settings.voiceVolume, 0, 1);
  settings.voiceSpeed = within(settings.voiceSpeed, 0.5, 2);
  settings.pace = within(settings.pace, 0.5, 4);
  return { progress, settings, files: Array.isArray(data.files) ? data.files.filter(isFile) : [], saved: typeof data.saved === "string" ? data.saved : "" };
}
