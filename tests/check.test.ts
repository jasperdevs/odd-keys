import assert from "node:assert/strict";
import { test } from "node:test";
import { lessons } from "../src/content/course.ts";
import { bassPlaces, cardOf, lineOf, places, treblePlaces, type Sorting } from "../src/app/cards.ts";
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
test("the check at the end adds only notes from the same clef, and keeps the first letter if it was there", () => {
  const pool = (id: string, known: string[]) => { const step = recap(lessons.find((one) => one.id === id)!.steps, known).find((one) => one.do === "notes"); return step?.do === "notes" ? step.pool.split(" ") : []; };
  assert.deepEqual(pool("c-and-g", ["C3", "D3"]), ["C4", "G4"]);
  assert.ok(pool("read-f", ["E3", "E4"]).includes("E4"));
  assert.ok(!pool("bass-fg", ["E4", "G4"]).some((name) => ["E4", "G4"].includes(name)));
  const lines = recap(lessons.find((one) => one.id === "step-or-stay")!.steps, []).find((one) => one.do === "lines");
  assert.ok(lines?.do === "lines" && lines.names === "first");
});
test("the words for where a note sits match the staff", () => {
  const at = (name: string) => "CDEFGAB".indexOf(name[0]) + 7 * Number(name.slice(-1));
  const lines = ["lowest line", "second line", "middle line", "fourth line", "top line"], spaces = ["lowest space", "second space", "third space", "top space"];
  for (const [name, words] of Object.entries(places)) {
    const treble = at(name) >= at("C4");
    // 0 is the lowest line, 1 the lowest space, and so on.
    const from = at(name) - at(treble ? "E4" : "G2");
    const landmark = at(treble ? "G4" : "F3") - at(treble ? "E4" : "G2");
    const truths = [from % 2 === 0 ? lines[from / 2] : spaces[(from - 1) / 2]];
    if (from === landmark) truths.push(treble ? "line inside the curl" : "line between the two dots");
    if (from === landmark + 1) truths.push(treble ? "right above the G line" : "right above the F line");
    if (from === landmark - 1) truths.push(treble ? "right under the G line" : "right under the F line");
    if (from === 9) truths.push("right above the top line");
    if (from === -1) truths.push("right under the lowest line");
    if (from === -2) truths.push("short line of its own, below the staff");
    if (from === 10) truths.push("on the first short line above the staff");
    if (from === 11) truths.push("right above the first short line");
    if (from === 12) truths.push("on the second short line above the staff");
    assert.ok(truths.some((one) => one && words.includes(one)), `${name} is not ${words}`);
  }
  const under = ["", "", "on the first short line", "right under the first short line", "on the second short line", "right under the second short line"];
  for (const [name, words] of Object.entries(treblePlaces)) assert.equal(words, `${under[at("E4") - at(name)]} below the staff`, name);
});
test("fingers only cross over the thumb, and where the whole hand moves on purpose", () => {
  const moves = new Set(["sit", "twinkle", "silent-night", "past-five-left"]);
  for (const lesson of lessons) for (const step of lesson.steps) if (step.do === "press" && !step.together) {
    const keys = step.keys.split(" ").map((one) => one.split("/")).map(([name, finger]) => ({ midi: read({ id: "x", title: "", by: "", bpm: 80, right: `${name}w` }).notes[0].midi, finger: Number(finger) }));
    if (!step.hand || keys.some((key) => !key.finger)) continue;
    for (const [i, key] of keys.entries()) if (i) {
      const before: { midi: number; finger: number } = keys[i - 1];
      const way: number = Math.sign(key.midi - before.midi) * (step.hand === "l" ? -1 : 1), turn = Math.sign(key.finger - before.finger);
      const fine: boolean = way === turn || key.finger === 1 || before.finger === 1 || Math.abs(key.midi - before.midi) > 4;
      assert.ok(fine || moves.has(lesson.id), `${lesson.id}, ${step.title}: ${step.keys}`);
    }
  }
});
test("notes above the bass staff are looked for above it", () => {
  // Steps above the top line of the bass staff, A3. The first short line is 2 steps above it.
  for (const [name, words] of Object.entries(bassPlaces)) {
    const above = "CDEFGAB".indexOf(name[0]) + 7 * Number(name[1]) - ("CDEFGAB".indexOf("A") + 21);
    assert.ok(words.includes(["", "", "on the first short line", "right above the first short line", "on the second short line", "right above the second short line", "on the third short line"][above]), `${name} is not ${words}`);
  }
  // Every note above middle C that a lesson asks for in the bass clef needs these words.
  for (const lesson of lessons) for (const step of lesson.steps) if (step.do === "notes" && step.key === "bass") for (const name of step.pool.split(" ")) if (/[4-8]$/.test(name)) assert.ok(bassPlaces[name], `${lesson.id}: ${name}`);
});
