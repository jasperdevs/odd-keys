/** Runs a lesson from the first step to the last, and everything around it. */
import { forget } from "./hands.ts";
import { effort } from "./effort.ts";
import { has } from "./compose.ts";
import { barsTaught, lettersTaught, nextLesson, notesMet, readable } from "./taught.ts";
import { did } from "./goals.ts";
import { bonus, earned, party } from "./xp.ts";
import { lessons, unitOf, units, type Lesson } from "../content/course.ts";
import { weakest as weakSkill } from "./adapt.ts";
import { now } from "./clock.ts";
import { Scope, Stop } from "./scope.ts";
import type { Score } from "./score.ts";
import { song } from "../content/songs.ts";
import { cans } from "../content/cans.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { input } from "./input.ts";
import { tailored } from "./tailor.ts";
import { fresh, ran } from "./adapt.ts";
import { neediest } from "./mind.ts";
import { nextRound, recap, repair } from "./rounds.ts";
import { ENOUGH, lastTime, newPart, sittings } from "./sittings.ts";
import { learn } from "./learn.ts";
import { helpFor } from "./lost.ts";
import { goOn, forecast, run, setLevel, went, type Step } from "./steps.ts";
import { weakest, due, playedToday, progress, save, today, settings } from "./store.ts";

/** What this lesson was for, in one sentence. A song counts when its last lesson is done. */
function canNow(lesson: Lesson): string {
  if (cans[lesson.id]) return `You can now ${cans[lesson.id]}.`;
  const last = lesson.song && lessons.findLast((one) => one.song === lesson.song) === lesson;
  return last ? `You can now play ${song(lesson.song!).title}.` : "";
}
/** The notes that earlier lessons taught you to read. Playing one from falling notes is not reading it. */
export function readBefore(lesson: Lesson): Set<string> {
  const at = lessons.indexOf(lesson);
  return new Set(lessons.slice(0, Math.max(0, at)).flatMap((one) => one.steps.flatMap((step) => (step.do === "notes" ? step.pool.trim().split(/\s+/) : []))));
}

/** A song becomes its single steps, so that you can go back or skip in small pieces. */
export const stepsOf = (lesson: Lesson): Step[] => {
  const steps = lesson.steps.flatMap((step) => (step.do === "learn" ? learn(step.music, step) : [step]));
  return lesson.song || lesson.id === "warm-up" ? steps : [...steps, ...recap(steps, weakest([...readBefore(lesson)].filter((name) => progress.notes[name])))];
};
/** After this long a break does more than another round. */
const LONG = 12 * 60_000;
/** Since when you play without a break, also over several lessons. Five minutes without a key are a break. */
let rested = Date.now(), pressed = 0;
input.on("down", () => { if (Date.now() - pressed > 5 * 60_000) rested = Date.now(); pressed = Date.now(); });

export type After = "home" | "again" | { lesson: string } | "left";
export interface Top { progress(done: number, all: number): void; name(title: string, about: string): void }

