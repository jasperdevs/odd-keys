import assert from "node:assert/strict";
import { test } from "node:test";
import { units } from "../src/content/course.ts";
import { helpFor } from "../src/app/lost.ts";
import { song } from "../src/content/songs.ts";
import { moved, nextSpeed } from "../src/app/bits.ts";
import { moveOn, newLine, openLevels, readingLevels } from "../src/app/ladder.ts";
import { signs } from "../src/app/signs.ts";
import { read } from "../src/app/score.ts";

const lessons = units.flatMap((unit) => unit.lessons);
const words = (text: string) => text.trim().split(/\s+/);

test("being lost in any step of the course brings something shorter, and then the step again", () => {
  for (const lesson of lessons) for (const step of lesson.steps) {
    const asked = "pool" in step ? words(step.pool).at(-1)! : step.do === "press" ? words(step.keys).at(-1)!.split("/")[0] : null;
    const help = helpFor(step, asked, "bars" in step && step.bars ? step.bars[0] - 1 : 0);
    assert.ok(help.length > 1, `${lesson.id}: ${step.do}`);
    // A song that is learned in many steps has no single last one.
    if (step.do !== "learn") assert.equal(help.at(-1)!.do, step.do, `${lesson.id}: ${step.do}`);
    for (const one of help) {
      const said = "title" in one ? `${one.title ?? ""}. ${one.text ?? ""}` : "";
      assert.doesNotMatch(said, /undefined|null|NaN|—|;/, `${lesson.id}: ${said}`);
      if (one.do === "press") for (const key of words(one.keys)) assert.match(key, /^[A-G][#b]?\d(\/\d)?$/, `${lesson.id}: ${one.keys}`);
      if ((one.do === "play" || one.do === "listen") && one.bars && "bars" in one.music) assert.ok(one.bars[0] >= 1 && one.bars[1] <= one.music.bars.length && one.bars[0] <= one.bars[1], `${lesson.id}: ${one.bars}`);
    }
  }
});
test("help for a letter names the right place", () => {
  const [first] = helpFor({ do: "letters", pool: "D G", count: 3, title: "" } as Parameters<typeof helpFor>[0], "D");
  assert.match("text" in first ? first.text! : "", /D is between the two black keys/);
});
test("a bit stays inside the song and never gets longer than 8 bars", () => {
  assert.deepEqual(moved([0, 1], "earlier", 9), [0, 1]);
  assert.deepEqual(moved([8, 9], "later", 9), [8, 9]);
  assert.deepEqual(moved([3, 3], "shorter", 9), [3, 3]);
  assert.deepEqual(moved([8, 9], "longer", 9), [7, 9]);
  assert.deepEqual(moved([0, 7], "longer", 9), [0, 7]);
  assert.deepEqual(nextSpeed(0.6, 2), { speed: 0.65, row: 0 });
  assert.deepEqual(nextSpeed(0.6, -2), { speed: 0.5, row: 0 });
  assert.equal(nextSpeed(1, 2).speed, 1);
});
test("each reading level has new lines of its own kind, and opens in the order of the course", () => {
  const order = readingLevels.map((level) => lessons.findIndex((lesson) => lesson.id === level.needs));
  assert.ok(order.every((at, i) => at >= 0 && (!i || at > order[i - 1])), order.join());
  readingLevels.forEach(({ fits, about }, i) => {
    const seen = new Set<string>();
    for (let n = 0; n < 25; n++) { const line = newLine(i + 1, seen); assert.ok(line.notes.length > 2, about); if (fits) assert.ok(fits(line), about); }
    assert.equal(seen.size, 25, about);
  });
  assert.equal(openLevels(() => false), 0);
  assert.equal(openLevels((id) => ["read-e", "read-cg", "minor"].includes(id)), 2);
});
test("reading goes up after good lines, down after weak ones, and never past your lessons", () => {
  let reader = { level: 1, best: 0, lines: 0, row: 0 };
  for (let i = 0; i < 6; i++) reader = moveOn(reader, true, 4);
  assert.equal(reader.level, 4);
  reader = moveOn(reader, false, 4);
  assert.equal(reader.level, 4);
  reader = moveOn(reader, false, 4);
  assert.deepEqual([reader.level, reader.best, reader.lines], [3, 4, 8]);
  reader = moveOn(reader, true, 4);
  assert.equal(reader.level, 3);
  assert.equal(moveOn(reader, true, 4).level, 4);
});
test("every sign belongs to a lesson and is written correctly", () => {
  for (const { all } of signs) for (const one of all) {
    assert.ok(lessons.some((lesson) => lesson.id === one.lesson), one.name);
    assert.ok(read({ id: "sign", title: "", by: "", bpm: 60, ...one.sheet }).bars.length, one.name);
  }
});
test("being lost again and again never makes the beat too slow to feel", () => {
  for (const id of ["hot-cross-buns", "ode", "prelude"]) for (const step of [{ do: "beat", music: song(id), speed: 0.6, title: "" }, { do: "fix", music: song(id), bars: [1, 1], speed: 0.6, goal: 0.8, title: "" }] as Parameters<typeof helpFor>[0][]) {
    let speed = 0.6;
    for (let i = 0; i < 5; i++) { const last = helpFor("speed" in step ? { ...step, speed } as typeof step : step, null, 0, speed).at(-1)!; assert.ok("speed" in last); assert.ok(last.speed! <= speed); speed = last.speed!; }
    assert.ok(speed >= 0.4 && speed <= 0.6, `${id}, ${step.do}: ${speed}`);
  }
});
