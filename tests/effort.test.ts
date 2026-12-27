import assert from "node:assert/strict";
import { test } from "node:test";
import { settings } from "../src/app/store.ts";
import { nextRound, runsNeeded } from "../src/app/rounds.ts";
import { shareOf, timing } from "../src/app/timing.ts";
import { efforts } from "../src/app/effort.ts";
import type { Step } from "../src/app/steps.ts";

/** How many rounds somebody plays who gets everything right, or everything wrong. */
function rounds(step: Step, clean: boolean): number {
  let many = 1;
  for (let next = nextRound(step, clean); next; next = nextRound(next, clean)) { many++; assert.ok(many < 12, "it never ends"); }
  return many;
}
const press: Step = { do: "press", keys: "C4 D4 E4", title: "", text: "" } as Step;
const play: Step = { do: "play", music: { right: "C4q D4 E4 F4" }, help: "lit", title: "", text: "" } as Step;
const beat = { do: "beat", music: { right: "C4q D4 E4 F4" }, title: "", text: "" } as Extract<Step, { do: "beat" }>;

test("more effort means more rounds, less effort fewer, and all of them end", () => {
  const seen = (["relaxed", "normal", "thorough"] as const).map((name) => { settings.effort = name; return [rounds(press, true), rounds(play, true), runsNeeded(beat), rounds(press, false), rounds(play, false)]; });
  settings.effort = "normal";
  assert.deepEqual(seen[1].slice(0, 3), [3, 2, 2], "normal is as before");
  for (let kind = 0; kind < 5; kind++) assert.ok(seen[0][kind] <= seen[1][kind] && (kind === 2 ? seen[1][kind] === seen[2][kind] : seen[1][kind] < seen[2][kind]), `${kind}: ${seen.map((one) => one[kind])}`);
  // A whole song that went well twice doesn't come a third time in a row. The thorough way only asks for better runs.
  // Even the relaxed way ends without the lights.
  assert.ok(seen[0][0] >= 2 && seen[0][1] >= 2);
});

test("somebody who hits the right keys with the timing of a beginner passes, and somebody who guesses doesn't", () => {
  // The same uneven player every time: the numbers are thousandths of a second.
  const uneven = Array.from({ length: 24 }, (_, i) => Math.sin(i * 2.4) * 150), close = 110, most = 60;
  const passes = (offs: number[], hit: number, { notes, rhythm }: { notes: number; rhythm: number }) => { const time = timing(offs, close, most); return time.rhythm >= rhythm && shareOf(hit, time.rhythm, 0.8) >= notes; };
  assert.ok(passes(uneven, 1, efforts.normal) && passes(uneven, 1, efforts.thorough));
  assert.ok(passes(uneven, 0.92, efforts.normal), "two missed notes of 24 are fine");
  assert.ok(passes(uneven.map((off) => off + 55), 1, efforts.normal), "a piano that is always a bit late changes nothing");
  assert.ok(Math.abs(timing(uneven.map((off) => off + 55), close, most).rhythm - timing(uneven, close, most).rhythm) < 0.01);
  for (const effort of Object.values(efforts)) {
    assert.ok(!passes(uneven, 0.7, effort), "many wrong keys");
    assert.ok(!passes(Array.from({ length: 24 }, (_, i) => Math.sin(i * 2.4) * 360), 1, effort), "no beat at all");
    assert.ok(!passes(uneven.map(() => 280), 1, effort), "always far behind the beat");
    assert.ok(!passes(uneven.map((_, i) => (i % 2 ? 190 : -190)), 1, effort), "too early and too late by turns");
  }
});
