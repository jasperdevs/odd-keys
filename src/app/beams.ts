/** A beam of light where a right key was hit. It lasts as long as the key is held, and never takes a click or a place on the page. */
import { calm } from "./dom.ts";
import { input } from "./input.ts";

/** "dark" is where notes fall. There the light can be strong. */
interface Glow { key: HTMLElement; midi: number; x: number; y: number; wide: number; dark: boolean; front: boolean; since: number; left: number }
const glows: Glow[] = [];
let canvas: HTMLCanvasElement | null = null;
let color = "";
let last = 0;
let running = false;

export function shine(key: HTMLElement, midi: number): void {
  if (calm()) return;
  // The small piano stays quiet while its keys are also there in large.
  if (key.classList.contains("key") && document.querySelector(".closeup .big-key")?.getClientRects().length) return;
  const box = key.getBoundingClientRect();
  if (!box.width) return;
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.className = "beams";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
  }
  color = getComputedStyle(key).getPropertyValue("--right").trim() || "#34d06a";
  // The last key of a chord lights up the others once more, without a second light on top.
  const again = glows.findIndex((one) => one.key === key && one.left === 1);
  if (again >= 0) glows.splice(again, 1);
  // Where notes fall, they hit the top of the key. Elsewhere the words are up there, so the light comes from the front of the key.
  const dark = !!key.closest(".fall"), front = key.classList.contains("big-key") && !dark;
  const glow = { key, midi, x: box.left + box.width / 2, y: front ? box.bottom : box.top, wide: box.width, dark, front, since: 0, left: 1 };
  glows.push(glow);
  if (!running) { running = true; last = performance.now(); requestAnimationFrame(draw); }
}

function draw(time: number) {
  const passed = Math.min(50, Math.max(0, time - last));
  last = time;
  const ratio = Math.min(2, devicePixelRatio || 1), width = innerWidth, height = innerHeight, pen = canvas!.getContext("2d")!;
  if (canvas!.width !== Math.round(width * ratio) || canvas!.height !== Math.round(height * ratio)) { canvas!.width = Math.round(width * ratio); canvas!.height = Math.round(height * ratio); }
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, width, height);
  pen.globalAlpha = 1;
  pen.fillStyle = color;
  const base = String(pen.fillStyle);
  for (let i = glows.length - 1; i >= 0; i--) {
    const one = glows[i];
    one.since += passed;
    const held = one.key.isConnected && input.held.has(one.midi);
    if (!held && one.since > 90) one.left -= passed / 180;
    if (one.left <= 0) { glows.splice(i, 1); continue; }
    // A beam as wide as the key, with a bright edge where it was hit. Strong at first, then calm for as long as the key is down.
    const hit = Math.max(0, 1 - one.since / 260), way = one.front ? 1 : -1, far = (one.dark ? Math.min(170, one.wide * 1.1) : Math.min(46, one.wide * 0.34)) * (0.7 + 0.3 * hit);
    const from = one.x - one.wide / 2, beam = pen.createLinearGradient(0, one.y, 0, one.y + way * far);
    beam.addColorStop(0, `${base}${one.dark ? "b0" : "70"}`);
    beam.addColorStop(0.35, `${base}${one.dark ? "48" : "30"}`);
    beam.addColorStop(1, `${base}00`);
    pen.globalAlpha = (0.55 + 0.45 * hit) * one.left;
    pen.fillStyle = beam;
    pen.fillRect(from, Math.min(one.y, one.y + way * far), one.wide, far);
    if (!one.dark) continue;
    pen.globalAlpha = (0.75 + 0.25 * hit) * one.left;
    pen.shadowColor = base;
    pen.shadowBlur = (10 + 16 * hit) * ratio;
    pen.fillStyle = "#f2fff6";
    pen.beginPath(); pen.roundRect(from, one.y - 1, one.wide, 5, 2.5); pen.fill();
    pen.shadowBlur = 0;
  }
  pen.globalAlpha = 1;
  running = glows.length > 0;
  if (running) requestAnimationFrame(draw); else pen.clearRect(0, 0, width, height);
}
