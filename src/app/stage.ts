/** The screen you play on: text, sheet music, falling notes, and the 88 keys. Every page has the same piano at the bottom. */
import type { Names } from "./score.ts";
import { after, now } from "./clock.ts";
import { Closeup } from "./closeup.ts";
import { calm as still, el, icons } from "./dom.ts";
import { Falling } from "./falling.ts";
import { input } from "./input.ts";
import { Keyboard, place, type Light, type Zone } from "./keyboard.ts";
import type { Scope } from "./scope.ts";
import { Sheet } from "./sheet.ts";
import { sound } from "./sound.ts";
import { isNew, settings } from "./store.ts";
import { Teacher } from "./teacher.ts";
import { voice } from "./voice.ts";
import { another, slip } from "./feel.ts";
import { flash, key } from "./xp.ts";

/** What the screen waits for. The test that plays the course reads it. */
export interface Choosing {
  /** Without buttons above the keys. */
  hidden?: boolean;
  /** After playing with the beat: waits until nobody plays anymore. */
  calm?: boolean;
  /** What the lowest key chooses, if not what lies above it. */
  lowest?: number;
  /** Up to how many answers are read out. */
  read?: number;
  /** What the highest key does instead of choosing, for example hear it again. */
  high?: () => void;
}
export type Wants =
  | { kind: "nothing" }
  | { kind: "choose"; count: number; main: number }
  | { kind: "keys"; keys: number[]; together: boolean; velocity?: number; pedal?: boolean; short?: boolean; smooth?: boolean }
  | { kind: "beat"; notes: { midi: number; at: number; until: number }[] };

/** Where the answers lie on the piano, for somebody who doesn't look at the screen. A long list would only be noise. */
/** The same words without which keys do what. */
export const brief = (aloud: string) => aloud.replace(/ ?\b(?:Low keys\b|High keys\b|The highest keys start|Middle:)[^.?]*[.?]/g, "").trim();
export const choicesAloud = (labels: string[], most = 4) => {
  const all = labels.map((label) => label.replace(/[.?!]$/, ""));
  return all.length < 2 ? "" : all.length === 2 ? `Low keys: ${all[0]}. High keys: ${all[1]}.` : all.length === 3 ? `Low keys: ${all[0]}. Middle: ${all[1]}. High keys: ${all[2]}.` : all.length <= most ? `From low to high: ${all.join(". ")}.` : "";
};

class Stage {
  readonly keyboard = new Keyboard();
  readonly falling = new Falling();
  readonly sheet = new Sheet();
  readonly title = el("h1", { tabindex: -1 });
  readonly text = el("p", { class: "text", "aria-live": "polite" });
  readonly note = el("p", { class: "note", "aria-live": "polite" });
  readonly middle = el("div", { class: "middle" });
  readonly dots = el("div", { class: "dots", "aria-hidden": "true" });
  readonly page = el("div", { class: "page" });
  readonly teacher = new Teacher();
  readonly lost = el("button", { type: "button", class: "lost", hidden: true, title: "Explain it another way (?)", onclick: (event: Event) => { (event.currentTarget as HTMLElement).blur(); this.onLost?.(); } }, "I'm lost");
  private lostWhat: (() => void) | null = null;
  /** Explains the step another way. The button is only there while a step runs. */
  get onLost() { return this.lostWhat; }
  set onLost(what) { this.lostWhat = what; this.lost.hidden = !what; }
  readonly closeup = new Closeup();
  readonly scene = el("div", { class: "scene" }, el("div", { class: "lesson-head" }, el("button", { type: "button", class: "face", "aria-label": "Say it again", title: "Say it again", onclick: () => voice.say(`${this.said} ${this.options}`.trim()) }, this.teacher.root), el("div", { class: "words" }, this.title, this.text, this.note), this.lost), this.middle, this.dots);
  /** What the teacher said last on this screen. */
  private said = "";
  /** What the keys choose here. Whoever knows OddKeys only hears it with a click on the teacher. */
  private options = "";
  readonly board = el("div", { class: "board" }, el("div", { class: "board-inner" }, this.falling.canvas, this.keyboard.root));
  wants: Wants = { kind: "nothing" };
  /** Opens the menu. The lowest key does it too, while nothing else needs that key. */
  onMenu: (() => void) | null = null;
  /** The same exercise or song from its start. Only a button for the mouse, so that no key does it by accident. */
  readonly restart = el("button", { type: "button", class: "icon restart", hidden: true, title: "Start this over", onclick: (event: Event) => { (event.currentTarget as HTMLElement).blur(); this.againWhat?.(); } }, icons.again(), el("span", {}, "Start over"));
  private againWhat: (() => void) | null = null;
  get onAgain() { return this.againWhat; }
  set onAgain(what) { this.againWhat = what; this.restart.hidden = !what; }
  lowestIsMenu = false;
  /** Off while the pedal itself is the lesson. */
  pedalGoesOn = true;
  /** The bar that is being played, so that a break doesn't start the piece over. */
  bar = 0;

