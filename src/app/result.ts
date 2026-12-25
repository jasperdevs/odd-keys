/** How a run with the beat went: accuracy, rating, notes, timing, and every bar. */
import { el } from "./dom.ts";
import { barName, type Outcome } from "./practice.ts";
import { signed, type Result } from "./rating.ts";
import type { Score } from "./score.ts";
import type { Scope } from "./scope.ts";
import { stage } from "./stage.ts";
import { sound } from "./sound.ts";

export type Next = "slower" | "again" | "bar" | "on";
export interface Shown { outcome: Outcome; score: Score; from: number; to: number; speed: number; slower: number; result: Result; title: string; text: string; onlyBar?: boolean; tries?: number }

/** The bar with the most trouble, if one stands out. */
export function hardest(outcome: Outcome): number | null {
  const [bar, slips] = [...outcome.bars].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
  return slips >= 2 && outcome.total.size > 1 ? bar : null;
}

export async function showResult(scope: Scope, { outcome, score, from, to, speed, slower, result, title, text: about, onlyBar = true, tries = 0 }: Shown): Promise<Next> {
  const good = outcome.share >= 0.8 && outcome.rhythm >= 0.7;
  // Three times in a row is enough for one day. More of the same only makes hands tired.
  const enough = !good && tries >= 2;
  const text = enough ? `${about} That was enough of this one for now. Go on, and come back to it tomorrow.` : about;
  const tooFast = outcome.share < 0.55 || tries === 1;
  stage.clear();
  stage.menuKey(false);
  if (good) sound.done(); else sound.over();
  const accuracy = Math.round(outcome.share * 100);
  // For the ear only what matters now: how well, one thing to change, and what comes next.
  const change = outcome.hit < 0.8 ? "" : outcome.late > outcome.early * 2 && outcome.rhythm < 0.85 ? "A bit late." : outcome.early > outcome.late * 2 && outcome.rhythm < 0.85 ? "A bit early." : "";
  stage.say(title, text, `${accuracy} percent. ${change} ${good ? "" : enough ? "Enough for now." : tooFast ? "Slower." : "Again."}`);
  stage.teacher.mood(good ? "proud" : "");
  const onTime = outcome.offs.filter((off) => Math.abs(off) <= outcome.close).length;
  const worst = onlyBar ? hardest(outcome) : null;
  const group = to - from >= 16 ? 4 : 1;
  const cells = [];
  for (let bar = from; bar <= to; bar += group) {
    let all = 0, trouble = 0;
    for (let one = bar; one < bar + group; one++) { all += outcome.total.get(one) ?? 0; trouble += outcome.bars.get(one) ?? 0; }
    const inside = worst !== null && worst >= bar && worst < bar + group;
    cells.push(el("div", { class: inside ? "worst" : "" }, el("b", {}, String(barName(score, bar))), el("span", { class: "fill" }, el("i", { style: `width:${all ? Math.max(0, 1 - trouble / all) * 100 : 100}%` }))));
  }
  stage.show("own", el("div", { class: "result" },
    el("div", { class: "accuracy" }, el("span", {}, "Accuracy"), el("strong", {}, `${accuracy}%`), el("p", {}, "Rating ", el("b", {}, `${result.rating} ${signed(result.change)}`))),
    el("div", { class: "how" },
      el("p", {}, el("b", {}, "Notes"), el("span", {}, `${outcome.right} of ${outcome.notes}${outcome.wrong ? `, and ${outcome.wrong} extra ${outcome.wrong === 1 ? "key" : "keys"}` : ""}`)),
      el("span", { class: "fill" }, el("i", { style: `width:${(outcome.right / Math.max(1, outcome.notes)) * 100}%` })),
      el("p", {}, el("b", {}, "Rhythm"), el("span", {}, `${onTime} on time, ${outcome.early} early, ${outcome.late} late`)),
      el("div", { class: "timing" }, el("em", { style: `width:${outcome.close * 100}%` }), ...outcome.offs.map((off) => el("i", { style: `left:${50 + Math.max(-1, Math.min(1, off)) * 47}%` }))),
      el("p", { class: "ends" }, el("span", {}, "early"), el("span", {}, "on the beat"), el("span", {}, "late")),
      outcome.held !== null ? el("p", {}, el("b", {}, "Length"), el("span", {}, outcome.held > 0.85 ? "Held as long as written" : `${Math.round(outcome.held * 100)}% held long enough`)) : ""),
    cells.length > 1 ? el("div", { class: "bars" }, ...cells) : ""));
  const choices: { label: string; about?: string; main?: boolean; is: Next }[] = [
    { label: "Slower", about: `${Math.round(slower * 100)}%`, main: !good && !enough && tooFast, is: "slower" },
    { label: "Again", about: `${Math.round(speed * 100)}%`, main: !good && !enough && !tooFast, is: "again" },
    ...(worst !== null ? [{ label: `Only bar ${barName(score, worst)}`, is: "bar" as const }] : []),
    { label: "Go on", main: good || enough, is: "on" },
  ];
  return choices[await stage.choose(scope, choices, { calm: true })].is;
}
