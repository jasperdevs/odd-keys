/** Endless exercises for the ear and for rhythm: what each level asks for, and a new one each time. */
import type { Ladder } from "./ladder.ts";
import type { Step, Music } from "./steps.ts";

type Dice = () => number;
const any = <T>(all: readonly T[], dice: Dice): T => all[Math.floor(dice() * all.length)];
const signOf = (chord: string) => chord.replace("m", " minor");

/** A tune that moves by at most so many places in its row of keys. */
function tune(pool: string, count: number, leap: number, dice: Dice): string {
  const keys = pool.split(" ");
  // On three keys every step is as likely as a skip or the same key again. Otherwise it would always begin the same way, and nobody would have to listen.
  if (keys.length <= 3) {
    for (;;) {
      const made = [keys[0], ...Array.from({ length: count - 1 }, () => any(keys, dice))];
      if (new Set(made).size > 1) return made.join(" ");
    }
  }
  // It starts where the ear has something to hold on to.
  let at = 0;
  const out = [keys[0]];
  while (out.length < count) {
    const next = at + any([1, 1, ...Array.from({ length: leap }, (_, i) => i + 1)], dice) * (dice() < 0.5 ? -1 : 1);
    if (next < 0 || next >= keys.length) continue;
    at = next;
    out.push(keys[at]);
  }
  return out.join(" ");
}
const five = "C4 D4 E4 F4 G4";
const chords: Record<string, { right: string; left: string }> = {
  C: { right: "C4+E4+G4", left: "C3" }, F: { right: "C4+F4+A4", left: "F2" }, G: { right: "B3+D4+G4", left: "G2" }, Am: { right: "C4+E4+A4", left: "A2" }, G7: { right: "B3+D4+F4+G4", left: "G2" },
};
const row = (all: string[]): Music => ({ right: all.map((one) => `${chords[one].right}h`).reduce((text, one, i) => text + (i ? (i % 2 ? " " : "|") : "") + one, "") + (all.length % 2 ? " rh" : ""), left: all.map((one) => `${chords[one].left}h`).reduce((text, one, i) => text + (i ? (i % 2 ? " " : "|") : "") + one, "") + (all.length % 2 ? " rh" : ""), bpm: 76 });

const echo = (pool: string, count: number, leap: number, hint: string) => (dice: Dice): Step => ({ do: "echo", phrases: [tune(pool, count, leap, dice)], title: "Play it back", text: hint });
/** Hears chords after C, and says which ones they were. */
const path = (pool: string[], more: number) => (dice: Dice): Step => {
  const made = (): string[] => ["C", ...Array.from({ length: more }, () => any(pool, dice))];
  const all = made();
  const others = new Set<string>();
  if (more === 1) for (const one of pool) others.add(one);
  else { others.add(all.slice(1).join(", ")); while (others.size < 3) others.add(made().slice(1).join(", ")); }
  const answers = [...others].sort(() => dice() - 0.5), right = all.slice(1).join(", ");
  if (more === 1) answers.sort();
  return { do: "ask", title: more === 1 ? "Which chord comes after C?" : "What comes after C?", text: "Listen to the lowest note.", answers, right: answers.indexOf(right), why: more === 1 ? `That was ${signOf(right)}.` : `C, then ${right}.`, play: row(all) };
};
const kinds: Record<string, number[]> = { Major: [0, 4, 7], Minor: [0, 3, 7], Seventh: [0, 4, 7, 10] };
const names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const at = (midi: number) => `${names[midi % 12]}${Math.floor(midi / 12) - 1}`;
const color = (pool: string[]) => (dice: Dice): Step => {
  const kind = any(pool, dice), root = 55 + Math.floor(dice() * 9), keys = kinds[kind].map((up) => at(root + up));
  return { do: "ask", title: pool.length > 2 ? "Major, minor, or seventh?" : "Major or minor?", text: "You hear the notes one by one, then together.", answers: pool, right: pool.indexOf(kind), why: { Major: "Major sounds bright.", Minor: "Minor sounds darker.", Seventh: "A seventh chord has an extra note on top, and it sounds unfinished." }[kind]!, play: { right: `${keys.map((key) => `${key}q`).join(" ")}${keys.length === 3 ? " rq" : ""}|${keys.join("+")}w`, bpm: 110 } };
};
const gap = (pool: [string, number[]][], text: string) => (dice: Dice): Step => {
  const one = any(pool, dice), size = any(one[1], dice), low = 55 + Math.floor(dice() * 10), up = dice() < 0.5;
  const [a, b] = up ? [low, low + size] : [low + size, low];
  return { do: "ask", title: "How far apart?", text, answers: pool.map(([name]) => name), right: pool.indexOf(one), why: `${one[0]}, going ${up ? "up" : "down"}.`, play: { right: `${at(a)}h ${at(b)}`, bpm: 80 } };
};

