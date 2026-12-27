/** Your rating, counted as in chess: a piece is the opponent. Playing something hard well brings more than playing something easy well. */
import { songs } from "../content/songs.ts";
import type { Hands, Score } from "./score.ts";
import { progress, save } from "./store.ts";

export const START = 400;
const LOWEST = 100;

/** How hard something is, on the same scale as your rating. */
export function levelOf(score: Score, hands: Hands, all: Hands, speed: number, lesson = START): number {
  const song = songs.find((one) => one.id === score.id);
  let level = song ? [400, 650, 950, 1300][song.level - 1] : lesson;
  if (score.id.startsWith("file-")) {
    const seconds = (score.ticks / 48) * (60 / score.bpm);
    level = Math.min(2000, 400 + (score.notes.length / Math.max(1, seconds)) * 200);
  }
  if (all === "b" && hands !== "b") level -= 200;
  return Math.round(Math.max(LOWEST, level - (1 - speed) * 500));
}

/** What the rating becomes. Half of the notes is a loss, 95% and more is a win. */
export function rated(rating: number, level: number, accuracy: number, notes: number, runs: number): number {
  const expected = 1 / (1 + 10 ** ((level - rating) / 400));
  const result = Math.min(1, Math.max(0, (accuracy - 0.5) / 0.45));
  // At first it moves fast, to find out where you are. A few notes say little.
  const step = (runs < 12 ? 48 : 24) * Math.min(1, notes / 20);
  return Math.max(LOWEST, Math.round(rating + step * (result - expected)));
}

export interface Result { accuracy: number; rating: number; change: number }
/** Counts one run with the beat. */
export function count(level: number, accuracy: number, notes: number): Result {
  const before = progress.rating;
  const next = rated(before, level, accuracy, notes, progress.runs);
  // What went well never costs anything.
  progress.rating = accuracy >= 0.8 ? Math.max(before, next) : next;
  progress.runs++;
  progress.ratings = [...progress.ratings, progress.rating].slice(-60);
  save();
  return { accuracy, rating: progress.rating, change: progress.rating - before };
}
export const signed = (change: number) => (change > 0 ? `+${change}` : change < 0 ? `−${-change}` : "±0");
