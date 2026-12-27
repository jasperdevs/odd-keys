/** Two lessons that aren't in the course: one that is new each time, and one that brings back what you learned before. */
import { bestOf, has, type Has } from "./compose.ts";
import { neediest, timesNeeded, weakSpots, type Mind } from "./mind.ts";
import { lessons, type Lesson } from "../content/course.ts";
import { song } from "../content/songs.ts";
import { learn } from "./learn.ts";
import type { Step } from "./steps.ts";
import { progress } from "./store.ts";
import { barsTaught, notesMet, readable } from "./taught.ts";
import { drillFor, noticed, tailored } from "./tailor.ts";

export const canMake = (can: Has = has) => can("hot-cross-buns");
/** "Jumps, left hand" as somebody would say it. */
const said = (text: string) => { const pair = /^(.+) get mixed up$/.exec(text); return pair ? `telling ${pair[1]} apart` : (/^The dot|^The |^[A-Z][a-z]+ /.test(text) || text.includes(",") ? text[0].toLowerCase() + text.slice(1) : text).replace(", ", " in the "); };

/** A new lesson each time. */
export function madeForYou(mind: Mind = progress.mind, can: Has = has): Lesson {
  const score = bestOf(mind, can);
  const { weak } = noticed(mind, can);
  const steps: Step[] = [{
    do: "say", title: weak.length ? "Made for you" : "Something new to play",
    text: weak.length ? `Today: ${weak.slice(0, 2).map(said).join(", and ")}. After that you get a new piece, written for you.` : "OddKeys wrote this for you just now. The more you play, the better it knows what you need.",
  }];
  steps.push(...tailored(2, undefined, mind, can));
  const known = notesMet(can);
  if (can("read-cg") && known.length >= 5 && !steps.some((step) => step.do === "notes")) {
    const pool = neediest(mind, known.map((name) => `note:${name}`), () => ["note"]).slice(0, 5).map((item) => item.slice(5));
    steps.push({ do: "notes", pool: pool.join(" "), count: 6, once: true, title: "Read these first", text: "These are the notes you know least right now." });
  }
  const view = readable(score, can) ? "sheet" : "falling";
  // Half of the time you find the tune by ear first.
  const tune = score.notes.filter((note) => note.hand === "r").slice(0, 5);
  if (can("by-ear") && tune.length === 5 && Math.random() < 0.5) steps.push({ do: "echo", phrases: [tune.map((note) => note.name).join(" ")], once: true, title: "Listen for this", text: "This is how your piece starts. Play it back." });
  steps.push(...learn(score, { parts: [[1, score.bars.length]], intro: "This is your piece. Listen first." }).map((step) => (step.do === "learn" ? step : { ...step, view } as Step)));
  if (can("your-answer") && Math.random() < 0.4) steps.push({ do: "jam", keys: "C4 D4 E4 F4 G4", music: { left: can("f-and-g") ? "C3+E3+G3w|C3+F3+A3|B2+D3+G3|C3+E3+G3|C3+E3+G3|C3+F3+A3|B2+D3+G3|C3+E3+G3" : "C3+E3+G3w|C3+E3+G3|B2+D3+G3|B2+D3+G3|C3+E3+G3|C3+E3+G3|B2+D3+G3|C3+E3+G3", bpm: 84 }, title: "Now make up your own tune", text: "Play any keys from C to G, and end on C." });
  return { id: "for-you", title: "Made for you", about: "A new piece each time", minutes: score.bars.length > 4 ? 7 : 5, steps };
}

const DAY = 86_400_000;
/** Whole days since you last played, not counting today. */
export function away(at = Date.now()): number {
  const today = new Date(at).toLocaleDateString("sv");
  const last = progress.days.filter((day) => day !== today).sort().at(-1);
  return last ? Math.round((Date.parse(`${today}T12:00`) - Date.parse(`${last}T12:00`)) / DAY) : 0;
}

