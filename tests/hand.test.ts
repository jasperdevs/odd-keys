import assert from "node:assert/strict";
import { test } from "node:test";
import { handAt, moveTo } from "../src/app/hand.ts";
import { midiOf, pick } from "../src/app/score.ts";
import { forget, known, placesOf, saw } from "../src/app/place.ts";
import { songs } from "../src/content/songs.ts";
import { lessons } from "../src/content/course.ts";

const notes = (keys: string) => keys.split(" ").map((one) => one.split("/")).map(([name, finger]) => ({ midi: midiOf(name), finger: finger ? Number(finger) : undefined }));
const keys = (names: string) => names.split(" ").map((name) => midiOf(name));

test("the hand lies where a teacher would put it", () => {
  assert.deepEqual(handAt(notes("E4/3"), "r")[0], keys("C4 D4 E4 F4 G4"));
  assert.deepEqual(handAt(notes("G4/1 B4/3"), "r")[0].filter((one) => one), keys("G4 B4 C5 D5"));
  assert.deepEqual(handAt(notes("C3/5 D3/4 E3/3"), "l")[0], keys("G3 F3 E3 D3 C3"));
  assert.deepEqual(handAt(notes("F#4/2 G#4/3 A#4/4"), "r")[0], keys("F4 F#4 G#4 A#4 B4"));
});
test("the hand only moves when it has to", () => {
  const places = (text: string, side: "r" | "l" = "r") => new Set(handAt(notes(text), side)).size;
  assert.equal(places("C4/1 D4/2 E4/3 F4/4 G4/5 C4/1"), 1);
  assert.equal(places("C4/1 D4/2 E4/3 G4/1 A4/2 B4/3"), 2);
  assert.equal(places("C4/1 D4/2 E4/3 F4/1 G4/2 A4/3 B4/4 C5/5 B4/4 A4/3 G4/2 F4/1 E4/3 D4/2 C4/1"), 3);
});
test("in every lesson each finger lies on the key that it plays", () => {
  for (const { id, steps } of lessons) for (const step of steps) if (step.do === "press" && step.hand) {
    const all = notes(step.keys), hands = handAt(all, step.hand);
    if (all.every(({ finger }) => finger)) assert.equal(hands.length, all.length, `${id}: ${step.title}`);
    hands.forEach((hand, i) => assert.equal(hand[all[i].finger! - 1], all[i].midi, `${id}: ${step.title}`));
  }
});
test("the lesson about moving starts with a place to put the hand, and never asks what it didn't show", () => {
  const { steps } = lessons.find(({ id }) => id === "reach")!;
  assert.ok(steps.slice(0, 2).every((step) => step.do === "say" && step.light?.length === 5));
  assert.ok(steps.every((step) => step.do !== "ask" && !(step.do === "press" && step.dark)));
});
test("a thumb that goes under is never called lifting the hand", () => {
  const say = (a: string, b: string, side: "r" | "l" = "r") => moveTo(notes(a)[0], notes(b)[0], side, "X");
  assert.match(say("E4/3", "F4/1"), /goes under/);
  assert.match(say("F4/1", "E4/3"), /climbs over/);
  assert.match(say("A3/3", "G3/1", "r"), /Move your hand/);
  assert.match(say("E3/3", "D3/1", "l"), /goes under/);
  assert.match(say("E4/3", "G4/1"), /Move your hand/);
  assert.match(say("E4/3", "E4/2"), /takes over/);
  assert.match(say("B4/3", "C4/1"), /Move your hand/);
});
test("no finger lies where the hand can't reach, in any song", () => {
  for (const { id, score } of songs) for (const side of ["r", "l"] as const) for (let from = 0; from < score.bars.length; from += 4) {
    const own = pick(score, side, from, Math.min(score.bars.length, from + 4) - 1), begin = Math.min(...own.map(({ start }) => start));
    for (const { fingers } of placesOf(own, score.notes)) {
      const keys = fingers.filter((midi) => midi !== null);
      assert.ok(Math.max(...keys) - Math.min(...keys) <= 14, `${id}, bar ${from + 1}, ${side}`);
      for (const note of own) if (note.start === begin && note.finger && note.finger < 6) assert.equal(fingers[note.finger - 1], note.midi, `${id}, bar ${from + 1}, ${side}`);
    }
  }
});
test("when the hands take turns, each has its own fingers", () => {
  for (const { id, steps } of lessons) for (const step of steps) if (step.do === "press" && /\/\d/.test(step.keys) && !step.hand && !(step.together && step.keys.split(" ").length === 2)) assert.ok(step.split, `${id}: ${step.title}`);
});
test("two keys at once, one for each hand, name the lower one first, so that both hands are drawn", () => {
  for (const { id, steps } of lessons) for (const step of steps) if (step.do === "press" && step.together && !step.hand && /\/\d/.test(step.keys) && notes(step.keys).length === 2) { const [low, high] = notes(step.keys); assert.ok(low.midi < high.midi, `${id}: ${step.title}`); }
});
test("the screen with the hands doesn't come again only because another finger isn't needed", () => {
  const at = (...fingers: (number | null)[]) => [{ side: "r" as const, fingers, first: [3], key: 64 }];
  forget();
  assert.ok(!known(at(60, 62, 64, null, 67)));
  saw(at(60, 62, 64, null, 67));
  assert.ok(known(at(60, 62, 64, 65, 67)));
  saw(at(60, 62, 64, 65, 67));
  assert.ok(known(at(60, 62, 64, null, 67)));
  assert.ok(!known(at(67, 69, 71, 72, 74)) && !known(at(60, 62, 64, 66, 67)));
  forget();
});
