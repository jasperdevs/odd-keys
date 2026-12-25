/** Music as text, and what the rest of the app needs to know about it.

    A hand is one string. Bars stand between "|", notes between spaces:

      C4q/1      middle C, a quarter, with finger 1
      F#4e.      a dotted eighth. Without a length and a dot a note is as long as the one before it
      C3+E3+G3w  three keys at once
      G4h~       tied to the next G4
      C4t E4 G4  a triplet: three notes in one quarter
      rq         a rest. R is a rest of a whole bar */

export type Hand = "r" | "l";
export type Hands = Hand | "b";
export type Length = "w" | "h" | "q" | "e" | "s" | "t";

export const QUARTER = 48;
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
  /** Loud or soft, bar by bar: \"f|p\". */
  dynamics?: string;
  /** Bars that belong to one breath: \"1-2 3-4\". */
  phrases?: string;
  /** Meant to be played with the pedal. The lesson says when to change it. */
  pedal?: boolean;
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
  tied: boolean;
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
}

export interface Bar { loud?: "f" | "p"; /** The last bar of the phrase that starts here. */ phrase?: number;
  start: number;
  ticks: number;
  signs: Sign[];
  chords: string[];
}

export interface Score {
  id: string;
  title: string;
  by: string;
  key: string;
  time: [number, number];
  bpm: number;
  pickup: boolean;
  pedal: boolean;
  bars: Bar[];
  notes: Note[];
  ticks: number;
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
export const letterOf = (midi: number, flat = false) => (flat ? flats : sharps)[midi % 12];
export const nameOf = (midi: number, flat = false) => letterOf(midi, flat) + (Math.floor(midi / 12) - 1);
export const isBlack = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);
/** F♯ instead of F#, for people. */
export const pretty = (name: string) => name.replace("#", "♯").replace(/([A-G])b/, "$1♭").replace(/\d/, "");

const token = /^(R|r|[A-G](?:#|b)?\d(?:\+[A-G](?:#|b)?\d)*)([whqest])?(\.?)(~?)(?:\/([1-5]+))?$/;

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
          const [, what, len, dot, tie, fingers] = found;
          const whole = what === "R";
          if (len) { length = len as Length; dots = dot ? 1 : 0; }
          const names = what === "R" || what === "r" ? [] : what.split("+");
          const long = whole ? (bars[bar]?.ticks ?? full) : ticks[length] * (dots ? 1.5 : 1);
          const stillOpen = new Map<string, Note>();
          const ids = names.map((name, i) => {
            const before = open.get(name);
            if (before) {
              before.ticks += long;
              if (tie) stillOpen.set(name, before);
              return before.id;
            }
            const note: Note = { id: notes.length, midi: midiOf(name), name, hand, bar, start: at, ticks: long };
            if (fingers) note.finger = Number(fingers[i]);
            notes.push(note);
            if (tie) stillOpen.set(name, note);
            return note.id;
          });
          if (fingers && fingers.length !== names.length) throw new Error(`${where(bar)}: ${names.length} keys but fingers ${fingers}`);
          if (open.size && !names.some((name) => open.has(name))) throw new Error(`${where(bar)}: a tie leads nowhere`);
          open = stillOpen;
          bars[bar] ??= { start, ticks: 0, signs: [], chords: [] };
          bars[bar].signs.push({ hand, voice, bar, start: at, ticks: long, length: whole ? "w" : length, dots: whole ? 0 : dots, names, whole, tied: !!tie, notes: ids });
          at += long;
        }
        const sum = at - start;
        const right = bar === 0 && text.pickup ? sum < full : bar === (line.split("|").length - 1) && text.pickup ? sum <= full : sum === full;
        if (!right) throw new Error(`${where(bar)}, ${hand === "r" ? "right" : "left"} hand: ${sum / QUARTER} beats instead of ${full / QUARTER}`);
        if (bars[bar].ticks && bars[bar].ticks !== sum) throw new Error(`${where(bar)}: the hands are not equally long`);
        bars[bar].ticks = sum;
      });
      if (open.size) throw new Error(`${text.id}: ends with a tie`);
    });
  }
  text.dynamics?.split("|").forEach((loud, bar) => { if (bars[bar] && loud.trim()) bars[bar].loud = loud.trim() as "f" | "p"; });
  text.phrases?.split(" ").forEach((phrase) => { const [first, final] = phrase.split("-").map(Number); if (bars[first - 1]) bars[first - 1].phrase = final - 1; });
  text.chords?.split("|").forEach((part, bar) => { if (bars[bar]) bars[bar].chords = part.trim().split(/\s+/).filter(Boolean); });
  const last = bars[bars.length - 1];
  return {
    id: text.id, title: text.title, by: text.by, key: text.key ?? "C", time, bpm: text.bpm, pickup: !!text.pickup, pedal: !!text.pedal,
    bars, notes, ticks: last.start + last.ticks, written: true,
  };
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
