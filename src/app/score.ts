/** Music as text, and what the rest of the app needs to know about it.

    A hand is one string. Bars stand between "|", notes between spaces:

      C4q/1      middle C, a quarter, with finger 1
      F#4e.      a dotted eighth. Without a length and a dot a note is as long as the one before it
      C3+E3+G3w  three keys at once
      G4h~       tied to the next G4
      C4~+E4h    only the C is tied
      C4t E4 G4  a triplet: three notes in one quarter
      rq         a rest. R is a rest of a whole bar */

export type Hand = "r" | "l";
export type Hands = Hand | "b";
/** Written behind a note: ' is short, > is strong, _ is held, and ^ is a fermata. */
export type Touch = "'" | ">" | "_" | "^";
export type Loud = "pp" | "p" | "mp" | "mf" | "f" | "ff";
export type Length = "w" | "h" | "q" | "e" | "s" | "t";

export const QUARTER = 48;
/** Where the speed changes, and to how many quarters in a minute. */
export type Pace = [tick: number, bpm: number][];
/** Turns places in the music into milliseconds after "from", and back. A song that gets slower at the end does so here, too. */
export function clockOf(score: { bpm: number; pace?: Pace }, speed = 1, from = 0) {
  const long = (bpm: number) => 60000 / (bpm * speed) / QUARTER, pace = score.pace ?? [];
  const legs = [{ tick: from, ms: 0, long: long(pace.findLast(([tick]) => tick <= from)?.[1] ?? score.bpm) }];
  for (const [tick, bpm] of pace) if (tick > from) { const last = legs.at(-1)!; legs.push({ tick, ms: last.ms + (tick - last.tick) * last.long, long: long(bpm) }); }
  const ms = (tick: number) => { const leg = legs.findLast((one) => one.tick <= tick) ?? legs[0]; return leg.ms + (tick - leg.tick) * leg.long; };
  return {
    ms,
    tick: (time: number) => { const leg = legs.findLast((one) => one.ms <= time) ?? legs[0]; return leg.tick + (time - leg.ms) / leg.long; },
    /** How long something sounds. */
    lasts: ({ start, ticks }: { start: number; ticks: number }) => ms(start + ticks) - ms(start),
  };
}
const ticks: Record<Length, number> = { w: 192, h: 96, q: 48, e: 24, s: 12, t: 16 };
const letters: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export interface SongText {
  id: string;
  title: string;
  by: string;
  /** C, G, F, D, Am ... */
  key?: string;
  time?: [number, number];
  /** Quarters in a minute, at full speed. */
  bpm: number;
  /** The first bar is not a full one. */
  pickup?: boolean;
  /** Up to two voices for each hand. */
  right?: string | string[];
  left?: string | string[];
  /** Chord names above the bars, "C F|G C". */
  chords?: string;
  /** Loud or soft, bar by bar: "f|p". Also pp, mp, mf, and ff, and < or > for bars that grow or fade. */
  dynamics?: string;
  /** What else stands above a bar, counted from 1: "open" and "close" for a repeat, "1." and "2." for its endings, and words such as "Andante" or "Fine". */
  marks?: Record<number, string[]>;
  /** The bars in the order they are played, if that isn't how they are written: "1-4 1-3 5". */
  order?: string;
  /** Bars that belong to one breath: \"1-2 3-4\". */
  phrases?: string;
  /** Meant to be played with the pedal. The lesson says when to change it. */
  pedal?: boolean;
  /** From another program: its bars may be shorter or longer than the time signature says. */
  loose?: boolean;
}

/** One sign on the sheet: a note, a chord, or a rest. */
export interface Sign {
  hand: Hand;
  voice: number;
  bar: number;
  start: number;
  ticks: number;
  length: Length;
  dots: number;
  /** Empty for a rest. */
  names: string[];
  /** The rest fills its bar. */
  whole: boolean;
  /** A rest that only keeps the place. */
  unseen?: boolean;
  tied: boolean;
  /** Only these are tied, if it isn't all of them. */
  ties?: string[];
  touch: Touch[];
  /** The number of the Note for each name. */
  notes: number[];
}

