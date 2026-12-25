import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePacket } from "../src/app/ble.ts";
import { openMidi } from "../src/app/midifile.ts";
import { moments, pick } from "../src/app/score.ts";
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

test("something that isn't a MIDI file says so", () => assert.throws(() => openMidi(new TextEncoder().encode("hello, this is a text file").buffer as ArrayBuffer, "x"), Error));

test("no moment asks for more keys than two hands have", () => {
  for (const { score } of songs) for (const moment of moments(pick(score, "b"))) assert.ok(new Set(moment.notes.map((note) => note.midi)).size <= 10, score.title);
});
