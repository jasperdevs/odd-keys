/** What OddKeys remembers, in this browser and nowhere else. */
export interface Settings {
  /** Who makes the sound of your own keys. */
  mine: "piano" | "computer";
  /** Where examples are played. */
  examples: "computer" | "piano";
  volume: number;
  click: boolean;
  sounds: boolean;
  letters: boolean;
  falling: boolean;
  /** How the piano was connected last time. */
  way: "" | "bluetooth" | "cable" | "none";
  /** How late notes arrive from this piano, in ms. Measured while you play. */
  late: number;
}
export interface Progress {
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
  welcomed: boolean;
}

const load = <T extends object>(name: string, start: T): T => {
  try { return { ...start, ...JSON.parse(localStorage.getItem(name) ?? "{}") }; } catch { return { ...start }; }
};
const put = (name: string, what: object) => { try { localStorage.setItem(name, JSON.stringify(what)); } catch { /* private window: it lasts until you close it */ } };

const nothing = (): Progress => ({ lessons: {}, open: {}, songs: {}, notes: {}, days: [], minutes: 0, welcomed: false });
export const settings = load<Settings>("oddkeys.settings", { mine: "computer", examples: "computer", volume: 0.8, click: true, sounds: true, letters: true, falling: true, way: "", late: 0 });
export const progress = load<Progress>("oddkeys.progress", nothing());
export const saveSettings = () => put("oddkeys.settings", settings);
export const save = () => put("oddkeys.progress", progress);
export function forget() { Object.assign(progress, nothing(), { welcomed: true }); save(); }

export const today = () => new Date().toLocaleDateString("sv");
export function playedToday() { if (!progress.days.includes(today())) { progress.days.push(today()); save(); } }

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
