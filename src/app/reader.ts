/** Read new music: short lines that nobody has seen before, as hard as you can read right now. It goes on for as long as you like. */
import { el } from "./dom.ts";
import { beatMode, waitMode } from "./practice.ts";
import { isGood } from "./result.ts";
import { left, moveOn, newLine, openLevels, readingLevels, right } from "./ladder.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { playedToday, progress, save } from "./store.ts";
import { lessonOf } from "../content/course.ts";
import { bonus } from "./xp.ts";

/** So many lines, and then a moment to rest or stop. */
const ROUND = 5;
export async function reading(scope: Scope): Promise<void> {
  playedToday();
  const seen = new Set<string>();
  const open = openLevels();
  progress.reader.level = Math.min(open, Math.max(1, progress.reader.level));
  const first = readingLevels[progress.reader.level - 1];
  stage.clear();
  stage.say("Read new music", "Every line is new. It gets harder when you read well, and easier when you don't.");
  stage.show("own", el("div", { class: "count" }, el("strong", {}, String(progress.reader.level)), el("span", {}, `your reading level. ${first.about}`)));
  if (await stage.choose(scope, [{ label: "Back" }, { label: "Start", main: true }]) === 0) return;
  for (;;) {
    const before = progress.reader.level;
    let good = 0;
    for (let i = 0; i < ROUND; i++) {
      const { level } = progress.reader;
      const { hands: where, line, about } = readingLevels[level - 1];
      const score = newLine(level, seen);
      const only = left(score) ? "l" : right(score) ? "r" : "b";
      const life = scope.child();
      let well = false;
      try {
        stage.clear();
        stage.say(`Level ${level}: ${about}`, line ? `${where} No hurry.` : `${where} Look it over first. Then press any key.`, i && level === before ? (line ? "" : "Look first, then press any key.") : undefined);
        stage.menuKey(true);
        const part = { score, hands: only, view: "sheet", fingers: false } as const;
        if (line) {
          const outcome = await waitMode(life, { ...part, help: "stuck", plain: true });
          well = outcome.share >= 0.99 && !outcome.hints;
        } else {
          stage.show("sheet");
          stage.sheet.draw(score, { hands: only, fingers: false });
          stage.sheet.still();
          await stage.choose(life, [{ label: "Start", main: true }], { hidden: true });
          stage.menuKey(true);
          const outcome = await beatMode(life, { ...part, speed: 0.6 });
          if (outcome.empty) { stage.clear(); stage.say("I heard nothing", "Is the piano on? Then go on."); if (await stage.choose(life, [{ label: "Stop" }, { label: "Go on", main: true }], { calm: true }) === 0) return; i--; continue; }
          well = isGood(outcome);
        }
        if (well) good++;
        progress.reader = moveOn(progress.reader, well, open);
        save();
        const up = progress.reader.level > level, down = progress.reader.level < level;
        if (up) { sound.lesson(); bonus(15); } else if (well) { sound.done(); bonus(5); }
        stage.teacher.mood(well ? "proud" : "");
        stage.tell(up ? `Up to level ${progress.reader.level}.` : down ? "A little easier now." : well ? "Read well." : "Good. Here is another one.", well ? "good" : "");
        await life.wait(1300);
      } finally { life.end(); }
    }
    const { level } = progress.reader;
    const next = level === open ? readingLevels[open] : undefined, opens = next && lessonOf(next.needs);
    stage.clear();
    stage.say(level > before ? `Level ${level} now` : `${good} of ${ROUND} read well`, opens && good >= 3 ? `The next level opens with the lesson ${opens.title}.` : "A few lines each day do more than many at once.");
    stage.show("own", el("div", { class: "count" }, el("strong", {}, String(level)), el("span", {}, `your reading level. Your best is ${progress.reader.best}`)));
    if (await stage.choose(scope, [{ label: "Stop" }, { label: "Five more", main: true }], { calm: true }) === 0) return;
  }
}
