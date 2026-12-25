/** The room where you practice one song: which part, which hand, how fast. The keys choose, so your hands stay on the piano. */
import { beatMode, lay, listen, review, waitMode } from "./practice.ts";
import type { Hands, Score } from "./score.ts";
import { Scope, Stop } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { handsOf } from "./steps.ts";
import { playedToday, progress, save } from "./store.ts";
import type { Top } from "./player.ts";

const speeds = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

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
    stage.say(score.title, message || (score.written ? "Choose with the keys. The lowest key leaves." : "Your file has no sheet music, so the notes fall. The lowest key leaves."));
    lay({ score, hands: hands[hand], from, to, fingers: true, view: "sheet" });
    stage.menuKey(true);
    stage.onMenu = () => { left = true; life.end(); };
    const about = { score, hands: hands[hand], from, to, fingers: true };
    try {
      const chosen = await stage.choose(life, [
        { label: "Part", about: part ? `Bars ${from + 1} to ${to + 1}` : "All of it" },
        { label: "Hands", about: called[hands[hand]] },
        { label: "Speed", about: `${Math.round(speeds[speed] * 100)}%` },
        { label: "Listen", main: main === 3 },
        { label: "At my pace", main: main === 4 },
        { label: "With the beat", main: main === 5 },
      ]);
      message = "";
      if (chosen === 0) part = (part + 1) % parts.length;
      else if (chosen === 1) hand = (hand + 1) % hands.length;
      else if (chosen === 2) speed = (speed + 1) % speeds.length;
      else {
        stage.clear();
        stage.menuKey(true);
        stage.say(score.title, part ? `Bars ${from + 1} to ${to + 1}` : "");
        if (chosen === 3) { await listen(life, { ...about, speed: speeds[speed] }); main = 4; }
        if (chosen === 4) {
          const outcome = await waitMode(life, { ...about, help: score.written ? "stuck" : "lit" });
          message = outcome.wrong ? `${outcome.right} of ${outcome.notes} right away.` : "No wrong key.";
          main = outcome.share > 0.9 ? 5 : 4;
        }
        if (chosen === 5) {
          const outcome = await beatMode(life, { ...about, speed: speeds[speed] });
          const { title, text } = review(outcome);
          message = `${title}. ${text}`;
          if (!part && hands[hand] === all) {
            const best = progress.songs[score.id];
            if (!best || outcome.share * speeds[speed] >= best.right * best.speed) progress.songs[score.id] = { at: Date.now(), speed: speeds[speed], right: outcome.share };
          }
          if (outcome.share >= 0.9 && speed < speeds.length - 1) { speed++; message += ` Next time at ${Math.round(speeds[speed] * 100)}%.`; }
          main = 5;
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
