import "@fontsource-variable/onest";
import "../tokens.css";
import "../piano.css";
import "./site.css";
import "../app/keys.css?site";
import { el, svg } from "../app/dom.ts";
import { input } from "../app/input.ts";
import { sound } from "../app/sound.ts";

const nav = document.querySelector<HTMLElement>(".nav")!;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const look = () => nav.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", look, { passive: true });
look();

const demo = document.getElementById("demo");
if (demo) {
  input.on("down", ({ midi, velocity }) => { sound.wake(); sound.playedDown(midi, velocity); });
  input.on("up", ({ midi }) => sound.playedUp(midi));
  input.listenToLetters();
  choir(document.getElementById("choir")!);
  // The sheet music is the largest part, so the page is there before it.
  void show(demo);
}

/** The real sheet, falling notes, and keys of the app. They play a song without a sound until you press a key yourself. */
async function show(root: HTMLElement) {
  const [{ Sheet }, { Falling }, { Keyboard }, { song }, { beatTicks }] = await Promise.all([import("../app/sheet.ts"), import("../app/falling.ts"), import("../app/keyboard.ts"), import("../content/songs.ts"), import("../app/score.ts")]);
  await document.fonts.ready;
  const score = song("ode");
  const sheet = new Sheet();
  const falling = new Falling();
  const keyboard = new Keyboard();
  keyboard.names("all");
  const last = 7;
  const notes = score.notes.filter((note) => note.bar <= last);
  const end = score.bars[last].start + score.bars[last].ticks;
  const pauseIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>';
  const playIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const button = el("button", { type: "button", class: "playback" });
  root.append(el("div", { class: "middle sheet" }, sheet.root), el("div", { class: "strip" }, el("div", { class: "strip-inner with-falling" }, falling.canvas, keyboard.root)), button);
  sheet.draw(score, { hands: "b", from: 0, to: last, fingers: true });
  falling.span = 6;
  falling.set(notes, [], score.bars.slice(0, last + 1).map((bar) => bar.start), 0, true, false);

  const tick = 640 / beatTicks(score);
  let at = 0;
  let before = 0;
  let playing = !still.matches;
  let visible = true;
  let touched = 0;
  let lit = "";
  const paint = () => { button.replaceChildren(svg(playing ? pauseIcon : playIcon)); button.setAttribute("aria-label", playing ? "Pause" : "Play"); };
  const place = () => {
    falling.go(at);
    const on = notes.filter((note) => note.start <= at && at < note.start + note.ticks * 0.92);
    const now = on.map((note) => note.id).join();
    if (now === lit) return;
    lit = now;
    keyboard.light(on.map(({ midi, hand, finger }) => ({ midi, hand, finger })));
    if (on.length) sheet.go(Math.max(...on.map((note) => note.start)));
  };
  const step = (time: number) => {
    const passed = Math.min(60, time - before);
    before = time;
    if (playing && visible && time - touched > 4000) {
      at += passed / tick;
      if (at > end + 90) { at = -40; sheet.go(0, false); }
      place();
    }
    requestAnimationFrame(step);
  };
  // Your own keys come first. The song waits, and goes on when you have stopped.
  input.on("down", () => { touched = performance.now(); if (lit) { lit = ""; keyboard.light([]); } });
  button.onclick = () => { playing = !playing; touched = -5000; paint(); };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(root);
  paint();
  touched = -5000;
  place();
  requestAnimationFrame((time) => { before = time; step(time); });
  root.classList.add("ready");
}

/** A row of logos that sound like the white keys from middle C. */
function choir(root: HTMLElement) {
  const whites = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83];
  const singers = new Map(whites.map((midi, i) => [midi, el("button", { type: "button", "aria-label": `${"CDEFGAB"[i % 7]}${i < 7 ? 4 : 5}`, "data-midi": midi }, el("i"))]));
  root.append(...singers.values());
  input.on("down", ({ midi }) => singers.get(midi)?.classList.add("sings"));
  input.on("up", ({ midi }) => singers.get(midi)?.classList.remove("sings"));
  let now = 0;
  const go = (midi: number) => { if (midi === now) return; if (now) input.up(now, "screen"); now = midi; if (midi) input.down(midi, 0.6, "screen"); };
  const under = (event: PointerEvent) => Number(document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-midi]")?.dataset.midi ?? 0);
  root.addEventListener("pointerdown", (event) => { root.setPointerCapture(event.pointerId); go(under(event)); });
  root.addEventListener("pointermove", (event) => { if (event.buttons) go(singers.has(under(event)) ? under(event) : 0); });
  for (const kind of ["pointerup", "pointercancel"]) root.addEventListener(kind, () => go(0));
  // With Enter or Space, for everyone who doesn't use a mouse.
  root.addEventListener("click", (event) => { if (event.detail) return; const midi = Number((event.target as HTMLElement).closest<HTMLElement>("[data-midi]")?.dataset.midi); input.down(midi, 0.6, "screen"); setTimeout(() => input.up(midi, "screen"), 400); });
}
