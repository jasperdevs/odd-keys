/** What the finished lessons have taught. Everything that OddKeys writes by itself asks here first,
    so that a warm-up never brings a note, a sign, or a song part that nobody has explained yet. */
import { lessons, units, type Lesson } from "../content/course.ts";
import { has, type Has } from "./compose.ts";
import { midiOf, type Score } from "./score.ts";
import { progress } from "./store.ts";

const words = (text: string) => text.trim().split(/\s+/);
/** Notes that you can read: they were asked on the page in a lesson that you finished. Playing a falling note is not reading it. */
export function notesTaught(can: Has = has): Set<string> {
  return new Set(lessons.filter((one) => can(one.id)).flatMap((one) => one.steps.flatMap((step) => (step.do === "notes" ? words(step.pool) : []))));
}
/** The same, but only those that you have met yourself. */
export const notesMet = (can: Has = has) => { const taught = notesTaught(can); return Object.keys(progress.notes).filter((name) => taught.has(name)); };
/** The letters whose keys you can find. */
export function lettersTaught(can: Has = has): Set<string> {
  return new Set(lessons.filter((one) => can(one.id)).flatMap((one) => one.steps.flatMap((step) => (step.do === "letters" ? words(step.pool) : step.do === "find" && step.letter ? [step.letter] : []))));
}
/** Whether this piece may stand on the page, or falls as blocks. The first tune is only for the black keys, and no lesson ever shows it on the page. */
export const readable = (score: Score, can: Has = has) => can("read-skips")
  && score.id !== "buns-black"
  && (can("bass-lines") || !score.notes.some((note) => note.hand === "l"))
  && (can("black-notes") || !score.notes.some((note) => /[#b]/.test(note.name)));
/** Somebody without any lessons only came to play, and sees everything. */
export const learning = () => !!progress.from || Object.keys(progress.lessons).length > 0;

/** How far a song goes in the lessons that you finished. Some songs take two or three lessons. */
export function barsTaught(music: Score, can: Has = has): number {
  let most = 0;
  for (const lesson of lessons) if (can(lesson.id)) for (const step of lesson.steps) {
    if (!("music" in step) || step.music !== music || step.do === "listen") continue;
    most = Math.max(most, step.do === "learn" ? (step.parts ? Math.max(...step.parts.map(([, to]) => to)) : music.bars.length) : "bars" in step && step.bars ? step.bars[1] : music.bars.length);
  }
  return most || music.bars.length;
}

/** The parts that you didn't skip as somebody who had played before. */
const course = () => units.slice(progress.from).flatMap((unit) => unit.lessons);
/** The next lesson: the first one that isn't done, from the start of the course or after the lesson that just ended. */
export function nextLesson(after?: string): Lesson | null {
  const all = course(), open = all.filter((one) => !progress.lessons[one.id] && one.id !== after);
  const at = after ? all.findIndex((one) => one.id === after) : -1;
  return (at < 0 ? undefined : open.find((one) => all.indexOf(one) > at)) ?? open[0] ?? null;
}
/** Whether you are further than this lesson already: it was added later, or you went past it. */
export const jumped = (lesson: Lesson) => { const all = course(); return all.slice(all.indexOf(lesson) + 1).some((one) => progress.lessons[one.id]); };

/** Two notes that get mixed up, as letters for somebody who can't read them yet. Null if that asks something new, too. */
export function asLetters(names: string[], can: Has = has): string[] | null {
  const letters = [...new Set(names.map((name) => name.replace(/\d$/, "")))], taught = lettersTaught(can);
  return letters.length === names.length && letters.every((one) => taught.has(one)) && names.every((name) => midiOf(name)) ? letters : null;
}
