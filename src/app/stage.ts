/** The screen you play on: text, sheet music, falling notes, and the 88 keys. Every page has the same piano at the bottom. */
import { now } from "./clock.ts";
import { el, icons } from "./dom.ts";
import { Falling } from "./falling.ts";
import { input } from "./input.ts";
import { FIRST, Keyboard, type Light, type Zone } from "./keyboard.ts";
import type { Scope } from "./scope.ts";
import { Sheet } from "./sheet.ts";
import { settings } from "./store.ts";

/** What the screen waits for. The test that plays the course reads it. */
export type Wants =
  | { kind: "nothing" }
  | { kind: "choose"; count: number; main: number }
  | { kind: "keys"; keys: number[]; together: boolean; velocity?: number; pedal?: boolean; short?: boolean; smooth?: boolean }
  | { kind: "beat"; notes: { midi: number; at: number; until: number }[] };

class Stage {
  readonly keyboard = new Keyboard();
  readonly falling = new Falling();
  readonly sheet = new Sheet();
  readonly title = el("h1", { tabindex: -1 });
  readonly text = el("p", { class: "text" });
  readonly note = el("p", { class: "note", "aria-live": "polite" });
  readonly middle = el("div", { class: "middle" });
  readonly dots = el("div", { class: "dots", "aria-hidden": "true" });
  readonly page = el("div", { class: "page" });
  readonly scene = el("div", { class: "scene" }, el("div", { class: "words" }, this.title, this.text), this.middle, this.dots, this.note);
  readonly board = el("div", { class: "board" }, el("div", { class: "board-inner" }, this.falling.canvas, this.keyboard.root));
  wants: Wants = { kind: "nothing" };
  /** Opens the menu. The lowest key does it too, while nothing else needs that key. */
  onMenu: (() => void) | null = null;
  lowestIsMenu = false;
  /** The bar that is being played, so that a break doesn't start the piece over. */
  bar = 0;

  constructor() {
    input.on("down", ({ midi }) => { if (midi === FIRST && this.lowestIsMenu) this.onMenu?.(); });
  }
  menuKey(on: boolean) { this.lowestIsMenu = on; this.keyboard.root.classList.toggle("has-menu", on); }

  say(title: string, text = "") {
    this.title.textContent = title;
    this.text.textContent = text;
    this.text.hidden = !text;
    this.tell("");
  }
  /** One line about what just happened. */
  tell(text: string, kind: "" | "good" | "wrong" = "") {
    this.note.textContent = text;
    this.note.className = `note ${kind}`;
  }
  /** Shows how many of something are done. */
  count(done: number, all: number) {
    this.dots.replaceChildren(...(all > 1 && all <= 24 ? Array.from({ length: all }, (_, i) => el("i", { class: i < done ? "done" : i === done ? "now" : "" })) : []));
  }
  show(what: "nothing" | "sheet" | "big" | "own", content?: Node | string) {
    this.middle.className = `middle ${what}`;
    if (what === "sheet") this.middle.replaceChildren(this.sheet.root);
    else if (what === "nothing") this.middle.replaceChildren();
    else this.middle.replaceChildren(content ?? "");
  }
  /** Empties the screen for the next thing. */
  clear() {
    this.sheet.clear();
    this.falling.clear();
    this.board.classList.remove("with-falling");
    this.show("nothing");
    this.count(0, 0);
    this.tell("");
    this.keyboard.light([]);
    this.keyboard.zones([]);
    this.keyboard.names(settings.letters ? "all" : "c");
    this.menuKey(false);
    this.wants = { kind: "nothing" };
  }
  light(lights: (Light | number)[]) { this.keyboard.light(lights); }

  /** Splits the piano into big buttons, and waits until one is chosen: with a key, the pedal, the mouse, or Enter. */
  async choose(scope: Scope, choices: { label: string; about?: string; main?: boolean }[], hidden = false): Promise<number> {
    const main = Math.max(0, choices.findIndex((choice) => choice.main));
    const life = scope.child();
    // What is still held down belongs to what came before.
    let free = input.held.size === 0 && !input.pedalDown;
    let open = now() + 380;
    let first: { midi: number; time: number } | null = null;
    let many = false;
    try {
      return await life.promise<number>((done) => {
        const pick = (at: number) => { this.keyboard.flashZone(at); done(at); };
        if (!hidden) this.keyboard.zones(choices.map((choice, at) => ({ ...choice, run: () => pick(at) }) satisfies Zone));
        this.wants = { kind: "choose", count: choices.length, main };
        life.onDown(({ midi }) => {
          if (!free || now() < open) return;
          if (input.held.size > 1) many = true;
          else { first = { midi, time: now() }; many = false; }
        });
        life.onUp(({ midi }) => {
          if (!free) { if (input.held.size === 0 && !input.pedalDown) { free = true; open = now() + 200; } return; }
          // Several keys, or a long one, is somebody who plays and not somebody who chooses.
          if (first && first.midi === midi && !many && now() - first.time < 1500 && !(this.lowestIsMenu && midi === FIRST)) pick(this.keyboard.zoneOf(midi, choices.length));
          if (input.held.size === 0) { first = null; many = false; }
        });
        life.onPedal((down) => {
          if (!free) { if (!down && input.held.size === 0) { free = true; open = now() + 200; } return; }
          if (down && now() >= open && input.held.size === 0) pick(main);
        });
        const keys = (event: KeyboardEvent) => {
          if (document.querySelector("dialog[open]")) return;
          const number = Number(event.key);
          if (event.key === "Enter" && !(event.target as HTMLElement).closest("button, a, input, select")) { event.preventDefault(); pick(main); }
          else if (number >= 1 && number <= choices.length) pick(number - 1);
        };
        window.addEventListener("keydown", keys);
        life.atEnd(() => window.removeEventListener("keydown", keys));
      });
    } finally {
      life.end();
      this.wants = { kind: "nothing" };
      if (!hidden) this.keyboard.zones([]);
    }
  }
  next(scope: Scope, label = "Press any key to go on") { return this.choose(scope, [{ label, main: true }]); }
}

export const stage = new Stage();
export { icons };
