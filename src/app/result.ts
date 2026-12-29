/** How a run with the beat went: accuracy, rating, notes, timing, and every bar. */
import { effort } from "./effort.ts";
import { el, svg } from "./dom.ts";
import { hardest, type Outcome } from "./practice.ts";
import { signed, type Result } from "./rating.ts";
import { barName, type Score } from "./score.ts";
import type { Scope } from "./scope.ts";
import { stage } from "./stage.ts";
import { sound } from "./sound.ts";

export type Next = "slower" | "faster" | "again" | "bar" | "on";
export { hardest };
export interface Shown { outcome: Outcome; score: Score; from: number; to: number; speed: number; slower: number; /** The next higher speed, if there is one. */ faster?: number; /** Where it goes on if this faster try went wrong. */ safe?: number; result: Result; title: string; text: string; onlyBar?: boolean; tries?: number; goods?: number; need?: number; /** Plays back what you played, and then how it goes. */ hear?: () => Promise<void> }
export const isGood = (outcome: Outcome) => outcome.share >= effort().notes && outcome.rhythm >= effort().rhythm;

/** Fills up to how much was right. */
const ring = () => svg('<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" pathLength="100"/><circle cx="60" cy="60" r="54" pathLength="100"/></svg>');

export async function showResult(scope: Scope, { outcome, score, from, to, speed, slower, faster, safe, result, title, text: about, onlyBar = true, tries = 0, goods = 0, need = 1, hear }: Shown, seen = false): Promise<Next> {
  const good = isGood(outcome);
  // At the lowest speed there is nothing slower to choose.
  const canSlow = slower < speed - 0.001;
  // Once can be luck. The second time shows that it stays.
  const done = good && goods + 1 >= need;
  // After three times nobody has to stay. Whoever wants to can go on repeating.
  const enough = !done && (good ? tries > need : tries - goods >= 2);
  // Slow is for getting it right. Once it is right, slower than you can only makes it dull.
  const ready = good && faster !== undefined && outcome.share >= 0.9, back = !good && safe !== undefined;
  const push = ready && !done && !enough && outcome.share >= 0.95;
  // Slower helps to find the keys. It doesn't help the beat, which is harder to feel then.
  const missing = outcome.hit < 0.8;
  const text = back ? `${about} That was a bit too fast. Back to ${Math.round(safe * 100)}%.` : push ? `${about} Now a bit faster.` : enough ? `${about} Do it again as often as you like, or go on.` : !good && missing && canSlow && tries - goods >= 1 ? `${about} Try it slower, with a relaxed hand.` : good && !done ? `${about} Play it one more time to be sure.` : about;
  const tooFast = canSlow && !back && !outcome.why?.place && missing && (outcome.share < 0.55 || tries - goods === 1);
  stage.clear();
  stage.menuKey(false);
  if (!seen) { if (good) sound.done(); else sound.over(); }
  const accuracy = Math.round(outcome.share * 100);
  // For the ear only what matters now: how well, one thing to change, and what comes next.
  const change = outcome.why ? outcome.why.text : outcome.held !== null && outcome.held < 0.6 && outcome.hit >= 0.9 && outcome.rhythm >= 0.7 ? "Hold each key longer." : outcome.hit < 0.8 ? "" : outcome.late > outcome.early * 2 && outcome.rhythm < 0.85 ? "A bit late." : outcome.early > outcome.late * 2 && outcome.rhythm < 0.85 ? "A bit early." : "";
  stage.say(title, text, seen ? "Did you hear the difference?" : `${accuracy} percent. ${change} ${done ? "Good." : push ? "A bit faster." : good && !enough ? "Good. Once more." : enough ? "Again, or go on." : tooFast ? "Slower." : "Again."}`);
  stage.teacher.mood(good ? "proud" : "");
  const onTime = outcome.offs.filter((off) => Math.abs(off) <= outcome.close).length;
  const worst = onlyBar ? hardest(outcome) : null;
  const group = to - from >= 16 ? 4 : 1;
  const cells = [];
  for (let bar = from; bar <= to; bar += group) {
    let all = 0, trouble = 0;
    for (let one = bar; one < bar + group; one++) { all += outcome.total.get(one) ?? 0; trouble += outcome.bars.get(one) ?? 0; }
    const inside = worst !== null && worst >= bar && worst < bar + group;
    cells.push(el("div", { class: inside ? "worst" : "", style: `--turn:${cells.length}` }, el("b", {}, String(barName(score, bar))), el("span", { class: "fill" }, el("i", { style: `width:${all ? Math.max(0, 1 - trouble / all) * 100 : 100}%` }))));
  }
  stage.show("own", el("div", { class: "result" },
    el("div", { class: "accuracy" }, el("div", { class: `ring${good ? " good" : ""}`, style: `--share:${accuracy}` }, ring(), el("span", {}, "Accuracy"), el("strong", {}, `${accuracy}%`)), // A rating that fell helps nobody here. It stands on the page "You".
      result.change > 0 ? el("p", {}, "Rating ", el("b", {}, `${result.rating} ${signed(result.change)}`)) : ""),
    el("div", { class: "how" },
      el("p", {}, el("b", {}, "Notes"), el("span", {}, `${outcome.right} of ${outcome.notes}${outcome.wrong ? `, and ${outcome.wrong} extra ${outcome.wrong === 1 ? "key" : "keys"}` : ""}`)),
      el("span", { class: "fill" }, el("i", { style: `width:${(outcome.right / Math.max(1, outcome.notes)) * 100}%` })),
      // Rhythm and length only show up when there is something to do about them.
      ...(outcome.rhythm >= 0.85 ? [] : [el("p", {}, el("b", {}, "Rhythm"), el("span", {}, `${onTime} on time, ${outcome.early} early, ${outcome.late} late`)),
      el("div", { class: "timing" }, el("em", { style: `width:${outcome.close * 100}%` }), ...outcome.offs.map((off) => el("i", { style: `left:${50 + Math.max(-1, Math.min(1, off)) * 47}%` }))),
      el("p", { class: "ends" }, el("span", {}, "early"), el("span", {}, "on the beat"), el("span", {}, "late"))]),
      outcome.held !== null && outcome.held <= 0.85 ? el("p", {}, el("b", {}, "Length"), el("span", {}, `${Math.round(outcome.held * 100)}% held long enough`)) : ""),
    ...(cells.length > 1 ? [el("h2", {}, "Bar by bar"), el("div", { class: "bars" }, ...cells)] : [])));
  // Always at the same place: hear it on the far left, then back a step, the same again, and on to the right.
  const slow = !good && !enough && tooFast;
  const choices: { label: string; about?: string; main?: boolean; is: Next | "hear" }[] = [
    ...(hear && outcome.take && outcome.take.keys.length > 3 ? [{ label: "Hear yourself", about: "And how it should sound", is: "hear" as const }] : []),
    ...[worst !== null && !slow ? { label: `Fix bar ${barName(score, worst)}`, is: "bar" as const } : canSlow ? { label: "Slower", about: `${Math.round(slower * 100)}%`, main: slow, is: "slower" as const } : null].filter((one) => one !== null),
    { label: "Again", about: `${Math.round((back ? safe : speed) * 100)}%`, main: !push && !done && !enough && (good || !tooFast), is: "again" },
    // Whoever wants to go faster may, however it went. After a try that was too fast, that speed is still there.
    ...(faster !== undefined || back ? [{ label: "Faster", about: `${Math.round((back ? speed : faster!) * 100)}%`, main: push, is: "faster" as const }] : []),
    { label: "Go on", main: done || enough, is: "on" },
  ];
  const { is } = choices[await stage.choose(scope, choices, { calm: true, read: 5 })];
  if (is !== "hear") return is;
  await hear!();
  return showResult(scope, { outcome, score, from, to, speed, slower, faster, safe, result, title, text: about, onlyBar, tries, goods, need, hear }, true);
}
