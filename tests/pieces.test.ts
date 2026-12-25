import test from "node:test";
import assert from "node:assert/strict";
import { harder, harderUnit } from "../src/content/pieces.ts";
import { midiOf, moments, read, type Score, type SongText } from "../src/app/score.ts";
import { learn } from "../src/app/learn.ts";

const pieces = harder.map((text) => read(text));
const find = (id: string) => { const found = pieces.find((one) => one.id === id); if (!found) throw new Error(`No song ${id}`); return found; };
const unit = harderUnit(find);
/** The pieces, and every bit of music that the lessons bring along. */
const everything: Score[] = [...pieces, ...unit.lessons.flatMap((lesson) => lesson.steps.flatMap((step) => [
  ..."music" in step && !("bars" in step.music) ? [read({ title: "", by: "", bpm: 60, ...step.music, id: lesson.id } as SongText)] : [],
  ..."sheet" in step && step.sheet && !("bars" in step.sheet) ? [read({ title: "", by: "", bpm: 60, ...step.sheet, id: lesson.id } as SongText)] : [],
]))];
const hands = ["r", "l"] as const;

test("every harder piece can be read, and lies on the piano", () => {
  assert.deepEqual(pieces.map(({ bars }) => bars.length), [26, 31, 38, 9]);
  for (const score of everything) for (const note of score.notes) assert.ok(note.midi >= 21 && note.midi <= 108, `${score.id} ${note.name}`);
  for (const score of pieces) for (const note of score.notes) assert.ok(note.finger, `${score.id}, bar ${note.bar + 1}: ${note.name} has no finger`);
});

test("harder pieces: no hand reaches further than a tenth, or presses one key twice", () => {
  for (const score of everything) for (const hand of hands) for (const moment of moments(score.notes.filter((note) => note.hand === hand))) {
    const keys = moment.notes.map((note) => note.midi);
    assert.equal(new Set(keys).size, keys.length, `${score.id}, bar ${moment.bar + 1}`);
    assert.ok(Math.max(...keys) - Math.min(...keys) <= 16, `${score.id}, bar ${moment.bar + 1}`);
  }
});

test("harder pieces: fingers don't cross within a chord, and a finger doesn't jump to a neighbor key", () => {
  const jumps: string[] = [];
  for (const score of everything) for (const hand of hands) {
    const all = moments(score.notes.filter((note) => note.hand === hand));
    for (const { notes, bar } of all) {
      const fingers = [...notes].sort((a, b) => a.midi - b.midi).map((note) => note.finger).filter((f) => f !== undefined);
      assert.deepEqual(fingers, [...fingers].sort((a, b) => (hand === "r" ? a - b : b - a)), `${score.id}, bar ${bar + 1}, ${hand}`);
      assert.equal(new Set(fingers).size, fingers.length, `${score.id}, bar ${bar + 1}, ${hand}: one finger on two keys`);
    }
    all.forEach(({ notes: [now], bar }, i) => {
      const before = all[i - 1]?.notes[0];
      if (!before || all[i].notes.length > 1 || all[i - 1].notes.length > 1 || !now.finger || !before.finger) return;
      if (now.finger === before.finger && now.midi !== before.midi && before.ticks < 72 && Math.abs(now.midi - before.midi) < 5) jumps.push(`${score.id}, bar ${bar + 1}, ${hand}: finger ${now.finger} from ${before.name} to ${now.name}`);
      const up = (now.midi - before.midi) * (hand === "r" ? 1 : -1), step = now.finger - before.finger;
      if (up * step < 0 && Math.min(now.finger, before.finger) > 1 && before.ticks < 96 && before.bar === now.bar) jumps.push(`${score.id}, bar ${bar + 1}, ${hand}: ${before.name}/${before.finger} then ${now.name}/${now.finger}`);
    });
  }
  assert.deepEqual(jumps, []);
});

