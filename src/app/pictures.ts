/** Drawings of the body and the hands. Flat shapes in the color of the text, so they work on light and dark. */
import { svg } from "./dom.ts";

export type Picture = "sit" | "curve" | "fingers" | "jumps" | "pedals" | "ornaments" | "clefs";
const names: Record<Picture, string> = {
  sit: "Somebody at the piano, from the side. The back is upright, the elbow is level with the keys, and the feet are flat on the floor.",
  curve: "Two hands from the side. On the left the fingers are curved and the wrist is level. On the right the wrist hangs down and the fingers are flat.",
  jumps: "On the left the D.S. sign, an S with a line through it and two dots. On the right the Coda sign, a circle with a cross.",
  ornaments: "Three signs: a tiny note before a big one, the letters tr above a note, and a wavy line beside a chord.",
  clefs: "A line of notes that starts with a treble clef. In the middle comes a small bass clef.",
  pedals: "The word Ped. and a star. Below them a line with a small peak in the middle.",
  fingers: "Both hands from above. The thumbs are 1, the little fingers are 5.",
};
const line = (d: string, width: number, color = "currentColor", more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** With an edge in the color of the page, so that it stands out from what lies behind it. */
const over = (d: string, width: number) => line(d, width + 10, "var(--paper)") + line(d, width);
const word = (x: number, y: number, text: string, size = 20, color = "currentColor") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${color}">${text}</text>`;

/** Melts the parts of a hand into one, so that there are no corners between the fingers and at the wrist. */
const melt = `<filter id="melt" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.5"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -8.5"/></filter>`;
/** The right hand from above. The left one is the same, mirrored, with its numbers turned back. */
function hand(left: boolean): string {
  const tips: [number, number][] = [[38, 158], [92, 58], [137, 36], [182, 52], [226, 100]];
  const roots: [number, number][] = [[122, 254], [114, 182], [142, 176], [170, 180], [195, 198]];
  const thin = [35, 32, 33, 32, 29], thick = [52, 29, 29, 29, 29];
  const fingers = tips.map(([x, y], i) => {
    const [a, b] = roots[i], long = Math.hypot(a - x, b - y), dx = (b - y) / long, dy = (x - a) / long, at = (px: number, py: number, half: number) => `${(px + dx * half).toFixed(1)} ${(py + dy * half).toFixed(1)}`;
    return `<path d="M${at(a, b, thick[i] / 2)}L${at(x, y, thin[i] / 2)}A${thin[i] / 2} ${thin[i] / 2} 0 0 0 ${at(x, y, -thin[i] / 2)}L${at(a, b, -thick[i] / 2)}Z"/>`;
  }).join("");
  const palm = `<path d="M99 182Q142 158 190 178L208 200C211 226 206 248 199 266C193 284 192 304 192 330H118C118 306 114 288 101 268C93 246 95 214 99 182Z"/><path d="M74 192Q93 214 100 200L130 230L112 280Q104 268 84 246Z"/>`;
  const at = (x: number) => (left ? 280 - x : x);
  return `<g${left ? "" : ' transform="translate(300 0)"'}><g${left ? ' transform="translate(280 0) scale(-1 1)"' : ""} fill="currentColor" filter="url(#melt)">${fingers}${palm}</g>${tips.map(([x, y], i) => word(at(x), y + 8, String(i + 1), 24, "var(--paper)")).join("")}${word(at(156), 246, left ? "Left" : "Right", 22, "var(--paper)")}</g>`;
}
/** Two white keys from the side, with their front edge. */
const keys = `<path d="M118 190h196v30H118z" fill="var(--quiet-over)"/><path d="M118 220h196v8H118z" fill="var(--quiet)"/>`;
const drawings: Record<Picture, () => string> = {
  ornaments: () => `<svg viewBox="0 0 460 190"><g fill="currentColor"><ellipse cx="52" cy="112" rx="8" ry="6" transform="rotate(-20 52 112)"/><ellipse cx="92" cy="104" rx="14" ry="10" transform="rotate(-20 92 104)"/><ellipse cx="226" cy="114" rx="14" ry="10" transform="rotate(-20 226 114)"/>${[64, 90, 116].map((y) => `<ellipse cx="396" cy="${y}" rx="14" ry="10" transform="rotate(-20 396 ${y})"/>`).join("")}<text x="232" y="34" text-anchor="middle" font-size="32" font-weight="700" font-style="italic" font-family="serif">tr</text></g>${line("M59 109V66L72 80", 3)}${line("M50 88L74 70", 2.5)}${line("M105 99V36M239 109V48M409 111V28", 4)}${line("M366 48q-10 8 0 16t0 16t0 16t0 16t0 16", 5)}${word(76, 176, "Tiny note")}${word(230, 176, "Trill")}${word(386, 176, "One by one")}</svg>`,
  clefs: () => `<svg viewBox="0 0 460 170">${line("M20 40H440M20 58H440M20 76H440M20 94H440M20 112H440", 2)}${line("M58 134C44 138 40 122 52 122M58 134C66 128 62 100 54 60C50 34 62 14 66 26C70 44 36 64 36 88C36 112 74 112 74 92C74 74 50 76 52 92", 4.5)}<g fill="currentColor"><ellipse cx="120" cy="94" rx="12" ry="9" transform="rotate(-20 120 94)"/><ellipse cx="180" cy="103" rx="12" ry="9" transform="rotate(-20 180 103)"/><ellipse cx="340" cy="58" rx="12" ry="9" transform="rotate(-20 340 58)"/><ellipse cx="400" cy="67" rx="12" ry="9" transform="rotate(-20 400 67)"/><circle cx="240" cy="58" r="6"/><circle cx="276" cy="50" r="4"/><circle cx="276" cy="66" r="4"/></g>${line("M131 90V38M191 99V46M329 62V116M389 71V124", 3.5)}${line("M238 54C242 38 266 40 264 60C262 80 250 92 236 98", 5)}${word(250, 158, "New clef")}</svg>`,
  jumps: () => `<svg viewBox="0 0 420 190">${line("M128 42C112 18 74 26 78 52C82 80 128 72 130 102C132 130 90 136 76 112", 9)}${line("M132 26L74 130", 5)}<circle cx="72" cy="84" r="6" fill="currentColor"/><circle cx="136" cy="70" r="6" fill="currentColor"/>${word(104, 176, "D.S. goes here")}<ellipse cx="316" cy="78" rx="27" ry="36" fill="none" stroke="currentColor" stroke-width="8"/>${line("M316 26V130M270 78H362", 5)}${word(316, 176, "Coda")}</svg>`,
  pedals: () => `<svg viewBox="0 0 420 170"><text x="60" y="62" font-family="Georgia, serif" font-style="italic" font-size="42" fill="currentColor">Ped.</text>${line("M330 30V66M314 39L346 57M346 39L314 57", 6)}${line("M60 104V132H190L206 108L222 132H346V104", 5)}</svg>`,
  fingers: () => `<svg viewBox="0 0 580 316">${melt}${hand(true)}${hand(false)}</svg>`,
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
