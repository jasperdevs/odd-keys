import test from "node:test";
import assert from "node:assert/strict";
import { rated, levelOf } from "../src/app/rating.ts";
import { Deck, nextPace, paced, patience, weakest } from "../src/app/adapt.ts";
import { pack, unpack } from "../src/app/backup.ts";
import { nothing, usual } from "../src/app/store.ts";
import { streak } from "../src/app/store.ts";
import { spoken } from "../src/app/voice.ts";
import { songs } from "../src/content/songs.ts";

test("the rating rises when you play well and falls when you don't", () => {
  assert.ok(rated(400, 400, 1, 20, 5) > 400);
  assert.ok(rated(400, 400, 0.5, 20, 5) < 400);
  assert.ok(rated(400, 900, 1, 20, 5) - 400 > rated(400, 300, 1, 20, 5) - 400, "something hard brings more");
  assert.equal(rated(1200, 200, 1, 20, 50), 1200, "something far too easy brings nothing");
  assert.ok(rated(100, 100, 0, 20, 5) >= 100);
  const { score } = songs.find((one) => one.id === "minuet")!;
  assert.ok(levelOf(score, "b", "b", 1) > levelOf(score, "r", "b", 1));
  assert.ok(levelOf(score, "b", "b", 1) > levelOf(score, "b", "b", 0.5));
});
test("days in a row, also over the end of a month", () => {
  assert.equal(streak(["2026-02-27", "2026-02-28", "2026-03-01"], "2026-03-01"), 3);
  assert.equal(streak(["2026-02-28"], "2026-03-01"), 1);
  assert.equal(streak(["2026-02-27"], "2026-03-01"), 0);
  assert.equal(streak([], "2026-03-01"), 0);
});
test("signs are read out as words", () => {
  assert.equal(spoken("F♯ and B♭"), "F sharp and B flat");
  assert.equal(spoken("70% of full speed. 4/4"), "70 percent of full speed. 4 4");
  assert.equal(spoken("C, G, Am, and F"), "C, G, A minor, and F");
});
test("it gets slower for somebody who struggles, and faster for somebody who doesn't", () => {
  let pace = 1;
  for (let i = 0; i < 3; i++) pace = nextPace(pace, 0.4);
  assert.ok(paced(0.7, pace) < 0.55);
  for (let i = 0; i < 10; i++) pace = nextPace(pace, 1);
  assert.ok(paced(0.7, pace) > 0.8);
  assert.ok(paced(1, 1.35) <= 1);
  assert.ok(patience(3000) > patience(1200));
  assert.equal(weakest({ reading: 0.95, timing: 0.6, left: 0.8 }), "timing");
  assert.equal(weakest({ reading: 0.95 }), null);
});
test("a missed note comes back, and what you know ends early", () => {
  const deck = new Deck(["C", "D", "E", "F"], 4);
  deck.next();
  deck.answer("C", false, 900);
  assert.deepEqual([deck.next(), deck.next(), deck.next()], ["D", "E", "C"]);
  const known = new Deck(Array.from({ length: 20 }, (_, i) => "CDEFG"[i % 5]), 5);
  let asked = 0;
  for (let one = known.next(); one; one = known.next()) { asked++; known.answer(one, true, 700); }
  assert.equal(asked, 7);
});
test("a copy of your progress comes back whole, and nothing else gets in", () => {
  const mine = { ...nothing(), rating: 612, welcomed: true, lessons: { cde: { at: 5, times: 2 } } };
  const back = unpack(pack(mine, { ...usual(), voiceSpeed: 1.25 }, [{ id: "file-1", title: "Song", notes: [] }, "junk"]));
  assert.deepEqual(back.progress, mine);
  assert.equal(back.settings.voiceSpeed, 1.25);
  assert.equal(back.files.length, 1);
  const odd = unpack(JSON.stringify({ app: "OddKeys", version: 1, progress: { rating: "high", days: {}, extra: 1 }, settings: null }));
  assert.equal(odd.progress.rating, 400);
  assert.deepEqual(odd.progress.days, []);
  assert.ok(!("extra" in odd.progress));
  assert.throws(() => unpack("hello"), /not a copy/);
  assert.throws(() => unpack('{"app":"OddKeys","version":9,"progress":{}}'), /newer/);
});