/** Everything that you learned so far, the parts you have probably forgotten first. */
export function catchUp(mind: Mind = progress.mind, can: Has = has, at = Date.now()): Lesson | null {
  const done = lessons.filter((one) => can(one.id));
  // Whoever knew some of it before has not done those lessons here.
  const here = lessons.filter((one) => progress.lessons[one.id]);
  if (done.length < 3 || !here.length) return null;
  const last = [...here].sort((a, b) => (progress.lessons[a.id]?.at ?? 0) - (progress.lessons[b.id]?.at ?? 0)).at(-1)!;
  const days = away(at);
  const steps: Step[] = [{
    do: "say", title: days > 3 ? "Welcome back" : "What you know so far",
    text: `You have done ${here.length} of ${lessons.length} lessons. The last one was ${last.title}. ${days > 13 ? "It's normal to forget some of it. You'll learn it again faster than the first time." : "Now you'll play a little of everything."}`,
  }];
  const sure = (item: string, trait: string) => timesNeeded(mind, item, [trait], at) === 1;
  if (can("all-letters")) {
    const items = neediest(mind, [..."CDEFGAB"].map((letter) => `letter:${letter}`), () => ["letter"], at).filter((item) => !sure(item, "letter")).slice(0, 5);
    if (items.length) steps.push({ do: "letters", pool: items.map((item) => item.slice(7)).join(" "), count: items.length + 1, once: true, title: "Letters", text: "Press each letter anywhere on the piano." });
  }
  if (can("fingers")) steps.push({ do: "press", hand: "r", keys: "C4/1 D4/2 E4/3 F4/4 G4/5 F4/4 E4/3 D4/2 C4/1", once: true, dark: days < 7, title: "Five fingers, right", text: "Put your thumb on middle C, and keep your wrist loose." });
  if (can("left-five")) steps.push({ do: "press", hand: "l", keys: "C3/5 D3/4 E3/3 F3/2 G3/1 F3/2 E3/3 D3/4 C3/5", once: true, dark: days < 7, title: "Five fingers, left", text: "Put your little finger on the next C to the left of middle C." });
  if (can("read-cg")) {
    const known = notesMet(can);
    const pool = neediest(mind, (known.length >= 5 ? known : ["C4", "D4", "E4", "F4", "G4"]).map((name) => `note:${name}`), () => ["note"], at).slice(0, 7).map((item) => item.slice(5));
    steps.push({ do: "notes", pool: pool.join(" "), count: 8, title: "Reading", text: "The notes you may have forgotten come first." });
  }
  if (can("beat")) steps.push({ do: "beat", anyKey: true, once: true, speed: 1, view: can("note-lengths") ? "sheet" : "falling", music: { right: can("eighths") ? "C4q C4e C4 C4q C4|C4h C4q C4e C4|C4w" : "C4q C4 C4h|C4q C4 C4 C4|C4w", bpm: 72 }, title: "The beat", text: "Press any one key, in time with the beat." });
  if (can("f-and-g")) steps.push({ do: "chords", pool: can("four-chords") ? "C F G Am Dm Em" : "C F G", count: 6, once: true, title: "Chords", text: "You can press the keys of a chord in any order." });
  for (const spot of weakSpots(mind).slice(0, 1)) { const drill = drillFor(spot, can); if (drill) steps.push(drill); }
  const piece = done.filter((one) => one.song && progress.lessons[one.id]).sort((a, b) => progress.lessons[a.id].at - progress.lessons[b.id].at).at(-1);
  if (piece?.song) {
    const music = song(piece.song);
    const bars: [number, number] = [1, Math.min(music.time[0] === 4 ? 8 : 16, barsTaught(music, can))];
    const view = readable(music, can) ? "sheet" : "falling";
    steps.push({ do: "play", music, bars, view, title: music.title, text: "Play it at your own pace." });
    if (can("beat")) steps.push({ do: "beat", music, bars, view, speed: 0.6, title: "And with the beat", text: "If you miss a note, keep going." });
  }
  return { id: "catch-up", title: "Catch me up", about: "What you learned so far, in a few minutes", minutes: Math.min(10, 2 + steps.length), steps, song: piece?.song };
}
