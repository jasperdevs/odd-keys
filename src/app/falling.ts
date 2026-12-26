/** Notes that fall onto their keys. How long a bar is says how long you hold the key. */
import { input } from "./input.ts";
import { place as onPiano } from "./keyboard.ts";
import { isBlack, letterOf, pretty, QUARTER, type Note } from "./score.ts";

export class Falling {
  readonly canvas = document.createElement("canvas");
  private notes: Note[] = [];
  private done = new Set<number>();
  private quiet = new Set<number>();
  private barLines: number[] = [];
  /** Where a key is, as a share of the width. */
  place = onPiano;
  private at = 0;
  private aim = 0;
  private frame = 0;
  private letters = true;
  private flat = false;
  /** Quarters that fit above the keys. */
  span = 7;

  constructor() {
    this.canvas.className = "falling";
    this.canvas.setAttribute("aria-hidden", "true");
    input.on("up", () => { if (this.done.size) this.draw(); });
    new ResizeObserver(() => this.draw()).observe(this.canvas);
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => this.draw());
  }
  /** Notes in "quiet" are played by OddKeys, not by you. */
  set(notes: Note[], quiet: Note[], barLines: number[], start: number, letters: boolean, flat: boolean) {
    this.notes = [...notes, ...quiet].sort((a, b) => a.start - b.start);
    this.quiet = new Set(quiet.map((note) => note.id));
    this.barLines = barLines;
    this.letters = letters;
    this.flat = flat;
    this.done.clear();
    this.at = this.aim = start;
    this.draw();
  }
  clear() { this.set([], [], [], 0, false, false); }
  finish(note: Note) { this.done.add(note.id); this.draw(); }
  /** Goes there at once, or glides. */
  go(to: number, glide = false) {
    this.aim = to;
    if (!glide || matchMedia("(prefers-reduced-motion: reduce)").matches) { this.at = to; this.draw(); return; }
    if (this.frame) return;
    const step = () => {
      this.at += (this.aim - this.at) * 0.22;
      if (Math.abs(this.aim - this.at) < 0.4) this.at = this.aim;
      this.draw();
      this.frame = this.at === this.aim ? 0 : requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  private draw() {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    if (this.canvas.width !== Math.round(width * ratio) || this.canvas.height !== Math.round(height * ratio)) {
      this.canvas.width = Math.round(width * ratio);
      this.canvas.height = Math.round(height * ratio);
    }
    const pen = this.canvas.getContext("2d")!;
    const style = getComputedStyle(this.canvas);
    const color = (name: string) => style.getPropertyValue(name).trim();
    const [main, onMain, ink, lineColor, paper, quiet, right] = ["--note", "--on-note", "--ink", "--line", "--paper", "--quiet", "--right"].map(color);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, width, height);
    if (!this.notes.length) return;
    // On a low screen fewer notes, but large enough to read.
    const scale = height / (Math.min(this.span, Math.max(4, height / 26)) * QUARTER);
    pen.lineWidth = 1;
    pen.strokeStyle = lineColor;
    // Over the large keys bar lines would only be one more thing to wonder about.
    if (onPiano === this.place) for (const line of this.barLines) {
      const y = Math.round(height - (line - this.at) * scale) + 0.5;
      if (y < 0 || y > height) continue;
      pen.beginPath(); pen.moveTo(0, y); pen.lineTo(width, y); pen.stroke();
    }
    const small = onPiano === this.place ? Math.max(11, Math.min(30, (width / 52) * 0.6)) : Math.max(16, Math.min(30, width / 34));
    pen.font = `600 ${small}px "Onest Variable", system-ui, sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "alphabetic";
    // What comes next is bright, and what comes later waits.
    const next = Math.min(...this.notes.filter((note) => !this.done.has(note.id) && !this.quiet.has(note.id) && note.start >= this.at - 1).map((note) => note.start));
    for (const note of this.notes) {
      const bottom = height - (note.start - this.at) * scale;
      const top = bottom - note.ticks * scale + 3;
      if (bottom < -4 || top > height) continue;
      const { left, width: share } = this.place(note.midi);
      const x = left * width + 1;
      const w = share * width - 2;
      const other = this.quiet.has(note.id);
      // A block that was hit stays green for as long as you hold it.
      const alight = !other && this.done.has(note.id) && input.held.has(note.midi) && bottom >= height - 4;
      pen.globalAlpha = alight ? 1 : this.done.has(note.id) ? 0.2 : other ? 0.3 : note.start > next ? 0.6 : 1;
      pen.beginPath();
      pen.roundRect(x, top, w, Math.max(6, bottom - top), Math.min(11, w / 4, Math.max(6, bottom - top) / 2.4));
      // Light from above, like on the keys.
      const gloss = (light: string, deep: string) => { const both = pen.createLinearGradient(0, top, 0, Math.max(top + 6, bottom)); both.addColorStop(0, light); both.addColorStop(1, deep); return both; };
      const lit = gloss("#a5f5c1", right);
      if (note.hand === "r") { pen.fillStyle = alight ? lit : other ? quiet : gloss(main, `color-mix(in srgb, ${main} 86%, #77777d)`); if (alight) { pen.shadowColor = right; pen.shadowBlur = 22 * ratio; } pen.fill(); pen.shadowBlur = 0; }
      else { pen.fillStyle = alight ? lit : paper; pen.fill(); pen.lineWidth = 2.5; pen.strokeStyle = other ? quiet : main; pen.stroke(); }
      // A short block gets a smaller sign, not none.
      const size = Math.min(small, bottom - top - 7);
      if (!other && size >= 11 && bottom > size + 10) {
        pen.font = `600 ${size}px "Onest Variable", system-ui, sans-serif`;
        pen.fillStyle = alight ? "#14171a" : note.hand === "r" ? onMain : ink;
        const text = this.letters ? pretty(letterOf(note.midi, this.flat)) : note.finger ? String(note.finger) : "";
        if (!isBlack(note.midi) || w > size * 1.3) pen.fillText(text, x + w / 2, Math.min(bottom - 6, height + 2));
      }
    }
    pen.globalAlpha = 1;
    // They come out of the dark at the top. Taking the ink away here is cheaper than a mask on the page.
    const dark = pen.createLinearGradient(0, 0, 0, height * 0.38);
    dark.addColorStop(0, "#000"); dark.addColorStop(0.4, "rgb(0 0 0 / 0.45)"); dark.addColorStop(1, "rgb(0 0 0 / 0)");
    pen.globalCompositeOperation = "destination-out";
    pen.fillStyle = dark; pen.fillRect(0, 0, width, height * 0.38);
    pen.globalCompositeOperation = "source-over";
  }
}
