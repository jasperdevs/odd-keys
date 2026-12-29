/** Where a hand lies: which key each of its five fingers has, for every note of an exercise. */
import { isBlack, type Hand } from "./score.ts";

export interface Pressed { midi: number; finger?: number }
/** From the thumb to the little finger. Nothing means: somewhere between its neighbors. */
export type Fingers = (number | null)[];

const next = (midi: number, way: number) => { do midi += way; while (isBlack(midi)); return midi; };

const wide = (fingers: Fingers) => { const keys = fingers.filter((midi) => midi !== null); return Math.max(...keys) - Math.min(...keys); };
/** One hand without moving: every finger keeps its key, in order, and nothing is stretched beyond an octave, also not the fingers that only rest. */
function fits(keys: Map<number, number>, side: Hand): boolean {
  const all = [...keys].sort(([a], [b]) => a - b), way = side === "r" ? 1 : -1;
  return all.every(([finger, midi], i) => !i || (midi - all[i - 1][1]) * way >= finger - all[i - 1][0]) && wide(whole(keys, side)) <= (Math.abs(all[all.length - 1][1] - all[0][1]) === 12 ? 12 : 14);
}
/** The fingers that have nothing to play lie on the white keys beside the others. */
function whole(keys: Map<number, number>, side: Hand): Fingers {
  const fingers: Fingers = [1, 2, 3, 4, 5].map((finger) => keys.get(finger) ?? null), way = side === "r" ? 1 : -1;
  const first = fingers.findIndex((one) => one !== null), last = 4 - [...fingers].reverse().findIndex((one) => one !== null);
  for (let i = first - 1; i >= 0; i--) fingers[i] = next(fingers[i + 1]!, -way);
  for (let i = last + 1; i < 5; i++) fingers[i] = next(fingers[i - 1]!, way);
  return fingers;
}
/** For every note where the hand lies then. Notes that need no move share the same object. */
export function handAt(notes: Pressed[], side: Hand): Fingers[] {
  if (!notes.length || notes.some((note) => !note.finger)) return [];
  const all: Fingers[] = [];
  let keys = new Map<number, number>(), from = 0;
  const close = (to: number) => { const hand = whole(keys, side); for (; from < to; from++) all.push(hand); };
  notes.forEach(({ midi, finger }, i) => {
    const more = new Map(keys).set(finger!, midi);
    if (keys.has(finger!) && keys.get(finger!) !== midi || !fits(more, side)) { close(i); keys = new Map([[finger!, midi]]); }
    else keys = more;
  });
  close(notes.length);
  return all;
}

/** What the hand does before this note, in words. Under the thumb and over it is another movement than lifting the hand. */
export function moveTo(before: Pressed, now: Pressed, side: Hand, name: string, reach = 2): string {
  const way = (now.midi - before.midi) * (side === "r" ? 1 : -1);
  if (!way) return `${now.finger === 1 ? "The thumb" : `Finger ${now.finger}`} takes over ${name}.`;
  if (Math.abs(way) <= reach && way > 0 && before.finger !== 5 && now.finger === 1) return `The thumb goes under, to ${name}.`;
  if (Math.abs(way) <= reach && way < 0 && now.finger !== 5 && before.finger === 1) return `Finger ${now.finger} climbs over the thumb, to ${name}.`;
  return `Move your hand. ${now.finger === 1 ? "The thumb" : `Finger ${now.finger}`} goes on ${name}.`;
}

