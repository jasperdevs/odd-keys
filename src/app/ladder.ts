/** What each reading level asks for, how a new line for it is made, and when you go up or down. */
import { lineOf } from "./cards.ts";
import { compose, has, type Has } from "./compose.ts";
import { read, type Score } from "./score.ts";

export interface ReadingLevel { /** What is new here. */ about: string; /** The lesson that teaches it. */ needs: string; /** Where the hands are. That says nothing about the first note. */ hands: string; line?: { pool: string; moves: "steps" | "mixed" }; can?: string[]; fits?: (score: Score) => boolean }
export const right = (score: Score) => score.notes.every((note) => note.hand === "r"), left = (score: Score) => score.notes.every((note) => note.hand === "l");
const both = (score: Score) => !right(score) && !left(score);
const chords = (score: Score) => score.notes.some((note) => note.hand === "l" && score.notes.some((other) => other !== note && other.hand === "l" && other.start === note.start));
const has8 = (score: Score) => score.notes.some((note) => note.ticks === 24), dotted = (score: Score) => score.notes.some((note) => note.ticks === 72);
const onC = "Right thumb on middle C.", twoHands = "Right thumb on middle C, left little finger on the C below it.";
const hands = ["hot-cross-buns", "left-five", "together"], more = [...hands, "eighths", "first-waltz", "f-and-g"];
export const readingLevels: ReadingLevel[] = [
  { about: "C, D, and E", needs: "read-e", hands: onC, line: { pool: "C4 D4 E4", moves: "steps" } },
  { about: "Five notes in steps", needs: "read-cg", hands: onC, line: { pool: "C4 D4 E4 F4 G4", moves: "steps" } },
  { about: "Steps and skips", needs: "read-skips", hands: onC, line: { pool: "C4 D4 E4 F4 G4", moves: "mixed" } },
  { about: "Four bars, with the beat", needs: "new-tunes", hands: onC, can: ["hot-cross-buns"], fits: right },
  { about: "The left hand", needs: "bass-lines", hands: "Left little finger on the next C to the left of middle C.", line: { pool: "C3 D3 E3 F3 G3", moves: "mixed" } },
  { about: "Both hands", needs: "saints", hands: twoHands, can: hands, fits: (score) => both(score) && score.bars.length === 4 },
  { about: "Both hands, eight bars", needs: "sight-2", hands: twoHands, can: [...hands, "eighths", "first-waltz"], fits: (score) => both(score) && has8(score) && score.bars.length === 8 },
  { about: "With chords", needs: "mary-chords", hands: twoHands, can: more, fits: chords },
  { about: "Dots and chords", needs: "skip-to-my-lou", hands: twoHands, can: [...more, "dots"], fits: (score) => chords(score) && dotted(score) },
  { about: "In G", needs: "sight-3", hands: "Right thumb on G. Left little finger on low G.", can: [...more, "dots", "g-major"], fits: (score) => score.key === "G" && both(score) },
  { about: "In F", needs: "silent-night-2", hands: "Right thumb on F. Left little finger on the F below middle C.", can: [...more, "dots", "f-major"], fits: (score) => score.key === "F" && both(score) },
  { about: "Moving left hand", needs: "clementine", hands: "Put your hands where the piece begins.", can: [...more, "dots", "g-major", "f-major", "chord-patterns"], fits: (score) => score.notes.filter((note) => note.hand === "l").length > score.bars.length * 2 },
  { about: "Minor", needs: "minor", hands: "Right thumb on A. Left little finger on the A right above low G.", can: [...more, "dots", "minor", "chord-patterns"], fits: (score) => score.key === "Am" && both(score) },
];
/** How far your lessons reach. Nobody has to read what was never explained. */
export const openLevels = (can: Has = has, levels: Ladder = readingLevels) => { const closed = levels.findIndex((level) => !can(level.needs)); return closed < 0 ? levels.length : closed; };
/** Levels that open one after the other, with the lessons. */
export type Ladder = { about: string; needs: string; /** How many good ones in a row it takes to go up. */ sure?: number }[];

/** A new line for a level, counted from 1. */
export function newLine(level: number, seen: Set<string>, dice: () => number = Math.random): Score {
  const { line, can, fits } = readingLevels[level - 1];
  if (line) { const pool = line.pool.split(" "); return read({ id: "read", title: "", by: "", bpm: 60, [pool[0].endsWith("3") ? "left" : "right"]: lineOf(pool, line.moves, seen, false) }); }
  let made = compose((id) => can!.includes(id), dice);
  for (let tries = 0; tries < 3000 && (!fits!(made) || seen.has(print(made))); tries++) made = compose((id) => can!.includes(id), dice);
  seen.add(print(made));
  return made;
}
const print = (score: Score) => score.notes.map((note) => `${note.midi}.${note.start}`).join();

export interface Reader { /** From 1. */ level: number; /** The highest one so far. */ best: number; /** How many lines. */ lines: number; /** Good ones in a row, or with a minus, weak ones. */ row: number }
/** Two good lines in a row bring you up, two weak ones down. At first one is enough, so that it finds your level quickly. */
/** With only two or three answers, one right one can be luck. Then it takes "sure" of them in a row to go up. */
export function moveOn(reader: Reader, good: boolean, open: number, sure = 1): Reader {
  const row = good ? Math.max(1, reader.row + 1) : Math.min(-1, reader.row - 1);
  const need = Math.max(sure, reader.lines < 8 && good ? 1 : 2);
  const level = row >= need ? Math.min(open, reader.level + 1) : row <= -2 ? Math.max(1, reader.level - 1) : reader.level;
  return { level, best: Math.max(reader.best, level), lines: reader.lines + 1, row: level === reader.level ? Math.max(-1, Math.min(Math.max(2, sure), row)) : 0 };
}