/** Read off the sources of the Mutopia Project once more, apart from the texts in pieces.ts. Bars are counted from the first sign, with an upbeat as bar 0. */
test("the harder pieces have the notes of their editions", () => {
  const keys = (id: string, bar: number, hand: "r" | "l") => moments(find(id).notes.filter((note) => note.bar === bar && note.hand === hand)).map(({ notes }) => notes.map((note) => note.midi).sort((a, b) => a - b).join("+")).join(" ");
  const same = (id: string, bar: number, hand: "r" | "l", names: string) => assert.equal(keys(id, bar, hand), names.split(" ").map((one) => one.split("+").map(midiOf).join("+")).join(" "), `${id}, bar ${bar}, ${hand}`);
  same("chopin-prelude", 0, "r", "B3 B4");
  same("chopin-prelude", 9, "r", "A4 B4 D5 C5 E4 A4");
  same("chopin-prelude", 12, "r", "G4 F#4 C4 B3 D#4 F#4 D5 C5 B4");
  same("chopin-prelude", 17, "r", "E5 D#5 C6 D#5 D#5 E5 G5 B4");
  same("chopin-prelude", 17, "l", "B1+B2 A3+C4+F#4+A4 A3+C4+F#4+A4 A3+C4+F#4+A4 G3+B3+D#4+F#4 G3+B3+E4 G3+B3+E4 G3+B3+E4");
  same("chopin-prelude", 23, "l", "Bb2+C3+G3");
  same("chopin-prelude", 25, "l", "E1+E2");
  // From here on there is no upbeat, so bar 0 is the first bar.
  same("arabesque", 2, "r", "A4 B4 C5 B4 A4");
  same("arabesque", 8, "r", "G5 D5 E5");
  same("arabesque", 15, "l", "D4 E4 F4 G4 A4 G4");
  same("arabesque", 28, "r", "D6 E6 F6 G6 A6");
  same("arabesque", 29, "l", "E3 D3 C3 B2 A2");
  same("sonatina", 6, "r", "D5 B4 C5 A4 B4 G4 A4 F#4");
  same("sonatina", 11, "r", "D5 G5 B5 D6 C6 B5 A5 G5");
  same("sonatina", 20, "l", "Eb4 G3 C4 G3");
  same("sonatina", 23, "r", "C4 E4 C4 G3 G3");
  same("sonatina", 37, "l", "C2 E2 G2 C3 C2");
  same("moonlight", 2, "r", "A3 C#4 E4 A3 C#4 E4 A3 D4 F#4 A3 D4 F#4");
  same("moonlight", 3, "r", "G#3 B#3 F#4 G#3 C#4 E4 G#3 C#4 D#4 F#3 B#3 D#4");
  same("moonlight", 5, "l", "B#1+G#2+B#2");
  same("moonlight", 7, "r", "G#3+G#4 B3 E4 G#3 B3 E4 A3+F#4 B3 D#4 A3+B4 B3 D#4");
});

test("the harder lessons cover each piece without a gap, and their text keeps the house style", () => {
  for (const id of ["chopin-prelude", "arabesque", "sonatina", "moonlight"]) {
    const parts = unit.lessons.filter((lesson) => lesson.song === id).flatMap((lesson) => lesson.steps.flatMap((step) => (step.do === "learn" ? step.parts ?? [] : [])));
    assert.equal(parts[0][0], 1);
    parts.slice(1).forEach(([from], i) => assert.equal(from, parts[i][1] + 1, id));
    assert.equal(parts.at(-1)![1], find(id).bars.length);
  }
  for (const lesson of unit.lessons) for (const step of lesson.steps) {
    if (step.do === "learn") assert.ok(learn(step.music, step).length > 5);
    const texts = step.do === "learn" ? [step.intro ?? ""] : [step.title, step.text ?? "", step.heed ?? ""];
    for (const text of texts) {
      assert.doesNotMatch(text, /[;!–—]|\b(easily|simply|beautiful|amazing|magic|please|sorry|smart)\b/i, lesson.id);
      for (const sentence of text.split(/(?<=[.?])\s/)) assert.ok(sentence.split(/\s+/).length <= 20, sentence);
    }
  }
});

test("harder lessons: in finger patterns, fingers only cross over the thumb", () => {
  for (const lesson of unit.lessons) for (const step of lesson.steps) if (step.do === "press" && !step.together) {
    const keys = step.keys.split(" ").map((one) => one.split("/")).map(([name, finger]) => ({ midi: midiOf(name), finger: Number(finger) }));
    for (const [i, key] of keys.entries()) if (i) {
      const before: { midi: number; finger: number } = keys[i - 1];
      const way: number = Math.sign(key.midi - before.midi) * (step.hand === "l" ? -1 : 1), turn = Math.sign(key.finger - before.finger);
      assert.ok(way === turn || key.finger === 1 || before.finger === 1 || Math.abs(key.midi - before.midi) > 4, `${lesson.id}, ${step.title}`);
    }
  }
});
