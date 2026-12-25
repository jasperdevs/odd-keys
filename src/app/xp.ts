/** Points for everything you do right, and levels. They only ever grow: a mistake costs nothing. */
import { calm, el } from "./dom.ts";
import { levelAt, reach, share } from "./levels.ts";
import { progress, save } from "./store.ts";

const number = el("b"), fill = el("i"), plus = el("em", { "aria-hidden": "true" });
/** Stands at the top of every page. */
export const badge = el("a", { class: "xp", href: "#you", title: "Your level" }, number, el("span", { class: "xp-bar" }, fill), plus);
let shown = 0;
export function paint() {
  const level = levelAt(progress.xp);
  number.textContent = `Level ${level}`;
  badge.setAttribute("aria-label", `Level ${level}, ${progress.xp} XP`);
  fill.style.width = `${share(progress.xp) * 100}%`;
  shown ||= level;
}
/** One for each right key. It is saved together with the next bonus, not with every key. */
export function key() { progress.xp++; paint(); }

/** More at once. Returns the new level, if there is one. */
export function bonus(points: number): number | null {
  progress.xp += points;
  save();
  paint();
  plus.textContent = `+${points}`;
  plus.classList.remove("up");
  void plus.offsetWidth;
  plus.classList.add("up");
  const level = levelAt(progress.xp);
  if (level <= shown) return null;
  shown = level;
  return level;
}
/** After another tab or a copy brought more. */
export function follow() { shown = levelAt(progress.xp); paint(); }

/** A flash around the screen, so that the corner of your eye sees it while you look at the keys. */
const edge = el("div", { class: "edge", "aria-hidden": "true" });
document.body.append(edge);
export function flash(right: boolean) {
  edge.className = "edge";
  void edge.offsetWidth;
  edge.classList.add(right ? "right" : "wrong");
}

/** Piano keys in all colors fly up and fall down again. */
export function party(pieces = 36) {
  if (calm()) return;
  const all = el("div", { class: "party", "aria-hidden": "true" }, ...Array.from({ length: pieces }, (_, i) => {
    const angle = Math.PI * (1.12 + (0.76 * i) / pieces) + (Math.random() - 0.5) * 0.2, far = 26 + Math.random() * 34;
    return el("i", { style: `--x:${(Math.cos(angle) * far * 1.25).toFixed(1)}vw;--y:${(Math.sin(angle) * far).toFixed(1)}vh;--turn:${Math.round((Math.random() - 0.5) * 900)}deg;--color:var(--party-${i % 5});animation-delay:${Math.round(Math.random() * 120)}ms` });
  }));
  document.body.append(all);
  setTimeout(() => all.remove(), 2400);
}

/** What a lesson brought: the points, and how far it is to the next level. */
export function earned(points: number, level: number | null): HTMLElement {
  const now = levelAt(progress.xp);
  return el("div", { class: "earned" },
    el("strong", {}, `+${points}`, el("small", {}, " XP")),
    el("div", { class: "to-next" }, el("p", {}, el("b", {}, level ? `Level ${level} reached` : `Level ${now}`), el("span", {}, `${reach(now + 1) - progress.xp} XP to level ${now + 1}`)),
      el("span", { class: "fill" }, el("i", { style: `width:${share(progress.xp) * 100}%` }))));
}
