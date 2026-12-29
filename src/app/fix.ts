/** Loop a part: you pick the bars, first without the beat, and then again and again, faster as soon as it goes well. */
import { slowestFor } from "./adapt.ts";
import { learning, readable } from "./taught.ts";
import { moved, movedFar, nextSpeed } from "./bits.ts";
import { el } from "./dom.ts";
import { barName, beatMode, lay, waitMode, type Part } from "./practice.ts";
import type { Hands, Score } from "./score.ts";
import { Stop, type Scope } from "./scope.ts";
import { isGood } from "./result.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { voice } from "./voice.ts";

export const named = (score: Score, from: number, to: number) => { const [a, b] = [barName(score, from), barName(score, to)]; return a === b ? `Bar ${a}` : `Bars ${a} to ${b}`; };

/** Which bars? Null when you go back. With "any" it is about what you practice and not only what is hard: as long as you like, and it moves on by its own length. */
export async function pickBars(outer: Scope, score: Score, hands: Hands, start: [number, number], any = false): Promise<[number, number] | null> {
  const last = score.bars.length - 1;
  let bars: [number, number] = [Math.min(start[0], last), Math.min(start[1], last)];
  const before = stage.onMenu;
  const life = outer.child();
  let back = false;
  stage.onMenu = () => { back = true; life.end(); };
  const draw = (aloud = `${named(score, ...bars)}.`) => {
    stage.say(named(score, ...bars), any ? "Choose what you want to practice. You can also type the bars." : "Choose the bars that are hard for you. The lowest key takes you back.", aloud);
    lay({ score, hands, from: bars[0], to: bars[1], fingers: true, view: "sheet", names: learning() && !readable(score) });
    stage.menuKey(true);
    [from.value, to.value] = [String(barName(score, bars[0])), String(barName(score, bars[1]))];
  };
  const at = (name: number, first = 0) => { for (let i = first; i <= last; i++) if (barName(score, i) >= name) return i; return last; };
  const typed = (end: 0 | 1) => {
    const value = Number((end ? to : from).value);
    if (value >= 1) bars = end ? (value < barName(score, bars[0]) ? [at(value), at(value)] : [bars[0], at(value, bars[0])]) : [at(value), Math.max(bars[1], at(value))];
    draw();
  };
  const field = (name: string, end: 0 | 1) => el("input", { type: "number", inputmode: "numeric", min: "1", max: String(barName(score, last)), "aria-label": name, onchange: () => typed(end) }) as HTMLInputElement;
  const from = field("First bar", 0), to = field("Last bar", 1);
  const row = el("div", { class: "bars" }, el("span", {}, "From bar"), from, el("span", {}, "to"), to);
  stage.text.after(row);
  try {
    for (let first = true; ; first = false) {
      stage.clear();
      draw(first && !any ? `${named(score, ...bars)}. The highest keys start.` : undefined);
      const picked = await stage.choose(life, [...(any ? [{ label: "All of it" }] : []), { label: "Earlier" }, { label: "Later" }, { label: "Shorter" }, { label: "Longer" }, { label: any ? "OK" : "Start", main: true }]) - (any ? 1 : 0), typedNow = [from.value, to.value];
      // What was typed counts, also when a piano key says OK and not the computer.
      if (picked >= 0) for (const end of [0, 1] as const) if (Number(typedNow[end]) !== barName(score, bars[end])) { (end ? to : from).value = typedNow[end]; typed(end); }
      const chosen = picked;
      if (chosen < 0) return [0, last];
      if (chosen === 4) return bars;
      const how = (["earlier", "later", "shorter", "longer"] as const)[chosen];
      bars = any ? movedFar(bars, how, last) : moved(bars, how, last);
    }
  } catch (error) { if (!(error instanceof Stop) || outer.ended || !back) throw error; return null; }
  finally { row.remove(); life.end(); stage.onMenu = before; }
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
      const why = outcome.hit < 0.8 ? "Again." : outcome.late > outcome.early ? "A bit late." : outcome.early > outcome.late ? "A bit early." : "Again.";
      stage.tell(well ? "Good." : why, well ? "good" : "");
      if (!well) voice.next(why);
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
