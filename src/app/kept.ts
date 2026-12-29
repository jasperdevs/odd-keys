/** What the songs remember on their own: how far Learn has come, what you chose, and your first tries. It goes into copies and into the file that several computers share. */
export interface One { text: string | null; at: number }
export type Kept = Record<string, One>;
const FIRST = "oddkeys.first", WHEN = "oddkeys.kept", MINE = /^oddkeys\.(?:(?:learn|room|chosen)\..+|first)$/;
type When = Record<string, [mark: string, at: number]>;

const markOf = (text: string | null) => {
  if (text === null) return "";
  let sum = 7;
  for (let i = 0; i < text.length; i++) sum = (sum * 31 + text.charCodeAt(i)) | 0;
  return `${text.length}.${sum}`;
};
const read = <T>(text: string | null): T | null => { try { const one = JSON.parse(text ?? "null"); return typeof one === "object" ? one as T : null; } catch { return null; } };

/** What is here now, and since when. What was removed stays in the list without text, so that it doesn't come back from another computer. */
export function keptNow(store: Storage = localStorage, time = Date.now()): Kept {
  const before = read<When>(store.getItem(WHEN)), out: Kept = {}, when: When = {};
  const names = new Set([...Object.keys(before ?? {}), ...Array.from({ length: store.length }, (_, i) => store.key(i)!)].filter((name) => MINE.test(name)));
  for (const name of [...names].sort()) {
    const text = store.getItem(name), mark = markOf(text);
    // From before this list there is no time. Then anything that has one counts more.
    const at = before?.[name]?.[0] === mark ? before[name][1] : before ? time : 1;
    out[name] = { text, at };
    when[name] = [mark, at];
  }
  try { store.setItem(WHEN, JSON.stringify(when)); } catch { /* full */ }
  return out;
}
/** The later one counts. Of the first tries, each song keeps the earlier one. */
export function mergeKept(a: Kept, b: Kept): Kept {
  const out: Kept = {};
  for (const name of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
    const [one, other] = [a[name], b[name]];
    out[name] = !other || (one && one.at >= other.at) ? one : other;
    if (name !== FIRST || !one?.text || !other?.text) continue;
    const [mine, theirs] = [read<Record<string, { at: number }>>(one.text) ?? {}, read<Record<string, { at: number }>>(other.text) ?? {}];
    const both = Object.fromEntries([...new Set([...Object.keys(mine), ...Object.keys(theirs)])].sort().map((id) => [id, !theirs[id] || (mine[id] && mine[id].at <= theirs[id].at) ? mine[id] : theirs[id]]));
    out[name] = { text: JSON.stringify(both), at: Math.max(one.at, other.at) };
  }
  return out;
}
/** Makes it the same here. Throws if the browser is full. */
export function putKept(kept: Kept, store: Storage = localStorage) {
  const when: When = {};
  for (const name of Object.keys(keptNow(store))) if (!kept[name]) store.removeItem(name);
  for (const [name, { text, at }] of Object.entries(kept)) {
    if (text === null) store.removeItem(name); else if (store.getItem(name) !== text) store.setItem(name, text);
    when[name] = [markOf(text), at];
  }
  store.setItem(WHEN, JSON.stringify(when));
}
/** Out of a file, where anything can be. */
export const cleanKept = (from: unknown): Kept => (typeof from !== "object" || !from ? {} : Object.fromEntries(Object.entries(from as Record<string, Partial<One>>)
  .filter(([name, one]) => MINE.test(name) && one && typeof one.at === "number" && (one.text === null || typeof one.text === "string"))
  .map(([name, { text, at }]) => [name, { text: text!, at: at! }])));
/** Songs that were removed don't keep anything. */
export const withoutSongs = (kept: Kept, own: Record<string, number>): Kept => {
  const gone = Object.keys(own).filter((id) => own[id] < 0);
  return gone.length ? Object.fromEntries(Object.entries(kept).filter(([name]) => !gone.some((id) => new RegExp(`^oddkeys\\.(?:learn|room|chosen)\\.${id.replace(/[^\w-]/g, "\\$&")}(?:\\.(?:one|chords|broken))?$`).test(name))).map(([name, one]) => {
    const all = name === FIRST ? read<Record<string, unknown>>(one.text) : null;
    if (!all || !gone.some((id) => id in all)) return [name, one];
    return [name, { ...one, text: JSON.stringify(Object.fromEntries(Object.entries(all).filter(([id]) => !gone.includes(id)))) }];
  })) : kept;
};
