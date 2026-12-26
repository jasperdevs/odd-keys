/** A beam of light where a right key was hit. It lasts as long as the key is held, and never takes a click or a place on the page.
    Each beam is one small box that only fades, so a slow computer keeps up while you play. */
import { calm } from "./dom.ts";
import { input } from "./input.ts";

interface Beam { key: HTMLElement; midi: number; light: HTMLElement; since: number; gone: boolean }
let beams: Beam[] = [];
let watching = 0;

export function shine(key: HTMLElement, midi: number): void {
  if (calm()) return;
  const box = key.getBoundingClientRect();
  if (!box.width) return;
  // The last key of a chord lights up the others once more, without a second light on top.
  for (const one of beams) if (one.key === key && !one.gone) { one.gone = true; one.light.remove(); }
  const large = key.classList.contains("big-key");
  // A large key without falling notes glows by itself, because the words are right above it. See .big-key.good in look.css.
  if (large && !key.closest(".fall")) return;
  // The small light ends below the large keys.
  const above = large ? 0 : document.querySelector(".closeup")?.getBoundingClientRect().bottom ?? 0;
  const far = large ? Math.min(120, box.width * 0.9) : Math.max(22, Math.min(84, box.top - above - 6));
  const light = document.createElement("i");
  light.className = "beam";
  light.setAttribute("aria-hidden", "true");
  light.style.cssText = `left:${box.left}px;top:${box.top - far}px;width:${box.width}px;height:${far}px`;
  document.body.append(light);
  beams.push({ key, midi, light, since: performance.now(), gone: false });
  watching ||= window.setInterval(watch, 40);
}

function watch() {
  for (const one of beams) {
    if (one.gone || (one.key.isConnected && input.held.has(one.midi)) || performance.now() - one.since < 90) continue;
    one.gone = true;
    one.light.classList.add("leaves");
    window.setTimeout(() => one.light.remove(), 180);
  }
  beams = beams.filter((one) => !one.gone);
  if (!beams.length) { clearInterval(watching); watching = 0; }
}
