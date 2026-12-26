/** A beam of light where a right key was hit. It lasts as long as the key is held, and never takes a click or a place on the page.
    Each beam is one small box that only fades, so a slow computer keeps up while you play. */
import { calm } from "./dom.ts";
import { input } from "./input.ts";

interface Beam { key: HTMLElement; midi: number; light: HTMLElement; since: number; gone: boolean }
let beams: Beam[] = [];
let watching = 0;

export function shine(key: HTMLElement, midi: number): void {
  if (calm()) return;
  // The small piano stays quiet while its keys are also there in large.
  if (key.classList.contains("key") && document.querySelector(".closeup .big-key")?.getClientRects().length) return;
  const box = key.getBoundingClientRect();
  if (!box.width) return;
  // The last key of a chord lights up the others once more, without a second light on top.
  for (const one of beams) if (one.key === key && !one.gone) { one.gone = true; one.light.remove(); }
  // Where notes fall, they hit the top of the key. Elsewhere the words are up there, so the light comes from the front of the key.
  const dark = !!key.closest(".fall"), front = key.classList.contains("big-key") && !dark;
  const far = dark ? Math.min(170, box.width * 1.1) : Math.min(46, box.width * 0.34);
  const light = document.createElement("i");
  light.className = `beam${dark ? " strong" : ""}${front ? " front" : ""}`;
  light.setAttribute("aria-hidden", "true");
  light.style.cssText = `left:${box.left}px;top:${front ? box.bottom : box.top - far}px;width:${box.width}px;height:${far}px`;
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