/** One key to press. Tied signs are one note. */
export interface Note {
  id: number;
  midi: number;
  name: string;
  hand: Hand;
  bar: number;
  start: number;
  ticks: number;
  finger?: number;
  /** It has an accent. */
  strong?: boolean;
}

export interface Bar { loud?: Loud; /** It grows or fades. */ swell?: "<" | ">"; marks?: string[]; /** Which written bar this is, if the piece repeats some. */ page?: number; /** The last bar of the phrase that starts here. */ phrase?: number;
  start: number;
  ticks: number;
  signs: Sign[];
  chords: string[];
}

export interface Score {
  /** The song came without fingers, and OddKeys worked them out. */
  guessed?: boolean;
  id: string;
  title: string;
  by: string;
  key: string;
  time: [number, number];
  bpm: number;
  /** Only if the speed changes on the way. */
  pace?: Pace;
  pickup: boolean;
  pedal: boolean;
  bars: Bar[];
  notes: Note[];
  ticks: number;
  /** It was sheet music, but it can't be drawn here. */
  undrawn?: boolean;
  /** False for an opened MIDI file: it says when, but not how to write it down. */
  written: boolean;
}

export function midiOf(name: string): number {
  const found = /^([A-G])(#|b)?(\d)$/.exec(name);
  if (!found) throw new Error(`Not a key: ${name}`);
  return 12 * (Number(found[3]) + 1) + letters[found[1]] + (found[2] === "#" ? 1 : found[2] === "b" ? -1 : 0);
}

const sharps = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const flats = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
/** How black keys are called: all sharps, all flats, or as the page writes each one. */
export type Names = boolean | ((midi: number) => string);
export const letterOf = (midi: number, flat: Names = false): string => (typeof flat === "function" ? flat(midi) : (flat ? flats : sharps)[midi % 12]);
/** The names that these notes have on the page, so that E flat isn't called D sharp. */
export function namesIn(notes: { midi: number; name: string }[], other: Names = false): Names {
  const names = new Map<number, string>(), letters = new Map<number, string>();
  for (const { midi, name } of notes) { const letter = name.replace(/\d/, ""); if (!names.has(midi)) names.set(midi, letter); if (!letters.has(midi % 12)) letters.set(midi % 12, letter); }
  return (midi) => names.get(midi) ?? (isBlack(midi) ? letters.get(midi % 12) : undefined) ?? letterOf(midi, other);
}
/** Keys with b in their name: F, and minor keys up from D minor. */
export const flatKey = (key = "") => /b|^(F|Dm|Gm|Cm|Fm)$/.test(key);
export const nameOf = (midi: number, flat: Names = false) => letterOf(midi, flat) + (Math.floor(midi / 12) - 1);
export const isBlack = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);
/** F♯ instead of F#, for people. */
export const pretty = (name: string) => name.replace("#", "♯").replace(/([A-G])b/, "$1♭").replace(/\d/, "");

