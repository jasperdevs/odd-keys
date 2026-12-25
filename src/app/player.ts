/** Runs a lesson from the first step to the last, and everything around it. */
import { lessons, unitOf, type Lesson } from "../content/course.ts";
import { Scope, Stop } from "./scope.ts";
import type { Score } from "./score.ts";
import { song } from "../content/songs.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { learn, run, type Step } from "./steps.ts";
import { due, playedToday, progress, save } from "./store.ts";

/** A song becomes its single steps, so that you can go back or skip in small pieces. */
export const stepsOf = (lesson: Lesson): Step[] => lesson.steps.flatMap((step) => (step.do === "learn" ? learn(step.music, step) : [step]));

export type After = "home" | "again" | { lesson: string };
export interface Top { progress(done: number, all: number): void; name(title: string, about: string): void }

export async function menu(scope: Scope): Promise<"go" | "again" | "back" | "skip" | "leave"> {
  sound.quiet();
  stage.clear();
  stage.say("Paused", "Press any key in the part you want.");
  const chosen = await stage.choose(scope, [{ label: "Leave" }, { label: "One step back" }, { label: "This step again" }, { label: "Skip this" }, { label: "Keep going", main: true }]);
  return (["leave", "back", "again", "skip", "go"] as const)[chosen];
}

export async function playLesson(lesson: Lesson, scope: Scope, top: Top): Promise<After> {
  const steps = stepsOf(lesson);
  const began = Date.now();
  let at = progress.open[lesson.id] ?? 0;
  if (at >= steps.length) at = 0;
  let extra: Step[] = [];
  let resume: Step | null = null;
  top.name(lesson.title, unitOf(lesson.id)?.title ?? "");
  playedToday();

  while (at < steps.length) {
    top.progress(at, steps.length);
    const step: Step = resume ?? extra[0] ?? steps[at];
    resume = null;
    const life = scope.child();
    let menuOpen = false;
    stage.onMenu = () => { menuOpen = true; life.end(); };
    try {
      const more = await run(step, life);
      if (extra.length) extra.shift();
      if (more) extra.unshift(...more);
      if (!extra.length) { at++; progress.open[lesson.id] = at; save(); }
    } catch (error) {
      if (!(error instanceof Stop) || scope.ended || !menuOpen) throw error;
      stage.onMenu = null;
      const bar = stage.bar;
      const chosen = await menu(scope);
      if (chosen === "leave") return "home";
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
  stage.clear();
  sound.done();
  const next = lessons[lessons.findIndex((one) => one.id === lesson.id) + 1];
  const done = lessons.filter((one) => progress.lessons[one.id]).length;
  stage.say(lesson.id === "warm-up" ? "Warmed up" : "Lesson done", lesson.id === "warm-up" ? "Your fingers remember. On to something new." : next ? `${done} of ${lessons.length} lessons. Next: ${next.title}.` : "That was the last lesson. All your songs are waiting under Songs.");
  const chosen = await stage.choose(scope, next && lesson.id !== "warm-up" ? [{ label: "Again" }, { label: "All lessons" }, { label: "Next lesson", about: next.title, main: true }] : [{ label: "Again" }, { label: "All lessons", main: true }]);
  return chosen === 0 ? "again" : chosen === 2 && next ? { lesson: next.id } : "home";
}

/** Something from before, chosen by what you know least and what you haven't played for a while. */
export function warmUp(): Lesson | null {
  const known = Object.keys(progress.notes).filter((name) => /^[A-G][#b]?\d$/.test(name));
  const old = lessons.filter((lesson) => due(lesson.id));
  if (!old.length) return null;
  const steps: Step[] = [];
  if (known.length >= 5) steps.push({ do: "notes", pool: known.join(" "), count: 8, title: "Notes you know least", text: "The ones you missed come first." });
  else steps.push({ do: "letters", pool: "C D E F G A B", count: 8, title: "Any letter", text: "Anywhere on the piano." });
  if (progress.lessons["f-and-g"]) steps.push({ do: "chords", pool: progress.lessons["four-chords"] ? "C F G Am Em Dm" : "C F G", count: 5, title: "Some chords", text: "In any order of their keys." });
  const piece = old.filter((lesson) => lesson.song).sort((a, b) => progress.lessons[a.id].at - progress.lessons[b.id].at)[0];
  if (piece?.song) {
    const music = song(piece.song);
    const best = progress.songs[piece.song];
    const bars: [number, number] = [1, Math.min(16, music.bars.length)];
    steps.push({ do: "play", music, bars, title: music.title, text: "You played this a while ago. Once at your own pace.", view: "sheet" });
    steps.push({ do: "beat", music, bars, speed: Math.min(1, (best?.speed ?? 0.6) + (best && best.right > 0.95 ? 0.1 : 0)), title: "And with the beat", text: "As fast as last time." });
  }
  return { id: "warm-up", title: "Warm-up", about: piece ? `Notes, chords, and ${song(piece.song!).title}` : "A few notes from before", minutes: 4, steps, song: piece?.song };
}
/** After a warm-up, what came back in it is known for longer. */
export function refreshed(lesson: Lesson) {
  for (const one of lessons) if (due(one.id) && (!one.song || one.song === lesson.song)) progress.lessons[one.id] = { at: Date.now(), times: progress.lessons[one.id].times + 1 };
  save();
}
