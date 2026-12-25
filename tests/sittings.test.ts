import assert from "node:assert/strict";
import { test } from "node:test";
import { lessons } from "../src/content/course.ts";
import { learn } from "../src/app/learn.ts";
import { lastTime, newPart, sittings } from "../src/app/sittings.ts";

test("nobody has to sit longer than 15 minutes, and long pieces have a place to stop for each day", () => {
  for (const lesson of lessons) {
    const { days, each } = sittings(lesson);
    assert.ok(each <= 15, `${lesson.id}: ${each} min`);
    if (days === 1) continue;
    const steps = lesson.steps.flatMap((step) => (step.do === "learn" ? learn(step.music, step) : [step]));
    const stops = steps.map((_, at) => at).filter((at) => newPart(steps, at));
    assert.ok(stops.length >= days - 1, `${lesson.id}: ${days} days, ${stops.length} stops`);
    for (const at of stops) assert.equal(lastTime(steps, at)?.do, "play", lesson.id);
  }
});