export interface EarLevel { about: string; needs: string; /** With few answers a right one can be luck. */ sure?: number; make: (dice: Dice) => Step }
export const earLevels: EarLevel[] = [
  { about: "Higher or lower", sure: 3, needs: "first-ear", make: (dice) => { const low = 55 + Math.floor(dice() * 10), size = 2 + Math.floor(dice() * 6), up = dice() < 0.5; const [a, b] = up ? [low, low + size] : [low + size, low]; return { do: "ask", title: "Higher or lower?", text: "Hum both notes. Where did the second one go?", answers: ["Lower", "Higher"], right: up ? 1 : 0, why: up ? "It went up, to the right." : "It went down, to the left.", play: { right: `${at(a)}h ${at(b)}`, bpm: 80 } }; } },
  { about: "3 notes on C, D, and E", needs: "first-ear", make: echo("C4 D4 E4", 3, 2, "It starts on C. Hum it before you play.") },
  { about: "3 notes on five keys", needs: "by-ear", make: echo(five, 3, 2, "It starts on C.") },
  { about: "4 notes on five keys", needs: "by-ear", make: echo(five, 4, 2, "It starts on C.") },
  { about: "Major or minor", sure: 3, needs: "minor-chords", make: color(["Major", "Minor"]) },
  { about: "C or G", sure: 3, needs: "chords-by-ear", make: path(["C", "G"], 1) },
  { about: "C, F, or G", sure: 3, needs: "chords-by-ear", make: path(["C", "F", "G"], 1) },
  { about: "Three chords in a row", sure: 3, needs: "chords-by-ear", make: path(["C", "F", "G"], 3) },
  { about: "5 notes, up to high C", needs: "c-scale", make: echo("C4 D4 E4 F4 G4 A4 B4 C5", 5, 3, "It starts on C.") },
  { about: "5 notes in G", needs: "g-major", make: echo("G3 A3 B3 C4 D4 E4 F#4 G4", 5, 3, "It starts on the G below middle C. F is sharp.") },
  { about: "Third, fifth, or octave", sure: 3, needs: "sight-3", make: gap([["Third", [3, 4]], ["Fifth", [7]], ["Octave", [12]]], "A third is one skip. A fifth is from the thumb to the little finger.") },
  { about: "With A minor", sure: 3, needs: "sing-out", make: path(["Am", "C", "F", "G"], 1) },
  { about: "Pop songs: three chords in a row", sure: 3, needs: "sing-out", make: path(["Am", "F", "G"], 3) },
  { about: "Major, minor, or seventh", sure: 3, needs: "seventh-chords", make: color(["Major", "Minor", "Seventh"]) },
  { about: "7 notes, up to high C", needs: "seventh-chords", make: echo("C4 D4 E4 F4 G4 A4 B4 C5", 7, 3, "It starts on C.") },
];