export interface Spot { x: number; y: number }
/** One finger from its root to its tip: a little narrower at the end, with a round tip. */
function finger(root: Spot, bend: Spot, tip: Spot, thick: number, thin: number, slim = 0): string {
  const left: string[] = [], right: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, u = 1 - t;
    const x = u * u * root.x + 2 * u * t * bend.x + t * t * tip.x, y = u * u * root.y + 2 * u * t * bend.y + t * t * tip.y;
    const dx = 2 * u * (bend.x - root.x) + 2 * t * (tip.x - bend.x), dy = 2 * u * (bend.y - root.y) + 2 * t * (tip.y - bend.y), long = Math.hypot(dx, dy) || 1;
    // A joint is a little wider than what lies around it.
    const half = (thin + (thick - thin) * u ** (1 + slim) + Math.sin(t * Math.PI * 2 - 1) * thick * 0.025) / 2;
    left.push(`${(x - (dy / long) * half).toFixed(1)} ${(y + (dx / long) * half).toFixed(1)}`); right.unshift(`${(x + (dy / long) * half).toFixed(1)} ${(y - (dx / long) * half).toFixed(1)}`);
  }
  return `<path d="M${left.join("L")}L${right.join("L")}Z"/><circle cx="${tip.x}" cy="${tip.y}" r="${thin / 2}"/>`;
}
export const wideOf = (big: number) => Math.max(17, Math.min(62, big * 0.66));
/** Melts the parts of a hand into one shape, with round corners between the fingers, and draws one line around it. */
export const skin = (big: number) => `<filter id="skin" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${(wideOf(big) * 0.1).toFixed(1)}"/><feColorMatrix values="0 0 0 0 0.23 0 0 0 0 0.23 0 0 0 0 0.26 0 0 0 16 -7.5" result="body"/><feMorphology in="body" operator="dilate" radius="${wideOf(big) < 26 ? 1.4 : 2}"/><feColorMatrix values="0 0 0 0 0.96 0 0 0 0 0.96 0 0 0 0 0.97 0 0 0 1 0"/><feMerge><feMergeNode/><feMergeNode in="body"/></feMerge></filter>`;
/** The hand from above, with its fingertips on these spots. "big" is the width of a white key, "low" the front edge of the keys. */
export function drawHand(tips: Spot[], active: number[], side: Hand, big: number, low: number): string {
  const wide = wideOf(big), way = side === "r" ? 1 : -1;
  // The knuckles stand a little closer together than the fingertips, in an arch.
  const step = Math.min(wide * 1.3, Math.max(wide * 1.02, (Math.abs(tips[4].x - tips[1].x) / 3) * 0.86));
  // A thumb that reaches far takes the whole hand along.
  const reach = Math.max(0, Math.abs(tips[1].x - tips[0].x) - wide * 1.6);
  const middle = (tips[1].x + tips[2].x + tips[3].x + tips[4].x) / 4 - way * (wide * 0.1 + Math.min(reach * 0.4, wide * 1.5));
  // On black keys the whole hand goes further in. The fingers don't get longer.
  const inside = Math.max(0, low * 0.8 - (tips[1].y + tips[2].y + tips[3].y) / 3), top = low + wide * 0.75 - inside * 0.75;
  const inner = middle - way * (step * 1.5 + wide * 0.5), outer = middle + way * (step * 1.5 + wide * 0.44), end = top + Math.max(wide * 5, 170);
  const roots = [0, 0.1, 0, 0.12, 0.42].map((down, i) => (i ? { x: middle + way * (i - 2.5) * step, y: top + down * wide } : { x: inner + way * wide * 0.95, y: top + wide * 2.1 }));
  const thick = [1.34, 1.04, 1.06, 1.02, 0.92], thin = [0.98, 0.88, 0.9, 0.88, 0.8];
  // A finger on a black key goes straight back first, so it stays off the letters beside it. A thumb is nearly straight, with one soft joint.
  const far = (i: number) => (i ? Math.max(0, Math.min(1, (roots[i].y - tips[i].y) / wide / 1.2 - 1.9)) : 0);
  const bends = tips.map((tip, i) => {
    const root = roots[i], dx = root.x - tip.x, dy = root.y - tip.y;
    if (!i) return { x: tip.x + dx * 0.4 - way * dy * 0.12, y: tip.y + dy * 0.52 + Math.abs(dx) * 0.08 };
    return { x: tip.x + dx * (0.55 - 0.45 * far(i)), y: tip.y + dy * (0.5 + 0.08 * far(i)) };
  });
  const fingers = tips.map((tip, i) => finger(roots[i], bends[i], tip, wide * thick[i], wide * thin[i] * (1 - 0.08 * far(i)), i ? far(i) : 0.5)).join("");
  /** A point beside a finger: "part" goes from its root to its tip, "side" is how far from its middle. */
  const beside = (i: number, part: number, side: number): Spot => { const u = 1 - part; return { x: u * u * roots[i].x + 2 * u * part * bends[i].x + part * part * tips[i].x + way * side * wide, y: u * u * roots[i].y + 2 * u * part * bends[i].y + part * part * tips[i].y }; };
  // Skin between the thumb and finger 2, and a soft edge from the little finger and from the thumb down the sides of the hand. Without them the outline has corners.
  const thumb = beside(0, 0.4, 0.34), index = beside(1, 0.14, -0.4), little = beside(4, 0.55, 0.3), ball = beside(0, 0.35, -0.42);
  const webs = `<path d="M${thumb.x} ${thumb.y}Q${inner + way * wide * 0.1} ${roots[1].y + wide * 0.75} ${index.x} ${index.y}L${roots[1].x} ${roots[1].y + wide}L${roots[0].x} ${roots[0].y}Z"/><path d="M${little.x} ${little.y}Q${outer + way * wide * 0.06} ${roots[4].y} ${outer + way * wide * 0.04} ${top + wide * 2.2}L${roots[3].x} ${top + wide * 2.2}L${roots[4].x} ${roots[4].y}Z"/><path d="M${ball.x} ${ball.y}Q${inner + way * wide * 0.05} ${roots[0].y + wide * 0.5} ${inner + way * wide * 0.4} ${top + wide * 4.6}H${middle}L${roots[0].x} ${roots[0].y}Z"/>`;
  const palm = `<path d="M${inner} ${roots[1].y}Q${middle} ${top - wide * 0.2} ${outer} ${roots[4].y}C${outer + way * wide * 0.16} ${top + wide * 1.6} ${outer} ${top + wide * 2.6} ${outer - way * wide * 0.45} ${end}H${inner + way * wide * 0.55}C${inner + way * wide * 0.3} ${top + wide * 3.4} ${inner - way * wide * 0.1} ${top + wide * 2.6} ${inner} ${roots[1].y}Z"/>`;
  const round = Math.max(7.8, Math.min(wide * 0.34, 20));
  return `<g filter="url(#skin)">${fingers}${webs}${palm}</g>${tips.map(({ x, y }, i) => { const on = active.includes(i + 1); return `${on ? `<circle cx="${x}" cy="${y}" r="${round}" fill="#fff"/>` : ""}<text x="${x}" y="${y}" dy="0.35em" text-anchor="middle" font-size="${round * 1.4}" font-weight="700" fill="${on ? "#101012" : "#d4d4d9"}">${i + 1}</text>`; }).join("")}`;
}
