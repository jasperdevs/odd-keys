/** Your first run of each song, kept as it was. Later you can hear how far you have come. It stays in this browser. */
import type { Taken } from "./practice.ts";

export interface First { at: number; speed: number; take: Taken }
const NAME = "oddkeys.first";
type Small = { at: number; speed: number; keys: number[][] };
const all = (): Record<string, Small> => { try { const one = JSON.parse(localStorage.getItem(NAME) ?? "{}"); return typeof one === "object" && one ? one : {}; } catch { return {}; } };

/** Keeps a run of the whole song, if it is the first one. */
export function keepFirst(id: string, take: Taken | undefined, speed: number): void {
  const have = all();
  if (have[id] || !take || take.keys.length < 8) return;
  have[id] = { at: Date.now(), speed, keys: take.keys.map((key) => [key.midi, Math.round(key.velocity * 100), Math.round(key.from), Math.round(key.to)]) };
  // Without room for it, the song is still fine.
  try { localStorage.setItem(NAME, JSON.stringify(have)); } catch { /* full */ }
}
export function firstOf(id: string): First | null {
  const one = all()[id];
  if (!one || !Array.isArray(one.keys)) return null;
  return { at: one.at, speed: one.speed, take: { missed: [], keys: one.keys.map(([midi, velocity, from, to]) => ({ midi, velocity: velocity / 100, from, to, ids: [] })) } };
}
export function forgetFirst(id: string): void {
  try { for (const more of ["", ".one", ".chords", ".broken"]) localStorage.removeItem(`oddkeys.learn.${id}${more}`); localStorage.removeItem(`oddkeys.room.${id}`); localStorage.removeItem(`oddkeys.chosen.${id}`); } catch { /* nothing there */ }
  const have = all();
  if (!have[id]) return;
  delete have[id];
  try { localStorage.setItem(NAME, JSON.stringify(have)); } catch { /* nothing to do */ }
}
export const forgetFirsts = () => { try { localStorage.removeItem(NAME); localStorage.removeItem("oddkeys.kept"); for (const one of Object.keys(localStorage)) if (/^oddkeys\.(learn|room|chosen)\./.test(one)) localStorage.removeItem(one); } catch { /* nothing there */ } };