/** "x" is a rest that isn't printed: a second voice that is over before its bar ends. */
const token = /^(R|r|x|[A-G](?:#|b)?\d~?(?:\+[A-G](?:#|b)?\d~?)*)([whqest])?(\.?)(~?)(['>_^]*)(?:\/([1-5]+))?$/;

export function read(text: SongText): Score {
  const time = text.time ?? [4, 4];
  const full = (time[0] * 192) / time[1];
  const hands: [Hand, string[]][] = [
    ["r", [text.right ?? []].flat()],
    ["l", [text.left ?? []].flat()],
  ];
  const bars: Bar[] = [];
  const notes: Note[] = [];
  const where = (bar: number) => `${text.id}, bar ${bar + 1}`;

  for (const [hand, voices] of hands) {
    voices.forEach((line, voice) => {
      let length: Length = "q";
      let dots = 0;
      let at = 0;
      let open = new Map<string, Note>();
      line.split("|").forEach((part, bar) => {
        const words = part.trim().split(/\s+/).filter(Boolean);
        const start = at;
        for (const word of words) {
          const found = token.exec(word);
          if (!found) throw new Error(`${where(bar)}: can't read "${word}"`);
          const [, what, len, dot, tie, touch, fingers] = found;
          const whole = what === "R";
          if (len) { length = len as Length; dots = dot ? 1 : 0; }
          const keys = /^[Rrx]$/.test(what) ? [] : what.split("+");
          const names = keys.map((key) => key.replace("~", ""));
          const goes = (i: number) => !!tie || keys[i].endsWith("~");
          const some = names.filter((_, i) => goes(i));
          const long = whole ? (bars[bar]?.ticks ?? full) : ticks[length] * (dots ? 1.5 : 1);
          const stillOpen = new Map<string, Note>();
          const ids = names.map((name, i) => {
            const before = open.get(name);
            if (before) {
              before.ticks += long;
              if (goes(i)) stillOpen.set(name, before);
              return before.id;
            }
            const note: Note = { id: notes.length, midi: midiOf(name), name, hand, bar, start: at, ticks: touch.includes("'") ? long / 2 : long };
            if (touch.includes(">")) note.strong = true;
            if (fingers) note.finger = Number(fingers[i]);
            else if (names.length === 1 && notes.at(-1)?.hand === hand && notes.at(-1)!.midi === note.midi) note.finger = notes.at(-1)!.finger;
            notes.push(note);
            if (goes(i)) stillOpen.set(name, note);
            return note.id;
          });
          if (fingers && fingers.length !== names.length) throw new Error(`${where(bar)}: ${names.length} keys but fingers ${fingers}`);
          if (!text.loose && open.size && !names.some((name) => open.has(name))) throw new Error(`${where(bar)}: a tie leads nowhere`);
          open = stillOpen;
          bars[bar] ??= { start, ticks: 0, signs: [], chords: [] };
          bars[bar].signs.push({ hand, voice, bar, start: at, ticks: long, length: whole ? "w" : length, dots: whole ? 0 : dots, names, whole, ...(what === "x" ? { unseen: true } : {}), tied: some.length > 0, ...(some.length && some.length < names.length ? { ties: some } : {}), touch: [...touch] as Touch[], notes: ids });
          at += long;
        }
        const sum = at - start;
        const right = bar === 0 && text.pickup ? sum < full : bar === (line.split("|").length - 1) && text.pickup ? sum <= full : sum === full;
        if (!right && !text.loose) throw new Error(`${where(bar)}, ${hand === "r" ? "right" : "left"} hand: ${sum / QUARTER} beats instead of ${full / QUARTER}`);
        if (bars[bar].ticks && bars[bar].ticks !== sum) throw new Error(`${where(bar)}: the hands are not equally long`);
        bars[bar].ticks = sum;
      });
      if (open.size && !text.loose) throw new Error(`${text.id}: ends with a tie`);
    });
  }
  text.dynamics?.split("|").forEach((loud, bar) => { const what = loud.trim(); if (!bars[bar] || !what) return; if (what === "<" || what === ">") bars[bar].swell = what; else bars[bar].loud = what as Loud; });
  for (const [bar, marks] of Object.entries(text.marks ?? {})) bars[Number(bar) - 1].marks = marks;
  text.phrases?.split(" ").forEach((phrase) => { const [first, final] = phrase.split("-").map(Number); if (bars[first - 1]) bars[first - 1].phrase = final - 1; });
  text.chords?.split("|").forEach((part, bar) => { if (bars[bar]) bars[bar].chords = part.trim().split(/\s+/).filter(Boolean); });
  if (text.order) unfold(bars, notes, text.order);
  const last = bars[bars.length - 1];
  return {
    id: text.id, title: text.title, by: text.by, key: text.key ?? "C", time, bpm: text.bpm, pickup: !!text.pickup, pedal: !!text.pedal,
    bars, notes, ticks: last.start + last.ticks, written: true,
  };
}

/** Puts the bars in the order in which they are played. Repeated ones come again, with notes of their own. */
function unfold(bars: Bar[], notes: Note[], order: string): void {
  const written = bars.splice(0), all = notes.splice(0);
  const pages = order.trim().split(/\s+/).flatMap((part) => { const [from, to = from] = part.split("-").map(Number); return Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i); });
  let start = 0;
  for (const page of pages) {
    const bar = written[page], at = bars.length, away = start - bar.start;
    const mine = new Map(all.filter((note) => note.bar === page).map((note) => { const copy = { ...note, id: notes.length, bar: at, start: note.start + away }; notes.push(copy); return [note.id, copy.id]; }));
    bars.push({ ...bar, page, start, signs: bar.signs.map((sign) => ({ ...sign, bar: at, start: sign.start + away, notes: sign.notes.map((id) => mine.get(id) ?? id) })) });
    start += bar.ticks;
  }
}
const levels: Record<Loud, number> = { pp: 0.24, p: 0.36, mp: 0.48, mf: 0.6, f: 0.74, ff: 0.86 };
/** How hard a note is played, from 0 to 1, as the marks say. The left hand stays below the tune. */
export function strength(score: Score, { bar, start, hand, strong }: Note): number {
  const { bars } = score;
  const before = (at: number) => { for (let i = at; i >= 0; i--) if (bars[i].loud) return levels[bars[i].loud!]; return 0.6; };
  let level = before(bar);
  const { swell } = bars[bar];
  if (swell) {
    let from = bar, to = bar;
    while (bars[from - 1]?.swell === swell) from--;
    while (bars[to + 1]?.swell === swell) to++;
    const goal = bars[to + 1]?.loud ? levels[bars[to + 1].loud!] : level + (swell === "<" ? 0.24 : -0.24);
    const begins = bars[from].start, ends = bars[to].start + bars[to].ticks;
    level += (goal - level) * ((start - begins) / (ends - begins));
  }
  return Math.min(1, Math.max(0.12, level * (hand === "l" ? 0.7 : 1) + (strong ? 0.16 : 0)));
}

/** How hard somebody who plays it well would press. The top of a chord sings, a tune gets louder where it climbs, and the first beat leans a little. */
export function shaped(score: Score, note: Note, together: Note[]): number {
  const own = together.filter(({ hand, start }) => hand === note.hand && start === note.start);
  const inner = note.hand === "r" && own.some(({ midi }) => midi > note.midi);
  const climb = note.hand === "r" ? Math.max(-0.07, Math.min(0.07, (note.midi - 72) * 0.006)) : 0;
  const lean = note.start === score.bars[note.bar].start ? 0.03 : note.start % QUARTER ? -0.04 : 0;
  return Math.min(1, Math.max(0.12, (strength(score, note) + climb + lean) * (inner ? 0.75 : 1)));
}

/** The keys that are pressed at the same time. */
export interface Moment { start: number; bar: number; notes: Note[] }

export function moments(notes: Note[]): Moment[] {
  const found = new Map<number, Moment>();
  for (const note of notes) {
    const moment = found.get(note.start);
    if (moment) moment.notes.push(note);
    else found.set(note.start, { start: note.start, bar: note.bar, notes: [note] });
  }
  return [...found.values()].sort((a, b) => a.start - b.start);
}

/** The notes of some bars, counted from 0, the last one included. */
export function pick(score: Score, hands: Hands, from = 0, to = score.bars.length - 1): Note[] {
  return score.notes.filter((note) => (hands === "b" || note.hand === hands) && note.bar >= from && note.bar <= to);
}

/** How many quarters a beat of this piece has: 1 in 4/4, 1.5 in 6/8, 0.5 in 3/8. */
export const beatTicks = (score: Score) => (score.time[1] === 8 ? (score.time[0] === 6 ? 72 : 24) : (192 / score.time[1]));

/** The number of a bar as it stands on the sheet. An upbeat doesn't count. */
export const barName = (score: Score, bar: number) => Math.max(1, (score.bars[bar]?.page ?? bar) + (score.pickup ? 0 : 1));
/** The lowest and the highest number on the page. After a repeat the last bar that is played can have a lower one. */
export const ends = (score: Score, from: number, to: number): [number, number] => { const all = Array.from({ length: to - from + 1 }, (_, i) => barName(score, from + i)); return [Math.min(...all), Math.max(...all)]; };
export const named = (score: Score, from: number, to: number) => { const [a, b] = ends(score, from, to); return a === b ? `Bar ${a}` : `Bars ${a} to ${b}`; };
