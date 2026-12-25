import assert from "node:assert/strict";
import { test } from "node:test";
import { settings } from "../src/app/store.ts";
import { nextRound, runsNeeded } from "../src/app/rounds.ts";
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
