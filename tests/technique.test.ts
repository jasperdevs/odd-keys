import assert from "node:assert/strict";
import { test } from "node:test";
import { more, scale, startOf, technique } from "../src/content/technique.ts";
import { units } from "../src/content/course.ts";
import { beatTicks, isBlack, midiOf, read, type Score, type SongText } from "../src/app/score.ts";

type Side = "r" | "l";
/** The letters of a chord, from its name. steps.ts knows them too, but it needs a page to run in. */
const chordOf = (name: string) => { const [, root, kind] = /^([A-G][#b]?)(m|7)?$/.exec(name)!; return [0, kind === "m" ? 3 : 4, 7, ...(kind === "7" ? [10] : [])].map((up) => (midiOf(`${root}4`) + up) % 12); };
const lessons = [...technique.lessons, ...more.lessons];
const parse = (keys: string[]) => keys.map((key) => { const [name, finger] = key.split("/"); return { name, midi: midiOf(name), finger: Number(finger) }; });
const musicIn = (step: object): Score[] => ["music", "sheet", "play"].flatMap((name) => { const one = (step as Record<string, unknown>)[name]; return one && typeof one === "object" ? ["notes" in one ? one as Score : read({ id: "x", title: "", by: "", bpm: 80, ...one } as SongText)] : []; });

/** Two octaves going up, written out by hand from the usual fingering tables. Right hand, then left hand. */
const table: Record<string, [string, string]> = {
  C: ["123123412312345", "543213214321321"], G: ["123123412312345", "543213214321321"], D: ["123123412312345", "543213214321321"],
  A: ["123123412312345", "543213214321321"], E: ["123123412312345", "543213214321321"], F: ["123412312341234", "543213214321321"],
  B: ["123123412312345", "432143213214321"], Bb: ["212312341231234", "321432132143213"], Eb: ["312341231234123", "321432132143213"],
  Ab: ["341231234123123", "321432132143213"], Db: ["231234123123412", "321432132143213"], Gb: ["234123123412312", "432132143213214"],
  Am: ["123123412312345", "543213214321321"], Em: ["123123412312345", "543213214321321"], Dm: ["123123412312345", "543213214321321"],
  Gm: ["123123412312345", "543213214321321"], Cm: ["123123412312345", "543213214321321"], Fm: ["123412312341234", "543213214321321"],
  Bm: ["123123412312345", "432143213214321"], "F#m": ["341231234123123", "432132143213214"], "C#m": ["341231234123123", "321432132143213"],
  Bbm: ["212312341231234", "213214321321432"], Ebm: ["312341231234123", "214321321432132"], Abm: ["341231234123123", "321432132143213"],
};

test("every scale has the right keys, one letter after the other", () => {
  for (const key of Object.keys(table)) for (const hand of ["r", "l"] as Side[]) {
    const notes = parse(scale(key, hand, startOf(key, hand), 2));
    const steps = notes.slice(1).map((note, i) => note.midi - notes[i].midi).join("");
    assert.equal(steps, (key.endsWith("m") ? "2122131" : "2212221").repeat(2), key);
    const root = key.replace("m", "");
    assert.equal(notes[0].name.replace(/\d/, ""), root);
    for (const [i, note] of notes.entries()) assert.equal(note.name[0], "CDEFGAB"[("CDEFGAB".indexOf(root[0]) + i) % 7], key);
    assert.ok(notes[0].midi >= 36 && notes.at(-1)!.midi <= 96, `${key} is too far out`);
  }
});
test("every scale has the usual fingers, and no thumb on a black key", () => {
  for (const [key, [right, left]] of Object.entries(table)) for (const [hand, fingers] of [["r", right], ["l", left]] as [Side, string][]) {
    const notes = parse(scale(key, hand, startOf(key, hand), 2));
    assert.equal(notes.map((note) => note.finger).join(""), fingers, `${key} ${hand}`);
    for (const note of notes) assert.ok(note.finger !== 1 || !isBlack(note.midi), `${key} ${hand}: thumb on ${note.name}`);
  }
});
test("each of the 24 scales is taught in both hands", () => {
  const text = JSON.stringify(technique.lessons);
  for (const key of Object.keys(table)) if (key !== "G") for (const hand of ["r", "l"] as Side[]) {
    const names = scale(key, hand, startOf(key, hand)).slice(0, 8).map((one) => one.split("/")[0]);
    const found = technique.lessons.some((lesson) => lesson.steps.some((step) => {
      if (step.do === "press") return step.hand === hand && step.keys.split(" ").map((one) => one.split("/")[0]).join() === names.join();
      return musicIn(step).some((score) => score.notes.filter((note) => note.hand === hand).slice(0, 8).map((note) => note.name).join() === names.join());
    }));
    assert.ok(found, `${key} ${hand}`);
  }
  assert.ok(!/undefined|NaN/.test(text));
});
test("every bar is full, and every key is easy to reach on any piano", () => {
  for (const lesson of lessons) for (const step of lesson.steps) for (const score of musicIn(step)) {
    const full = (score.time[0] * 192) / score.time[1];
    for (const bar of score.bars) assert.equal(bar.ticks, full, `${lesson.id}, ${"title" in step && step.title}`);
    for (const note of score.notes) assert.ok(note.midi >= 36 && note.midi <= 96, `${lesson.id}: ${note.name}`);
    if (score.time[1] === 8) assert.equal(beatTicks(score), 72);
    // Keys that one hand presses at the same time are never wider than an octave.
    for (const note of score.notes) for (const other of score.notes) if (note.hand === other.hand && note.start === other.start) assert.ok(Math.abs(note.midi - other.midi) <= 12, lesson.id);
    // And both hands never want the same key at once.
    for (const note of score.notes) for (const other of score.notes) if (note.hand === "r" && other.hand === "l") assert.ok(note.midi !== other.midi || note.start + note.ticks <= other.start || other.start + other.ticks <= note.start, `${lesson.id}: ${note.name}`);
  }
});
test("fingers only cross over the thumb, in the music as well", () => {
  const fine = (hand: Side, one: { midi: number; finger: number }, two: { midi: number; finger: number }) => {
    const way = Math.sign(two.midi - one.midi) * (hand === "l" ? -1 : 1), turn = Math.sign(two.finger - one.finger);
    return way === turn || one.finger === 1 || two.finger === 1 || Math.abs(two.midi - one.midi) > 4;
  };
  // Broken chords in arpeggio lessons: with the next chord the whole hand moves over, and the same finger starts again.
  const shifts = (id: string, one: { finger?: number; bar: number }, two: { finger?: number; bar: number }) => id.startsWith("arpeggios") && one.finger === two.finger && one.bar !== two.bar;
  for (const lesson of lessons) for (const step of lesson.steps) {
    if (step.do === "press" && !step.together) { const keys = parse(step.keys.split(" ")); for (const [i, key] of keys.entries()) if (i) assert.ok(fine(step.hand!, keys[i - 1], key), `${lesson.id}: ${step.keys}`); }
    if (step.do !== "play" && step.do !== "beat") continue;
    if (step.do === "beat" && step.anyKey) continue;
    for (const score of musicIn(step)) for (const hand of ["r", "l"] as Side[]) {
      const notes = score.notes.filter((note) => note.hand === hand);
      // A repeated key keeps its finger, and the page doesn't have to say so again.
      for (const [i, note] of notes.entries()) if (!note.finger && i && notes[i - 1].midi === note.midi) note.finger = notes[i - 1].finger;
      for (const note of notes) assert.ok(note.finger, `${lesson.id}, ${step.title}: ${note.name} has no finger`);
      const alone = notes.filter((note) => notes.filter((other) => other.start === note.start).length === 1);
      for (const [i, note] of alone.entries()) if (i && alone[i - 1].start + alone[i - 1].ticks === note.start && !shifts(lesson.id, alone[i - 1], note)) assert.ok(fine(hand, alone[i - 1] as Required<typeof note>, note as Required<typeof note>), `${lesson.id}, ${step.title}, bar ${note.bar + 1}: ${alone[i - 1].name}/${alone[i - 1].finger} ${note.name}/${note.finger}`);
      for (const start of new Set(notes.map((note) => note.start))) {
        const chord = notes.filter((note) => note.start === start).sort((a, b) => a.midi - b.midi).map((note) => note.finger!);
        assert.deepEqual(chord, [...chord].sort((a, b) => (hand === "r" ? a - b : b - a)), `${lesson.id}, ${step.title}: ${chord}`);
        assert.equal(new Set(chord).size, chord.length);
      }
    }
  }
});
test("chord letters say what the left hand plays", () => {
  for (const lesson of lessons) for (const step of lesson.steps) {
    if (step.do !== "play" && step.do !== "beat") continue;
    for (const score of musicIn(step)) for (const bar of score.bars) for (const [i, name] of bar.chords.entries()) {
      const from = bar.start + (i * bar.ticks) / bar.chords.length, to = from + bar.ticks / bar.chords.length;
      const left = score.notes.filter((note) => note.hand === "l" && note.start >= from && note.start < to);
      const allowed = chordOf(name);
      // The left hand of the blues rocks to the sixth, which is not a part of the chord.
      if (!lesson.id.startsWith("blues")) for (const note of left) assert.ok(allowed.includes(note.midi % 12), `${lesson.id}, ${step.title}, bar ${from}: ${note.name} in ${name}`);
      if (left.length) assert.ok(left.some((note) => note.midi % 12 === allowed[0]), `${lesson.id}: no root in ${name}`);
    }
  }
});
test("ids are new, and the text keeps the style of the house", () => {
  const mine = new Set([technique.id, more.id, ...lessons.map((lesson) => lesson.id)]);
  assert.equal(mine.size, lessons.length + 2);
  for (const unit of units) for (const lesson of unit.lessons) assert.ok(!mine.has(lesson.id) || lessons.includes(lesson), lesson.id);
  const texts = lessons.flatMap((lesson) => [lesson.title, lesson.about, ...lesson.steps.flatMap((step) => step.do === "learn" ? [step.intro ?? ""] : [step.title, step.text ?? "", step.heed ?? "", ...(step.do === "ask" ? [step.why, ...step.answers] : [])])]);
  for (const text of [technique.about, more.about, ...texts]) {
    assert.ok(!/[;!—–]/.test(text), text);
    assert.ok(!/\b(seamless|easily|simply|beautiful|magic|smart|amazing|unlock|experience|platform|discover|please|failed|error|invalid|sorry)\b/i.test(text), text);
    for (const sentence of text.split(/[.?:]\s/)) assert.ok(sentence.split(/\s+/).length <= 20, sentence);
  }
  for (const lesson of lessons) for (const step of lesson.steps) if (step.do === "ask") assert.ok(step.right < step.answers.length);
});
