/** Sheet music, drawn with VexFlow as one long line that moves along while you play. */
import { Accidental, Articulation, Beam, Dot, Formatter, Fraction, Renderer, Stave, StaveConnector, StaveNote, StaveTie, Tuplet, Voice, Volta } from "vexflow/bravura";
import { pretty, midiOf, type Hand, type Hands, type Score, type Sign } from "./score.ts";
import { el } from "./dom.ts";

export interface SheetLook { hands: Hands; from?: number; to?: number; names?: boolean | "first"; fingers?: boolean; /** Chord letters above the notes. */ chords?: boolean; /** The numbers that say how to count. */ time?: boolean; /** The numbers that count the bars. */ bars?: boolean }

/** VexFlow's numbers for a repeat, its names for the signs, and its numbers for above and below. */
const OPEN = 4, CLOSE = 5, codes = { "'": "a.", ">": "a>", _: "a-", "^": "a@a" } as const, ABOVE = 3, BELOW = 4;
const lengths = { w: "w", h: "h", q: "q", e: "8", s: "16", t: "8" } as const;
const low = 60;
/** The name of a note some steps higher on the staff, as VexFlow writes it. */
function higher(name: string, steps: number) {
  const at = "CDEFGAB".indexOf(name[0]) + Number(name.slice(-1)) * 7 + steps;
  const least = 3 + 3 * 7;
  const place = Math.max(at, least);
  return `${"cdefgab"[place % 7]}/${Math.floor(place / 7)}`;
}

export class Sheet {
  readonly root = el("div", { class: "sheet", role: "img" });
  private drawing: SVGSVGElement | null = null;
  private marker: SVGRectElement | null = null;
  private elements = new Map<number, SVGElement[]>();
  /** Time and place of everything on the line, to follow the music. */
  private stops: { at: number; x: number }[] = [];
  private wide = 0;
  private scale = 1;
  /** Nobody follows it, so all of it has to be in view. */
  private whole = false;
  private box = { y: 0, height: 0 };
  private last = 0;

  constructor() { new ResizeObserver(() => { this.fit(); this.go(this.last, false); }).observe(this.root); }

  clear() {
    this.root.replaceChildren();
    this.drawing = null;
    this.elements.clear();
    this.stops = [];
  }

