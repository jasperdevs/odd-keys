import { cans } from "../src/content/cans.ts";
import { lessons, units } from "../src/content/course.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { rated, levelOf } from "../src/app/rating.ts";
import { slowestFor, Deck, nextPace, paced, patience, weakest } from "../src/app/adapt.ts";
import { nextRound } from "../src/app/rounds.ts";
import type { Step } from "../src/app/steps.ts";
import { read, type Score, type SongText } from "../src/app/score.ts";
import { bestOf, compose } from "../src/app/compose.ts";
import { blank, chance, Freshness, lookAt, mixUps, recall, saw, timesNeeded, twin, weakSpots } from "../src/app/mind.ts";
import { drillFor, tailored, tune } from "../src/app/tailor.ts";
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
  assert.ok(paced(0.7, pace) <= 0.6);
  // However bad it went, nothing starts at a crawl.
  for (let i = 0; i < 20; i++) pace = nextPace(pace, 0);
  for (const speed of [0.5, 0.55, 0.6, 0.7, 0.8]) assert.ok(paced(speed, pace) >= 0.5 && paced(speed, 0.1) >= 0.5);
  assert.equal(paced(0.45, pace), 0.45);
  for (let i = 0; i < 10; i++) pace = nextPace(pace, 1);
  assert.ok(paced(0.7, pace) > 0.8);
  assert.ok(paced(1, 1.35) <= 1);
  assert.ok(patience(3000) > patience(1200));
  assert.equal(weakest({ reading: 0.95, timing: 0.6, left: 0.8 }), "timing");
  assert.equal(weakest({ reading: 0.95 }), null);
});
test("every question has to go well three times, and a missed one comes back after two others", () => {
  const deck = new Deck(["C", "D", "E", "F"], () => 3, 24);
  const first = deck.next()!;
  deck.answer(first, false);
  const row: string[] = [];
  for (let one = deck.next(); one; one = deck.next()) { row.push(one); deck.answer(one, true); }
  assert.equal(row[2], first);
  for (const name of "CDEF") assert.equal(row.filter((one) => one === name).length, 3);
  assert.ok(row.every((one, i) => i > 7 || one !== row[i + 1]));
  const hard = new Deck(["C", "D"], () => 3, 9);
  let asked = 0;
  for (let one = hard.next(); one; one = hard.next()) { asked++; hard.answer(one, false); }
  assert.equal(asked, 9);
});
const rounds = (step: Step, well: (at: number) => boolean) => { const all: Step[] = [step]; for (let at = 0; at < 20; at++) { const next = nextRound(all[at], well(at)); if (!next) break; all.push(next); } return all; };
test("an exercise comes back with less help, and nobody is kept in it forever", () => {
  const press: Step = { do: "press", keys: "C4 D4 E4", title: "x" };
  const good = rounds(press, () => true);
  assert.equal(good.length, 3);
  assert.ok("dark" in good[1] && good[1].dark);
  assert.equal(rounds(press, () => false).length, 5);
  assert.equal(rounds({ ...press, dark: true }, () => true).length, 2);
  assert.equal(rounds({ ...press, dark: true }, () => false).length, 3);
  const play: Step = { do: "play", music: { right: "C4w|D4w" }, help: "lit", title: "x" };
  assert.deepEqual(rounds(play, () => true).map((one) => "help" in one && one.help), ["lit", "stuck"]);
  assert.equal(rounds(play, () => false).length, 4);
  assert.equal(rounds({ ...press, once: true }, () => true).length, 1);
  // By ear, the lights stay until it goes well with them.
  const echo: Step = { do: "echo", phrases: ["C4 G4"], lit: true, title: "x" };
  assert.deepEqual(rounds(echo, () => true).map((one) => "lit" in one && one.lit), [true, false]);
  assert.deepEqual(rounds(echo, () => false).map((one) => "lit" in one && one.lit), [true, true, true, false]);
});
test("the model finds what is hard for a player, and forecasts how it goes", () => {
  const mind = blank();
  for (let i = 0; i < 160; i++) { const left = i % 2 === 0; saw(mind, [left ? "jump:l" : "step:r"], left ? i % 4 === 0 : true, { at: 1e12 + i * 3000 }); }
  assert.deepEqual(weakSpots(mind).slice(0, 1), ["jump:l"]);
  assert.ok(chance(mind, ["step:r"]) > 0.85 && chance(mind, ["jump:l"]) < 0.65);
});
test("what you know fades, and lasts longer each time you still know it", () => {
  const mind = blank(); const day = 86_400_000;
  saw(mind, [], true, { item: "note:F4", at: 0 });
  assert.ok(recall(mind, "note:F4", 0) > 0.99 && recall(mind, "note:F4", 3 * day) < 0.1);
  for (const at of [1, 3, 6, 12, 24]) saw(mind, [], true, { item: "note:F4", at: at * day });
  assert.ok(recall(mind, "note:F4", 27 * day) > 0.6);
  const before = mind.memory["note:F4"][0];
  saw(mind, [], false, { item: "note:F4", instead: "note:G4", at: 28 * day }); saw(mind, [], false, { item: "note:F4", instead: "note:G4", at: 28 * day });
  assert.ok(mind.memory["note:F4"][0] < before / 2);
  mind.memory["note:G4"] = [1, 0, 3];
  assert.equal(twin(mind, "note:F4"), "note:G4");
});
test("exercises written for one player are full bars on keys that they know", () => {
  const all = () => true;
  for (const spot of ["step:r", "skip:l", "jump:r", "jump:l", "outer:l", "outer:r", "hand:l", "short", "dot", "both", "black", "chord:l"]) for (let i = 0; i < 40; i++) {
    const step = drillFor(spot, all)!;
    assert.ok(step, spot);
    if (!("music" in step)) continue;
    const score = read({ id: "x", title: "", by: "", bpm: 80, ...step.music } as SongText);
    assert.equal(score.bars.length, 4, spot);
    for (const bar of score.bars) assert.equal(bar.ticks, 192, spot);
  }
  assert.equal(drillFor("jump:l", () => false), null);
  const mind = blank(); mind.seen = 100; mind.mixed["note:F4>note:G4"] = 3; mind.memory = { "note:F4": [1, 0, 3], "note:G4": [1, 0, 3] };
  const [step] = tailored(1, undefined, mind, all);
  assert.ok(step.do === "notes" && step.pool === "F4 G4");
});
test("what you know is asked once, and what you mix up comes one after the other", () => {
  const mind = blank(); const now = Date.now();
  for (let i = 0; i < 8; i++) saw(mind, ["note"], true, { item: "note:C4", at: now - (16 - i * 2) * 86_400_000 });
  assert.equal(timesNeeded(mind, "note:C4", ["note"], now), 1);
  assert.equal(timesNeeded(mind, "note:A5", ["note"], now), 3);
  let beside = 0;
  for (let run = 0; run < 40; run++) {
    const deck = new Deck(["C", "D", "E", "F", "G"], () => 1, 5, () => 0.7, (one) => (one === "F" ? "G" : one === "G" ? "F" : null));
    const row: string[] = [];
    for (let one = deck.next(); one; one = deck.next()) { row.push(one); deck.answer(one, true); }
    if (Math.abs(row.indexOf("F") - row.indexOf("G")) === 1) beside++;
  }
  assert.equal(beside, 40);
});
test("a pair counts as mixed up in both directions, but missing one note everywhere doesn't", () => {
  const mind = blank();
  mind.mixed = { "note:E4>note:F4": 1, "note:F4>note:E4": 1, "note:C4>note:D4": 2, "note:C4>note:G4": 2, "note:C4>note:A4": 2 };
  for (const name of ["C4", "D4", "E4", "F4", "G4", "A4"]) mind.memory[`note:${name}`] = [1, 0, 3];
  assert.deepEqual(mixUps(mind), [["note:E4", "note:F4"]]);
  assert.equal(twin(mind, "note:C4"), null);
});
test("what doesn't work yet is not buried under more new things", () => {
  const deck = new Deck(["C", "D", "E", "F", "G", "A", "B"], () => 3, 30);
  const asked = new Set<string>();
  for (let i = 0; i < 14; i++) { const one = deck.next()!; asked.add(one); deck.answer(one, false); }
  assert.ok(asked.size <= 4, `${asked.size} at once`);
});
test("one good day doesn't mean that it is known for months, and one bad day doesn't erase it", () => {
  const mind = blank();
  for (let i = 0; i < 105; i++) saw(mind, ["note"], true, { item: "note:C4", at: 1e12 + i * 3000 });
  assert.ok(mind.memory["note:C4"][0] < 1);
  mind.memory["note:C4"] = [20, 1e12, 30];
  for (let i = 0; i < 6; i++) saw(mind, ["note"], false, { item: "note:C4", at: 1e12 + 5 * 864e5 + i * 3000 });
  assert.ok(mind.memory["note:C4"][0] > 5);
});
test("nobody is called tired who plays as well as always", () => {
  const share = (skill: (i: number) => number) => { let ever = 0; for (let run = 0; run < 150; run++) { const mind = blank(), fresh = new Freshness(); for (let i = 0; i < 700; i++) { const well = Math.random() < skill(i); fresh.add(well, saw(mind, ["hand:r", i % 2 ? "step:r" : "skip:r"], well, { at: 1e12 + i * 1500 })); if (fresh.tired) { ever++; break; } } } return ever / 150; };
  for (const skill of [0.6, 0.8, 0.9, 0.97]) assert.ok(share(() => skill) < 0.06, `${skill}: ${share(() => skill)}`);
  assert.ok(share((i) => (i < 400 ? 0.97 : 0.6)) > 0.8);
});
test("a mix-up needs two different letters that were both asked", () => {
  const mind = blank();
  for (let i = 0; i < 4; i++) saw(mind, ["note"], false, { item: "note:F4", instead: i % 2 ? "note:F5" : "note:G4", at: 1e12 + i });
  assert.deepEqual(mixUps(mind), []);
  saw(mind, ["note"], true, { item: "note:F5", at: 1e12 }); saw(mind, ["note"], true, { item: "note:G4", at: 1e12 });
  assert.deepEqual(mixUps(mind).flat().includes("note:F5"), false);
});
test("a weakness stays until it is better, and goes when it is", () => {
  const mind = blank(); const spot = ["hand:r", "skip:r"];
  for (let i = 0; i < 200; i++) saw(mind, i % 2 ? spot : ["hand:r", "step:r"], i % 2 ? Math.random() < 0.4 : true, { at: 1e12 + i });
  assert.ok(weakSpots(mind).includes("skip:r"));
  assert.ok(!weakSpots(mind).includes("hand:r"), "one hand alone can't be the weaker one");
  saw(mind, spot, true); saw(mind, spot, true);
  assert.ok(weakSpots(mind).includes("skip:r"));
  for (let i = 0; i < 80; i++) saw(mind, spot, true);
  assert.ok(!weakSpots(mind).includes("skip:r"));
});
test("a weaker hand is noticed, and equal hands are left alone", () => {
  const share = (left: number, right: number) => { let found = 0; for (let run = 0; run < 100; run++) { const mind = blank(); for (let i = 0; i < 500; i++) saw(mind, [i % 2 ? "hand:l" : "hand:r"], Math.random() < (i % 2 ? left : right), { at: 1e12 + i }); if (weakSpots(mind)[0] === "hand:l") found++; } return found / 100; };
  assert.ok(share(0.8, 0.97) > 0.8);
  assert.ok(share(0.95, 0.95) < 0.1 && share(0.8, 0.8) < 0.1);
});
test("exercises of steps have no leaps, also not at the end", () => {
  for (let i = 0; i < 300; i++) {
    const score = read({ id: "x", title: "", by: "", bpm: 80, right: tune(["C4/1", "D4/2", "E4/3", "F4/4", "G4/5"], [1], [["q", "q", "q", "q"]]) });
    for (const [at, note] of score.notes.entries()) if (at) assert.ok(Math.abs(note.midi - score.notes[at - 1].midi) <= 2);
    assert.equal(score.notes.at(-1)!.name, "C4");
  }
});
test("every piece that OddKeys writes is music that you can play", () => {
  const ids = units.flatMap((unit) => unit.lessons.map((one) => one.id));
  for (const upTo of ["hot-cross-buns", "left-five", "together", "first-waltz", "eighths", "dots", "f-and-g", "g-major", "f-major", "chord-patterns", "minor", "on-your-own"]) {
    const can = (id: string) => ids.indexOf(id) <= ids.indexOf(upTo);
    for (let i = 0; i < 250; i++) {
      const score = compose(can);
      const full = (score.time[0] * 192) / score.time[1];
      assert.ok(score.bars.length === 4 || score.bars.length === 8);
      for (const bar of score.bars) assert.equal(bar.ticks, full);
      const right = score.notes.filter((note) => note.hand === "r"), left = score.notes.filter((note) => note.hand === "l");
      for (const hand of [right, left]) {
        const ends = score.bars.map((bar) => hand.filter((note) => note.start >= bar.start && note.start < bar.start + bar.ticks).reduce((sum, note) => Math.max(sum, note.start + note.ticks - bar.start), 0));
        if (hand.length) assert.ok(ends.every((end) => end === full), `${upTo}: a bar is not full`);
      }
      for (const note of score.notes) assert.ok(note.finger, "no finger");
      // No hand has to stretch over more than an octave, and the hands don't get in each other's way.
      for (const hand of [right, left]) if (hand.length) assert.ok(Math.max(...hand.map((note) => note.midi)) - Math.min(...hand.map((note) => note.midi)) <= 12);
      if (right.length && left.length) assert.ok(Math.max(...left.map((note) => note.midi)) < Math.min(...right.map((note) => note.midi)));
      if (!can("left-five")) assert.equal(left.length, 0);
      if (!can("eighths")) assert.ok(score.notes.every((note) => note.ticks >= 48));
      if (!can("g-major")) assert.ok(score.notes.every((note) => !/[#b]/.test(note.name)));
      const last = (right.length ? right : left).at(-1)!;
      assert.equal(last.name.replace(/\d/, ""), score.key.replace("m", ""), "it doesn't end at home");
    }
  }
});
test("the piece that is chosen fits the player better than any piece", () => {
  const mind = blank();
  for (let i = 0; i < 400; i++) { const jump = i % 3 === 0; saw(mind, ["hand:r", jump ? "skip:r" : "step:r"], jump ? i % 2 === 0 : true, { at: Date.now() - 1000 + i, item: `note:${["C4", "D4", "E4", "F4", "G4"][i % 5]}` }); }
  const skips = (score: ReturnType<typeof compose>) => lookAt(score.notes).filter(({ traits }) => traits.includes("skip:r")).length / score.notes.length;
  const can = (id: string) => id === "hot-cross-buns";
  const mean = (all: number[]) => all.reduce((sum, one) => sum + one, 0) / all.length;
  const chosen = mean(Array.from({ length: 30 }, () => skips(bestOf(mind, can)))), any = mean(Array.from({ length: 300 }, () => skips(compose(can))));
  assert.ok(chosen > any * 1.3, `${chosen} and ${any}`);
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
  const bad = unpack(JSON.stringify({ app: "OddKeys", version: 1, progress: { ratings: ["1\" onload=x", 500], notes: { C4: null, D4: { level: 2, at: 1 } }, lessons: { hello: null } }, settings: { volume: 50 } }));
  assert.deepEqual([bad.progress.ratings, bad.progress.notes, bad.progress.lessons, bad.settings.volume], [[500], { D4: { level: 2, at: 1 } }, {}, 1]);
  assert.throws(() => unpack("hello"), /not a copy/);
  assert.throws(() => unpack('{"app":"OddKeys","version":9,"progress":{}}'), /newer/);
});

test("every bar that is written inside a lesson is full, and every key is on the piano", () => {
  let all = 0;
  for (const lesson of lessons) for (const step of lesson.steps) for (const music of ["music", "sheet", "play"].flatMap((name) => { const one = (step as unknown as Record<string, unknown>)[name]; return one && typeof one === "object" ? [one as object] : []; })) {
    const score = "bars" in music ? music as Score : read({ id: "x", title: "", by: "", bpm: 80, ...music } as SongText);
    all++;
    for (const note of score.notes) assert.ok(note.midi >= 21 && note.midi <= 108, lesson.id);
    const full = (score.time[0] * 192) / score.time[1];
    for (const [i, bar] of score.bars.entries()) if (!(i === 0 && score.pickup) && i < score.bars.length - 1) assert.equal(bar.ticks, full, `${lesson.id}, bar ${i + 1}`);
  }
  assert.ok(all > 100);
});

test("what you can do after a lesson belongs to a lesson, and is one short sentence", () => {
  for (const [id, can] of Object.entries(cans)) {
    assert.ok(lessons.some((one) => one.id === id), id);
    assert.ok(/^[a-z]/.test(can) && !/[.!;]$/.test(can) && can.split(" ").length <= 14, can);
  }
});

test("the beat never gets so slow that nobody can feel it", () => {
  for (const lesson of lessons) for (const step of lesson.steps) {
    if (step.do !== "beat" || step.anyKey || !("bars" in step.music)) continue;
    const { speed = 0.7, music } = step, low = slowestFor(music, speed);
    assert.ok(low <= speed && low >= Math.min(0.45, speed), `${lesson.id}: ${low}`);
  }
  const quarters = { bpm: 100, notes: [48, 48, 96].map((ticks) => ({ ticks })) } as never, quick = { bpm: 60, notes: [24, 24, 24].map((ticks) => ({ ticks })) } as never;
  assert.equal(slowestFor(quarters, 0.8), 0.75);
  assert.equal(slowestFor(quarters, 0.7), 0.7);
  assert.equal(slowestFor(quarters, 0.7, 50), 0.5);
  assert.equal(slowestFor(quick, 0.7), 0.5);
});