/** "speed" is how fast the music goes, if it has one. */
/** Asks, and Escape gives the main answer. It must not lead out of the lesson. */
async function choose(scope: Scope, choices: Parameters<typeof stage.choose>[1], how: Parameters<typeof stage.choose>[2]): Promise<number> {
  const life = scope.child(), before = stage.onMenu;
  let on = false;
  stage.onMenu = () => { on = true; life.end(); };
  try { return await stage.choose(life, choices, how); }
  catch (error) { if (!(error instanceof Stop) || scope.ended || !on) throw error; return Math.max(0, choices.findIndex(({ main }) => main)); }
  finally { life.end(); stage.onMenu = before; }
}
export async function menu(scope: Scope, speed = 0, beat = false): Promise<"go" | "again" | "back" | "skip" | "leave" | "lost" | "speed"> {
  sound.quiet();
  stage.clear();
  // The beat can't start in the middle of a tune that you were playing, so both would be the same.
  stage.say("Paused", `Press any key under the button you want.${beat ? " The music starts again from the front." : ""}`, "Paused.");
  const all = [
    { label: "Leave", is: "leave" as const }, { label: "One step back", is: "back" as const }, ...(beat ? [] : [{ label: "This step again", is: "again" as const }]),
    ...(speed ? [{ label: "Speed", about: `${Math.round(speed * 100)}%`, is: "speed" as const }] : []),
    { label: "I'm lost", about: "Explain it", is: "lost" as const }, { label: "Skip this", is: "skip" as const }, { label: "Keep going", main: true, is: "go" as const },
  ];
  return all[await choose(scope, all, { lowest: all.length - 1 })].is;
}
const speeds = [0.5, 0.6, 0.7, 0.8, 0.9, 1];
async function pickSpeed(scope: Scope, speed: number): Promise<number> {
  stage.clear();
  stage.say("How fast?", "100% is the full speed of the song.", "How fast? Low keys are slow, high keys are fast.");
  const all = [...new Set([...speeds, speed])].sort((a, b) => a - b), near = all.indexOf(speed);
  return all[await choose(scope, all.map((one, at) => ({ label: `${Math.round(one * 100)}%`, main: at === near })), { calm: true, lowest: near })];
}

/** Steps where you play until something is done. These end with a sound. Playing with the beat has its own. */
const finishes = (step: Step) => !["say", "ask", "listen", "beat", "jam", "learn"].includes(step.do);
/** What you had for weeks and missed once comes back soon, but not as if you had never known it. */
const lapsed = (times: number) => Math.max(1, Math.floor(Math.min(times, 4) / 2));
/** Waits until the hands are quiet, so that nobody who plays on skips the next screen. */
async function settle(scope: Scope) {
  let last = now();
  const life = scope.child();
  life.onDown(() => { last = now(); });
  try { for (let i = 0; i < 40; i++) { await scope.wait(100); if (i >= 6 * settings.pace && !input.held.size && now() - last > 500 * settings.pace) break; } } finally { life.end(); }
}

/** Whoever starts further on still needs to know how to pause, what helps, and when to stop. */
const hello = () => ["The lowest key opens the menu", "When you are lost", "Stop if it hurts"].map((title) => units[0].lessons.concat(units[1].lessons).flatMap((one) => one.steps).find((step) => "title" in step && step.title === title)!);
const first = (lesson: Lesson) => progress.from > 0 && lesson.id === units[progress.from].lessons[0].id && !progress.lessons[lesson.id];
/** What you said you know already, and nobody has checked yet. The last things come first, because they need the most from before. */
const claimed = () => units.slice(0, progress.from).flatMap((unit) => unit.lessons).filter((one) => !progress.lessons[one.id] && !one.song && checkOf(stepsOf(one))).reverse();

