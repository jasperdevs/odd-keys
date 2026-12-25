import assert from "node:assert/strict";
import { test } from "node:test";
import { alongSongs, easy, fits, whole } from "../src/app/easy.ts";
import { QUARTER } from "../src/app/score.ts";

const pools = ["C D E", "C D E F G", "C D E F G A B"].map((all) => new Set(all.split(" ")));

test("there are more songs to join the more letters you know, and famous ones from the start", () => {
  const many = pools.map((letters) => alongSongs(letters).length);
  assert.ok(many[0] >= 15 && many[0] <= many[1] && many[1] <= many[2] && many[2] >= 40, String(many));
  assert.ok(["ode", "jingle", "canon"].every((id) => alongSongs(pools[2]).slice(0, 4).some((one) => one.id === id)));
});

test("your part only has letters that you know, stays under one hand, never hurries, and fits to the song", () => {
  for (const letters of pools) for (const one of alongSongs(letters)) for (const few of ["one", "more"] as const) {
    const made = easy(one.score, few, letters)!, { notes, bars } = made.score, where = `${one.id}, ${few}, ${[...letters].join("")}`;
    assert.ok(notes.length >= 4, where);
    assert.equal(bars.length, one.score.bars.length, where);
    bars.forEach((bar, at) => { assert.equal(bar.start, made.song.bars[at].start, where); assert.equal(bar.ticks, made.song.bars[at].ticks, where); });
    assert.ok(notes.every((note) => letters.has(note.name.slice(0, -1))), where);
    assert.ok(Math.max(...notes.map(({ midi }) => midi)) - Math.min(...notes.map(({ midi }) => midi)) <= 7, where);
    const ms = 60000 / one.score.bpm / QUARTER;
    // A bar that is cut short by an upbeat can bring the next note a little sooner.
    for (let i = 1; i < notes.length; i++) assert.ok((notes[i].start - notes[i - 1].start) * ms >= (few === "one" ? 1900 : 900), `${where}, note ${i}`);
    for (const note of notes) assert.ok(fits(made.song, note.bar, note.start, note.start + note.ticks, note.midi) > 0, `${where}, bar ${note.bar + 1}`);
  }
});

test("a tune without chords is nothing to join", () => {
  assert.ok(alongSongs(pools[2]).every((one) => whole(one.score)?.notes.some((note) => note.hand === "l")));
});
