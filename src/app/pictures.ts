/** Drawings of the body and the hands. Flat shapes in the color of the text, so they work on light and dark. */
import { svg } from "./dom.ts";

export type Picture = "sit" | "curve" | "fingers";
const names: Record<Picture, string> = {
  sit: "Somebody at the piano, from the side. The back is upright, the elbow is level with the keys, and the feet are flat on the floor.",
  curve: "Two hands from the side. On the left the fingers are curved and the wrist is level. On the right the wrist hangs down and the fingers are flat.",
  fingers: "Both hands from above. The thumbs are 1, the little fingers are 5.",
};
const line = (d: string, width: number, color = "currentColor", more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** With an edge in the color of the page, so that it stands out from what lies behind it. */
const over = (d: string, width: number) => line(d, width + 10, "var(--paper)") + line(d, width);
const word = (x: number, y: number, text: string, size = 20, color = "currentColor") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${color}">${text}</text>`;

/** The right hand from above. The left one is the same, mirrored, with its numbers turned back. */
function hand(left: boolean): string {
  const tips: [number, number][] = [[42, 150], [98, 62], [140, 42], [182, 58], [222, 100]];
  const roots: [number, number][] = [[104, 224], [116, 172], [144, 166], [172, 172], [194, 190]];
  const fingers = tips.map(([x, y], i) => line(`M${roots[i][0]} ${roots[i][1]}L${x} ${y}`, i ? 34 : 38)).join("");
  const palm = `<path d="M100 168Q148 148 208 180Q216 232 192 268L190 312H124L120 272Q84 244 100 168Z" fill="currentColor"/>`;
  const at = (x: number) => (left ? 280 - x : x);
  return `<g${left ? "" : ' transform="translate(300 0)"'}><g${left ? ' transform="translate(280 0) scale(-1 1)"' : ""}>${fingers}${palm}</g>${tips.map(([x, y], i) => word(at(x), y + 8, String(i + 1), 24, "var(--paper)")).join("")}${word(at(156), 246, left ? "Left" : "Right", 22, "var(--paper)")}</g>`;
}
/** Two white keys from the side, with their front edge. */
const keys = `<path d="M118 190h196v30H118z" fill="var(--quiet-over)"/><path d="M118 220h196v8H118z" fill="var(--quiet)"/>`;
const drawings: Record<Picture, () => string> = {
  fingers: () => `<svg viewBox="0 0 580 316">${hand(true)}${hand(false)}</svg>`,
  curve: () => `<svg viewBox="0 0 660 290">
    ${keys}
    <path d="M0 98L104 92Q150 66 196 74Q222 80 218 104Q210 122 176 126L112 140L0 146Z" fill="currentColor"/>
    ${over("M150 118L188 142L204 178", 24)}${over("M204 92Q254 88 262 126L260 178", 21)}${over("M200 90Q236 92 242 128L238 178", 21)}
    <path d="M100 94Q150 66 196 74Q222 80 218 100Q206 122 172 126L112 140Z" fill="currentColor"/>
    ${word(160, 270, "✓ Round, wrist level", 22)}
    <g transform="translate(340 0)" color="var(--quiet)">${keys}
    <path d="M0 176L92 196Q132 176 176 132Q196 122 212 134Q220 148 206 158L128 232Q104 246 84 240L0 224Z" fill="currentColor"/>
    ${line("M200 146L242 172L300 178", 20)}</g>${word(500, 270, "× Wrist hangs, fingers flat", 22)}</svg>`,
  sit: () => `<svg viewBox="0 0 560 400">
    ${line("M20 384H540", 6)}
    <path d="M360 196h150V120h24v264h-24V232H360z" fill="var(--quiet)"/>
    <path d="M356 184h118v14H356z" fill="currentColor"/>
    <path d="M96 268h108v16H96zM108 284h12v98h-12zM180 284h12v98h-12z" fill="var(--quiet)"/>
    <circle cx="182" cy="62" r="34" fill="currentColor"/>
    ${line("M178 112L174 236", 50)}${line("M182 244L296 252L300 360", 34)}${line("M300 366H334", 22)}
    ${over("M184 126L206 188L330 182", 24)}${line("M330 180L356 172L368 180", 14)}
    ${line("M216 212H346", 3, "currentColor", 'stroke-dasharray="2 10"')}</svg>`,
};
export function pictureOf(what: Picture): SVGElement {
  const picture = svg(drawings[what]());
  picture.setAttribute("class", "picture");
  picture.setAttribute("role", "img");
  picture.setAttribute("aria-label", names[what]);
  return picture;
}
