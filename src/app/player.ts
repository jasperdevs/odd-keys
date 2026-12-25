/** Runs a lesson from the first step to the last, and everything around it. */
import { bonus, earned, party } from "./xp.ts";
import { lessons, unitOf, units, type Lesson } from "../content/course.ts";
import { weakest as weakSkill } from "./adapt.ts";
import { now } from "./clock.ts";
import { Scope, Stop } from "./scope.ts";
import type { Score } from "./score.ts";
import { song } from "../content/songs.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { input } from "./input.ts";
import { tailored } from "./tailor.ts";
import { fresh } from "./adapt.ts";
import { neediest } from "./mind.ts";
import { nextRound, recap } from "./rounds.ts";
import { ENOUGH, lastTime, newPart, sittings } from "./sittings.ts";
import { learn } from "./learn.ts";
import { forecast, run, setLevel, went, type Step } from "./steps.ts";
import { weakest, due, playedToday, progress, save, today, settings } from "./store.ts";

/** A song becomes its single steps, so that you can go back or skip in small pieces. */
export const stepsOf = (lesson: Lesson): Step[] => {
  const steps = lesson.steps.flatMap((step) => (step.do === "learn" ? learn(step.music, step) : [step]));
  return lesson.song || lesson.id === "warm-up" ? steps : [...steps, ...recap(steps, weakest(Object.keys(progress.notes).filter((name) => /^[A-G][#b]?\d$/.test(name))))];
};
/** After this long a break does more than another round. */
const LONG = 12 * 60_000;

export type After = "home" | "again" | { lesson: string } | "left";
export interface Top { progress(done: number, all: number): void; name(title: string, about: string): void }

export async function menu(scope: Scope): Promise<"go" | "again" | "back" | "skip" | "leave"> {
  sound.quiet();
  stage.clear();
  stage.say("Paused", "Press any key under the button you want.");
  const chosen = await stage.choose(scope, [{ label: "Leave" }, { label: "One step back" }, { label: "This step again" }, { label: "Skip this" }, { label: "Keep going", main: true }], { lowest: 4 });
  return (["leave", "back", "again", "skip", "go"] as const)[chosen];
}

/** Steps where you play until something is done. These end with a sound. Playing with the beat has its own. */
const finishes = (step: Step) => !["say", "ask", "listen", "beat", "jam", "learn"].includes(step.do);
/** Waits until the hands are quiet, so that nobody who plays on skips the next screen. */
async function settle(scope: Scope) {
  let last = now();
  const life = scope.child();
  life.onDown(() => { last = now(); });
  try { for (let i = 0; i < 40; i++) { await scope.wait(100); if (i >= 6 * settings.pace && !input.held.size && now() - last > 500 * settings.pace) break; } } finally { life.end(); }
}

export async function playLesson(lesson: Lesson, scope: Scope, top: Top): Promise<After> {
  // At the end comes something that was made only for you, from what went wrong lately.
  const free = ["warm-up", "for-you", "catch-up"].includes(lesson.id);
  const mine = free ? null : tailored(1, lesson)[0];
  const steps = [...stepsOf(lesson), ...(mine ? [mine] : [])];
  const began = Date.now(), had = progress.xp;
  let reached: number | null = null;
  const cheer = (level: number | null) => { if (level) { reached = level; party(24); } };
  // These are different each time, so they always start from the front.
  let at = free ? 0 : progress.open[lesson.id] ?? 0;
  if (at >= steps.length) at = at > steps.length ? 0 : steps.length - 1;
  let extra: Step[] = [];
  // A new day begins with what was new on the last one.
  const paused = progress.paused[lesson.id];
  const before = at > 0 && paused && new Date(paused).toLocaleDateString("sv") !== today() ? lastTime(steps, at) : null;
  if (before) { extra = [before]; at--; }
  const keep = () => { progress.open[lesson.id] = at; progress.paused[lesson.id] = Date.now(); save(); };
  let resume: Step | null = null;
  let rested = began;
  const tally = { all: 0, well: 0 };
  // In the first lessons nothing is cut short, however well it goes.
  const surely = Object.keys(progress.lessons).length < 20 ? 0.9 : 1;
  top.name(lesson.title, unitOf(lesson.id)?.title ?? "");
  playedToday();
  // A lesson outside of the course is as hard as the last part that you started.
  setLevel(300 + Math.max(0, free ? units.findLastIndex((unit) => unit.lessons.some((one) => progress.lessons[one.id])) : units.indexOf(unitOf(lesson.id))) * 90);

  while (at < steps.length) {
    top.progress(at, steps.length);
    if (!extra.length && !resume && sittings(lesson).days > 1 && newPart(steps, at) && Date.now() - rested > ENOUGH) {
      rested = Date.now();
      stage.onMenu = null;
      stage.clear();
      stage.say("A good place to stop", "A little on several days stays better than a lot at once. You go on here tomorrow.", "A good place to stop. Low keys: go on. High keys: stop for today.");
      if (await stage.choose(scope, [{ label: "Keep going" }, { label: "Stop for today", main: true }], { calm: true }) === 1) return "left";
    }
    if (!extra.length && !resume && at > 0 && (Date.now() - rested > LONG || (fresh.tired && Date.now() - rested > LONG / 3))) {
      const tired = fresh.tired;
      rested = Date.now();
      fresh.rest();
      stage.onMenu = null;
      stage.clear();
      stage.say(tired ? "Getting tired?" : "Time for a break?", tired ? "Things you can do go wrong more often now. A pause helps more than one more round." : "Let your arms hang for a moment. If anything hurts, stop for today. OddKeys remembers where you are.", `${tired ? "Getting tired?" : "Time for a break?"} Low keys: stop. High keys: go on.`);
      if (await stage.choose(scope, [{ label: "Stop here" }, { label: "Keep going", main: true }], { calm: true }) === 0) { if (free) delete progress.open[lesson.id]; return "left"; }
    }
    // After a pause only the rest is played, but the next round is the whole part again.
    const step: Step = extra[0] ?? steps[at];
    const rest: Step = resume ?? step;
    resume = null;
    let over = false;
    const life = scope.child();
    let menuOpen = false;
    stage.onMenu = () => { menuOpen = true; life.end(); };
    stage.pedalGoesOn = lesson.id !== "pedal";
    try {
      const more = await run(rest, life);
      if (finishes(step)) { tally.all++; if (went.well) tally.well++; }
      const round = step.do === "beat" ? null : nextRound(step, went.well, extra.length ? undefined : steps[at + 1], Math.min(surely, forecast(step)));
      over = true;
      if (extra.length) extra.shift();
      if (round) extra.unshift(round);
      if (more) extra.unshift(...more);
      if (!extra.length) { at++; keep(); }
      if (finishes(step)) { stage.wants = { kind: "nothing" }; stage.light([]); cheer(bonus(went.well ? 10 : 5)); sound.done(); stage.teacher.mood("proud"); await settle(life); }
    } catch (error) {
      if (!(error instanceof Stop) || scope.ended || !menuOpen) throw error;
      stage.onMenu = null;
      const bar = stage.bar;
      const chosen = await menu(scope);
      if (chosen === "leave") { if (free) delete progress.open[lesson.id]; return "left"; }
      // Skipping means the whole exercise, with all its rounds.
      if (chosen === "skip") { if (extra.length || !over) at++; extra = []; }
      else if (chosen === "again" && over && !extra.length) at = Math.max(0, at - 1);
      else if (chosen === "back") { extra = []; at = Math.max(0, at - 1); }
      else if (chosen === "go" && !over && rest.do === "play" && "bars" in rest.music) {
        const [from, to]: [number, number] = rest.bars ?? [1, (rest.music as Score).bars.length];
        if (bar + 1 > from && bar + 1 <= to) resume = { ...rest, bars: [bar + 1, to] };
      }
      if (!resume && !over && chosen === "go") resume = rest;
      keep();
    } finally { life.end(); }
  }

  top.progress(steps.length, steps.length);
  delete progress.open[lesson.id];
  delete progress.paused[lesson.id];
  const times = progress.lessons[lesson.id]?.times ?? 0;
  // Twice on one day is not the same as on two days.
  const again = times && new Date(progress.lessons[lesson.id].at).toLocaleDateString("sv") === today();
  progress.lessons[lesson.id] = { at: Date.now(), times: again ? times : times + 1 };
  wentWell = !tally.all || tally.well / tally.all >= 0.5;
  progress.minutes += Math.min(60, Math.max(1, Math.round((Date.now() - began) / 60000)));
  save();
  stage.onMenu = null;
  stage.pedalGoesOn = true;
  stage.clear();
  sound.lesson();
  const next = lessons[lessons.findIndex((one) => one.id === lesson.id) + 1];
  // New things bring the most, but coming back is worth something too.
  const level = bonus(times ? 25 : 50);
  party();
  const done = lessons.filter((one) => progress.lessons[one.id]).length;
  stage.say(lesson.id === "warm-up" ? "Warmed up" : "Lesson done", lesson.id === "warm-up" ? "Your fingers remember. On to something new." : next ? `${done} of ${lessons.length} lessons. Next: ${next.title}.` : "That was the last lesson. All your songs are waiting under Songs.");
  stage.show("own", earned(progress.xp - had, level ?? reached));
  stage.teacher.mood("proud");
  if (lesson.id === "for-you" || lesson.id === "catch-up") {
    const more = lesson.id === "for-you";
    stage.say(more ? "You played something new" : "Caught up", more ? "The next one will be different, and it knows what went wrong in this one." : "On to something new.");
    const [here, there] = more ? [{ label: "All lessons" }, { label: "Another one", main: true }] : [{ label: "Made for you" }, { label: "All lessons", main: true }];
    const which = await stage.choose(scope, [here, there], { calm: true });
    return (which === 1) === more ? { lesson: "for-you" } : "home";
  }
  const chosen = await stage.choose(scope, next && lesson.id !== "warm-up" ? [{ label: "Again" }, { label: "All lessons" }, { label: "Next lesson", about: next.title, main: true }] : [{ label: "Again" }, { label: "All lessons", main: true }], { calm: true });
  return chosen === 0 ? "again" : chosen === 2 && next ? { lesson: next.id } : "home";
}

/** Something from before, chosen by what you know least and what you haven't played for a while. */
export function warmUp(): Lesson | null {
  const known = Object.keys(progress.notes).filter((name) => /^[A-G][#b]?\d$/.test(name));
  const old = lessons.filter((lesson) => due(lesson.id));
  // Once a day is enough.
  const last = progress.lessons["warm-up"]?.at;
  if (!old.length || (last && new Date(last).toLocaleDateString("sv") === today())) return null;
  const steps: Step[] = [];
  // One thought about the body each day, before the hands are busy.
  const [title, text] = [["Feet flat, shoulders down", "Breathe out once before you start."], ["Loose wrists", "About level with your hands, not hanging and not raised."], ["Is your bench right?", "Elbows level with the keys, or a little higher."], ["Once it sounds, stop pressing", "Holding a key down needs hardly any force."]][new Date().getDate() % 4];
  steps.push({ do: "say", title, text });
  const weak = weakSkill();
  if (weak === "timing") steps.push({ do: "beat", anyKey: true, speed: 1, view: "sheet", music: { right: progress.lessons.eighths ? "C4q C4e C4 C4q C4|C4e C4 C4 C4 C4h|C4q C4 C4e C4 C4q|C4w" : "C4q C4 C4h|C4h C4q C4|C4q C4 C4 C4|C4w", bpm: 70 }, title: "First, only the beat", text: "Lately your notes were often early or late. Any key will do." });
  steps.push(...tailored(2));
  if (known.length >= 5) steps.push({ do: "notes", pool: neediest(progress.mind, known.map((name) => `note:${name}`), () => ["note"]).slice(0, 8).map((item) => item.slice(5)).join(" "), count: 8, once: true, title: "Notes you know least", text: weak === "reading" ? "Reading is what slows you down most right now." : "The ones you missed come first." });
  else steps.push({ do: "letters", pool: "C D E F G A B", count: 8, title: "Any letter", text: "Anywhere on the piano." });
  if (progress.lessons["f-and-g"]) steps.push({ do: "chords", pool: progress.lessons["four-chords"] ? "C F G Am Em Dm" : "C F G", count: 5, title: "Some chords", text: "In any order of their keys." });
  // Touch, pedal, and finger patterns would never come back otherwise.
  const skill = old.filter((lesson) => !lesson.song && lesson.steps.some((step) => ["touch", "force", "pedal", "echo", "press"].includes(step.do))).sort((a, b) => progress.lessons[a.id].at - progress.lessons[b.id].at)[0];
  const moves = skill && [...skill.steps].reverse().find((step) => ["touch", "force", "pedal", "echo", "press"].includes(step.do));
  if (moves && moves.do !== "learn") steps.push({ ...moves, once: true, ...(moves.do === "press" ? { dark: true } : {}), title: skill.title } as Step);
  const piece = old.filter((lesson) => lesson.song).sort((a, b) => progress.lessons[a.id].at - progress.lessons[b.id].at)[0];
  if (piece?.song) {
    const music = song(piece.song);
    const best = progress.songs[piece.song];
    const bars: [number, number] = [1, Math.min(16, music.bars.length)];
    const hand = weak === "left" ? "l" : weak === "right" ? "r" : null;
    if (hand && music.notes.some((note) => note.hand === hand) && music.notes.some((note) => note.hand !== hand)) steps.push({ do: "beat", music, bars, hands: hand, speed: 0.6, view: "sheet", title: `Only the ${hand === "l" ? "left" : "right"} hand`, text: "This hand missed more notes lately. OddKeys plays the other one." });
    steps.push({ do: "play", music, bars, title: music.title, text: "You played this a while ago. Once at your own pace.", view: "sheet" });
    // One day the right hand, one day the left.
    const scale = new Date().getDate() % 2 ? { right: "C4q/1 D4/2 E4/3 F4/1|G4/2 A4/3 B4/4 C5/5|C5/5 B4/4 A4/3 G4/2|F4/1 E4/3 D4/2 C4/1" } : { left: "C3q/5 D3/4 E3/3 F3/2|G3/1 A3/3 B3/2 C4/1|C4/1 B3/2 A3/3 G3/1|F3/2 E3/3 D3/4 C3/5" };
    if (progress.lessons["c-scale"]) steps.push({ do: "beat", music: { ...scale, bpm: 100 }, speed: 0.7, view: "sheet", title: "One scale", text: "Even and quiet." });
    steps.push({ do: "beat", music, view: "sheet", speed: Math.min(1, (best?.speed ?? 0.6) + (best && best.right > 0.9 ? 0.1 : 0)), title: "And with the beat", text: "The whole piece this time." });
  }
  return { id: "warm-up", title: "Warm-up", about: piece ? `Notes, chords, and ${song(piece.song!).title}` : "A few notes from before", minutes: 4, steps, song: piece?.song, back: skill && [skill.id] };
}
/** Whether the last lesson went well enough to wait longer for its next turn. */
let wentWell = true;
/** After a warm-up, what came back in it is known for longer. If it went badly, it comes back tomorrow. */
export function refreshed(lesson: Lesson) {
  const practiced = new Set(lesson.steps.map((step) => step.do));
  const covered = (one: Lesson) => (lesson.back?.includes(one.id) || (one.song ? one.song === lesson.song : one.steps.every((step) => step.do === "say" || step.do === "ask" || practiced.has(step.do))));
  for (const one of lessons) if (due(one.id) && covered(one)) progress.lessons[one.id] = { at: Date.now(), times: wentWell ? progress.lessons[one.id].times + 1 : 1 };
  save();
}
