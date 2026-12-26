/** Green or red on a key that was just pressed. Green stays as long as the key is held, so that it can also be seen by somebody who looks up late. */
import { input } from "./input.ts";
import { burst } from "./sparks.ts";

const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
export function glow(key: HTMLElement | undefined, midi: number, right: boolean): void {
  if (!key) return;
  // The end of an older press must not take the color from this one.
  clearTimeout(timers.get(key));
  key.classList.remove("good", "wrong");
  void key.offsetWidth;
  key.classList.add(right ? "good" : "wrong");
  if (right) burst(key, midi);
  const end = () => {
    if (right && input.held.has(midi)) { timers.set(key, setTimeout(end, 40)); return; }
    key.classList.remove("good", "wrong");
  };
  timers.set(key, setTimeout(end, right ? 500 : 900));
}
