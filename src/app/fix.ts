/** Loop a part: you pick the bars, first without the beat, and then again and again, faster as soon as it goes well. */
import { slowestFor } from "./adapt.ts";
import { learning, readable } from "./taught.ts";
import { moved, nextSpeed } from "./bits.ts";
import { barName, beatMode, lay, waitMode, type Part } from "./practice.ts";
import type { Hands, Score } from "./score.ts";
import { Stop, type Scope } from "./scope.ts";
import { isGood } from "./result.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { voice } from "./voice.ts";

export const named = (score: Score, from: number, to: number) => { const [a, b] = [barName(score, from), barName(score, to)]; return a === b ? `Bar ${a}` : `Bars ${a} to ${b}`; };

/** Which bars? Null when you go back. */
export async function pickBars(outer: Scope, score: Score, hands: Hands, start: [number, number]): Promise<[number, number] | null> {
  const last = score.bars.length - 1;
  let bars: [number, number] = [Math.min(start[0], last), Math.min(start[1], last)];
  const before = stage.onMenu;
  const life = outer.child();
  let back = false;
  stage.onMenu = () => { back = true; life.end(); };
  try {
    for (let first = true; ; first = false) {
      stage.clear();
      stage.say(named(score, ...bars), "Choose the bars that are hard for you. The lowest key takes you back.", first ? `${named(score, ...bars)}. The highest keys start.` : `${named(score, ...bars)}.`);
      lay({ score, hands, from: bars[0], to: bars[1], fingers: true, view: "sheet", names: learning() && !readable(score) });
      stage.menuKey(true);
      const chosen = await stage.choose(life, [{ label: "Earlier" }, { label: "Later" }, { label: "Shorter" }, { label: "Longer" }, { label: "Start", main: true }]);
      if (chosen === 4) return bars;
      bars = moved(bars, (["earlier", "later", "shorter", "longer"] as const)[chosen], last);
    }
  } catch (error) { if (!(error instanceof Stop) || outer.ended || !back) throw error; return null; }
  finally { life.end(); stage.onMenu = before; }
}

export interface Fixing extends Part { speed: number; /** Done when this went well twice. */ goal?: number; runs?: number; /** In a lesson the lowest key opens the menu as always. */ inLesson?: boolean }
/** The same bars again and again, without anything to press in between. The lowest key, or not playing, ends it. Returns the fastest speed that went well, or 0. */
export async function fixBars(outer: Scope, { goal = 1, runs = 16, inLesson = false, ...part }: Fixing): Promise<number> {
  const { score } = part, from = part.from ?? 0, to = part.to ?? score.bars.length - 1;
  // Slower than this the beat doesn't help any more.
  const floor = slowestFor(score, part.speed, 50);
  let speed = part.speed;
  let row = 0;
  let best = 0;
  let stop = false;
  /** One turn, that the lowest key can end. */
  const turn = async <T>(what: (life: Scope) => Promise<T>): Promise<T | null> => {
    const life = outer.child();
    if (!inLesson) stage.onMenu = () => { stop = true; life.end(); };
    try { return await what(life); }
    catch (error) { if (!(error instanceof Stop) || outer.ended || !stop) throw error; sound.quiet(); return null; }
    finally { life.end(); }
  };
  const calmly = (text: string) => turn(async (life) => {
    stage.clear();
    stage.say(named(score, from, to), text, text);
    stage.menuKey(true);
    await waitMode(life, { ...part, help: "stuck" });
    sound.done();
    await life.wait(500);
    return true;
  });
  if (!await calmly("First without the beat. OddKeys waits for you.")) return best;
  // More than this in one go only makes hands tired.
  for (let run = 0; run < runs; run++) {
    const good = await turn(async (life) => {
      stage.clear();
      stage.say(`${Math.round(speed * 100)}%`, `After ${inLesson ? "a good run" : "two good runs"} it gets faster. Press the lowest key to ${inLesson ? "pause" : "stop"}.`, run === 0 ? `Now with the beat, ${Math.round(speed * 100)}%. It repeats. Stop playing to end it.` : row ? "" : `${Math.round(speed * 100)}%.`);
      stage.menuKey(true);
      const outcome = await beatMode(life, { ...part, speed });
      if (outcome.empty) return null;
      const well = isGood(outcome);
      if (well) sound.done(); else sound.over();
      stage.tell(well ? "Good." : outcome.hit < 0.8 ? "Again." : outcome.late > outcome.early ? "A bit late." : outcome.early > outcome.late ? "A bit early." : "Again.", well ? "good" : "");
      await voice.ready();
      await life.wait(700);
      return well;
    });
    if (good === null) return best;
    if (good) best = Math.max(best, speed);
    row = good ? Math.max(1, row + 1) : Math.min(-1, row - 1);
    if (speed >= goal && row >= 2) return best;
    // The hands need the way first.
    if (row <= -2 && speed <= floor + 0.001 && !await calmly("Play it once without the beat, with a relaxed hand.")) return best;
    // In a lesson there are only a few runs, and two good ones at the last speed show enough.
    ({ speed, row } = nextSpeed(speed, inLesson && good && speed < goal ? 2 : row));
    speed = Math.max(floor, Math.min(speed, Math.max(goal, part.speed)));
  }
  return best;
}
