import assert from "node:assert/strict";
import { test } from "node:test";
import { lessons } from "../src/content/course.ts";
import { cardOf, lineOf, places, type Sorting } from "../src/app/cards.ts";
import { recap, repair } from "../src/app/rounds.ts";
import { read, type SongText } from "../src/app/score.ts";
import type { Step } from "../src/app/steps.ts";

test("sorting cards are right about what they show", () => {
  const answers: Record<string, number> = { line: 2, way: 3, stay: 2, skip: 2, length: 2, lengths: 3 };
  for (const kind of Object.keys(answers) as Sorting[]) {
    const seen = new Set<number>();
    for (let i = 0; i < 300; i++) {
      const { sheet, right } = cardOf(kind);
      const score = read({ id: "x", title: "", by: "", bpm: 80, ...sheet } as SongText);
      assert.equal(score.bars[0].ticks, 192);
      seen.add(right);
      const at = score.notes.map((note) => "CDEFGAB".indexOf(note.name[0]) + 7 * Number(note.name.slice(-1)));
      const away = (at[1] ?? at[0]) - at[0];
      if (kind === "way") assert.equal(right, Math.sign(away) + 1);
      if (kind === "stay") assert.equal(right, away ? 1 : 0);
      if (kind === "skip") assert.equal(right, Math.abs(away) - 1);
      // E4 is on the lowest line, and every second place from there is a line.
      if (kind === "line") assert.equal(right, (at[0] - 30) % 2);
      if (kind === "length" || kind === "lengths") assert.equal(score.notes[0].ticks / 48, [1, 2, 4][right]);
    }
    assert.equal(seen.size, answers[kind], kind);
  }
});
test("short lines only have the moves that the lesson is about", () => {
  for (const pool of [["C4", "D4"], ["D4", "E4", "F4"], ["C4", "D4", "E4", "F4", "G4"], ["C3", "D3", "E3", "F3", "G3"]]) for (const moves of ["steps", "mixed"] as const) {
    if (pool.length < 3 && moves === "mixed") continue;
    for (let i = 0; i < 100; i++) {
      const names = lineOf(pool, moves, new Set()).split(" ").map((one) => one.split("/")[0].replace("q", ""));
      assert.equal(names.length, 4);
      const far = names.slice(1).map((name, at) => Math.abs(pool.indexOf(name) - pool.indexOf(names[at])));
      assert.ok(names.every((name) => pool.includes(name)) && Math.max(...far) === (moves === "mixed" ? 2 : 1), names.join());
    }
  }
});
test("no note is asked on a card before its lesson has shown it", () => {
  const shown = new Set<string>();
  const namesIn = (music: unknown) => (music && typeof music === "object" ? ["right", "left"].flatMap((hand) => String((music as Record<string, unknown>)[hand] ?? "").match(/[A-G][#b]?\d/g) ?? []) : []);
  for (const lesson of lessons) for (const step of lesson.steps) {
    if ((step.do === "say" || step.do === "play") && step.names) for (const name of namesIn(step.do === "say" ? step.sheet : step.music)) shown.add(name);
    if (step.do === "notes" || step.do === "lines") for (const name of step.pool.split(" ")) assert.ok(shown.has(name), `${lesson.id}: ${name}`);
    if (step.do === "notes") for (const name of step.pool.split(" ")) assert.ok(places[name] || /[#b]|^[CDEF]2$/.test(name), `no place for ${name}`);
  }
});
test("the page is never used with the beat before its signs were explained", () => {
  const at = (id: string) => lessons.findIndex((lesson) => lesson.id === id);
  for (const lesson of lessons.slice(0, at("lines-spaces"))) for (const step of lesson.steps) assert.ok(!("view" in step) || step.view !== "sheet", lesson.id);
  for (const lesson of lessons.slice(0, at("note-lengths"))) for (const step of lesson.steps) assert.ok(step.do !== "beat" || step.view === "falling", lesson.id);
  for (const [first, then] of [["note-lengths", "clair-de-la-lune"], ["three-beats", "first-waltz"], ["first-waltz", "saints"], ["mary-both", "mirror"], ["upbeat", "amazing-grace"], ["bass-clef", "bass-lines"], ["hand-moves", "frere-jacques"]]) assert.ok(at(first) >= 0 && at(first) < at(then), first);
});
test("a check that doesn't go well brings help first, then the check again, and ends after three", () => {
  const steps: Step[] = [{ do: "say", title: "a" }, { do: "say", title: "b" }, { do: "notes", pool: "F4 G4", count: 8, title: "c" }];
  const [check] = recap(steps, []);
  assert.ok(check.do === "notes" && check.check === 1);
  const [help, again] = repair(check, ["F4"]);
  assert.ok(help.do === "play" && help.help === "lit" && help.names);
  assert.ok(again.do === "notes" && again.check === 2);
  assert.equal(repair({ ...again, check: 3 } as Step, ["F4"]).length, 0);
  // Every lesson that has something to find ends with a check.
  for (const id of ["lines-spaces", "read-f", "read-moves", "bass-c", "f-chord", "build-chords"]) assert.ok(recap(lessons.find((one) => one.id === id)!.steps, []).length, id);
});
