/** Goes through the course like somebody who starts from nothing. After every lesson, nothing that OddKeys makes by itself may use what wasn't taught. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import type { Lesson } from "../src/content/course.ts";
import type { Step } from "../src/app/steps.ts";

// The player belongs to a page. Here is just enough of one to ask it for a warm-up.
registerHooks({ load(url, context, next) {
  if (/\.(svg|css|html|png)(\?.*)?$/.test(url)) return { format: "module", source: `export default ${JSON.stringify(readFileSync(fileURLToPath(url.split("?")[0]), "utf8"))}`, shortCircuit: true };
  const found = next(url, context);
  if (!/src\/app\/.*\.ts$/.test(url)) return found;
  return { ...found, source: Buffer.from(found.source as Uint8Array).toString().replaceAll("import.meta.env", '({ BASE_URL: "/" })') };
} });
const page = globalThis as any;
for (const name of ["Node", "Element", "HTMLElement", "SVGElement", "Event"]) page[name] ??= class {};
page.ResizeObserver = page.MutationObserver = page.IntersectionObserver = class { observe() {} disconnect() {} };
const kept: Record<string, string> = {};
page.localStorage = { getItem: (key: string) => kept[key] ?? null, setItem: (key: string, value: string) => { kept[key] = value; }, removeItem: (key: string) => { delete kept[key]; } };
const fake = (): any => new Proxy(function () {}, {
  get: (own: any, key) => (key === Symbol.toPrimitive ? () => "" : key === Symbol.iterator ? function* () {} : key === "then" ? undefined : key in own ? own[key] : (own[key] = fake())),
  set: (own: any, key, value) => { own[key] = value; return true; }, apply: () => fake(), construct: () => fake(),
});
page.document = fake(); page.speechSynthesis = fake(); page.location = { hash: "" }; page.innerWidth = 1200;
page.matchMedia = () => ({ matches: false, addEventListener() {} }); page.addEventListener ??= () => {};

const { lessons, units } = await import("../src/content/course.ts");
const { warmUp, refreshed } = await import("../src/app/player.ts");
const { nothing, progress } = await import("../src/app/store.ts");
const { catchUp, madeForYou, canMake } = await import("../src/app/made.ts");
const { tailored } = await import("../src/app/tailor.ts");
const { helpFor } = await import("../src/app/lost.ts");
const { musicOf } = await import("../src/app/steps.ts");
const { notesTaught, lettersTaught, readable, nextLesson, jumped } = await import("../src/app/taught.ts");
const { has } = await import("../src/app/compose.ts");
const { notice } = await import("../src/app/adapt.ts");

const DAY = 86_400_000;
const words = (text: string) => text.trim().split(/\s+/);
/** Somebody who did these lessons 2 days ago, and also has every note that was only pressed while it fell. */
function did(ids: string[], from = 0) {
  Object.assign(progress, nothing());
  progress.from = from;
  ids.forEach((id, i) => {
    progress.lessons[id] = { at: Date.now() - 2 * DAY - (ids.length - i) * 1000, times: 1 };
    for (const step of lessons.find((one) => one.id === id)?.steps ?? []) if ("music" in step) for (const note of musicOf(step.music).notes) progress.notes[note.name] = { level: 1, at: Date.now() - 2 * DAY };
  });
  progress.days = [new Date(Date.now() - 2 * DAY).toLocaleDateString("sv")];
}
const chordsTaught = () => new Set(lessons.filter((one) => has(one.id)).flatMap((one) => one.steps.flatMap((step) => (step.do === "chords" ? words(step.pool) : []))));
/** What this step asks for although no finished lesson taught it. */
function tooEarly(step: Step): string[] {
  const out: string[] = [];
  if (step.do === "notes") out.push(...words(step.pool).filter((one) => !notesTaught().has(one)).map((one) => `the note ${one}`));
  if (step.do === "letters") out.push(...words(step.pool).filter((one) => !lettersTaught().has(one)).map((one) => `the letter ${one}`));
  if (step.do === "chords") out.push(...words(step.pool).filter((one) => !chordsTaught().has(one)).map((one) => `the chord ${one}`));
  if ((step.do === "beat" || step.do === "fix") && !has("beat")) out.push("the beat");
  if ("music" in step && "view" in step && step.view !== "falling" && !(step.do === "beat" && step.anyKey) && !readable(musicOf(step.music))) out.push("sheet music");
  const said = ["title", "text", "heed", "why", "ask"].map((key) => (step as any)[key] ?? "").join(" ");
  if (!has("by-touch") && /\bsharps?\b|♯|[A-G]#/i.test(said)) out.push("the word sharp");
  if (!has("sharps-flats") && /\bflats?\b(?! on| down)|♭/i.test(said.replace(/feet flat/i, ""))) out.push("the word flat");
  return out.map((one) => `${step.do} "${"title" in step ? step.title : ""}": ${one}`);
}

test("after every lesson, warm-ups and everything made for you only use what was taught", () => {
  const wrong: string[] = [];
  for (let many = 1; many <= lessons.length; many++) {
    did(lessons.slice(0, many).map((one) => one.id));
    // Mistakes with notes that were only ever pressed while they fell.
    const names = Object.keys(progress.notes);
    for (let i = 0; i < 80 && names.length > 1; i++) notice(["step:r", "black:r", "skip:l"] as never, i % 3 === 0, { item: `note:${names[i % names.length]}`, instead: `note:${names[(i + 1) % names.length]}` });
    const made: [string, (Step | null)[]][] = [["warm-up", warmUp()?.steps ?? []], ["catch-up", catchUp()?.steps ?? []], ["for you", tailored(9)]];
    if (canMake()) for (let i = 0; i < 3; i++) made.push(["made", madeForYou().steps]);
    for (const [name, steps] of made) for (const step of steps) if (step) for (const one of tooEarly(step)) wrong.push(`${many} ${lessons[many - 1].id}, ${name}: ${one}`);
  }
  assert.deepEqual([...new Set(wrong)], []);
});

test("the lessons say sharp and flat only once they were explained, and so does the help", () => {
  const wrong: string[] = [];
  const at = (id: string) => lessons.findIndex((one) => one.id === id);
  lessons.forEach((lesson, i) => {
    did(lessons.slice(0, i).map((one) => one.id));
    const steps = [...lesson.steps, ...lesson.steps.flatMap((step) => { try { return helpFor(step, "keys" in step && typeof step.keys === "string" ? words(step.keys)[0].split("/")[0] : null); } catch { return []; } })];
    const said = steps.map((step) => Object.entries(step).filter(([key]) => ["title", "text", "heed", "why", "ask", "again"].includes(key)).map(([, text]) => text).join(" ")).join(" ");
    if (i < at("by-touch") && /\bsharps?\b|♯/i.test(said)) wrong.push(`${lesson.id} says sharp`);
    if (i < at("sharps-flats") && /\bflats?\b(?! on| down)|♭/i.test(said.replace(/feet flat|lie flat/gi, ""))) wrong.push(`${lesson.id} says flat`);
  });
  assert.deepEqual(wrong, []);
});

test("the next lesson never jumps over one that isn't done", () => {
  const ids = lessons.map((one) => one.id);
  // Somebody from an older version: some lessons in between are new.
  const newer = ["by-touch", "start-anywhere", "note-lengths"].filter((id) => ids.includes(id));
  did(ids.slice(0, 45).filter((id) => !newer.includes(id)));
  const first = ids.find((id) => newer.includes(id))!;
  assert.equal(nextLesson()?.id, first);
  assert.ok(jumped(nextLesson() as Lesson));
  // Whatever was opened out of curiosity doesn't come before it.
  progress.open["four-chords"] = 1;
  assert.equal(nextLesson()?.id, first);
  // After the last one that is done, it goes on, and at the end it comes back for the missing ones.
  assert.equal(nextLesson(ids[44])?.id, ids[45]);
  did(ids.filter((id) => id !== first));
  assert.equal(nextLesson(ids.at(-1))?.id, first);
  did(ids);
  assert.equal(nextLesson(), null);
  // Whoever started further on isn't sent back to the first lesson.
  did(units.slice(3).flatMap((unit) => unit.lessons.map((one) => one.id)), 3);
  assert.equal(nextLesson(), null);
  did([]);
  assert.equal(nextLesson()?.id, ids[0]);
  assert.ok(!jumped(nextLesson() as Lesson));
});

test("every word and every sign is first met in the lesson that explains it", () => {
  const wrong: string[] = [];
  const at = (id: string) => { const found = lessons.findIndex((one) => one.id === id); assert.ok(found >= 0, id); return found; };
  const said: [RegExp, string][] = [
    [/\boctaves?\b/i, "all-letters"], [/\bbars?\b/i, "beat"], [/legato/i, "joined"], [/staccato/i, "touch"], [/\bstaff\b/i, "lines-spaces"], [/\bclef/i, "c-and-g"], [/bass clef/i, "bass-fg"],
    [/\bquarter/i, "note-lengths"], [/half note/i, "note-lengths"], [/whole note/i, "whole-notes"], [/\beighth/i, "eighths"], [/sixteenth/i, "sixteenths"], [/triplet/i, "triplets"],
    [/\bchords?\b/i, "c-chord"], [/\bpedal/i, "pedal"], [/\bmajor\b/i, "build-chords"], [/\bminor\b/i, "minor-chords"], [/lead sheet/i, "lead-sheet"], [/\bscales?\b/i, "c-scale"], [/key signature/i, "g-major"],
    [/upbeat/i, "upbeat"], [/fermata/i, "dots-accents"], [/arpeggio/i, "arpeggios-c"], [/chromatic/i, "chromatic"], [/inversion/i, "inversions"],
  ];
  const shown: Record<string, string> = {
    "eighth": "eighths", "dotted half": "three-beats", "dotted quarter": "dots", "sixteenth": "sixteenths", "dotted eighth": "chopin-prelude", "triplet": "triplets", "rest": "first-rests", "short rest": "early-notes", "shortest rest": "prelude-1",
    "left hand": "bass-fg", "both hands at once": "both-clefs", "chord": "c-chord", "black key": "sharps-flats", "3/4": "three-beats", "6/8": "six-eight", "3/8": "fur-elise", "2/4": "arabesque", "touch sign": "dots-accents", "key signature": "g-major",
  };
  const lengths: Record<number, string> = { 24: "eighth", 144: "dotted half", 72: "dotted quarter", 12: "sixteenth", 36: "dotted eighth", 16: "triplet" };
  lessons.forEach((lesson, i) => lesson.steps.forEach((step, j) => {
    const place = `${i + 1} ${lesson.id}, step ${j + 1}`;
    const text = ["title", "text", "heed", "why", "ask", "intro"].map((key) => (step as any)[key] ?? "").join(" ");
    for (const [word, home] of said) if (i < at(home) && word.test(text)) wrong.push(`${place} says ${word.source}, which comes in ${home}`);
    const music = "music" in step && step.do !== "jam" ? step.music : "sheet" in step ? step.sheet : null;
    if (!music || ("view" in step && step.view === "falling")) return;
    const score = musicOf(music), found = new Set<string>();
    const [r, l] = (["r", "l"] as const).map((hand) => score.notes.filter((note) => note.hand === hand));
    for (const note of score.notes) {
      if (lengths[note.ticks]) found.add(lengths[note.ticks]);
      if (/[#b]/.test(note.name)) found.add("black key");
      if (score.notes.some((other) => other !== note && other.hand === note.hand && other.start === note.start)) found.add("chord");
    }
    if (l.length) found.add("left hand");
    if (r.some((note) => l.some((other) => other.start < note.start + note.ticks && note.start < other.start + other.ticks))) found.add("both hands at once");
    if (score.time.join("/") !== "4/4") found.add(score.time.join("/"));
    if (score.key !== "C" && score.key !== "Am") found.add("key signature");
    if (score.bars.some((bar) => bar.signs.some((sign) => sign.touch?.length))) found.add("touch sign");
    for (const sign of score.bars.flatMap((bar) => bar.signs)) if (!sign.names.length && !sign.whole) found.add(sign.length === "e" ? "short rest" : sign.length === "s" ? "shortest rest" : "rest");
    for (const one of found) if (!shown[one] || i < at(shown[one])) wrong.push(`${place} shows ${one}, which comes in ${shown[one] ?? "no lesson"}`);
  }));
  assert.deepEqual([...new Set(wrong)], []);
});

test("whoever starts further on is asked about what they said they know, a little each day", () => {
  for (const from of [1, 3, 7]) {
    const start = units[from].lessons[0].id, before = new Set(units.slice(0, from).flatMap((unit) => unit.lessons.map((one) => one.id)));
    did([], from);
    assert.equal(nextLesson()?.id, start);
    assert.equal(warmUp(), null, "no warm-up before the first lesson");
    did([start], from);
    const asked = (warmUp()?.steps ?? []).filter((step) => "title" in step && step.title === "Do you know this?");
    assert.ok(asked.length > 0 && asked.length <= 2, `${asked.length} asked from ${from}`);
    for (const step of asked) assert.ok("from" in step && before.has(step.from!) && "check" in step && step.check === 1);
    for (const step of warmUp()!.steps) assert.deepEqual(tooEarly(step), []);
    // What was asked once isn't asked as new again.
    for (const step of asked) progress.lessons[(step as { from: string }).from] = { at: Date.now(), times: 1 };
    const then = (warmUp()?.steps ?? []).filter((step) => "title" in step && step.title === "Do you know this?").map((step) => (step as { from: string }).from);
    for (const step of asked) assert.ok(!then.includes((step as { from: string }).from));
  }
});
test("after a long break a warm-up only counts for the lessons that it asked about", () => {
  Object.assign(progress, nothing());
  const done = lessons.slice(0, 60), ago = Date.now() - 20 * DAY;
  done.forEach((one, i) => { progress.lessons[one.id] = { at: ago + i * 1000, times: 1 }; });
  // This one was learned yesterday, and must not wait behind all the old ones.
  progress.lessons["read-f"].at = Date.now() - DAY;
  const warm = warmUp()!, asked = warm.steps.flatMap((step) => ("from" in step && step.from ? [step.from] : []));
  assert.ok(asked.includes("read-f"), asked.join());
  refreshed(warm);
  const cards = new Set(warm.steps.flatMap((step) => ("pool" in step ? words(step.pool) : [])));
  for (const one of done) if (progress.lessons[one.id].times > 1 && !asked.includes(one.id) && !warm.back?.includes(one.id) && one.song !== warm.song)
    for (const step of one.steps) if (step.do === "notes") for (const name of words(step.pool)) assert.ok(cards.has(name), `${one.id} counts as known, but ${name} never came`);
  assert.equal(progress.lessons.reach.times, 1, "a hand pattern that nobody asked for");
});
