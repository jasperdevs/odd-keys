import assert from "node:assert/strict";
import { test } from "node:test";
import { moveOn, planDay, songAgain, type Item } from "../src/app/plan.ts";

const item = (id: Item["id"], minutes: number): Item => ({ id, to: "#", title: id, about: "", minutes });
const all = [item("warm", 9), item("new", 10), item("song", 4), item("train", 3), item("fun", 4)];
const ids = (plan: Item[]) => plan.map(({ id }) => id).join(" ");

test("a long day has everything in the order of a lesson", () => {
  assert.equal(ids(planDay(all, true, 1)), "warm new song train fun");
});
test("a short day has three things, and within a few days nothing is left out", () => {
  const seen = new Set<string>();
  for (let day = 1; day <= 3; day++) { const plan = planDay(all, false, day); assert.equal(plan.length, 3); assert.match(ids(plan), /^warm new /); seen.add(plan[2].id); }
  assert.equal(seen.size, 3);
});
test("after enough new things a long day goes on with a song, then training, then fun", () => {
  assert.equal(moveOn(all, ["warm", "new"], 9, true), null);
  assert.equal(moveOn(all, ["warm", "new"], 19, true)?.id, "song");
  assert.equal(moveOn(all, ["warm", "new", "song"], 22, true)?.id, "train");
  assert.equal(moveOn(all, ["warm", "new", "song", "train"], 26, true)?.id, "fun");
  assert.equal(moveOn(all, ["warm", "new", "song", "train", "fun"], 30, true), null);
  assert.equal(moveOn(all, ["warm", "new"], 40, false), null);
});
test("the song that waited longest comes back, and a perfect one after two weeks", () => {
  const now = Date.now(), day = 86_400_000, songs = ["a", "b", "c"].map((id) => ({ id }));
  const good = { speed: 0.6, right: 0.85 }, best = { speed: 1, right: 1 };
  assert.equal(songAgain(songs, { a: { at: now - day, ...good }, b: { at: now - 3 * day, ...good }, c: { at: now - 5 * day, ...best } }, now)?.id, "b");
  assert.equal(songAgain(songs, { a: { at: now - day, ...good }, c: { at: now - 20 * day, ...best } }, now)?.id, "c");
  assert.equal(songAgain(songs, {}, now), undefined);
});
