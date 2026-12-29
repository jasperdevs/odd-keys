/** Practice without an end: new lines to read, tunes and chords for the ear, and rhythms. Always as hard as you can do right now. */
import { el } from "./dom.ts";
import { input } from "./input.ts";
import { did } from "./goals.ts";
import { beatMode, waitMode } from "./practice.ts";
import { isGood } from "./result.ts";
import { left, moveOn, newLine, openLevels, readingLevels, right, type Ladder } from "./ladder.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { musicOf, run, went } from "./steps.ts";
import { playedToday, progress, save } from "./store.ts";
import { beatLevels, earLevels, newBeat } from "./trainers.ts";
import { lessonOf } from "../content/course.ts";
import { bonus } from "./xp.ts";

export type Kind = "reader" | "ear" | "rhythm";
interface Drill { title: string; what: string; intro: string; levels: Ladder; good: string; /** One exercise. Null means that nothing was played. */ one: (life: Scope, level: number, title: string, brief: boolean) => Promise<boolean | null> }

/** So many of them, and then a moment to rest or stop. */
const ROUND = 5;
const seen = new Set<string>();
/** Something new, unless this level has no more. */
function fresh<T>(make: () => T): T {
  let made = make();
  for (let i = 0; i < 40 && seen.has(JSON.stringify(made)); i++) made = make();
  seen.add(JSON.stringify(made));
  return made;
}
const look = "Look first, then press any key.";

export const drills: Record<Kind, Drill> = {
  reader: {
    title: "Read new music", what: "reading", intro: "Every line is new. It gets harder when you read well, and easier when you don't.", levels: readingLevels, good: "You read that well.",
    async one(life, level, title, brief) {
      const { hands: where, line } = readingLevels[level - 1];
      const score = newLine(level, seen);
      const only = left(score) ? "l" : right(score) ? "r" : "b";
      stage.say(title, line ? `${where} Take your time.` : `${where} Look at it first, then press any key.`, brief ? (line ? "" : look) : undefined);
      stage.menuKey(true);
      const part = { score, hands: only, view: "read", fingers: false } as const;
      if (line) { const outcome = await waitMode(life, { ...part, help: "stuck", plain: true }); return outcome.share >= 0.99 && !outcome.hints; }
      stage.show("sheet");
      stage.sheet.draw(score, { hands: only, fingers: false });
      stage.sheet.still();
      await stage.choose(life, [{ label: "Start", main: true }], { hidden: true });
      stage.menuKey(true);
      const outcome = await beatMode(life, { ...part, speed: 0.6 });
      return outcome.empty ? null : isGood(outcome);
    },
  },
  ear: {
    title: "Train your ear", what: "ear", intro: "Listen, then play it back or name it. Press the highest key to hear a tune again.", levels: earLevels, good: "You heard that well.",
    async one(life, level, _title, brief) {
      const step = fresh(() => earLevels[level - 1].make(Math.random));
      // After the first one everybody knows what to do, and only what is new is said.
      const short = brief && "title" in step ? { heed: step.do === "ask" ? "" : step.text } : {};
      await run((step.do === "ask" ? { ...step, ...short, quick: true } : { ...step, ...short }) as typeof step, life);
      return went.well;
    },
  },
  rhythm: {
    title: "Train your rhythm", what: "rhythm", intro: "Read it, count it in your head, then play it on any key.", levels: beatLevels, good: "Right on the beat.",
    async one(life, level, title, brief) {
      const score = musicOf(fresh(() => newBeat(level)));
      stage.say(title, "Count it in your head first. Then press any key.", brief ? look : undefined);
      stage.show("sheet");
      stage.sheet.draw(score, { hands: "r", fingers: false });
      stage.sheet.still();
      await stage.choose(life, [{ label: "Start", main: true }], { hidden: true });
      stage.menuKey(true);
      const outcome = await beatMode(life, { score, hands: "r", view: "read", fingers: false, anyKey: true, speed: 1 });
      return outcome.empty ? null : isGood(outcome);
    },
  },
};
/** How many levels your lessons have opened. */
export const openIn = (kind: Kind) => openLevels(undefined, drills[kind].levels);

/** "again" goes on after a pause, without the first screen. */
export async function drill(scope: Scope, kind: Kind, again = false): Promise<void> {
  const { title, what, intro, levels, good: praise, one } = drills[kind];
  playedToday();
  const open = openIn(kind);
  progress[kind].level = Math.min(open, Math.max(1, progress[kind].level));
  stage.clear();
  if (!again) stage.say(title, intro);
  stage.show("own", el("div", { class: "count" }, el("strong", {}, String(progress[kind].level)), el("span", {}, `your ${what} level. ${levels[progress[kind].level - 1].about}`)));
  if (!again && await stage.choose(scope, [{ label: "Back" }, { label: "Start", main: true }]) === 0) return;
  for (;;) {
    const before = progress[kind].level;
    let good = 0;
    for (let i = 0; i < ROUND; i++) {
      const { level } = progress[kind];
      const life = scope.child();
      try {
        stage.clear();
        const well = await one(life, level, `Level ${level}: ${levels[level - 1].about}`, i > 0 && level === before);
        if (well === null) { stage.clear(); stage.say(input.deaf ? "The microphone stopped" : input.cut ? "Your piano is disconnected" : "I didn't hear anything", input.deaf ? "Turn it on again at the top of the screen. Then go on." : input.cut ? "Check that it is on and connected. Then go on." : "Check that the piano is on. Then go on."); if (await stage.choose(life, [{ label: "Stop" }, { label: "Go on", main: true }], { calm: true }) === 0) return; i--; continue; }
        if (well) good++;
        progress[kind] = moveOn(progress[kind], well, open, levels[level - 1].sure);
        save();
        const up = progress[kind].level > level, down = progress[kind].level < level;
        if (up) { sound.lesson(); bonus(15); } else if (well) { sound.done(); bonus(5); }
        stage.teacher.mood(well ? "proud" : "");
        stage.tell(up ? `Up to level ${progress[kind].level}.` : down ? "A little easier now." : well ? praise : "Good. Here is another one.", well ? "good" : "");
        await life.wait(1300);
      } finally { life.end(); }
    }
    did("train");
    const { level } = progress[kind];
    const next = level === open ? levels[open] : undefined, opens = next && lessonOf(next.needs);
    stage.clear();
    stage.say(level > before ? `Level ${level} now` : `${good} of ${ROUND} went well`, opens && good >= 3 ? `The next level opens with the lesson ${opens.title}.` : "A few each day help more than many at once.");
    stage.show("own", el("div", { class: "count" }, el("strong", {}, String(level)), el("span", {}, `your ${what} level. Your best is ${progress[kind].best}`)));
    if (await stage.choose(scope, [{ label: "Stop" }, { label: "Five more", main: true }], { calm: true }) === 0) return;
  }
}
