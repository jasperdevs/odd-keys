/** A beam of light where a right key was hit. It grows as long as the key is held, and lifts off when you let go. It never takes a click or a place on the page.
    A hard press gives more light than a soft one.
    Each beam is one small box that only fades, so a slow computer keeps up while you play. */
import { warmth } from "./feel.ts";
import { calm } from "./dom.ts";
import { input } from "./input.ts";

interface Beam { key: HTMLElement; midi: number; light: HTMLElement; since: number; full: number; gone: boolean }
let beams: Beam[] = [];
let watching = 0;

export function shine(key: HTMLElement, midi: number, full: number, long: boolean, velocity: number): void {
  if (calm()) return;
  const box = key.getBoundingClientRect();
  if (!box.width) return;
  // The same key again, before the old light was gone.
  for (const one of beams) if (one.key === key && !one.gone) { one.gone = true; one.light.remove(); }
  const large = key.classList.contains("big-key");
  // A large key without falling notes glows by itself, because the words are right above it. See .big-key.good in look.css.
  if (large && !key.closest(".fall")) { spill(key, midi, full, velocity); return; }
  // The small light ends below the large keys.
  const above = large ? 0 : document.querySelector(".closeup")?.getBoundingClientRect().bottom ?? 0;
  const hard = Math.max(0, Math.min(1, (velocity - 0.2) / 0.6));
  const room = large ? key.closest(".fall")!.clientHeight - key.parentElement!.clientHeight : box.top - above - 6;
  const far = Math.max(22, Math.min(large ? Math.min(230, room * 0.85) : Math.min(84, room), (large ? box.width * 1.7 : 84) * (0.75 + 0.35 * hard)));
  const light = document.createElement("i");
  light.className = `beam${long ? " long" : ""}`;
  light.setAttribute("aria-hidden", "true");
  light.style.cssText = `left:${box.left}px;top:${box.top - far}px;width:${box.width}px;height:${far}px;--full:${Math.round(full)}ms;--hard:${hard.toFixed(2)};--warm:${warmth().toFixed(2)}`;
  document.body.append(light);
  beams.push({ key, midi, light, since: performance.now(), full, gone: false });
  watching ||= window.setInterval(watch, 40);
}

/** The light of a large key falls on the keys around it. */
function spill(key: HTMLElement, midi: number, full: number, velocity: number) {
  const piano = key.parentElement!.getBoundingClientRect(), box = key.getBoundingClientRect();
  const light = document.createElement("i");
  light.className = "spill";
  light.setAttribute("aria-hidden", "true");
  light.style.cssText = `left:${piano.left}px;top:${piano.top}px;width:${piano.width}px;height:${piano.height}px;--x:${box.left - piano.left + box.width / 2}px;--y:${key.classList.contains("black") ? 52 : 82}%;--far:${Math.round(box.width * 2.6)}px;--hard:${Math.max(0, Math.min(1, velocity)).toFixed(2)};--warm:${warmth().toFixed(2)}`;
  document.body.append(light);
  beams.push({ key, midi, light, since: performance.now(), full, gone: false });
  watching ||= window.setInterval(watch, 40);
}

function watch() {
  for (const one of beams) {
    if (one.gone || (one.key.isConnected && input.held.has(one.midi)) || performance.now() - one.since < 90) continue;
    one.gone = true;
    // The longer it was held, the higher it lifts off.
    one.light.style.setProperty("--held", Math.min(1, (performance.now() - one.since) / one.full).toFixed(2));
    one.light.classList.add("leaves");
    window.setTimeout(() => one.light.remove(), 480);
  }
  beams = beams.filter((one) => !one.gone);
  if (!beams.length) { clearInterval(watching); watching = 0; }
}
