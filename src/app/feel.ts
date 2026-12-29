/** What makes playing feel good: how many right keys there were in a row, a wave of light through the piano, and stars that land one after another.
    A mistake only starts the row again. It never takes anything away. */
import { calm, el, icons } from "./dom.ts";
import { input } from "./input.ts";
import { sound } from "./sound.ts";
import { progress } from "./store.ts";

let row = 0;
const number = el("b"), rest = el("span", {}, " in a row");
/** Stands quietly at the top, away from what you read. */
export const inRow = el("span", { class: "in-row", "aria-hidden": "true" }, number, rest);
/** From 0 to 1. The light of the keys gets warmer with it. */
export const warmth = () => Math.min(1, row / 50);
const isGreat = (many: number) => many === 10 || many === 25 || (many >= 50 && many % 50 === 0);

/** One more right key. Says whether it is a number to celebrate. */
export function another(): boolean {
  row++;
  if (row > (progress.row ?? 0)) progress.row = row;
  if (row < 5) return false;
  number.textContent = String(row);
  inRow.classList.add("on");
  const great = isGreat(row);
  if (!calm()) number.animate([{ transform: `scale(${great ? 1.9 : 1.28})`, color: "#a5f5c1" }, { transform: "none" }], { duration: great ? 620 : 240, easing: "cubic-bezier(0.2, 0.9, 0.3, 1.2)" });
  return great;
}
export function slip() { row = 0; inRow.classList.remove("on"); }

/** Light that runs through the whole piano from one key. */
export function wave(key: HTMLElement | undefined) {
  const piano = key?.parentElement;
  if (!key || !piano || calm()) return;
  const light = el("i", { class: "wave", "aria-hidden": "true" }, el("i"));
  light.style.setProperty("--x", `${key.offsetLeft + key.offsetWidth / 2}px`);
  piano.append(light);
  setTimeout(() => light.remove(), 1450);
}

/** The stars that you have now. The new ones land one after another, each with its own bell. */
export function starsLand(have: number, before: number) {
  const each = 260, all = el("div", { class: "stars-land", "aria-hidden": "true" }, ...[0, 1, 2].map((i) => {
    const star = el("i", { class: i < before ? "have" : i < have ? "new" : "" }, icons.star());
    star.style.setProperty("--wait", `${150 + Math.max(0, i - before) * each}ms`);
    return star;
  }));
  document.body.append(all);
  for (let i = before; i < have; i++) sound.star(i, 330 + (i - before) * each);
  // It never holds you up: the next key or click goes on, and the stars are gone.
  const leave = () => { all.classList.add("leaves"); setTimeout(() => all.remove(), 450); stop.abort(); clearTimeout(timer); };
  const stop = new AbortController(), timer = setTimeout(leave, 2300);
  for (const what of ["hashchange", "pointerdown", "keydown"]) addEventListener(what, leave, { signal: stop.signal });
  const off = input.on("down", () => { off(); leave(); });
}
