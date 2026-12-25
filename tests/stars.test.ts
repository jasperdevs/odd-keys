import assert from "node:assert/strict";
import { test } from "node:test";
import { asGood, starsOf } from "../src/app/stars.ts";

test("a faster run with more mistakes never takes a star away", () => {
  const slow = { right: 0.85, speed: 0.6 }, fast = { right: 0.71, speed: 1 };
  assert.equal(starsOf(slow), 1);
  assert.equal(starsOf(fast), 0);
  assert.ok(!asGood(fast, slow) && asGood(slow, fast));
  assert.ok(!asGood({ right: 0.77, speed: 1 }, { right: 0.96, speed: 0.8 }));
  // With the same stars, the better run counts.
  assert.ok(asGood({ right: 0.9, speed: 0.7 }, slow) && !asGood(slow, { right: 0.9, speed: 0.7 }));
  assert.ok(asGood(slow, undefined));
});
