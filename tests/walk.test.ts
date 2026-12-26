/** What a beginner saw on the screen and stumbled over. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { lessons } from "../src/content/course.ts";
import { helpFor } from "../src/app/lost.ts";
import { nextRound } from "../src/app/rounds.ts";
import type { Step } from "../src/app/steps.ts";

const reach = lessons.find((one) => one.id === "reach")!.steps.find((step) => "title" in step && step.title === "From C up to B")! as Extract<Step, { do: "press" }>;

test("whoever is lost where a new finger takes over the same key hears about that finger", () => {
  const text = (asked: string) => (helpFor(reach, asked)[0] as { text: string }).text;
  assert.match(text("G4/1"), /finger 1/);
  assert.match(text("G4/5"), /finger 5/);
});
test("the change of finger stays in the words when the lights are gone", () => {
  const again = nextRound(reach, true) as { text: string };
  assert.match(again.text, /G 5, G 1/);
  assert.match(again.text, /thumb takes over/);
});
test("a title never asks for more keys than the exercise does", () => {
  for (const { id, steps } of lessons) for (const step of steps) if (step.do === "find") {
    const next = nextRound(step, false) as typeof step | null, said = next?.title.match(/\d+/)?.[0];
    if (next && said) assert.equal(Number(said), next.count, `${id}: ${next.title}`);
  }
});
