import assert from "node:assert/strict";
import { test } from "node:test";
import { lessons } from "../src/content/course.ts";
import { read } from "../src/app/score.ts";
import { moveOn } from "../src/app/ladder.ts";
import { beatLevels, earLevels, lengthOf, newBeat } from "../src/app/trainers.ts";
import type { SongText } from "../src/app/score.ts";

/** The same row of numbers each time, so that a problem can be found again. */
const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const score = (music: unknown) => read({ id: "x", title: "", by: "", bpm: 60, ...(music as object) } as SongText);

test("every level names a lesson, in the order of the course", () => {
  for (const levels of [earLevels, beatLevels]) {
    const order = levels.map(({ needs }) => lessons.findIndex((one) => one.id === needs));
    assert.ok(order.every((at) => at >= 0), String(levels.filter((_, i) => order[i] < 0).map((one) => one.needs)));
    assert.deepEqual(order, [...order].sort((a, b) => a - b));
  }
});

test("every rhythm has full bars, begins with a key, and shows what the level is about", () => {
  for (const [i, level] of beatLevels.entries()) for (let seed = 1; seed < 150; seed++) {
    const made = score(newBeat(i + 1, dice(seed * 7919)));
    const [top, bottom] = level.time ?? [4, 4];
    const text = (newBeat(i + 1, dice(seed * 7919)) as { right: string }).right;
    for (const bar of made.bars) assert.equal(bar.ticks, (top * 192) / bottom, `${level.about}: ${text}`);
    assert.equal(made.notes[0].start, 0, text);
    assert.ok(level.own.some((one) => text.includes(one)), `${level.about}: ${text}`);
    assert.ok(new Set(made.notes.map((note) => note.midi)).size === 1);
  }
  assert.equal(lengthOf("C4q. C4e"), 2);
  assert.ok(Math.abs(lengthOf("C4t C4t C4t") - 1) < 0.001);
});

test("every ear exercise can be heard, and its answer is among the answers", () => {
  for (const level of earLevels) {
    const all = new Set<string>(), rights = new Set<number>();
    for (let seed = 1; seed < 150; seed++) {
      const step = level.make(dice(seed * 7919));
      all.add(JSON.stringify(step));
      if (step.do === "echo") { assert.ok(step.phrases[0].split(" ").every((key) => /^[A-G]#?\d$/.test(key))); continue; }
      assert.ok(step.do === "ask");
      rights.add(step.right);
      assert.ok(step.answers[step.right], level.about);
      assert.equal(new Set(step.answers).size, step.answers.length);
      assert.ok(score(step.play).notes.length > 1);
      for (const bar of score(step.play).bars) assert.equal(bar.ticks, 192, level.about);
    }
    assert.ok(all.size >= 2, level.about);
    if (rights.size) assert.ok(rights.size > 1, level.about);
  }
});

test("no rhythm level runs out of new exercises", () => {
  for (const [i, level] of beatLevels.entries()) {
    const seen = new Set(Array.from({ length: 200 }, () => JSON.stringify(newBeat(i + 1))));
    assert.ok(seen.size >= 8, `${level.about}: ${seen.size}`);
  }
});

test("nobody gets up the ear levels by luck or by a pattern", () => {
  // The first tunes to play back begin in different ways.
  const three = new Set(Array.from({ length: 300 }, () => { const step = earLevels[1].make(Math.random); return step.do === "echo" ? step.phrases[0] : ""; }));
  assert.equal(three.size, 8);
  assert.equal(new Set([...three].map((one) => one.split(" ")[1])).size, 3);
  for (const level of earLevels) { const step = level.make(Math.random); if (step.do === "ask" && step.answers.length < 4) assert.equal(level.sure, 3, level.about); }
  let reader = { level: 1, best: 1, lines: 0, row: 0 };
  reader = moveOn(moveOn(reader, true, 5, 3), true, 5, 3);
  assert.equal(reader.level, 1);
  assert.equal(moveOn(reader, true, 5, 3).level, 2);
});