/** Pieces of rhythm, with how many beats each one takes. "own" are the ones that the level is about. */
export interface BeatLevel { about: string; needs: string; time?: [number, number]; bpm?: number; bars?: number; own: string[]; also: string[] }
const quarter = "C4q", half = "C4h", pair = "C4e C4e";
export const beatLevels: BeatLevel[] = [
  { about: "One beat and two beats", needs: "note-lengths", own: [half], also: [quarter] },
  { about: "With rests", needs: "first-rests", own: ["rq"], also: [quarter, quarter, half] },
  { about: "In three", needs: "three-beats", time: [3, 4], own: ["C4h C4q", "C4q C4h", "C4q C4q C4q"], also: [quarter, half, "C4h."] },
  { about: "Eighth notes", needs: "eighths", own: [pair], also: [quarter, half] },
  { about: "The dot", needs: "dots", own: ["C4q. C4e"], also: [quarter, half, pair] },
  { about: "Dots and rests", needs: "sight-2", own: ["C4q. C4e", "rq"], also: [quarter, pair] },
  { about: "Before the beat", needs: "early-notes", own: ["C4e C4e~ C4e C4e", "C4q C4e C4e~ C4e C4e C4q"], also: [quarter, half, pair] },
  { about: "Rests on the beat", needs: "early-notes", own: ["re C4e"], also: [quarter, pair] },
  { about: "Six eighths", needs: "six-eight", time: [6, 8], bpm: 50, own: ["C4e C4e C4e", "C4q C4e"], also: ["C4q."] },
  { about: "Triplets", needs: "triplets", bpm: 60, own: ["C4t C4t C4t"], also: [quarter, pair, half] },
  { about: "Sixteenth notes", needs: "sixteenths", bpm: 52, own: ["C4s C4s C4s C4s"], also: [quarter, pair, half] },
  { about: "Mixed sixteenths", needs: "sixteenths", bpm: 50, own: ["C4e C4s C4s", "C4s C4s C4e"], also: [quarter, pair] },
  { about: "All of it", needs: "sixteenths", bpm: 56, own: ["C4t C4t C4t", "C4s C4s C4s C4s", "C4e C4e~ C4e C4e", "C4q. C4e", "re C4e"], also: [quarter, pair] },
  { about: "Long, then very short", needs: "chopin-prelude", bpm: 50, own: ["C4e. C4s"], also: [quarter, pair] },
];
const sizes: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, t: 1 / 3, s: 0.25 };
export const lengthOf = (cell: string) => cell.split(" ").reduce((sum, one) => { const [, kind, dot] = /([whqets])(\.?)~?$/.exec(one)!; return sum + sizes[kind] * (dot ? 1.5 : 1); }, 0);

/** A few bars with this level's rhythm in most of them. */
export function newBeat(level: number, dice: Dice = Math.random): Music {
  const { time = [4, 4], bpm = 66, own, also } = beatLevels[level - 1];
  const full = (time[0] * 4) / time[1];
  const count = level < 3 ? 2 : 4;
  const bar = (needs: boolean, last: boolean): string => {
    for (let tries = 0; tries < 500; tries++) {
      const cells: string[] = [];
      let left = full;
      if (needs) { const one = any(own, dice); cells.push(one); left -= lengthOf(one); }
      while (left > 0.01) {
        const fits = [...also, ...(needs ? [] : own)].filter((one) => lengthOf(one) <= left + 0.01);
        if (!fits.length) break;
        const one = any(fits, dice);
        cells.splice(Math.floor(dice() * (cells.length + 1)), 0, one);
        left -= lengthOf(one);
      }
      const text = cells.join(" ");
      // A bar of rests is no exercise, and the last note is where you land.
      if (left > 0.01 || !text.startsWith("C4") && last || !text.includes("C4")) continue;
      return text;
    }
    throw new Error(`Level ${level} can't fill a bar`);
  };
  const bars = Array.from({ length: count - 1 }, (_, i) => bar(i < 2 || dice() < 0.6, false));
  // It begins on 1, so that you know where you are.
  for (let i = 0; i < 200 && !bars[0].startsWith("C4"); i++) bars[0] = bar(true, false);
  bars.push(count === 2 ? bar(true, true) : full === 3 ? time[1] === 8 ? "C4q. C4q." : "C4h." : "C4q C4q C4h");
  return { right: bars.join("|"), time, bpm };
}

/** How the two of them are called, for the page and for the store. */
export const trainers: { ear: Ladder; rhythm: Ladder } = { ear: earLevels, rhythm: beatLevels };
