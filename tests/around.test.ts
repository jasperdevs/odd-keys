/** What is around the lessons: odd song files, damaged or old progress, two computers, and how names are said. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { unpack } from "../src/app/backup.ts";
import { merge } from "../src/app/merge.ts";
import { openMidi } from "../src/app/midifile.ts";
import { known, nothing, whole, type Progress } from "../src/app/store.ts";
import { spoken } from "../src/app/voice.ts";

const text = (word: string) => [...word].map((letter) => letter.charCodeAt(0));
const file = (events: number[], division = 96) => new Uint8Array([...text("MThd"), 0, 0, 0, 6, 0, 0, 0, 1, division >> 8, division & 255, ...text("MTrk"), 0, 0, events.length >> 8, events.length & 255, ...events]).buffer;
const end = [0, 0xff, 0x2f, 0];

test("a MIDI note may leave out its kind after a text in between", () => {
  assert.deepEqual(openMidi(file([0, 0x90, 60, 80, 0, 0xff, 1, 1, 65, 96, 60, 0, 0, 62, 80, 96, 62, 0, ...end]), "x").notes.map(([start, ticks, midi]) => [start, ticks, midi]), [[0, 48, 60], [48, 48, 62]]);
});
test("a MIDI file that ends before its last key comes up keeps that note", () => {
  assert.equal(openMidi(file([0, 0x90, 60, 80, 96, 60, 0, 0, 62, 80, 96, 0xff, 0x2f, 0]), "x").notes.length, 2);
});
test("two channels on the same key don't cut each other off", () => {
  assert.deepEqual(openMidi(file([0, 0x90, 60, 80, 48, 0x91, 60, 80, 48, 0x80, 60, 0, 48, 0x81, 60, 0, ...end]), "x").notes.map(([start, ticks]) => [start, ticks]), [[0, 48], [24, 48]]);
});
test("a MIDI file without a beat says that it is damaged", () => assert.throws(() => openMidi(file([0, 0x90, 60, 80, 96, 60, 0, ...end], 0), "x"), /damaged/));

test("damaged progress loses only what is damaged", () => {
  const saved = { lessons: { hello: { at: 1, times: 1 }, cde: null }, songs: null, notes: { C4: null, D4: { level: 2, at: 1 } }, days: "x", xp: "many", rating: 640 };
  const progress = whole(known(nothing(), saved));
  assert.deepEqual([Object.keys(progress.lessons), progress.songs, Object.keys(progress.notes), progress.days, progress.xp, progress.rating], [["hello"], {}, ["D4"], [], 0, 640]);
  assert.deepEqual(Object.keys(unpack(JSON.stringify({ app: "OddKeys", version: 1, progress: saved })).progress.lessons), ["hello"]);
});
test("a lesson that the other computer finished isn't half done here", () => {
  const some = (about: Partial<Progress>): Progress => ({ ...nothing(), ...about });
  const here = some({ touched: 9, open: { cde: 3, beat: 2 } }), there = some({ touched: 5, lessons: { cde: { at: 4, times: 1 } } });
  assert.deepEqual(merge(here, there).open, { beat: 2 });
  // Playing a finished lesson once more can still stop in the middle.
  assert.deepEqual(merge(some({ touched: 9, open: { cde: 3 }, lessons: there.lessons }), there).open, { cde: 3 });
});
test("minor chords are said in words", () => {
  assert.equal(spoken("D, A, Bm, G"), "D, A, B minor, G");
  assert.equal(spoken("F♯m and Am"), "F sharp minor and A minor");
  assert.equal(spoken("I'm on C"), "I'm on C");
});
