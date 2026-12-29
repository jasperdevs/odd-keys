import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePacket } from "../src/app/ble.ts";
import { openMidi, scoreOf } from "../src/app/midifile.ts";
import { clockOf, moments, pick } from "../src/app/score.ts";
import { songs } from "../src/content/songs.ts";

const packet = (...bytes: number[]) => parsePacket(new Uint8Array(bytes));

test("Bluetooth packets: one note, two with the same status, and a pedal", () => {
  assert.deepEqual(packet(0x80, 0x80, 0x90, 60, 100), [[0x90, 60, 100]]);
  assert.deepEqual(packet(0x80, 0x80, 0x90, 60, 100, 64, 90), [[0x90, 60, 100], [0x90, 64, 90]]);
  assert.deepEqual(packet(0x80, 0x80, 0x90, 60, 100, 0x81, 64, 90, 0x82, 0xb0, 64, 127), [[0x90, 60, 100], [0x90, 64, 90], [0xb0, 64, 127]]);
  assert.deepEqual(packet(0x80), []);
  assert.deepEqual(packet(), []);
});

test("a MIDI file with two tracks becomes two hands", () => {
  const text = (word: string) => [...word].map((letter) => letter.charCodeAt(0));
  const track = (...events: number[]) => { const all = [...events, 0, 0xff, 0x2f, 0]; return [...text("MTrk"), 0, 0, all.length >> 8, all.length & 255, ...all]; };
  const file = new Uint8Array([...text("MThd"), 0, 0, 0, 6, 0, 1, 0, 2, 0, 96, ...track(0, 0x90, 72, 80, 96, 72, 0, 0, 74, 80, 96, 74, 0), ...track(0, 0x91, 48, 80, 0x81, 0x40, 0x81, 48, 0)]);
  const saved = openMidi(file.buffer, "Two hands");
  assert.equal(saved.title, "Two hands");
  assert.equal(saved.notes.length, 3);
});

test("a file with odd numbers still opens, or says why not", () => {
  const text = (word: string) => [...word].map((letter) => letter.charCodeAt(0));
  const file = (key: number, ...first: number[]) => { const all = [...first, 0, 0x90, key, 80, 96, key, 0, 0, 0xff, 0x2f, 0]; return new Uint8Array([...text("MThd"), 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, ...text("MTrk"), 0, 0, all.length >> 8, all.length & 255, ...all]).buffer; };
  for (const odd of [[0, 0xff, 0x58, 4, 0, 2, 24, 8], [0, 0xff, 0x58, 4, 255, 0, 24, 8], [0, 0xff, 0x51, 3, 0, 0, 0]]) {
    const saved = openMidi(file(60, ...odd), "Odd");
    assert.ok(saved.bpm >= 20 && saved.bpm <= 300 && scoreOf(saved).bars.length === 1, JSON.stringify(saved));
  }
  assert.throws(() => openMidi(file(5), "Too low"), /no notes for a piano/);
});

test("something that isn't a MIDI file says so", () => assert.throws(() => openMidi(new TextEncoder().encode("hello, this is a text file").buffer as ArrayBuffer, "x"), Error));

test("no moment asks for more keys than two hands have", () => {
  for (const { score } of songs) for (const moment of moments(pick(score, "b"))) assert.ok(new Set(moment.notes.map((note) => note.midi)).size <= 10, score.title);
});

test("a file that gets slower at the end does so here, too", () => {
  const text = (word: string) => [...word].map((letter) => letter.charCodeAt(0));
  const speed = (bpm: number) => { const long = Math.round(60_000_000 / bpm); return [0xff, 0x51, 3, long >> 16, (long >> 8) & 255, long & 255]; };
  const beat = [0x90, 60, 80, 96, 60, 0];
  const all = [0, ...speed(120), ...Array.from({ length: 8 }, () => [0, ...beat]).flat(), 0, ...speed(60), ...Array.from({ length: 4 }, () => [0, ...beat]).flat(), 0, 0xff, 0x2f, 0];
  const saved = openMidi(new Uint8Array([...text("MThd"), 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, ...text("MTrk"), 0, 0, all.length >> 8, all.length & 255, ...all]).buffer, "Slower"), score = scoreOf(saved);
  assert.deepEqual([saved.bpm, saved.pace], [120, [[0, 120], [384, 60]]]);
  const whole = clockOf(score), half = clockOf(score, 0.5), end = clockOf(score, 1, 384);
  assert.deepEqual([384, 576].map((tick) => Math.round(whole.ms(tick))), [4000, 8000]);
  assert.equal(Math.round(half.ms(576)), 16000);
  // Practicing only the last bar is as slow as the last bar, also while it counts in.
  assert.deepEqual([288, 432].map((tick) => Math.round(end.ms(tick))), [-2000, 1000]);
  for (const tick of [-48, 0, 200, 384, 500]) assert.ok(Math.abs(whole.tick(whole.ms(tick)) - tick) < 0.001);
});
