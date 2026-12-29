/** Note Rush: read as many notes as you can, until the third mistake or until the time is over. */
import { did } from "./goals.ts";
import { notice } from "./adapt.ts";
import { now } from "./clock.ts";
import { el } from "./dom.ts";
import { midiOf, pretty, read } from "./score.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { knew, playedToday, progress, save } from "./store.ts";
import { learning, notesTaught } from "./taught.ts";
import { voice } from "./voice.ts";

const LIVES = 3;
const TIME = 90_000;
/** It starts with the five notes everybody learns first, and gets wider. */
const steps: [from: number, notes: string][] = [
  [0, "C4 D4 E4 F4 G4"], [8, "C3 D3 E3 F3 G3"], [18, "A4 B4 C5"], [26, "A3 B3 A2 B2 G2"], [36, "D5 E5 F5 G5"], [48, "F#4 Bb4 C#5 Eb5 F#3 Bb3"],
];

export async function rush(scope: Scope): Promise<"home" | "again"> {
  playedToday();
  stage.clear();
  stage.say("Note Rush", "Press the key for each note you see. You have 90 seconds, and the third mistake ends the game.");
  stage.show("own", el("div", { class: "count" }, el("strong", {}, String(progress.rush || 90)), el("span", {}, progress.rush ? "your best" : "seconds")));
  if (await stage.choose(scope, [{ label: "Back" }, { label: "Start", main: true }]) === 0) return "home";

  stage.clear();
  stage.say("Note Rush", "", "");
  stage.show("sheet");
  stage.keyboard.names("c");
  stage.menuKey(true);
  const clock = el("b", {});
  const points = el("b", {}, "0");
  const lives = el("b", { class: "lives" });
  stage.title.replaceChildren(el("span", { class: "rush-line" }, el("span", {}, points, el("small", {}, "notes")), lives, el("span", {}, clock, el("small", {}, "seconds"))));
  let score = 0;
  let left = LIVES;
  const paint = () => { points.textContent = String(score); lives.replaceChildren(...Array.from({ length: LIVES }, (_, i) => el("i", { class: i < left ? "" : "gone" }))); };
  paint();
  await scope.wait(500);
  const end = now() + TIME;
  const life = scope.child();
  let last = "";
  // Only notes that a lesson has shown you, unless you came without lessons.
  const taught = notesTaught(), open = steps.map(([from, notes]) => [from, notes.split(" ").filter((one) => !learning() || !taught.size || taught.has(one))] as const);
  let missed = "", best = false;
  await life.promise<void>((done) => {
    let wanted = 0;
    let before = -1;
    let missedAt = 0;
    let hitAt = -Infinity;
    let name = "";
    const next = () => {
      const pool = open.filter(([from, notes]) => score >= from || notes.every((one) => (progress.notes[one]?.level ?? 0) >= 3)).flatMap(([, notes]) => notes).filter((one) => one !== last);
      // The newest notes come more often, or they would hardly come at all.
      const from = Math.random() < 0.45 ? pool.slice(-6) : pool;
      name = last = from[Math.floor(Math.random() * from.length)];
      wanted = midiOf(name);
      const hand = wanted >= 60 ? "right" : "left";
      stage.sheet.draw(read({ id: "note", title: "one note", by: "", bpm: 60, [hand]: `${name}w` }), { hands: hand === "right" ? "r" : "l", time: false });
      stage.sheet.still();
      stage.wants = { kind: "keys", keys: [wanted], together: false };
    };
    life.frames((time) => {
      clock.textContent = String(Math.max(0, Math.ceil((end - time) / 1000)));
      if (time >= end) done();
    });
    life.onDown(({ midi, velocity, time }) => {
      const right = midi === wanted;
      // A finger that brushes the neighbor in the same moment didn't mean the next note.
      if (!right && time - hitAt < 50) return;
      // The hand corrects itself before the eyes see the next note.
      if (!right && midi === before && now() - missedAt < 700) return;
      if (!right && velocity < 0.1) return;
      stage.mark(midi, right);
      knew(name, right);
      notice(["note"], right, { item: `note:${name}` });
      if (right) { hitAt = time; score++; stage.tell(""); }
      else { before = wanted; missedAt = now(); left--; missed = name; stage.tell(`That one was ${pretty(name)}.`, "wrong", pretty(name)); }
      paint();
      if (!left) done(); else next();
    });
    next();
    // Also when you stop in the middle.
  }).finally(() => { life.end(); best = score > progress.rush; if (best) progress.rush = score; save(); });
  stage.wants = { kind: "nothing" };
  voice.quiet();
  if (score > 5) did("train");
  save();
  stage.clear();
  sound.lesson();
  stage.say(best ? "A new best" : left ? "Time is up" : "Three mistakes", missed ? `The last one you missed was ${pretty(missed)}.` : "You made no mistakes.", `${best ? "A new best." : left ? "Time is up." : "That's it."} ${score} notes.`);
  if (best) stage.teacher.mood("proud");
  stage.show("own", el("div", { class: "count" }, el("strong", {}, String(score)), el("span", {}, `${score === 1 ? "note" : "notes"}, your best is ${progress.rush}`)));
  return await stage.choose(scope, [{ label: "Back" }, { label: "Again", main: true }], { calm: true }) === 0 ? "home" : "again";
}
