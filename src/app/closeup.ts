/** A few keys, large, in the middle of the screen: from the piano bench you can read them. */
import { glow } from "./glow.ts";
import { calm, el, svg } from "./dom.ts";
import { drawHand, skin, wideOf, type Fingers, type Spot } from "./hand.ts";
import { input } from "./input.ts";
import { shift, write, type Light } from "./keyboard.ts";
import { isBlack, letterOf, pretty, type Hand, type Names } from "./score.ts";

/** How wide the gap between two hands far apart is, in white keys. */
const gap = 1;

export class Closeup {
  readonly root = el("div", { class: "closeup", "aria-hidden": "true" });
  private keys = new Map<number, HTMLElement>();
  private flat: Names = false;
  /** The first key after the gap, when the hands are too far apart to show all keys between them. */
  private second = Infinity;
  /** Without letters, for what you do from memory. A lit key still shows its own. */
  bare = false;
  /** For black keys that have no name yet. */
  nameless = false;
  /** The hands on the keys, so that you see where yours go. */
  private readonly hands = new Map<Hand, { fingers: Fingers; active: number[]; tips: Spot[]; moving: number }>();
  private readonly picture = svg('<svg class="hand" aria-hidden="true"></svg>');

  constructor() {
    new ResizeObserver(() => this.paint()).observe(this.root);
    input.on("down", ({ midi }) => this.keys.get(midi)?.classList.add("down"));
    input.on("up", ({ midi }) => this.keys.get(midi)?.classList.remove("down"));
  }
  /** Draws the part of the piano where these keys are. Returns false when they lie too far apart. */
  draw(wanted: number[], flat: Names = false, handed = false): boolean {
    this.keys.clear();
    this.hold(null);
    this.bare = this.nameless = false;
    this.flat = flat;
    this.second = Infinity;
    // From a C or an F to an E or a B, so that the groups of black keys stay whole.
    const around = (keys: number[]) => {
      let from = Math.min(...keys), to = Math.max(...keys);
      while (![0, 5].includes(from % 12) && from > 21) from--;
      while (![4, 11].includes(to % 12) && to < 108) to++;
      return [from, to];
    };
    let [from, to] = around(wanted);
    if (to - from < 11) { if (from % 12 === 0) to = from + 11; else from -= 5; }
    // With a hand on them the keys are as narrow as real ones, so more of the piano fits, and you see where you are.
    const count = () => { let whites = 0; for (let midi = from; midi <= to; midi++) if (!isBlack(midi)) whites++; return whites; };
    if (handed && innerWidth > 700) for (let up = true; count() < 12; up = !up) { if (up) to += to % 12 === 4 ? 7 : 5; else from -= from % 12 === 0 ? 7 : 5; }
    let all = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    // Two hands far apart: the keys under each of them, with a gap where the others would be.
    if (handed && count() > 18) {
      const sorted = [...wanted].sort((a, b) => a - b), wide = sorted.map((midi, i) => midi - (sorted[i - 1] ?? midi)), at = wide.indexOf(Math.max(...wide));
      const [low, high] = [around(sorted.slice(0, at)), around(sorted.slice(at))];
      if (at && high[0] - low[1] > 1) { all = all.filter((midi) => midi <= low[1] && midi >= low[0] || midi >= high[0]); this.second = high[0]; }
    }
    const whites = all.filter((midi) => !isBlack(midi));
    if (whites.length > (handed ? 22 : 18)) return false;
    this.root.style.setProperty("--whites", String(whites.length + (this.second < Infinity ? gap : 0)));
    this.root.replaceChildren(...all.map((midi) => {
      const before = whites.filter((white) => white < midi).length + (midi >= this.second ? gap : 0);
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
    // A finger that rests beyond the last key of the piano still lies beside the others.
    const beyond = (from: number, to: number) => { let count = 0; for (let one = from; one < to; one++) if (!isBlack(one)) count++; return count; };
    const before = whites.filter((one) => one < midi).length + (midi >= this.second ? gap : 0) - beyond(midi, all[0]) + beyond(all[all.length - 1] + 1, midi);
    return isBlack(midi) ? { left: (before - 0.29 + shift[midi % 12]) / this.whites, width: 0.58 / this.whites } : { left: before / this.whites, width: 1 / this.whites };
  };
  /** How many white keys fit in the width, with the gap. */
  get whites() { return [...this.keys.keys()].filter((one) => !isBlack(one)).length + (this.second < Infinity ? gap : 0); }
  clear() { this.hold(null); this.keys.clear(); this.root.replaceChildren(); }
  /** Lays a hand on the keys. When it has to go somewhere else, you see it lift and move. */
  hold(fingers: Fingers | null, side: Hand = "r", active: number[] = []) {
    if (!fingers) { for (const { moving } of this.hands.values()) cancelAnimationFrame(moving); this.hands.clear(); this.picture.remove(); this.root.classList.remove("handed"); return; }
    this.root.classList.add("handed");
    if (!this.picture.isConnected) this.root.append(this.picture);
    const before = this.hands.get(side);
    if (before?.fingers === fingers) { before.active = active; this.paint(); return; }
    cancelAnimationFrame(before?.moving ?? 0);
    const hand = { fingers, active, tips: before?.tips ?? [], moving: 0 };
    this.hands.set(side, hand);
    const from = hand.tips, began = performance.now();
    if (!from.length || calm()) { this.paint(); return; }
    const go = () => {
      const part = Math.min(1, (performance.now() - began) / 620), soft = part * part * (3 - 2 * part), to = this.spots(fingers);
      hand.tips = to.map(({ x, y }, i) => ({ x: from[i].x + (x - from[i].x) * soft, y: from[i].y + (y - from[i].y) * soft + Math.sin(part * Math.PI) * 22 }));
      this.ink();
      hand.moving = part < 1 ? requestAnimationFrame(go) : 0;
    };
    hand.moving = requestAnimationFrame(go);
  }
  /** Where the fingertips go, in pixels. */
  private spots(fingers: Fingers): Spot[] {
    const width = this.root.clientWidth, height = this.root.clientHeight;
    const at = fingers.map((midi) => { if (midi === null) return null; const { left, width: wide } = this.place(midi); return (left + wide / 2) * width; });
    // On black keys the thumb and the little finger would lie too close to their neighbors. They stay on their key, only further out.
    const room = (width / this.whites) * 0.62;
    for (const [i, beside] of [[0, 1], [4, 3]]) { const own = at[i], other = at[beside]; if (own != null && other != null && Math.abs(own - other) < room) at[i] = other + Math.sign(own - other) * room; }
    // On a low screen the keys are short. The fingers then stand nearer to the edge, so that every letter can be read.
    const nearer = Math.max(0, Math.min(height * 0.09, height * 0.575 + 23 + wideOf(width / this.whites) * 0.44 - height * 0.8));
    return at.map((x, i) => {
      if (x === null) { let a = i, b = i; while (at[a] === null) a--; while (at[b] === null) b++; x = at[a]! + ((at[b]! - at[a]!) * (i - a)) / (b - a); }
      const midi = fingers[i];
      return { x, y: midi !== null && isBlack(midi) ? height * 0.47 : height * [0.9, 0.83, 0.8, 0.825, 0.87][i] + nearer };
    });
  }
  private paint() {
    if (!this.hands.size || !this.root.clientWidth) return;
    for (const hand of this.hands.values()) if (!hand.moving) hand.tips = this.spots(hand.fingers);
    this.ink();
  }
  private ink() {
    const big = this.root.clientWidth / this.whites, low = this.root.clientHeight;
    this.picture.innerHTML = skin(big) + [...this.hands].map(([side, { tips, active }]) => drawHand(tips, active, side, big, low)).join("");
  }
  light(lights: Light[]) {
    const lit = new Map(lights.map((one) => [one.midi, one]));
    // The finger that plays stands out on the hand, too.
    for (const [side, hand] of this.hands) hand.active = lights.filter((one) => this.hands.size < 2 || (one.hand ?? "r") === side).flatMap(({ finger }) => finger ?? []);
    this.paint();
    this.root.classList.toggle("aims", [...lit.keys()].some((midi) => this.keys.has(midi)));
    for (const [midi, key] of this.keys) {
      const light = lit.get(midi);
      key.classList.toggle("lit", !!light);
      key.classList.toggle("left-hand", light?.hand === "l");
      write(key.firstElementChild!, light ? (light.label ?? (light.finger ? String(light.finger) : "")) : "");
      write(key.lastElementChild!, light && !this.nameless || (!isBlack(midi) && !this.bare) ? pretty(letterOf(midi, this.flat)) : "");
    }
  }
  mark(midi: number, right: boolean, length = 0, long = false) { glow(this.keys.get(midi), midi, right, length, long); }
}
