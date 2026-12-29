/** Green or red on a key that was just pressed. Green stays as long as the key is held, so that it can also be seen by somebody who looks up late.
    A held key fills up. If the note has a length, it is full when it was held long enough. */
import { input, type Press } from "./input.ts";
import { shine } from "./beams.ts";
import { real } from "./clock.ts";
import { calm, el } from "./dom.ts";

const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
const presses = new WeakMap<HTMLElement, Press>();
/** Without a length it takes this long. */
const FULL = 2400;

/** Says no if it only goes on. "length" is how long the note lasts, in milliseconds. "long" says that its end is worth a sign. */
export function glow(key: HTMLElement | undefined, midi: number, right: boolean, length = 0, long = false): boolean {
  if (!key) return false;
  const press = input.held.get(midi);
  // The last key of a chord marks the others again. Their light just goes on.
  if (right && press && presses.get(key) === press && key.classList.contains("good")) return false;
  if (press) presses.set(key, press);
  // The end of an older press must not take the color from this one.
  clearTimeout(timers.get(key));
  key.classList.remove("good", "wrong", "long");
  void key.offsetWidth;
  const full = Math.max(500, length ? real(length) * 0.9 : FULL);
  key.style.setProperty("--full", `${Math.round(full)}ms`);
  key.classList.add(right ? "good" : "wrong");
  if (right && long) key.classList.add("long");
  key.querySelector(".hit")?.remove();
  if (right && !calm()) { const hit = el("i", { class: "hit", "aria-hidden": "true" }); hit.onanimationend = () => hit.remove(); key.prepend(hit); }
  if (right) shine(key, midi, full, long, press?.velocity ?? 0.5);
  const end = () => {
    if (right && input.held.has(midi)) { timers.set(key, setTimeout(end, 40)); return; }
    key.classList.remove("good", "wrong", "long");
  };
  timers.set(key, setTimeout(end, right ? 500 : 900));
  return true;
}