export async function playLesson(lesson: Lesson, scope: Scope, top: Top): Promise<After> {
  forget();
  // At the end comes something that was made only for you, from what went wrong lately.
  const free = ["warm-up", "for-you", "catch-up"].includes(lesson.id);
  const mine = free ? null : tailored(1, lesson)[0];
  const own = [...(first(lesson) ? hello() : []), ...stepsOf(lesson)], steps = [...own, ...(mine ? [mine] : [])];
  const began = Date.now(), had = progress.xp;
  let reached: number | null = null;
  const cheer = (level: number | null) => { if (level) { reached = level; party(24); sound.level(); } };
  // These are different each time, so they always start from the front.
  let at = free ? 0 : progress.open[lesson.id] ?? 0;
  if (at >= steps.length) at = at > steps.length ? 0 : steps.length - 1;
  let extra: Step[] = [];
  // A new day begins with what was new on the last one.
  const paused = progress.paused[lesson.id];
  const before = at > 0 && paused && new Date(paused).toLocaleDateString("sv") !== today() ? lastTime(steps, at) : null;
  if (before) { extra = [before]; at--; }
  /** Whole minutes count at once, so that stopping in the middle loses none. */
  let since = Date.now();
  const time = () => { const minutes = Math.floor((Date.now() - since) / 60_000); if (minutes > 0) { progress.minutes += Math.min(15, minutes); since = minutes > 15 ? Date.now() : since + minutes * 60_000; } };
  const keep = () => { time(); progress.open[lesson.id] = at; if (!free) progress.shaky[lesson.id] = [...shaky]; progress.paused[lesson.id] = Date.now(); save(); };
  let resume: Step | null = null;
  /** How often you were lost in each step. */
  const confused = new Map<number, number>();
  const tally = { all: 0, well: 0 };
  // Checks that don't work yet, also after help. As long as there are some, the lesson isn't done.
  const failed = at > 0 && !free ? progress.shaky[lesson.id] : null;
  const shaky = new Set<string>(Array.isArray(failed) ? failed : []);
  // What was made only for you says nothing about the song of this lesson.
  const whole = own.findLast((step): step is Extract<Step, { do: "beat" }> => step.do === "beat" && !step.anyKey);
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
      stage.say("A good place to stop", "You remember more if you practice a little on several days. But keep going if you like.", "A good place to stop. Press low to stop, or high to go on.");
      if (await choose(scope, [{ label: "Stop for today" }, { label: "Keep going", main: true }], { calm: true }) === 0) { did("new"); return "left"; }
    }
    if (!extra.length && !resume && at > 0 && (Date.now() - rested > LONG || (fresh.tired && Date.now() - rested > LONG / 3))) {
      const tired = fresh.tired;
      rested = Date.now();
      fresh.rest();
      stage.onMenu = null;
      stage.clear();
      stage.say(tired ? "Getting tired?" : "Time for a break?", tired ? "You're missing notes that you usually get right. A break helps more now than playing on." : `Let your arms hang for a moment. If anything hurts, stop for today.${free ? "" : " OddKeys remembers where you are."}`, `${tired ? "Getting tired?" : "Time for a break?"} Low keys: stop. High keys: go on.`);
      if (await choose(scope, [{ label: "Stop here" }, { label: "Keep going", main: true }], { calm: true }) === 0) { if (free) delete progress.open[lesson.id]; return "left"; }
    }
    // After a pause only the rest is played, but the next round is the whole part again.
    const step: Step = extra[0] ?? steps[at];
    const rest: Step = resume ?? step;
    resume = null;
    let over = false;
    const life = scope.child();
    let menuOpen = false;
    let lost = false;
    let again = false;
    stage.onAgain = () => { again = true; life.end(); };
    stage.onMenu = () => { menuOpen = true; life.end(); };
    stage.onLost = () => { lost = true; life.end(); };
    stage.pedalGoesOn = lesson.id !== "pedal";
    try {
      const more = await run(rest, life);
      if (finishes(step)) { tally.all++; if (went.well) tally.well++; }
      const round = step.do === "beat" ? null : nextRound(step, went.well, extra.length ? undefined : steps[at + 1], Math.min(surely, forecast(step)));
      over = true;
      if (extra.length) extra.shift();
      if (round) extra.unshift(round);
      if (more) extra.unshift(...more);
      if ("check" in step && step.check) {
        // Knowing it on a later day, at the first try, is what counts. Otherwise it comes back tomorrow.
        const known = step.from ? progress.lessons[step.from] : undefined;
        // It was only claimed until now. From here on it comes back like everything else.
        if (step.from && !known && step.check === 1) { progress.lessons[step.from] = { at: Date.now(), times: 1 }; save(); }
        if (step.from && known && step.check === 1) { progress.lessons[step.from] = { at: Date.now(), times: went.well ? known.times + 1 : lapsed(known.times) }; save(); }
        if (went.well) shaky.delete(step.do);
        else { const help = repair(step, went.missed); extra.unshift(...help); shaky.add(step.do); }
      }
      if (!free && step.do === "beat" && whole && step.title === whole.title) { if (went.well) shaky.delete("song"); else shaky.add("song"); }
      if (!extra.length) { at++; keep(); }
      if (finishes(step)) { stage.wants = { kind: "nothing" }; stage.light([]); cheer(bonus(went.well ? 10 : 5)); sound.done(); stage.teacher.mood("proud"); await settle(life); }
    } catch (error) {
      if (!(error instanceof Stop) || scope.ended || !(menuOpen || lost || again)) throw error;
      if (again) {
        // Whoever lost the thread begins again, and what went wrong until now doesn't count.
        sound.quiet();
        if (over && !extra.length) at = Math.max(0, at - 1);
        continue;
      }
      stage.onMenu = stage.onLost = null;
      const bar = stage.bar;
      const paced = !over && rest.do === "beat" && !rest.anyKey;
      const chosen = lost ? "lost" : await menu(scope, paced ? went.speed : 0, !over && rest.do === "beat");
      if (chosen === "speed" && rest.do === "beat") {
        const speed = await pickSpeed(scope, went.speed);
        // The next songs may start faster, too.
        if (speed > went.speed) ran(1);
        resume = { ...rest, exact: true, speed, safe: undefined };
        // It stays, also for whoever starts over.
        if (extra.length) extra[0] = resume; else extra = [resume];
        keep();
        continue;
      }
      if (chosen === "lost") {
        sound.quiet();
        // It may have been over already, but was not understood.
        if (over && !extra.length) at = Math.max(0, at - 1);
        const often = (confused.get(at) ?? 0) + 1;
        confused.set(at, often);
        const root = often > 1 ? rootOf(step, lesson) : null;
        const go = root ? await goBack(scope, root, free) : "help";
        if (go === "there") { if (free) delete progress.open[lesson.id]; else keep(); return { lesson: root!.id }; }
        const help = helpFor(step, went.asked, bar, step.do === "beat" ? went.speed : 0);
        // Whoever has just seen the answer didn't remember it. So it doesn't count for this time, and comes back soon.
        if (!over && "check" in step && step.check === 1) {
          // Skipping the help is not passing the check.
          shaky.add(step.do);
          if (step.from && progress.lessons[step.from]) progress.lessons[step.from] = { at: Date.now(), times: lapsed(progress.lessons[step.from].times) };
          help[help.length - 1] = { ...step, check: 2 };
        }
        extra = [...help, ...(over ? extra : extra.slice(1))];
        keep();
        continue;
      }
      if (chosen === "leave") { if (free) delete progress.open[lesson.id]; return "left"; }
      // Skipping means the whole exercise, with all its rounds.
      if (chosen === "skip") { if (!over && "check" in step && step.check) shaky.add(step.do); const main = steps[at]; if ((extra.length || !over) && !free && main.do === "beat" && main.title === whole?.title) shaky.add("song"); if (extra.length || !over) at++; extra = []; }
      else if (chosen === "again" && over && !extra.length) at = Math.max(0, at - 1);
      else if (chosen === "back") { extra = []; at = Math.max(0, at - 1); }
      else if (chosen === "go" && !over && rest.do === "play" && "bars" in rest.music) {
        const [from, to]: [number, number] = rest.bars ?? [1, (rest.music as Score).bars.length];
        if (bar + 1 > from && bar + 1 <= to) resume = { ...rest, bars: [bar + 1, to] };
      }
      if (!resume && !over && chosen === "go") {
        resume = rest.do === "ask" && rest.other ? { ...rest, ...(went.asked === "other" ? rest.other : {}), other: undefined } : rest;
        goOn();
      }
      keep();
    } finally { life.end(); stage.onLost = stage.onAgain = null; }
  }

  top.progress(steps.length, steps.length);
  if (shaky.size && !free && !progress.lessons[lesson.id]) {
    const chosen = await notYet(scope, lesson, shaky.has("song"), own);
    if (chosen !== "on") return chosen;
  }
  delete progress.open[lesson.id];
  delete progress.shaky[lesson.id];
  delete progress.paused[lesson.id];
  delete progress.tried[lesson.id];
  const times = progress.lessons[lesson.id]?.times ?? 0;
  // Twice on one day is not the same as on two days.
  const again = times && new Date(progress.lessons[lesson.id].at).toLocaleDateString("sv") === today();
  // Whoever plays it again and doesn't know it any more gets it back tomorrow, not later than before.
  progress.lessons[lesson.id] = { at: Date.now(), times: shaky.size ? 1 : again ? times : times + 1 };
  wentWell = !tally.all || tally.well / tally.all >= 0.5;
  time();
  if (Date.now() - began < 60_000 || Date.now() - since >= 30_000) progress.minutes++;
  save();
  stage.onMenu = null;
  stage.pedalGoesOn = true;
  stage.clear();
  sound.lesson();
  did(lesson.id === "warm-up" || lesson.id === "catch-up" ? "warm" : lesson.id === "for-you" ? "train" : "new");
  const next = nextLesson(lesson.id);
  // New things bring the most, but coming back is worth something too.
  const level = bonus(times ? 25 : 50);
  party();
  const done = lessons.filter((one) => progress.lessons[one.id]).length;
  stage.say(lesson.id === "warm-up" ? "Warmed up" : "Lesson done", lesson.id === "warm-up" ? "You're ready for something new." : next ? [canNow(lesson), `${done} of ${lessons.length} lessons.`].filter(Boolean).join(" ") : "That was the last lesson. You can find all your songs under Songs.");
  stage.show("own", earned(progress.xp - had, level ?? reached));
  stage.teacher.mood("proud");
  if (lesson.id === "for-you" || lesson.id === "catch-up") {
    const more = lesson.id === "for-you";
    stage.say(more ? "You played something new" : "Caught up", more ? "The next one will be different, and it practices what went wrong in this one." : "You're ready for something new.");
    if (!more && next) {
      const which = await stage.choose(scope, [{ label: "Made for you" }, { label: "All lessons" }, { label: "Next lesson", about: next.title, main: true }], { calm: true });
      return which === 1 ? "home" : { lesson: which ? next.id : "for-you" };
    }
    const [here, there] = more ? [{ label: "All lessons" }, { label: "Another one", main: true }] : [{ label: "Made for you" }, { label: "All lessons", main: true }];
    const which = await stage.choose(scope, [here, there], { calm: true });
    return (which === 1) === more ? { lesson: "for-you" } : "home";
  }
  const chosen = await stage.choose(scope, next ? [{ label: "Again" }, { label: "All lessons" }, { label: "Next lesson", about: next.title, main: true }] : [{ label: "Again" }, { label: "All lessons", main: true }], { calm: true });
  return chosen === 0 ? "again" : chosen === 2 && next ? { lesson: next.id } : "home";
}

