/** Your progress as a file: to keep it safe, or to take it to another browser. */
import { cleanKept, type Kept } from "./kept.ts";
import { isObject, known, nothing, usual, whole, type Progress, type Settings } from "./store.ts";

export interface Copy { progress: Progress; settings: Settings; files: unknown[]; saved: string; kept: Kept }

export const pack = (progress: Progress, settings: Settings, files: unknown[], saved = new Date().toISOString(), kept: Kept = {}) => JSON.stringify({ app: "OddKeys", version: 1, saved, progress, settings, files, kept });

export function unpack(text: string): Copy {
  let data: unknown;
  try { data = JSON.parse(text); } catch { data = null; }
  if (!isObject(data) || data.app !== "OddKeys" || !isObject(data.progress)) throw new Error("This is not a copy from OddKeys.");
  if (typeof data.version !== "number" || data.version > 1) throw new Error("This copy is from a newer OddKeys. Reload the page, then try again.");
  const isFile = (one: unknown) => isObject(one) && typeof one.id === "string" && typeof one.title === "string" && Array.isArray(one.notes);
  const progress: Progress = { ...whole(known(nothing(), data.progress)), welcomed: true }, settings: Settings = known(usual(), data.settings);
  const within = (one: number, low: number, high: number) => Math.max(low, Math.min(high, one));
  settings.volume = within(settings.volume, 0, 1);
  settings.voiceVolume = within(settings.voiceVolume, 0, 1);
  settings.voiceSpeed = within(settings.voiceSpeed, 0.5, 2);
  settings.pace = within(settings.pace, 0.5, 4);
  return { progress, settings, files: Array.isArray(data.files) ? data.files.filter(isFile) : [], saved: typeof data.saved === "string" ? data.saved : "", kept: cleanKept(data.kept) };
}
