/** Learn mode: which bars, which hand, and how fast next. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { climb, kept, nextPart, partsOf, tasksOf, type Climb } from "../src/app/lead.ts";
import { pick } from "../src/app/score.ts";
import { songs } from "../src/content/songs.ts";

test("every song is cut into small parts, and no note is left out", () => {
  for (const { id, score } of songs) {
    const parts = partsOf(score);
    assert.equal(parts.reduce((sum, [from, to]) => sum + pick(score, "b", from, to).length, 0), score.notes.length, id);
    for (const [i, [from, to]] of parts.entries()) {
      assert.ok(to >= from && to - from <= 8 && (!i || from > parts[i - 1][1]), `${id} ${from} ${to}`);
      const tasks = tasksOf(score, parts, i);
      assert.ok(tasks.every((task) => pick(score, task.hands, task.from, task.to).length), `${id} asks a hand that has nothing to play`);
      assert.equal(tasks[0].calm, true);
      assert.equal(tasks.at(-1)!.goal, 1);
      assert.equal(!!tasks.at(-1)!.join, i > 0);
    }
  }
});
test("good runs lead to full speed, and two of them are needed there", () => {
  let run: Climb = { speed: 0.6, row: 0, tries: 0 };
  const speeds: number[] = [];
  while (!run.done) { speeds.push(run.speed); run = climb(run, true, 1); }
  assert.deepEqual(speeds, [0.6, 0.7, 0.8, 0.9, 1, 1]);
});
test("one weak run changes nothing, two make it slower and calm, and never below half", () => {
  const once = climb({ speed: 0.8, row: 0, tries: 0 }, false, 1);
  assert.deepEqual([once.speed, once.calm], [0.8, undefined]);
  const twice = climb(once, false, 1);
  assert.deepEqual([twice.speed, twice.calm, twice.tries], [0.7, true, 2]);
  let run: Climb = twice;
  for (let i = 0; i < 20; i++) run = climb(run, false, 1);
  assert.equal(run.speed, 0.5);
});
test("what was skipped comes back, and damaged or old places start again", () => {
  assert.equal(nextPart([true, false, true], 2), 1);
  assert.equal(nextPart([true, true], 0), null);
  assert.equal(kept(JSON.stringify({ notes: 9, at: 1, task: 2, speed: 0.7, known: [true, false] }), 9, 2).task, 2);
  for (const text of [null, "x", "null", JSON.stringify({ notes: 8, at: 1, task: 2, speed: 0.7, known: [true, false] }), JSON.stringify({ notes: 9, at: 7, task: 0, speed: 0, known: [true, false] })]) assert.equal(kept(text, 9, 2).at, 0);
});
