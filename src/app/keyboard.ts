/** The 88 keys at the bottom of the screen. */
import { after } from "./clock.ts";
import { wave } from "./feel.ts";
import { glow } from "./glow.ts";
import { input } from "./input.ts";
import { isBlack, letterOf, nameOf, pretty, type Hand } from "./score.ts";
import { calm, el } from "./dom.ts";

export const FIRST = 21;
export const LAST = 108;
const WHITES = 52;
const whiteAt: number[] = [];
{ let count = 0; for (let midi = 0; midi <= LAST; midi++) { whiteAt[midi] = count; if (midi >= FIRST && !isBlack(midi)) count++; } }

/** As on a real piano, black keys are not quite in the middle between the white ones. In widths of a white key. */
export const shift: Record<number, number> = { 1: -0.09, 3: 0.09, 6: -0.11, 8: 0, 10: 0.11 };
/** Where a key is, as a share of the whole width. */
export function place(midi: number): { left: number; width: number } {
  if (!isBlack(midi)) return { left: whiteAt[midi] / WHITES, width: 1 / WHITES };
  return { left: (whiteAt[midi] - 0.29 + shift[midi % 12]) / WHITES, width: 0.58 / WHITES };
}

export interface Light { midi: number; hand?: Hand; finger?: number; label?: string }
/** A quiet one only changes a setting. */
export interface Zone { label: string; about?: string; main?: boolean; quiet?: boolean; run: () => void; id?: string }

/** Most keys stay as they are, and writing the same text again would cost as much as a new one. */
export const write = (part: Element, text: string) => { if (part.textContent !== text) part.textContent = text; };

export class Keyboard {
  readonly root = el("div", { class: "keyboard" });
  private keys = new Map<number, HTMLElement>();
  private zoneRow = el("div", { class: "zones", hidden: true });
  private lights: Light[] = [];
  private naming: "none" | "c" | "all" = "c";
  private flat = false;
  /** How far the piano was moved before all of it was shown. */
  private away = 0;

  constructor() {
    const bed = el("div", { class: "keys", role: "group", "aria-label": "Piano, 88 keys" });
    for (let midi = FIRST; midi <= LAST; midi++) {
      const { left, width } = place(midi);
      const key = el("div", { class: `key ${isBlack(midi) ? "black" : "white"}`, "data-midi": midi, style: `left:${left * 100}%;width:${width * 100}%` }, el("span", { class: "tag" }), el("span", { class: "letter" }));
      this.keys.set(midi, key);
      bed.append(key);
    }
    this.root.append(this.zoneRow, bed);
    this.listen(bed);
    input.on("down", ({ midi }) => this.keys.get(midi)?.classList.add("down"));
    input.on("up", ({ midi }) => this.keys.get(midi)?.classList.remove("down"));
    this.names("c");
  }

  /** What a chord is waiting for, or nothing. */
  chord: () => { keys: number[] } | null = () => null;
  private stays = new Map<number, number>();
  private lift(midi: number) { clearTimeout(this.stays.get(midi)); this.stays.delete(midi); input.up(midi, "screen"); }
  /** A mouse has only one finger. So a right key of a chord stays down until the others are there too. */
  private leave(midi: number) {
    const chord = this.chord();
    if (!chord?.keys.some((key) => key % 12 === midi % 12)) { input.up(midi, "screen"); return; }
    const look = () => { if (this.chord() !== chord || chord.keys.every((key) => input.held.has(key))) this.lift(midi); else this.stays.set(midi, after(100, look)); };
    this.stays.set(midi, after(100, look));
  }

  /** The mouse or fingers play the piano on the screen. Further down on a key is louder. */
  private listen(bed: HTMLElement) {
    const touching = new Map<number, number>();
    const find = (event: PointerEvent) => {
      const key = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>(".key");
      return key && bed.contains(key) ? key : null;
    };
    const press = (event: PointerEvent) => {
      const key = find(event);
      const midi = key ? Number(key.dataset.midi) : -1;
      const before = touching.get(event.pointerId) ?? -1;
      if (midi === before) return;
      if (before > 0) this.leave(before);
      touching.set(event.pointerId, midi);
      if (!key) return;
      const box = key.getBoundingClientRect();
      if (this.stays.has(midi)) this.lift(midi);
      input.down(midi, Math.min(1, Math.max(0.2, 0.2 + 0.8 * ((event.clientY - box.top) / box.height))), "screen");
    };
    bed.addEventListener("pointerdown", (event) => { event.preventDefault(); bed.setPointerCapture(event.pointerId); press(event); });
    bed.addEventListener("pointermove", (event) => { if (touching.has(event.pointerId)) press(event); });
    const end = (event: PointerEvent) => { const midi = touching.get(event.pointerId); touching.delete(event.pointerId); if (midi && midi > 0) this.leave(midi); };
    bed.addEventListener("pointerup", end);
    bed.addEventListener("pointercancel", end);
  }

