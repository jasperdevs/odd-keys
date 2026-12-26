/** Light and sparks where a right key was hit. They last as long as the key is held, and never take a click or a place on the page. */
import { calm } from "./dom.ts";
import { input } from "./input.ts";

interface Glow { key: HTMLElement; midi: number; x: number; y: number; wide: number; way: number; since: number; left: number; more: number }
interface Spark { x: number; y: number; vx: number; vy: number; size: number; age: number; life: number; white: boolean }

const glows: Glow[] = [];
const sparks: Spark[] = [];
let canvas: HTMLCanvasElement | null = null;
let color = "";
let last = 0;
let running = false;

const throwOne = ({ x, y, wide, way }: Glow, strong: number) => {
  const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.3, speed = (0.12 + Math.random() * 0.3) * (0.5 + wide / 160) * strong;
  sparks.push({ x: x + (Math.random() - 0.5) * wide * 0.7, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * way, size: Math.max(1.5, wide * (0.022 + Math.random() * 0.04)), age: 0, life: 260 + Math.random() * 380, white: Math.random() < 0.35 });
};

export function burst(key: HTMLElement, midi: number): void {
  if (calm()) return;
  // The small piano stays quiet while its keys are also there in large.
  if (key.classList.contains("key") && document.querySelector(".closeup .big-key")?.getClientRects().length) return;
  const box = key.getBoundingClientRect();
  if (!box.width) return;
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.className = "sparks";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
  }
  color = getComputedStyle(key).getPropertyValue("--right").trim() || "#2fd366";
  // The last key of a chord lights up the others once more, without a second light on top.
  const again = glows.find((one) => one.key === key && one.left === 1);
  if (again) glows.splice(glows.indexOf(again), 1);
  // Where notes fall, they hit the top of the key. Elsewhere the words are up there, so the light comes from the front of the key.
  const front = key.classList.contains("big-key") && !key.closest(".fall");
  const glow = { key, midi, x: box.left + box.width / 2, y: front ? box.bottom : box.top, way: front ? -1 : 1, wide: box.width, since: 0, left: 1, more: 0 };
  glows.push(glow);
  for (let i = 0; i < 20; i++) throwOne(glow, 1);
  if (!running) { running = true; last = performance.now(); requestAnimationFrame(draw); }
}

function draw(time: number) {
  const passed = Math.min(50, Math.max(0, time - last));
  last = time;
  const ratio = Math.min(2, devicePixelRatio || 1), width = innerWidth, height = innerHeight, pen = canvas!.getContext("2d")!;
  if (canvas!.width !== Math.round(width * ratio) || canvas!.height !== Math.round(height * ratio)) { canvas!.width = Math.round(width * ratio); canvas!.height = Math.round(height * ratio); }
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, width, height);
  // The same color with nothing left of it at the edge. A plain "transparent" would be a gray edge.
  pen.fillStyle = color;
  const base = String(pen.fillStyle);
  for (let i = glows.length - 1; i >= 0; i--) {
    const one = glows[i];
    one.since += passed;
    const held = one.key.isConnected && input.held.has(one.midi);
    if (!held && one.since > 120) one.left -= passed / 240;
    if (one.left <= 0 || !one.key.isConnected && one.since > 400) { glows.splice(i, 1); continue; }
    if (held && (one.more += passed) > 70) { one.more = 0; throwOne(one, 0.7); }
    // Bright when it is hit, then a calm light for as long as the key is down.
    const strong = (0.55 + 0.45 * Math.max(0, 1 - one.since / 260)) * one.left, far = one.wide * (0.75 + 0.35 * Math.max(0, 1 - one.since / 260));
    pen.save();
    pen.translate(one.x, one.y);
    pen.scale(1, 0.55);
    const light = pen.createRadialGradient(0, 0, 0, 0, 0, far);
    light.addColorStop(0, "#fff");
    light.addColorStop(0.12, "#ffffffd0");
    light.addColorStop(0.28, `${base}b8`);
    light.addColorStop(1, `${base}00`);
    pen.globalAlpha = strong;
    pen.fillStyle = light;
    pen.fillRect(-far, -far, far * 2, far * 2);
    pen.restore();
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const one = sparks[i];
    one.age += passed;
    if (one.age > one.life) { sparks.splice(i, 1); continue; }
    one.vy += passed * 0.0007;
    one.x += one.vx * passed;
    one.y += one.vy * passed;
    const left = 1 - one.age / one.life;
    pen.globalAlpha = left;
    pen.fillStyle = color;
    pen.beginPath(); pen.arc(one.x, one.y, one.size * (0.4 + 0.6 * left), 0, 7); pen.fill();
    if (one.white) { pen.fillStyle = "#fff"; pen.beginPath(); pen.arc(one.x, one.y, one.size * 0.5 * left, 0, 7); pen.fill(); }
  }
  pen.globalAlpha = 1;
  running = glows.length + sparks.length > 0;
  if (running) requestAnimationFrame(draw);
}