/** The lesson where this kind of thing was new: the first one that asks for it. Null in that lesson itself, if nothing comes before it. */
function rootOf(step: Step, lesson: Lesson): Lesson | null {
  const here = lessons.findIndex((one) => one.id === lesson.id);
  const all = here < 0 ? lessons.filter((one) => progress.lessons[one.id]) : lessons.slice(0, here);
  const asked = went.asked;
  const same = "pool" in step && asked ? all.find((one) => one.steps.some((other) => other.do === step.do && "pool" in other && other.pool.split(" ").includes(asked))) : undefined;
  // For keys, the last lesson that used the same hand.
  const hand = step.do === "press" && step.hand ? all.findLast((one) => one.steps.some((other) => other.do === "press" && other.hand === step.hand)) : undefined;
  const last = hand ?? all.at(-1);
  // The scales after it don't build on it.
  return same ?? (last && last.id !== "on-your-own" ? last : null);
}
/** Lost twice in one place: maybe something from before is missing. */
async function goBack(scope: Scope, { title }: Lesson, free: boolean): Promise<"there" | "help"> {
  stage.clear();
  stage.say("Something from before may help", `${title} comes before this. Play it again, then come back.${free ? "" : " OddKeys saves your place here."}`, `${title} comes before this, and may help. Press low to hear this again, or high to play that lesson.`);
  return await choose(scope, [{ label: "Explain it again" }, { label: "Play that lesson", about: title, main: true }], { calm: true }) === 1 ? "there" : "help";
}

