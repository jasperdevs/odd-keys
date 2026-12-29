/** Two tabs, two computers, one learner. What was done in one place is never lost because of the other. */
import type { Progress } from "./store.ts";
import { asGood } from "./stars.ts";

const latest = <T extends { at: number }>(a: Record<string, T>, b: Record<string, T>, better: (x: T, y: T) => T = (x, y) => (x.at >= y.at ? x : y)): Record<string, T> => {
  const out = { ...b };
  for (const [name, one] of Object.entries(a)) out[name] = out[name] ? better(one, out[name]) : one;
  return out;
};
export function merge(a: Progress, b: Progress): Progress {
  // Starting over, or loading a copy on purpose, is a new beginning. What was before it doesn't come back.
  if (a.begun !== b.begun) return a.begun > b.begun ? a : b;
  const [now, before] = a.touched >= b.touched ? [a, b] : [b, a];
  // A computer that you have hardly used knows nothing about your level, even if you used it last.
  const { rating, ratings, skills, pace, reading, from } = before.runs > now.runs ? before : now;
  // How often it went well can also go down, after a check that didn't. So the later one counts.
  const lessons = latest(now.lessons, before.lessons, (x, y) => (x.at === y.at ? { at: x.at, times: Math.max(x.times, y.times) } : x.at > y.at ? x : y));
  const played = { ...before.played };
  for (const [day, ms] of Object.entries(now.played)) played[day] = Math.max(ms, played[day] ?? 0);
  return {
    ...now, lessons, played, rating, ratings, skills, pace, reading, from,
    // What the other side finished isn't half done here any more.
    open: Object.fromEntries(Object.entries({ ...before.open, ...now.open }).filter(([id]) => !lessons[id] || (id in now.open && now.lessons[id]))),
    shaky: { ...before.shaky, ...now.shaky },
    paused: { ...before.paused, ...now.paused },
    songs: latest(now.songs, before.songs, (x, y) => (asGood(x, y) ? x : y)),
    along: latest(now.along ?? {}, before.along ?? {}, (x, y) => (x.step === y.step ? (x.at >= y.at ? x : y) : x.step > y.step ? x : y)),
    notes: latest(now.notes, before.notes),
    // How you play is learned step by step, so the side that saw more of it counts.
    mind: (before.mind?.seen ?? 0) > (now.mind?.seen ?? 0) ? before.mind : now.mind,
    // The side that read more knows the level better.
    ...Object.fromEntries((["reader", "ear", "rhythm"] as const).map((one) => [one, { ...((before[one]?.lines ?? 0) > (now[one]?.lines ?? 0) ? before[one] : now[one]), best: Math.max(a[one]?.best ?? 0, b[one]?.best ?? 0) }])),
    goals: a.goals?.day === b.goals?.day && a.goals ? { day: a.goals.day, done: [...new Set([...a.goals.done, ...b.goals.done])] } : (a.goals?.day ?? "") > (b.goals?.day ?? "") ? a.goals : b.goals ?? a.goals,
    days: [...new Set([...before.days, ...now.days])].sort(),
    minutes: Math.max(a.minutes, b.minutes), xp: Math.max(a.xp ?? 0, b.xp ?? 0), row: Math.max(a.row ?? 0, b.row ?? 0), runs: Math.max(a.runs, b.runs), rush: Math.max(a.rush, b.rush), welcomed: a.welcomed || b.welcomed,
    own: Object.fromEntries([...new Set([...Object.keys(a.own), ...Object.keys(b.own)])].map((id) => [id, Math.abs(a.own[id] ?? 0) >= Math.abs(b.own[id] ?? 0) ? a.own[id] : b.own[id]])),
  };
}
/** Your own songs from both sides, without those you removed. */
export const mergeFiles = <T extends { id?: unknown }>(a: T[], b: T[], own: Progress["own"]): T[] => [...a, ...b.filter((one) => !a.some((other) => other.id === one.id))].filter((one) => !((own[String(one.id)] ?? 0) < 0));
