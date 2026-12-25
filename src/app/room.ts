/** The room where you practice one song: which part, which hand, how fast. The keys choose, so your hands stay on the piano. */
import { barName, beatMode, lay, listen, review, waitMode } from "./practice.ts";
import { pick, type Hands, type Score } from "./score.ts";
import { Scope, Stop } from "./scope.ts";
import { count, levelOf } from "./rating.ts";
import { hardest, isGood, showResult } from "./result.ts";
import { input } from "./input.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { voice } from "./voice.ts";
import { handsOf } from "./learn.ts";
import { playedToday, progress, save } from "./store.ts";
import type { Top } from "./player.ts";

const speeds = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

/** After two good runs it gets 5% faster, after two weak ones 10% slower. */
export function nextSpeed(speed: number, row: number): { speed: number; row: number } {
  if (row >= 2) return { speed: Math.min(1, Math.round((speed + 0.05) * 20) / 20), row: 0 };
  if (row <= -2) return { speed: Math.max(0.3, Math.round((speed - 0.1) * 20) / 20), row: 0 };
  return { speed, row };
}
/** The same bars again and again, without anything to press in between. The lowest key, or not playing, ends it. */
async function loop(outer: Scope, part: Parameters<typeof beatMode>[1]): Promise<number> {
  let speed = part.speed;
  let row = 0;
  let best = speed;
  // More than this in one go only makes hands tired.
  for (let run = 0; run < 16; run++) {
    const life = outer.child();
    let stop = false;
    stage.clear();
    stage.say(`${Math.round(speed * 100)}%`, "Two good runs, and it gets faster. The lowest key ends it.", run === 0 ? `Loop, ${Math.round(speed * 100)}%. Stop playing to end it.` : row ? "" : `${Math.round(speed * 100)}%.`);
    stage.menuKey(true);
    stage.onMenu = () => { stop = true; life.end(); };
    try {
      const outcome = await beatMode(life, { ...part, speed });
      if (outcome.empty) return best;
      const good = isGood(outcome);
      if (good) { best = Math.max(best, speed); sound.done(); } else sound.over();
      row = good ? Math.max(1, row + 1) : Math.min(-1, row - 1);
      if (speed >= 1 && row >= 2) return best;
      ({ speed, row } = nextSpeed(speed, row));
      stage.tell(good ? "Good." : outcome.late > outcome.early ? "A bit late." : outcome.early > outcome.late ? "A bit early." : "Again.", good ? "good" : "");
      await voice.ready();
      await life.wait(700);
    } catch (error) {
      if (!(error instanceof Stop) || outer.ended || !stop) throw error;
      sound.quiet();
      return best;
    } finally { life.end(); }
  }
  return best;
}

export async function room(score: Score, scope: Scope, top: Top): Promise<void> {
  const size = score.time[0] === 4 ? 4 : 8;
  const parts: [number, number][] = [[0, score.bars.length - 1]];
  if (score.bars.length > size) for (let from = 0; from < score.bars.length; from += size) parts.push([from, Math.min(score.bars.length, from + size) - 1]);
  const all = handsOf(score);
  const hands: Hands[] = all === "b" ? ["b", "r", "l"] : [all];
  const called = { b: "Both", r: "Right", l: "Left" };
  let part = score.bars.length > size * 3 ? 1 : 0;
  let hand = 0;
  let speed = speeds.indexOf(progress.songs[score.id]?.speed ?? 0.6);
  if (speed < 0) speed = 2;
  let main = 4;
  let message = "";
  top.name(score.title, score.by);
  top.progress(0, 0);
  playedToday();

  for (;;) {
    const [from, to] = parts[part];
    const life = scope.child();
    let left = false;
    stage.clear();
    stage.say(score.title, message || (score.written ? "Choose with the keys. The lowest key leaves." : "Your file has no sheet music, so the notes fall. The lowest key leaves."), message);
    lay({ score, hands: hands[hand], from, to, fingers: true, view: "sheet" });
    stage.menuKey(true);
    stage.onMenu = () => { left = true; life.end(); };
    const about = { score, hands: hands[hand], from, to, fingers: true };
    try {
      const chosen = await stage.choose(life, [
        { label: part ? `Bars ${barName(score, from)} to ${barName(score, to)}` : "All of it", about: "Part" },
        { label: called[hands[hand]], about: hands[hand] === "b" ? "Hands" : "Hand" },
        { label: `${Math.round(speeds[speed] * 100)}%`, about: "Speed" },
        { label: "Listen", main: main === 3 },
        { label: "At my pace", main: main === 4 },
        { label: "Loop", about: "Gets faster" },
        { label: "With the beat", main: main === 6 },
      ], { calm: main === 6 });
      message = "";
      if (chosen === 0) part = (part + 1) % parts.length;
      else if (chosen === 1) hand = (hand + 1) % hands.length;
      else if (chosen === 2) speed = (speed + 1) % speeds.length;
      else if (!pick(score, hands[hand], from, to).length) message = `Your ${called[hands[hand]].toLowerCase()} hand has nothing to play in these bars.`;
      else {
        stage.clear();
        stage.menuKey(true);
        stage.say(score.title, part ? `Bars ${barName(score, from)} to ${barName(score, to)}` : "", "");
        if (chosen === 3) { await listen(life, { ...about, speed: speeds[speed] }); main = 4; }
        if (chosen === 4) {
          const outcome = await waitMode(life, { ...about, help: score.written ? "stuck" : "lit" });
          message = outcome.wrong ? `${outcome.right} of ${outcome.notes} right away.` : "No wrong key.";
          main = outcome.share > 0.9 ? 6 : 4;
        }
        if (chosen === 5) {
          const reached = await loop(life, { ...about, speed: speeds[speed] });
          speed = speeds.reduce((best, one, at) => (one <= reached + 0.001 ? at : best), 0);
          message = `You got to ${Math.round(reached * 100)}%.`;
          main = 6;
          stage.onMenu = () => { left = true; life.end(); };
        }
        if (chosen === 6) {
          const outcome = await beatMode(life, { ...about, speed: speeds[speed] });
          if (outcome.empty) { message = input.waiting ? "The connection to your piano was lost. OddKeys is looking for it." : "No key was pressed, so nothing was counted."; continue; }
          const { title, text } = review(outcome, score);
          if (!part && hands[hand] === all) {
            const best = progress.songs[score.id];
            if (!best || outcome.share * speeds[speed] >= best.right * best.speed) progress.songs[score.id] = { at: Date.now(), speed: speeds[speed], right: outcome.share };
          }
          const result = count(levelOf(score, hands[hand], all, speeds[speed]), outcome.share, outcome.notes);
          save();
          const next = await showResult(life, { outcome, score, from, to, speed: speeds[speed], slower: speeds[Math.max(0, speed - 1)], result, title, text });
          main = 6;
          if (next === "slower") speed = Math.max(0, speed - 1);
          if (next === "bar") {
            const bar = hardest(outcome)!;
            stage.clear();
            stage.menuKey(true);
            stage.say(`Only bar ${barName(score, bar)}`, "Slowly, until it feels easy.");
            await waitMode(life, { ...about, from: bar, to: bar, help: "stuck" });
            sound.done();
          }
          if (next === "on" && outcome.share >= 0.9 && speed < speeds.length - 1) { speed++; message = `Next time at ${Math.round(speeds[speed] * 100)}%.`; }
        }
        save();
      }
    } catch (error) {
      if (!(error instanceof Stop) || scope.ended || !left) throw error;
      sound.quiet();
      return;
    } finally { life.end(); stage.onMenu = null; }
  }
}
