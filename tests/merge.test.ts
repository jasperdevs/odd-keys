import assert from "node:assert/strict";
import { test } from "node:test";
import { merge, mergeFiles } from "../src/app/merge.ts";
import { levelAt, reach, share } from "../src/app/levels.ts";
import { nothing, type Progress } from "../src/app/store.ts";

const some = (about: Partial<Progress>): Progress => ({ ...nothing(), ...about });
test("two computers never lose what the other one did", () => {
  const home = some({ touched: 200, lessons: { hello: { at: 1, times: 1 }, cde: { at: 50, times: 2 } }, songs: { ode: { at: 9, speed: 0.8, right: 0.9 } }, days: ["2026-01-02"], played: { "2026-01-02": 5 }, rating: 520, xp: 90, rush: 3, open: { fgab: 2 } });
  const away = some({ touched: 100, lessons: { hello: { at: 7, times: 3 }, fgab: { at: 60, times: 1 } }, songs: { ode: { at: 20, speed: 0.6, right: 0.9 }, mary: { at: 3, speed: 1, right: 1 } }, days: ["2026-01-01"], played: { "2026-01-02": 9 }, rating: 480, xp: 140, rush: 8, open: { beat: 1 } });
  for (const both of [merge(home, away), merge(away, home)]) {
    assert.deepEqual(Object.keys(both.lessons).sort(), ["cde", "fgab", "hello"]);
    assert.deepEqual(both.lessons.hello, { at: 7, times: 3 });
    // A check that went wrong later counts, although the number is lower.
    assert.deepEqual(merge(some({ touched: 1, lessons: { hello: { at: 7, times: 3 } } }), some({ touched: 2, lessons: { hello: { at: 9, times: 1 } } })).lessons.hello, { at: 9, times: 1 });
    assert.equal(both.songs.ode.speed, 0.8);
    assert.equal(both.songs.mary.right, 1);
    assert.deepEqual(both.days, ["2026-01-01", "2026-01-02"]);
    assert.equal(both.played["2026-01-02"], 9);
    assert.equal(both.rating, 520);
    assert.equal(both.rush, 8);
    assert.equal(both.xp, 140);
    assert.equal(both.open.beat, 1);
  }
  assert.deepEqual(merge(home, home), home);
});
test("a level begins exactly where the last one ends", () => {
  for (let level = 1; level < 200; level++) {
    assert.equal(levelAt(reach(level)), level);
    assert.equal(share(reach(level)), 0);
    if (level > 1) assert.equal(levelAt(reach(level) - 1), level - 1);
  }
});
test("starting over stays that way", () => {
  const old = some({ touched: 999, lessons: { hello: { at: 1, times: 1 } } });
  const fresh = some({ touched: 5, begun: 5 });
  assert.deepEqual(merge(old, fresh).lessons, {});
  assert.deepEqual(merge(fresh, old).lessons, {});
});
test("a song that was removed on one computer doesn't come back from the other", () => {
  assert.deepEqual(mergeFiles([{ id: "a" }], [{ id: "a" }, { id: "b" }, { id: "c" }], { b: -5, c: 5 }).map(({ id }) => id), ["a", "c"]);
});
