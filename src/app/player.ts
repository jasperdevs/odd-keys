/** Runs a lesson from the first step to the last, and everything around it. */
import { lessons, unitOf, units, type Lesson } from "../content/course.ts";
import { weakest as weakSkill } from "./adapt.ts";
import { now } from "./clock.ts";
import { Scope, Stop } from "./scope.ts";
import type { Score } from "./score.ts";
import { song } from "../content/songs.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { input } from "./input.ts";
import { learn, run, setLevel, type Step } from "./steps.ts";
import { due, playedToday, progress, save, today } from "./store.ts";

/** A song becomes its single steps, so that you can go back or skip in small pieces. */
export const stepsOf = (lesson: Lesson): Step[] => lesson.steps.flatMap((step) => (step.do === "learn" ? learn(step.music, step) : [step]));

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
const finishes = (step: Step) => !["say", "ask", "listen", "beat", "learn"].includes(step.do);
/** Waits until the hands are quiet, so that nobody who plays on skips the next screen. */
async function settle(scope: Scope) {
  let last = now();
  const life = scope.child();
  life.onDown(() => { last = now(); });
  try { for (let i = 0; i < 40; i++) { await scope.wait(100); if (i >= 5 && !input.held.size && now() - last > 450) break; } } finally { life.end(); }
}

