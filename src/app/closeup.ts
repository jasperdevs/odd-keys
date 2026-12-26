/** A few keys, large, in the middle of the screen: from the piano bench you can read them. */
import { glow } from "./glow.ts";
import { el } from "./dom.ts";
import { input } from "./input.ts";
import { shift, write, type Light } from "./keyboard.ts";
import { isBlack, letterOf, pretty } from "./score.ts";

export class Closeup {
  readonly root = el("div", { class: "closeup", "aria-hidden": "true" });
  private keys = new Map<number, HTMLElement>();
  private flat = false;
  /** Without letters, for what you do from memory. A lit key still shows its own. */
  bare = false;

  constructor() {
    input.on("down", ({ midi }) => this.keys.get(midi)?.classList.add("down"));
    input.on("up", ({ midi }) => this.keys.get(midi)?.classList.remove("down"));
  }
  /** Draws the part of the piano where these keys are. Returns false when they lie too far apart. */
  draw(wanted: number[], flat = false): boolean {
    this.keys.clear();
    this.bare = false;
    this.flat = flat;
    // From a C or an F to an E or a B, so that the groups of black keys stay whole.
    let from = Math.min(...wanted);
    let to = Math.max(...wanted);
    while (![0, 5].includes(from % 12) && from > 21) from--;
    while (![4, 11].includes(to % 12) && to < 108) to++;
    if (to - from < 11) { if (from % 12 === 0) to = from + 11; else from -= 5; }
    const all = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    const whites = all.filter((midi) => !isBlack(midi));
    if (whites.length > 18) return false;
    this.root.style.setProperty("--whites", String(whites.length));
    this.root.replaceChildren(...all.map((midi) => {
      const before = whites.filter((white) => white < midi).length;
      const key = el("div", { class: `big-key ${isBlack(midi) ? "black" : "white"}`, style: isBlack(midi) ? `left:calc(${before} * var(--big) - var(--big) * ${(0.29 - shift[midi % 12]).toFixed(2)})` : `left:calc(${before} * var(--big))` }, el("span", { class: "tag" }), el("span", { class: "letter" }));
      this.keys.set(midi, key);
      return key;
    }));
    this.light([]);
    return true;
  }
  /** Where a key lies here, as a share of the width. */
  place = (midi: number) => {
    const all = [...this.keys.keys()];
    const whites = all.filter((one) => !isBlack(one));
    const before = whites.filter((one) => one < midi).length;
    return isBlack(midi) ? { left: (before - 0.29 + shift[midi % 12]) / whites.length, width: 0.58 / whites.length } : { left: before / whites.length, width: 1 / whites.length };
  };
  get whites() { return [...this.keys.keys()].filter((one) => !isBlack(one)).length; }
  clear() { this.keys.clear(); this.root.replaceChildren(); }
  light(lights: Light[]) {
    const lit = new Map(lights.map((one) => [one.midi, one]));
    this.root.classList.toggle("aims", [...lit.keys()].some((midi) => this.keys.has(midi)));
    for (const [midi, key] of this.keys) {
      const light = lit.get(midi);
      key.classList.toggle("lit", !!light);
      key.classList.toggle("left-hand", light?.hand === "l");
      write(key.firstElementChild!, light ? (light.label ?? (light.finger ? String(light.finger) : "")) : "");
      write(key.lastElementChild!, light || (!isBlack(midi) && !this.bare) ? pretty(letterOf(midi, this.flat)) : "");
    }
  }
  mark(midi: number, right: boolean, length = 0, long = false) { glow(this.keys.get(midi), midi, right, length, long); }
}