  names(naming: "none" | "c" | "all", flat = false) {
    this.naming = naming;
    this.flat = flat;
    this.paint();
  }
  /** Lights up the keys to press. The right hand is filled, the left hand is striped. */
  light(lights: (Light | number)[]) {
    this.lights = lights.map((one) => (typeof one === "number" ? { midi: one } : one));
    this.paint();
    if (this.lights.length) this.show(this.lights.map((one) => one.midi));
  }
  private paint() {
    const lit = new Map(this.lights.map((one) => [one.midi, one]));
    this.keys.get(FIRST)!.parentElement!.classList.toggle("aims", lit.size > 0);
    for (const [midi, key] of this.keys) {
      const light = lit.get(midi);
      key.classList.toggle("lit", !!light);
      key.classList.toggle("left-hand", light?.hand === "l");
      write(key.firstElementChild!, light ? (light.label ?? (light.finger ? String(light.finger) : "")) : "");
      const named = this.naming === "all" ? !isBlack(midi) : this.naming === "c" ? midi % 12 === 0 : false;
      write(key.lastElementChild!, !named ? "" : midi === 60 && this.naming === "c" ? "C" : this.naming === "c" ? "C" : pretty(letterOf(midi, this.flat)));
      key.classList.toggle("middle-c", midi === 60);
      const title = midi === 60 ? "Middle C" : pretty(nameOf(midi, this.flat));
      if (key.title !== title) key.title = title;
    }
  }
  /** A short sign on a key that was just pressed. */
  mark(midi: number, right: boolean, length = 0, long = false) { return glow(this.keys.get(midi), midi, right, length, long); }
  wave(midi: number) { wave(this.keys.get(midi)); }
  /** On a narrow screen only a part of the piano can be seen, so it moves to where you play. */
  show(midis: number[]) {
    const view = this.root.closest<HTMLElement>(".board");
    if (!view || view.scrollWidth <= view.clientWidth + 2) return;
    const middle = midis.reduce((sum, midi) => sum + place(midi).left, 0) / midis.length;
    view.scrollTo({ left: middle * view.scrollWidth - view.clientWidth / 2, behavior: calm() ? "auto" : "smooth" });
  }

  /** Splits the piano into a few big buttons, so that you can choose with any key in that part. */
  zones(zones: Zone[]) {
    this.zoneRow.hidden = !zones.length;
    this.root.classList.toggle("choosing", zones.length > 0);
    this.zoneRow.replaceChildren(...zones.map((zone) => el("button", { type: "button", class: `zone ${zone.main ? "main" : zone.quiet ? "quiet" : ""}`, onclick: zone.run }, el("b", {}, zone.label), zone.about ? el("small", {}, zone.about) : null)));
    this.zoneRow.style.setProperty("--count", String(zones.length));
    // On a phone you see only a part of the piano. While there are buttons all of it is there, or they would stand over other keys than their own.
    const inner = this.root.parentElement, view = inner?.parentElement, fits = zones.length > 1;
    if (inner && view && inner.classList.contains("whole") !== fits) {
      if (fits) this.away = view.scrollLeft;
      inner.classList.toggle("whole", fits);
      if (!fits) view.scrollLeft = this.away;
    }
    const { left, wide } = this.ends;
    // On a narrow screen the piano is wider than the screen, and the buttons need all of the room.
    this.zoneRow.style.paddingInline = wide > 0.99 || innerWidth < 1060 ? "" : `${left * 100}% ${(1 - left - wide) * 100}%`;
    for (const [midi, key] of this.keys) {
      const zone = zones.length ? this.zoneOf(midi, zones.length) : -1;
      key.classList.toggle("odd-zone", zones.length > 1 && zone % 2 === 1);
    }
  }
  /** The lowest and the highest key of the real piano. The buttons share only these, or some couldn't be reached. */
  range: [number, number] = [21, 108];
  private get ends() { const [low, high] = this.range.map(place); return { left: low.left, wide: high.left + high.width - low.left }; }
  zoneOf(midi: number, count: number) {
    const { left, width } = place(midi);
    const ends = this.ends;
    return Math.max(0, Math.min(count - 1, Math.floor(((left + width / 2 - ends.left) / ends.wide) * count)));
  }
  menuAt(low: number) { for (const [midi, key] of this.keys) key.classList.toggle("menu-key", midi === low); }
  flashZone(at: number) { this.zoneRow.children[at]?.classList.add("chosen"); }
}