/** The next lesson builds on this one, so it waits until this one is sure. You can repeat it as often as you like, and nobody sends you away. */
async function notYet(scope: Scope, lesson: Lesson, piece: boolean, steps: Step[]): Promise<"again" | "home" | "on"> {
  const tried = (progress.tried[lesson.id] ?? 0) + 1;
  progress.tried[lesson.id] = tried;
  // A song starts again where everything comes together, an exercise right before its check. Nobody has to do all of it again.
  const check = steps.findIndex((step) => "check" in step && step.check);
  const beat = steps.findLastIndex((step) => step.do === "beat");
  const from = piece ? Math.max(0, steps.slice(0, beat < 0 ? steps.length : beat).findLastIndex((step) => step.do === "play")) : Math.max(0, steps.slice(0, check).findLastIndex((step) => !["say", "listen", "jam", "ask"].includes(step.do)));
  progress.open[lesson.id] = from;
  delete progress.shaky[lesson.id];
  progress.paused[lesson.id] = Date.now();
  save();
  stage.onMenu = null;
  stage.clear();
  const [title, text] = tried < 2 ? ["Nearly there", "You don't know all of this yet, and that's normal. The next lesson builds on it, so practice it again."]
    : tried < 4 ? ["Getting closer", "Practice it as often as you like. You can also go on, and it comes back in your warm-ups."]
    : ["You can go on now", "You gave this a lot of time. It comes back in your warm-ups. Or practice it again, as often as you like."];
  const main = tried < 4 ? 2 : 0;
  stage.say(title, text, `${title}. Low keys: go on. Middle: all lessons. High keys: practice it again.`);
  const chosen = await stage.choose(scope, ["Go on anyway", "All lessons", "Practice it again"].map((label, at) => ({ label, main: at === main })), { calm: true });
  return (["on", "home", "again"] as const)[chosen];
}