  constructor() {
    this.keyboard.chord = () => (this.wants.kind === "keys" && this.wants.together ? this.wants : null);
    input.on("down", ({ midi }) => { if (midi === settings.low && this.lowestIsMenu && !document.querySelector("dialog[open]")) this.onMenu?.(); });
  }
  /** What the exercise needs comes first: a wanted key is not the menu. */
  menuKey(on: boolean) { this.lowestIsMenu = on; this.keyboard.menuAt(settings.low); this.keyboard.root.classList.toggle("has-menu", on); }

  /** The title and the text of a screen. The teacher reads them out. */
  say(title: string, text = "", aloud = [title, text].filter(Boolean).map((one) => (/[.?!]$/.test(one) ? one : `${one}.`)).join(" ")) {
    // New words come in softly. The same ones stay as they are.
    if (title !== this.title.textContent && !still()) for (const one of [this.title, this.text]) one.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: one === this.title ? 320 : 460, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    this.title.textContent = title;
    this.text.textContent = text;
    this.text.hidden = !text;
    this.tell("");
    this.said = aloud;
    voice.say(isNew() ? aloud : brief(aloud), 250);
  }
  /** One line about what just happened. */
  tell(text: string, kind: "" | "good" | "wrong" = "", aloud = text) {
    // Whoever has done it doesn't have to hear the rest of what to do.
    if (kind === "good") voice.quiet();
    this.note.textContent = text;
    this.note.className = `note ${kind}`;
    if (kind) this.teacher.mood(kind);
    // Somebody who looks at the keys has to hear what went wrong.
    if (kind === "wrong" && aloud) voice.say(aloud, 120);
  }
  /** Shows on both pianos whether a key was right. With the length of the note, the light is full when it was held long enough. */
  mark(midi: number, right: boolean, length = 0, long = false) {
    const fresh = this.keyboard.mark(midi, right, length, long);
    if (!right) slip(); else if (fresh && another()) this.keyboard.wave(midi);
    this.closeup.mark(midi, right, length, long);
    // With the beat a flash on every note would only disturb.
    if (this.wants.kind === "keys") flash(right);
    if (right && (this.wants.kind === "keys" || this.wants.kind === "beat")) key();
    if (!right && this.wants.kind !== "beat") sound.wrong();
  }
  /** Shows these keys large. */
  zoom(keys: number[], flat: Names = false, beside?: Node, handed = false) {
    const fits = keys.length > 0 && this.closeup.draw(keys, flat, handed);
    if (fits || beside) this.show("own", el("div", { class: "beside" }, beside ?? "", fits ? this.closeup.root : ""));
  }
  /** Takes the letters off both pianos. */
  bare() { this.closeup.bare = true; this.closeup.light([]); this.keyboard.names("none"); }
  /** Shows how many of something are done. */
  count(done: number, all: number) {
    this.dots.replaceChildren(...(all > 1 && all <= 24 ? Array.from({ length: all }, (_, i) => el("i", { class: i < done ? "done" : i === done ? "now" : "" })) : []));
  }
  show(what: "nothing" | "sheet" | "big" | "own", content?: Node | string) {
    this.middle.className = `middle ${what}`;
    if (what === "sheet") this.middle.replaceChildren(this.sheet.root);
    else if (what === "nothing") this.middle.replaceChildren();
    else this.middle.replaceChildren(content ?? "");
    // The styles read these. Asking the page with :has() what it shows costs too much on every key.
    const first = this.middle.firstElementChild;
    for (const part of [this.scene, this.middle, this.board]) {
      part.classList.toggle("empty", what === "nothing");
      for (const [name, inside] of [["falls", "fall"], ["large", "beside"], ["judged", "result"]]) part.classList.toggle(name, !!first?.classList.contains(inside));
    }
  }
  /** Empties the screen for the next thing. */
  clear() {
    this.sheet.clear();
    this.falling.clear();
    this.closeup.clear();
    this.falling.place = place;
    if (this.falling.canvas.parentElement !== this.board.firstElementChild) this.board.firstElementChild!.prepend(this.falling.canvas);
    voice.quiet();
    this.teacher.mood("");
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
  /** Lets the notes fall onto the large keys. */
  fall(keys: number[], flat = false): boolean {
    if (!keys.length || !this.closeup.draw(keys, flat)) return false;
    this.falling.place = this.closeup.place;
    this.falling.canvas.style.setProperty("--wide", `calc(min(150px, min(1080px, 100vw - 48px) / ${this.closeup.whites}) * ${this.closeup.whites})`);
    this.show("own", el("div", { class: "fall" }, this.falling.canvas, this.closeup.root));
    return true;
  }
  light(lights: (Light | number)[]) {
    this.keyboard.light(lights);
    this.closeup.light(lights.map((one) => (typeof one === "number" ? { midi: one } : one)));
  }

  /** Splits the piano into big buttons, and waits until one is chosen: with a key, the pedal, the mouse, or Enter. */
  async choose(scope: Scope, choices: { label: string; about?: string; main?: boolean; quiet?: boolean }[], { hidden = false, calm = false, lowest, read, high }: Choosing = {}): Promise<number> {
    const main = Math.max(0, choices.findIndex((choice) => choice.main));
    const life = scope.child();
    // What is still held down belongs to what came before.
    let free = input.held.size === 0 && !input.pedalDown;
    // Somebody who is still playing along doesn't choose. After a piece it has to be quiet for a moment first.
    let open = now() + (calm ? 900 : 380);
    // But whoever presses again and again wants to go on, and must not be locked out.
    const latest = now() + 2600;
    let first: { midi: number; time: number } | null = null;
    let many = false;
    try {
      return await life.promise<number>((done) => {
        this.keyboard.range = [settings.low, settings.high];
        const pick = (at: number) => { voice.quiet(); this.keyboard.flashZone(at); done(at); };
        if (!hidden) this.keyboard.zones(choices.map((choice, at) => ({ ...choice, run: () => pick(at) }) satisfies Zone));
        this.wants = { kind: "choose", count: choices.length, main };
        life.onDown(({ midi }) => {
          if (!free) return;
          if (now() < open) { if (calm) open = Math.min(latest, now() + 900); return; }
          if (input.held.size > 1) many = true;
          else { first = { midi, time: now() }; many = false; }
        });
        life.onUp(({ midi }) => {
          if (!free) { if (input.held.size === 0 && !input.pedalDown) { free = true; open = now() + 200; } return; }
          if (high && first?.midi === midi && !many && midi === settings.high) { first = null; high(); return; }
          // Several keys at once is somebody who plays and not somebody who chooses.
          if (first && first.midi === midi && !many && !(this.lowestIsMenu && midi === settings.low)) pick(midi === settings.low && lowest !== undefined ? lowest : this.keyboard.zoneOf(midi, choices.length));
          if (input.held.size === 0) { first = null; many = false; }
        });
        life.onPedal((down) => {
          if (!free) { if (!down && input.held.size === 0) { free = true; open = now() + 200; } return; }
          if (down && this.pedalGoesOn && now() >= open && input.held.size === 0) pick(main);
        });
        // Whoever knows the way has chosen by now. The others hear it.
        const options = choicesAloud(choices.map(({ label }) => label), read);
        if (choices.length > 1 && !/Low keys|From low|Press low/.test(this.said)) { this.options = options; life.atEnd(() => { this.options = ""; }); }
        if (choices.length > 1 && isNew()) void voice.ready().then(() => { if (!life.ended) { const hear = after(2200, () => { if (!/Low keys|From low|Press low/.test(this.said)) voice.next(options); }); life.atEnd(() => clearTimeout(hear)); } });
        const reminder = after(900, () => { if (!free && input.pedalDown) this.tell("Lift the pedal first."); });
        life.atEnd(() => clearTimeout(reminder));
        const keys = (event: KeyboardEvent) => {
          if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
          const number = Number(event.key);
          if (event.key === "Enter" && !(event.target as HTMLElement).closest("button, a, input, select")) { event.preventDefault(); pick(main); }
          else if (number >= 1 && number <= choices.length && !(event.target as HTMLElement).closest("input, select")) pick(number - 1);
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