  draw(score: Score, look: SheetLook) {
    this.clear();
    this.whole = false;
    if (!score.written) return;
    const from = look.from ?? 0;
    const to = look.to ?? score.bars.length - 1;
    const played = score.bars.slice(from, to + 1);
    /** Bars that come again are only written once. */
    const bars = played.filter((bar, i) => played.findIndex((one) => (one.page ?? one) === (bar.page ?? bar)) === i).sort((a, b) => (a.page ?? 0) - (b.page ?? 0));
    const index = new Map(bars.map((bar) => [bar, score.bars.indexOf(bar)]));
    /** Where each written bar ends. */
    const edges = new Map<number, number>();
    const shown = score.notes.filter((note) => note.bar >= from && note.bar <= to);
    const staves: ("r" | "l")[] = look.hands === "b" ? ["r", "l"] : [look.hands];
    const lowest = Math.min(low, ...shown.filter((note) => note.hand === "r").map((note) => note.midi));
    const highest = Math.max(low, ...shown.filter((note) => note.hand === "l").map((note) => note.midi));
    const gap = 92 + (low - lowest) * 3.4 + (highest - low) * 3.4 + (look.names ? 22 : 0) + (staves.length === 2 && bars.some((bar) => bar.loud || bar.swell) ? 26 : 0);
    /** Where f and p stand: between the staves, or below the only one. */
    const under = staves.length === 2 ? 80 + (gap - 40) / 2 + 7 : 142;

    const holder = document.createElement("div");
    const renderer = new Renderer(holder, Renderer.Backends.SVG);
    const pen = renderer.getContext();
    pen.setFillStyle("currentColor");
    pen.setStrokeStyle("currentColor");
    this.root.append(holder);
    const drawing = holder.querySelector("svg")!;

    let x = staves.length === 2 ? 20 : 8;
    const texts: { x: number; y: number; text: string; kind: string }[] = [];
    const spots: { bar: number; x: number }[] = [];
    const lastTie = new Map<string, { note: StaveNote; index: number }>();
    const ties: StaveTie[] = [];
    /** Where each hand lies. A finger number is only needed when the hand moves, or it would be read instead of the note. */
    const lies: Record<string, number> = {};
    let named = false;
    /** The voice with the higher notes has its stems up, in the whole piece. */
    const upperOf = (hand: Hand) => {
      const height = (voice: number) => { const all = score.bars.flatMap((bar) => bar.signs).filter((sign) => sign.hand === hand && sign.voice === voice).flatMap((sign) => sign.names.map(midiOf)); return all.length ? all.reduce((sum, one) => sum + one, 0) / all.length : -1; };
      return height(1) >= height(0) ? 1 : 0;
    };
    const lastPage = Math.max(...score.bars.map((bar, i) => bar.page ?? i));

    bars.forEach((bar, number) => {
      const made: { sign: Sign; note: StaveNote }[] = [];
      const stavesHere = staves.map((hand, row) => {
        const stave = new Stave(x, 40 + row * gap, 100, { fill_style: "currentColor", space_above_staff_ln: 0 });
        if (number === 0) {
          stave.addClef(hand === "r" ? "treble" : "bass").addKeySignature(score.key);
          if (from === 0 && look.time !== false) stave.addTimeSignature(`${score.time[0]}/${score.time[1]}`);
        }
        if ((bar.page ?? from + number) === lastPage) stave.setEndBarType(3);
        const marks = bar.marks ?? [];
        if (marks.includes("open")) stave.setBegBarType(OPEN);
        if (marks.includes("close")) stave.setEndBarType(CLOSE);
        const ending = marks.find((mark) => /^\d\.$/.test(mark));
        if (ending && row === 0) stave.setVoltaType(Volta.type.BEGIN_END, ending, -6);
        return stave;
      });
      const start = Math.max(...stavesHere.map((stave) => stave.getNoteStartX()));
      stavesHere.forEach((stave) => stave.setNoteStartX(start));

      const formatter = new Formatter();
      const beams: Beam[] = [];
      const tuplets: Tuplet[] = [];
      const rows = staves.map((hand) => {
        // A second voice that has nothing to say in this bar stays invisible.
        const here = bar.signs.filter((sign) => sign.hand === hand);
        const signs = here.filter((sign) => !(sign.whole && !sign.names.length && here.some((other) => other.voice !== sign.voice && (sign.voice || other.names.length))));
        const count = new Set(signs.map((sign) => sign.voice)).size;
        const upper = upperOf(hand);
        const voices = [...new Set(signs.map((sign) => sign.voice))].map((voice) => {
          const direction = count > 1 ? (voice === upper ? 1 : -1) : undefined;
          const notes = signs.filter((sign) => sign.voice === voice).map((sign) => {
            const rest = !sign.names.length;
            // A rest of the upper voice goes above all notes that sound under it.
            const end = signs.find((other) => other.voice === voice && other.start > sign.start)?.start ?? Infinity;
            const under = rest && count > 1 && voice === upper ? signs.filter((other) => other.voice !== upper && other.start >= sign.start && other.start < end).flatMap((other) => other.names).sort((a, b) => midiOf(b) - midiOf(a))[0] : undefined;
            const key = under ? higher(hand === "r" && midiOf(under) < 64 ? "E4" : under, 5) : hand === "r" ? (sign.whole ? "d/5" : "b/4") : sign.whole || (count > 1 && voice === upper) ? "f/3" : "d/3";
            const note = new StaveNote({
              clef: hand === "r" ? "treble" : "bass",
              keys: rest ? [key] : sign.names.map((name) => `${name.slice(0, -1).toLowerCase()}/${name.slice(-1)}`),
              duration: lengths[sign.length] + (rest ? "r" : ""),
              dots: sign.dots,
              align_center: sign.whole,
              ...(direction ? { stem_direction: direction } : { auto_stem: true }),
            });
            for (const touch of sign.touch) note.addModifier(new Articulation(codes[touch]).setPosition(touch === "^" || note.getStemDirection() < 0 ? ABOVE : BELOW), 0);
            if (sign.dots) Dot.buildAndAttach([note], { all: true });
            if (sign.unseen) note.setStyle({ fillStyle: "transparent", strokeStyle: "transparent" });
            made.push({ sign, note });
            return note;
          });
          // Three triplet notes share one 3. Without it they would look like usual eighths.
          const mine = signs.filter((sign) => sign.voice === voice);
          for (let i = 0; i < mine.length; i++) if (mine[i].length === "t") { tuplets.push(new Tuplet(notes.slice(i, i + 3), { num_notes: 3, notes_occupied: 2, bracketed: false, y_offset: look.fingers ? -14 : 0 })); i += 2; }
          const line = new Voice({ num_beats: bar.ticks, beat_value: 192 }).setMode(Voice.Mode.SOFT).addTickables(notes);
          const eighth = score.time[1] === 8;
          beams.push(...Beam.generateBeams(notes, { groups: [eighth ? new Fraction(3, 8) : new Fraction(1, 4)], ...(direction ? { stem_direction: direction } : {}) }));
          return line;
        });
        Accidental.applyAccidentals(voices, score.key);
        if (voices.length) formatter.joinVoices(voices);
        return voices;
      });
      const all = rows.flat();
      const least = all.length ? formatter.preCalculateMinTotalWidth(all) : 60;
      const count = new Set(made.map(({ sign }) => sign.start)).size;
      const room = Math.max(least * 1.15, 40 + count * 34);
      if (all.length) formatter.format(all, room);
      const width = start - x + room + 22;
      stavesHere.forEach((stave) => stave.setWidth(width).setContext(pen).draw());
      if (staves.length === 2) {
        const join = (type: (typeof StaveConnector.type)[keyof typeof StaveConnector.type]) => new StaveConnector(stavesHere[0], stavesHere[1]).setType(type).setContext(pen).draw();
        if (number === 0) { join(StaveConnector.type.BRACE); join(StaveConnector.type.SINGLE_LEFT); }
        join((bar.page ?? from + number) === lastPage ? StaveConnector.type.BOLD_DOUBLE_RIGHT : StaveConnector.type.SINGLE_RIGHT);
      }
      rows.forEach((voices, row) => voices.forEach((voice) => voice.draw(pen, stavesHere[row])));
      beams.forEach((beam) => beam.setContext(pen).draw());
      tuplets.forEach((tuplet) => tuplet.setContext(pen).draw());

      const marks = new Set<string>();
      const rests: { at: number; x: number }[] = [];
      for (const { sign, note } of made) {
        const element = note.getSVGElement();
        const middle = note.getAbsoluteX() + 6;
        if (!sign.whole) this.stops.push({ at: sign.start, x: middle });
        else rests.push({ at: sign.start, x: start + 8 });
        if (!sign.names.length) { element?.classList.add("rest"); continue; }
        const row = staves.indexOf(sign.hand);
        if (row === 0) spots.push({ bar: index.get(bar)!, x: middle });
        const box = note.getBoundingBox();
        sign.names.forEach((name, i) => {
          const id = sign.notes[i];
          if (element) this.elements.set(id, [...(this.elements.get(id) ?? []), element]);
          const open = lastTie.get(sign.hand + name);
          if (open) {
            ties.push(new StaveTie({ first_note: open.note, last_note: note, first_indices: [open.index], last_indices: [i] }));
            lastTie.delete(sign.hand + name);
          }
          if (sign.tied && (!sign.ties || sign.ties.includes(name))) lastTie.set(sign.hand + name, { note, index: i });
        });
        const first = score.notes[sign.notes[0]];
        const begins = first.start === sign.start;
        let letter: (typeof texts)[number] | undefined, below = 0;
        if ((look.names === "first" ? !named : look.names) && begins && (named = true)) texts.push(letter = { x: middle, y: stavesHere[row].getYForLine(4) + 34 + Math.max(0, sign.hand === "r" ? (low - Math.min(...sign.notes.map((id) => score.notes[id].midi))) * 3 : (40 - Math.min(...sign.notes.map((id) => score.notes[id].midi))) * 3) + (look.fingers && sign.hand === "l" && sign.voice !== 1 ? Math.max(0, sign.notes.filter((id) => score.notes[id].finger).length - 1) * 12 : 0), text: sign.names.map(pretty).join(" "), kind: "name" });
        if (look.fingers && begins) {
          const place = (id: number) => { const { midi, finger } = score.notes[id]; return finger ? Math.round((Math.floor(midi / 12) * 7 + [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6][midi % 12] - (sign.hand === "r" ? finger : -finger)) * 2) / 2 : null; };
          const here = sign.notes.length === 1 ? place(sign.notes[0]) : null;
          const same = here !== null && here === lies[sign.hand];
          if (here !== null) lies[sign.hand] = here; else if (sign.notes.length > 1) delete lies[sign.hand];
          const fingers = same ? [] : sign.notes.map((id) => score.notes[id].finger).filter(Boolean);
          const up = sign.hand === "r" || sign.voice === 1;
          const y = up ? Math.min(stavesHere[row].getYForLine(0) - 8, box.getY() - 6) : Math.max(stavesHere[row].getYForLine(4) + 18, box.getY() + box.getH() + 14);
          const spotted = `${row} ${Math.round(middle)} ${up}`;
          // Without a number of its own, the tune must not get the one of the voice under it.
          if (same && sign.voice === 0) marks.add(spotted);
          if (fingers.length && !marks.has(spotted)) {
            marks.add(spotted);
            // No room between the staves: next to the notes instead.
            const beside = up && row === 1 && y - (fingers.length - 1) * 12 - 10 < stavesHere[0].getYForLine(4) + 4;
            if (beside) {
              const heads = note.getYs();
              const center = (Math.min(...heads) + Math.max(...heads)) / 2 + 4 + ((fingers.length - 1) * 11) / 2;
              fingers.forEach((finger, i) => texts.push({ x: note.getNoteHeadBeginX() - 9, y: center - i * 11, text: String(finger), kind: "finger" }));
            } else if (!up) below = y + (fingers.length - 1) * 12;
            if (!beside) [...fingers].reverse().forEach((finger, i) => texts.push({ x: middle, y: up ? y - (fingers.length - 1 - i) * 12 : y + i * 12, text: String(finger), kind: "finger" }));
          }
        }
        // Never over a beam, a stem, or the number of a finger.
        if (letter) letter.y = Math.max(letter.y, box.getY() + box.getH() + 16, below ? below + 16 : 0);
      }
      // A rest for the whole bar only says where to look when nothing else starts there.
      for (const rest of rests) if (!this.stops.some((stop) => stop.at === rest.at)) this.stops.push(rest);
      const spot = (at: number, or: number) => { const here = this.stops.filter((stop) => Math.abs(stop.at - at) < 1).map((stop) => stop.x); return here.length ? Math.min(...here) : or; };
      if (look.chords !== false) bar.chords.forEach((chord, i) => chord !== bar.chords[i - 1] && texts.push({ x: spot(bar.start + (i * bar.ticks) / bar.chords.length, start + 14 + (i * room) / bar.chords.length), y: 40 - 30, text: chord.replace(/#/g, "♯").replace(/([A-G])b/g, "$1♭"), kind: "chord" }));
      if (look.bars !== false && (number > 0 || from > 0)) texts.push({ x: x + 4, y: stavesHere[0].getYForLine(0) - 6, text: String((bar.page ?? from + number) + 1 - (score.pickup ? 1 : 0)), kind: "bar" });
      const word = bar.marks?.filter((mark) => !/^(open|close|\d\.)$/.test(mark)).join(" ");
      if (word) texts.push(/^(Fine|D\.|rit)/.test(word) ? { x: x + width - 6, y: stavesHere[0].getYForLine(0) - 22, text: word, kind: "word end" } : { x: x + 4, y: stavesHere[0].getYForLine(0) - 22, text: word, kind: "word" });
      edges.set(bar.page ?? from + number, x + width);
      // Only the last bar needs an end. The others end where the next one starts.
      if (number === bars.length - 1 && bar.page === undefined) this.stops.push({ at: bar.start + bar.ticks, x: x + width });
      x += width;
    });
    ties.forEach((tie) => tie.setContext(pen).draw());

    // When a bar is played again, the line jumps back to it.
    if (bars[0].page !== undefined) {
      const first = [...this.stops];
      played.forEach((bar, i) => {
        const twin = bars.find((one) => one.page === bar.page)!;
        if (twin !== bar) {
          for (const stop of first) if (stop.at >= twin.start && stop.at < twin.start + twin.ticks) this.stops.push({ at: stop.at - twin.start + bar.start, x: stop.x });
          bar.signs.forEach((sign, j) => sign.notes.forEach((id, k) => { const same = this.elements.get(twin.signs[j].notes[k]); if (same) this.elements.set(id, same); }));
        }
        if (played[i + 1]?.page !== bar.page! + 1) this.stops.push({ at: bar.start + bar.ticks - 0.01, x: edges.get(bar.page!)! });
      });
    }

    // A curve over the notes of one breath, and f and p below them.
    let lately = "";
    for (const [number, bar] of bars.entries()) {
      const of = (at: number, last: boolean) => { const here = spots.filter((spot) => spot.bar === index.get(bars[at])); return last ? here[here.length - 1] : here[0]; };
      if (bar.swell && bars[number - 1]?.swell !== bar.swell) {
        let end = number;
        while (bars[end + 1]?.swell === bar.swell) end++;
        const [one, two] = [of(number, false), of(end, true)];
        if (one && two) {
          const wedge = document.createElementNS("http://www.w3.org/2000/svg", "path"), [near, far] = bar.swell === "<" ? [0, 6] : [6, 0], y = under - 5;
          wedge.setAttribute("d", `M${one.x} ${y - near}L${two.x + 10} ${y - far}M${one.x} ${y + near}L${two.x + 10} ${y + far}`);
          wedge.setAttribute("class", "wedge");
          drawing.append(wedge);
        }
      }
      if (bar.loud && bar.loud !== lately) { lately = bar.loud; const spot = of(number, false); if (spot) texts.push({ x: spot.x, y: under, text: bar.loud, kind: "loud" }); }
      if (bar.phrase === undefined) continue;
      const [one, two] = [of(number, false), of(Math.min(bar.phrase - from, bars.length - 1), true)];
      if (!one || !two) continue;
      const curve = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const y = 40 + 40 - 26;
      curve.setAttribute("d", `M${one.x} ${y}C${one.x + 30} ${y - 26} ${two.x - 30} ${y - 26} ${two.x} ${y}C${two.x - 30} ${y - 22} ${one.x + 30} ${y - 22} ${one.x} ${y}`);
      curve.setAttribute("fill", "currentColor");
      drawing.append(curve);
    }

    // Chord names stay on one line, above every finger number.
    const roof = Math.min(26, ...texts.filter((one) => one.kind === "finger").map((one) => one.y)) - 16;
    for (const one of texts) if (one.kind === "chord") one.y = roof;
    for (const { x: at, y, text, kind } of texts) {
      const word = document.createElementNS("http://www.w3.org/2000/svg", "text");
      word.setAttribute("x", String(at));
      word.setAttribute("y", String(y));
      word.setAttribute("class", kind);
      word.textContent = text;
      drawing.append(word);
    }
    const seen = drawing.getBBox();
    this.box = { y: seen.y - 6, height: seen.height + 14 };
    this.marker = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    this.marker.setAttribute("class", "marker");
    this.marker.setAttribute("width", "30");
    this.marker.setAttribute("rx", "7");
    this.marker.setAttribute("y", String(this.box.y + 2));
    this.marker.setAttribute("height", String(this.box.height - 4));
    drawing.prepend(this.marker);
    this.drawing = drawing;
    this.wide = x + 12;
    const order = new Map<number, number>();
    for (const { at, x: place } of this.stops) order.set(at, Math.min(order.get(at) ?? Infinity, place));
    this.stops = [...order].map(([at, place]) => ({ at, x: place })).sort((a, b) => a.at - b.at);
    this.root.setAttribute("aria-label", `Sheet music, ${score.title || "a few notes"}`);
    this.last = bars[0].start;
    this.fit();
    this.go(this.last, false);
    // The room for it can still change before it is seen, and back to the size it had, which the observer doesn't report.
    requestAnimationFrame(() => { this.fit(); this.go(this.last, false); });
  }

  private fit() {
    if (!this.drawing) return;
    this.root.classList.toggle("short", this.wide < 260);
    const { clientWidth: width, clientHeight: height } = this.root;
    if (!width || !height) return;
    this.scale = Math.min(this.wide < 260 ? Math.min(2.6, (width * 0.9 || 1) / this.wide) : width < 500 ? 1.5 : 1.9, height / this.box.height, Math.max(0.8, (width / this.wide) || 1) * 2.6);
    if (this.whole) this.scale = Math.min(this.scale, Math.max(0.42, (width - 24) / this.wide));
    this.drawing.setAttribute("viewBox", `0 ${this.box.y} ${this.wide} ${this.box.height}`);
    this.drawing.setAttribute("width", String(this.wide * this.scale));
    this.drawing.setAttribute("height", String(this.box.height * this.scale));
    this.drawing.style.width = this.drawing.style.height = "";
  }

  /** Moves the marker to a time, and the line so that you see what comes. */
  go(at: number, glide = true) {
    this.last = at;
    if (!this.drawing || !this.marker || !this.stops.length) return;
    let next = this.stops.findIndex((stop) => stop.at > at);
    if (next < 0) next = this.stops.length - 1;
    const a = this.stops[Math.max(0, next - 1)];
    const b = this.stops[next];
    const x = b.at > a.at ? a.x + (b.x - a.x) * Math.min(1, Math.max(0, (at - a.at) / (b.at - a.at))) : a.x;
    const view = this.root.clientWidth;
    const total = this.wide * this.scale;
    this.root.classList.toggle("fits", total <= view);
    // On a phone the clef stays in view until you are in the middle, and then the music catches up.
    const there = x * this.scale;
    const ahead = view < 700 ? Math.min(there - view * 0.32, (there - view * 0.5) * 1.6) : there - view * 0.32;
    const shift = total <= view ? (view - total) / 2 : -Math.max(0, Math.min(total - view, ahead));
    const time = glide ? "transform 0.28s cubic-bezier(0.2, 0.7, 0.2, 1)" : "none";
    this.drawing.style.transition = time;
    this.marker.style.transition = time;
    this.drawing.style.transform = `translateX(${shift}px)`;
    this.marker.style.transform = `translateX(${x - 15}px)`;
  }
  mark(id: number, state: "good" | "missed" | "") {
    for (const element of this.elements.get(id) ?? []) { element.classList.remove("good", "missed"); if (state) element.classList.add(state); }
  }
  /** Hides the marker, for a picture that nobody has to follow. */
  still() { this.marker?.setAttribute("visibility", "hidden"); this.whole = true; this.fit(); this.go(this.last, false); }
}