/** The one question that says most about a lesson. Notes on the page come before patterns for the fingers. */
const checkOf = (steps: Step[]) => ["notes", "chords", "letters", "lines", "sort", "press"].map((kind) => steps.find((step) => step.do === kind && "check" in step && step.check)).find(Boolean);

/** The first few of these. If all cards of one are in another, the second one waits for another day, because it would ask the same twice. */
function varied<T extends { check?: Step }>(all: T[], most: number): T[] {
  const cards = ({ check }: T) => (check && (check.do === "notes" || check.do === "letters" || check.do === "chords") ? check.pool.trim().split(/\s+/).map((one) => `${check.do}:${one}`) : []);
  const inside = (one: T, other: T) => { const mine = cards(one), its = new Set(cards(other)); return mine.length > 0 && mine.every((card) => its.has(card)); };
  const out: T[] = [];
  for (const one of all) {
    if (out.length >= most) break;
    if (!out.some((other) => inside(one, other) || inside(other, one))) out.push(one);
  }
  return out;
}
/** Something from before, chosen by what you know least and what you haven't played for a while. */
export function warmUp(): Lesson | null {
  const known = notesMet(), letters = [...lettersTaught()];
  const old = lessons.filter((lesson) => due(lesson.id));
  // Once a day is enough, and catching up is a warm-up, too.
  const last = Math.max(progress.lessons["warm-up"]?.at ?? 0, progress.lessons["catch-up"]?.at ?? 0);
  const unsure = Object.keys(progress.lessons).length ? claimed().slice(0, 2) : [];
  if (!(old.length || unsure.length) || (last && new Date(last).toLocaleDateString("sv") === today())) return null;
  const steps: Step[] = [];
  // One thought about the body each day, before the hands are busy.
  const [title, text] = [["Feet flat, shoulders down", "Breathe out once before you start."], ["Loose wrists", "Keep them about level with your hands."], ["Is your bench right?", "Your elbows should be level with the keys, or a little higher."], ["Once it sounds, stop pressing", "You need very little force to hold a key down."], ["Let your jaw go loose", "Relax your shoulders too. It's easy to tense them without noticing."], ["Shake out your hands", "Let both arms hang, then bring that same loose hand to the keys."], ["Look up now and then", "Feel for the black keys, and find your place without looking down."], ["Does anything hurt?", "Then rest today. Playing through pain never helps."]][new Date().getDate() % 8];
  steps.push({ do: "say", title, text });
  // What was learned on the last days comes first, without help. One right answer on a new day is worth more than many on the same one.
  // After a long break there are more than fit in one day. Then the newest ones come first, because they fade fastest.
  const back = varied(old.filter((lesson) => !lesson.song).sort((a, b) => progress.lessons[a.id].times - progress.lessons[b.id].times || progress.lessons[b.id].at - progress.lessons[a.id].at)
    .map((lesson) => ({ lesson, check: checkOf(stepsOf(lesson)) })).filter(({ check }) => check), effort().back - unsure.length);
  for (const lesson of unsure) { const check = checkOf(stepsOf(lesson)); steps.push({ ...check, from: lesson.id, title: "Do you know this?", text: check?.do === "press" ? check.text : `You started after ${lesson.title}. This is a quick check, without help.` } as Step); }
  for (const { lesson, check } of back) steps.push({ ...check, from: lesson.id, title: "Still know it?", text: check!.do === "press" ? check!.text : `You learned this in the lesson ${lesson.title}. Try it without help first.` } as Step);
  const weak = weakSkill();
  if (weak === "timing" && has("beat")) steps.push({ do: "beat", anyKey: true, speed: 1, view: has("whole-notes") ? "sheet" : "falling", music: { right: progress.lessons.eighths ? "C4q C4e C4 C4q C4|C4e C4 C4 C4 C4h|C4q C4 C4e C4 C4q|C4w" : "C4q C4 C4h|C4h C4q C4|C4q C4 C4 C4|C4w", bpm: 70 }, title: "First, only the beat", text: "Lately your notes were often early or late. Any key will do." });
  steps.push(...tailored(2));
  if (known.length >= 5) steps.push({ do: "notes", pool: neediest(progress.mind, known.map((name) => `note:${name}`), () => ["note"]).slice(0, 8).map((item) => item.slice(5)).join(" "), count: 8, once: true, title: "Notes you know least", text: weak === "reading" ? "Reading is what slows you down most right now." : "The ones you missed come first." });
  else if (letters.length >= 3) steps.push({ do: "letters", pool: letters.join(" "), count: 8, title: "Any letter", text: "Press each letter anywhere on the piano." });
  if (progress.lessons["f-and-g"]) steps.push({ do: "chords", pool: progress.lessons["four-chords"] ? "C F G Am Em Dm" : "C F G", count: 5, title: "Some chords", text: "You can press the keys of a chord in any order." });
  // Touch, pedal, rhythms, and finger patterns would never come back otherwise.
  const skill = old.filter((lesson) => !lesson.song && !back.some((one) => one.lesson === lesson) && lesson.steps.some((step) => ["touch", "force", "pedal", "echo", "press", "beat"].includes(step.do))).sort((a, b) => progress.lessons[a.id].at - progress.lessons[b.id].at)[0];
  const moves = skill && [...skill.steps].reverse().find((step) => ["touch", "force", "pedal", "echo", "press", "beat"].includes(step.do));
  if (moves && moves.do !== "learn") steps.push({ ...moves, once: true, ...(moves.do === "press" ? { dark: true } : {}), title: skill.title } as Step);
  const piece = old.filter((lesson) => lesson.song).sort((a, b) => progress.lessons[a.id].at - progress.lessons[b.id].at)[0];
  if (piece?.song) {
    const music = song(piece.song);
    const best = progress.songs[piece.song];
    const view = readable(music) ? "sheet" : "falling", last = barsTaught(music), whole = last >= music.bars.length;
    const bars: [number, number] = [1, Math.min(16, last)];
    const hand = weak === "left" ? "l" : weak === "right" ? "r" : null;
    if (hand && music.notes.some((note) => note.hand === hand) && music.notes.some((note) => note.hand !== hand)) steps.push({ do: "beat", music, bars, hands: hand, speed: 0.6, view, title: `Only the ${hand === "l" ? "left" : "right"} hand`, text: "This hand missed more notes lately. OddKeys plays the other one." });
    steps.push({ do: "play", music, bars, title: music.title, text: "You played this a while ago. Play it once at your own pace.", view });
    // One day the right hand, one day the left.
    const scale = new Date().getDate() % 2 || !progress.lessons["c-scale-left"] ? { right: "C4q/1 D4/2 E4/3 F4/1|G4/2 A4/3 B4/4 C5/5|C5/5 B4/4 A4/3 G4/2|F4/1 E4/3 D4/2 C4/1" } : { left: "C3q/5 D3/4 E3/3 F3/2|G3/1 A3/3 B3/2 C4/1|C4/1 B3/2 A3/3 G3/1|F3/2 E3/3 D3/4 C3/5" };
    if (progress.lessons["c-scale"]) steps.push({ do: "beat", music: { ...scale, bpm: 100 }, speed: 0.7, view: "sheet", title: "One scale", text: "Play it evenly and softly." });
    if (has("beat")) steps.push({ do: "beat", music, ...(whole ? {} : { bars: [1, last] as [number, number] }), view, exact: !!best, once: true, speed: Math.min(1, (best?.speed ?? 0.6) + (best && best.right > 0.9 ? 0.1 : 0)), title: "And with the beat", text: whole ? "Play the whole piece this time." : "Play all the bars you've learned so far." });
  }
  if (steps.length < 2) return null;
  return { id: "warm-up", title: "Warm-up", about: piece ? `What you learned lately, and ${song(piece.song!).title}` : "What you learned lately", minutes: 4 + back.length, steps, song: piece?.song, back: skill && [skill.id] };
}
/** Whether the last lesson went well enough to wait longer for its next turn. */
let wentWell = true;
/** After a warm-up, what came back in it is known for longer. If it went badly, it comes back tomorrow. */
export function refreshed(lesson: Lesson) {
  const practiced = new Set(lesson.steps.map((step) => step.do));
  // The cards that really came. A lesson that wasn't asked about stays due, so that it gets its turn on another day.
  const cards = new Set(lesson.steps.flatMap((step) => ("pool" in step ? step.pool.trim().split(/\s+/).map((item) => `${step.do}:${item}`) : [])));
  const asked = (check: Step) => "pool" in check && check.do !== "lines" && check.pool.trim().split(/\s+/).every((item) => cards.has(`${check.do}:${item}`));
  const covered = (one: Lesson): boolean => {
    if (lesson.back?.includes(one.id)) return true;
    if (one.song) return one.song === lesson.song;
    const check = checkOf(stepsOf(one));
    return check ? asked(check) : one.steps.every((step) => step.do === "say" || step.do === "ask" || practiced.has(step.do)) && !one.steps.some((step) => step.do === "beat");
  };
  for (const one of lessons) if (due(one.id) && covered(one)) progress.lessons[one.id] = { at: Date.now(), times: wentWell ? progress.lessons[one.id].times + 1 : 1 };
  save();
}