export async function playLesson(lesson: Lesson, scope: Scope, top: Top): Promise<After> {
  const steps = stepsOf(lesson);
  const began = Date.now();
  // Each warm-up is different, so it always starts from the front.
  let at = lesson.id === "warm-up" ? 0 : progress.open[lesson.id] ?? 0;
  if (at >= steps.length) at = 0;
  let extra: Step[] = [];
  let resume: Step | null = null;
  top.name(lesson.title, unitOf(lesson.id)?.title ?? "");
  playedToday();
  setLevel(300 + Math.max(0, units.indexOf(unitOf(lesson.id))) * 90);

  while (at < steps.length) {
    top.progress(at, steps.length);
    const step: Step = resume ?? extra[0] ?? steps[at];
    resume = null;
    const life = scope.child();
    let menuOpen = false;
    stage.onMenu = () => { menuOpen = true; life.end(); };
    stage.pedalGoesOn = lesson.id !== "pedal";
    try {
      const more = await run(step, life);
      if (finishes(step)) { stage.wants = { kind: "nothing" }; stage.light([]); sound.done(); stage.teacher.mood("proud"); await settle(life); }
      if (extra.length) extra.shift();
      if (more) extra.unshift(...more);
      if (!extra.length) { at++; progress.open[lesson.id] = at; save(); }
    } catch (error) {
      if (!(error instanceof Stop) || scope.ended || !menuOpen) throw error;
      stage.onMenu = null;
      const bar = stage.bar;
      const chosen = await menu(scope);
      if (chosen === "leave") { if (lesson.id === "warm-up") delete progress.open[lesson.id]; return "left"; }
      if (chosen === "skip") { if (extra.length) extra.shift(); else at++; }
      else if (chosen === "back") { extra = []; at = Math.max(0, at - 1); }
      else if (chosen === "go" && step.do === "play" && "bars" in step.music) {
        const [from, to]: [number, number] = step.bars ?? [1, (step.music as Score).bars.length];
        if (bar + 1 > from && bar + 1 <= to) resume = { ...step, bars: [bar + 1, to] };
      }
      if (!resume && chosen === "go") resume = step;
      progress.open[lesson.id] = at;
      save();
    } finally { life.end(); }
  }

  top.progress(steps.length, steps.length);
  delete progress.open[lesson.id];
  const times = progress.lessons[lesson.id]?.times ?? 0;
  progress.lessons[lesson.id] = { at: Date.now(), times: times + 1 };
  progress.minutes += Math.min(60, Math.max(1, Math.round((Date.now() - began) / 60000)));
  save();
  stage.onMenu = null;
  stage.pedalGoesOn = true;
  stage.clear();
  sound.lesson();
  const next = lessons[lessons.findIndex((one) => one.id === lesson.id) + 1];
  const done = lessons.filter((one) => progress.lessons[one.id]).length;
  stage.say(lesson.id === "warm-up" ? "Warmed up" : "Lesson done", lesson.id === "warm-up" ? "Your fingers remember. On to something new." : next ? `${done} of ${lessons.length} lessons. Next: ${next.title}.` : "That was the last lesson. All your songs are waiting under Songs.");
  stage.teacher.mood("proud");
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
  const weak = weakSkill();
  if (weak === "timing") steps.push({ do: "beat", anyKey: true, speed: 1, view: "sheet", music: { right: progress.lessons.eighths ? "C4q C4e C4 C4q C4|C4e C4 C4 C4 C4h|C4q C4 C4e C4 C4q|C4w" : "C4q C4 C4h|C4h C4q C4|C4q C4 C4 C4|C4w", bpm: 70 }, title: "First, only the beat", text: "Lately your notes were often early or late. Any key will do." });
  if (known.length >= 5) steps.push({ do: "notes", pool: known.join(" "), count: 8, title: "Notes you know least", text: weak === "reading" ? "Reading is what slows you down most right now." : "The ones you missed come first." });
  else steps.push({ do: "letters", pool: "C D E F G A B", count: 8, title: "Any letter", text: "Anywhere on the piano." });
  if (progress.lessons["f-and-g"]) steps.push({ do: "chords", pool: progress.lessons["four-chords"] ? "C F G Am Em Dm" : "C F G", count: 5, title: "Some chords", text: "In any order of their keys." });
  const piece = old.filter((lesson) => lesson.song).sort((a, b) => progress.lessons[a.id].at - progress.lessons[b.id].at)[0];
  if (piece?.song) {
    const music = song(piece.song);
    const best = progress.songs[piece.song];
    const bars: [number, number] = [1, Math.min(16, music.bars.length)];
    const hand = weak === "left" ? "l" : weak === "right" ? "r" : null;
    if (hand && music.notes.some((note) => note.hand === hand) && music.notes.some((note) => note.hand !== hand)) steps.push({ do: "beat", music, bars, hands: hand, speed: 0.6, view: "sheet", title: `Only the ${hand === "l" ? "left" : "right"} hand`, text: "This hand missed more notes lately. OddKeys plays the other one." });
    steps.push({ do: "play", music, bars, title: music.title, text: "You played this a while ago. Once at your own pace.", view: "sheet" });
    if (progress.lessons["c-scale"]) steps.push({ do: "beat", music: { right: "C4q/1 D4/2 E4/3 F4/1|G4/2 A4/3 B4/4 C5/5|C5/5 B4/4 A4/3 G4/2|F4/1 E4/3 D4/2 C4/1", bpm: 100 }, speed: 0.7, view: "sheet", title: "One scale", text: "Even and quiet." });
    steps.push({ do: "beat", music, view: "sheet", speed: Math.min(1, (best?.speed ?? 0.6) + (best && best.right > 0.9 ? 0.1 : 0)), title: "And with the beat", text: "The whole piece this time." });
  }
  return { id: "warm-up", title: "Warm-up", about: piece ? `Notes, chords, and ${song(piece.song!).title}` : "A few notes from before", minutes: 4, steps, song: piece?.song };
}
/** After a warm-up, what came back in it is known for longer. */
export function refreshed(lesson: Lesson) {
  const practiced = new Set(lesson.steps.map((step) => step.do));
  const covered = (one: Lesson) => (one.song ? one.song === lesson.song : one.steps.every((step) => step.do === "say" || step.do === "ask" || practiced.has(step.do)));
  for (const one of lessons) if (due(one.id) && covered(one)) progress.lessons[one.id] = { at: Date.now(), times: progress.lessons[one.id].times + 1 };
  save();
}
