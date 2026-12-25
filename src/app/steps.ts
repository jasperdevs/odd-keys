/** The kinds of things a lesson is made of, and how each one runs. A step ends when it is done right, never by a mistake. */
import { el } from "./dom.ts";
import { input } from "./input.ts";
import { FIRST, LAST, type Light } from "./keyboard.ts";
import { barName, beatMode, brief, explain, listen, review, waitMode, type Help, type Outcome } from "./practice.ts";
import { Deck, learned, paced, patience, ran, took } from "./adapt.ts";
import { after, now } from "./clock.ts";
import { count, levelOf } from "./rating.ts";
import { hardest, showResult } from "./result.ts";
import { isBlack, letterOf, midiOf, nameOf, pick, pretty, read, type Hand, type Hands, type Score } from "./score.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { voice } from "./voice.ts";
import { knew, progress, save, saveSettings, settings, weakest } from "./store.ts";

/** Music can be a song's Score, or a few bars written down right in the lesson. */
export type Music = Score | { right?: string | string[]; left?: string | string[]; time?: [number, number]; key?: string; bpm?: number; chords?: string; pedal?: boolean; dynamics?: string; phrases?: string };

interface Said { title: string; text?: string }
export type Step =
  /** Something to know. Any key goes on. */
  | (Said & { do: "say"; light?: (number | string | Light)[]; sheet?: Music; names?: boolean; play?: Music; button?: string })
  /** Press these keys, one after the other, or all at once. */
  | (Said & { do: "press"; keys: string; hand?: Hand; together?: boolean; dark?: boolean; velocity?: number })
  /** Find every key with this letter, or groups of black keys. */
  | (Said & { do: "find"; letter?: string; group?: 2 | 3; count: number; help?: boolean })
  /** The lowest and the highest key. */
  | (Said & { do: "ends"; end: "low" | "high" })
  /** A letter is shown, you press it anywhere. */
  | (Said & { do: "letters"; pool: string; count: number; help?: boolean })
  /** A note on the sheet is shown, you press exactly that key. */
  | (Said & { do: "notes"; pool: string; count: number; key?: string })
  /** A chord is named, you hold it, in any order of its keys. */
  | (Said & { do: "chords"; pool: string; count: number; help?: boolean })
  /** OddKeys plays a few notes, you play them back. */
  | (Said & { do: "echo"; phrases: string[]; lit?: boolean })
  /** A question. The answers lie on the piano. */
  | (Said & { do: "ask"; answers: string[]; right: number; why: string; play?: Music; sheet?: Music })
  | (Said & { do: "listen"; music: Music; hands?: Hands; bars?: [number, number]; speed?: number; view?: "sheet" | "falling" | "both" })
  /** Play it, and OddKeys waits for you. */
  | (Said & { do: "play"; music: Music; hands?: Hands; bars?: [number, number]; help?: Help; names?: boolean; view?: "sheet" | "falling" | "both"; extra?: boolean; balance?: boolean })
  /** Play it with the beat. */
  | (Said & { do: "beat"; music: Music; hands?: Hands; bars?: [number, number]; speed?: number; help?: Help; anyKey?: boolean; names?: boolean; view?: "sheet" | "falling" | "both"; balance?: boolean; exact?: boolean; /** How often you did this one already. */ tries?: number })
  /** Soft and loud. */
  | (Said & { do: "force"; pattern: string })
  /** Long and joined, or short. */
  | (Said & { do: "touch"; how: "joined" | "short"; keys: string })
  /** Hold chords with the pedal. */
  | (Said & { do: "pedal"; chords: string[] })
  /** Several steps that teach a whole song. */
  | { do: "learn"; music: Score; parts?: [number, number][]; speeds?: number[]; intro?: string };

export const chordKinds: Record<string, number[]> = { "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], dim: [0, 3, 6] };
export function chordOf(name: string): number[] {
  const [, root, kind] = /^([A-G][#b]?)(.*)$/.exec(name)!;
  const base = midiOf(`${root}4`) % 12;
  return chordKinds[kind].map((up) => (base + up) % 12);
}
const words = (text: string) => text.trim().split(/\s+/);
const keyOf = (one: number | string | Light): number | Light => (typeof one === "string" ? midiOf(one) : one);

export function musicOf(music: Music): Score {
  if ("bars" in music) return music;
  return read({ id: "lesson", title: "", by: "", bpm: music.bpm ?? 80, ...music });
}
export const handsOf = (score: Score): Hands => {
  const [right, left] = ["r", "l"].map((hand) => score.notes.some((note) => note.hand === hand));
  return right && left ? "b" : left ? "l" : "r";
};

const praise = ["Yes.", "Right.", "That's it.", "Got it."];
let praised = 0;
const yes = () => praise[praised++ % praise.length];

/** Never the same twice in a row. */
function shuffle<T>(pool: T[], count: number): T[] {
  const out: T[] = [];
  let bag: T[] = [];
  while (out.length < count) {
    if (!bag.length) bag = [...pool].sort(() => Math.random() - 0.5);
    const next = bag.findIndex((one) => pool.length < 2 || one !== out[out.length - 1]);
    out.push(bag.splice(Math.max(0, next), 1)[0]);
  }
  return out;
}

/** Waits until exactly the right thing was pressed. The answer lights up after two mistakes, or when nothing happens for a while. */
async function untilRight(scope: Scope, wanted: { ok: (midi: number) => boolean; light: () => (Light | number)[]; robot: number[]; near: number[]; help?: boolean; flat?: boolean; /** What to press, said out loud. Left out when finding it is the exercise. */ aloud?: string }): Promise<boolean> {
  const life = scope.child();
  let slips = 0;
  const light = () => stage.light(wanted.light());
  stage.light([]);
  if (wanted.help) light();
  const letter = pretty(letterOf(wanted.near[0], wanted.flat));
  if (wanted.aloud) voice.next(wanted.aloud, 80);
  const timer = after(patience() + 1500, () => { light(); voice.next(letter); });
  life.atEnd(() => clearTimeout(timer));
  stage.wants = { kind: "keys", keys: wanted.robot, together: false };
  try {
    await life.promise<void>((done) => life.onDown(({ midi, velocity }) => {
      if (wanted.ok(midi)) { stage.mark(midi, true); done(); return; }
      if (velocity < 0.1) return;
      slips++;
      stage.mark(midi, false);
      stage.tell(explain(midi, wanted.near, wanted.flat), "wrong", brief(midi, wanted.near, !!wanted.aloud || slips > 1, wanted.flat));
      if (slips > 1) light();
    }));
  } finally { life.end(); stage.wants = { kind: "nothing" }; }
  stage.light([]);
  return slips === 0;
}

/** Steps that a step adds after itself, for example a bar that needs another look. */
export type More = Step[] | void;

/** What the teacher says at the start of a step. Explanations are read out, but during an exercise you look at your hands and only need the next key. */
function aloud(step: Exclude<Step, { do: "learn" }>): string {
  const full = [step.title, step.text].filter(Boolean).map((one) => (/[.?!]$/.test(one!) ? one : `${one}.`)).join(" ");
  switch (step.do) {
    case "press": return step.hand === "l" ? "Left hand." : "";
    case "letters": return "";
    case "find": return step.group ? `Groups of ${step.group}.` : `Find ${step.count} ${step.letter}s.`;
    // Low keys are the first answer, high keys the last one.
    case "ask": return `${full} ${step.answers.length === 2 ? `Low keys: ${step.answers[0]}. High keys: ${step.answers[1]}.` : ""}`;
    case "say": case "ends": case "touch": case "force": case "pedal": return full;
    default: return `${step.title}.`;
  }
}

export async function run(step: Step, scope: Scope): Promise<More> {
  stage.clear();
  if (step.do === "learn") return learn(step.music, step);
  stage.say(step.title, step.text, aloud(step));
  stage.menuKey(true);

  switch (step.do) {
    case "say": {
      if (step.light) { if (!step.sheet) stage.zoom(step.light.map(keyOf).map((one) => (typeof one === "number" ? one : one.midi))); stage.light(step.light.map(keyOf)); }
      if (step.sheet) { stage.show("sheet"); const score = musicOf(step.sheet); stage.sheet.draw(score, { hands: handsOf(score), names: step.names }); stage.sheet.still(); }
      if (step.play) {
        const score = musicOf(step.play);
        const life = scope.child();
        const tick = 60000 / score.bpm / 48;
        void voice.ready().then(() => { if (!life.ended) for (const note of score.notes) {
          const timer = after(500 + note.start * tick, () => { sound.note(note.midi, note.ticks * tick, 0.55); if (!step.light) stage.mark(note.midi, true); });
          life.atEnd(() => clearTimeout(timer));
        } });
        try { await stage.next(scope, step.button); } finally { life.end(); sound.quiet(); }
      } else await stage.next(scope, step.button);
      return;
    }
    case "press": {
      const parts = words(step.keys).map((word) => word.split("/"));
      const lights = parts.map(([name, finger]) => ({ midi: midiOf(name), hand: step.hand, finger: finger ? Number(finger) : undefined }));
      stage.zoom(lights.map(({ midi }) => midi), /[A-G]b/.test(step.keys));
      if (step.together) { await holdAll(scope, lights, step.dark); return; }
      for (const [i, light] of lights.entries()) {
        stage.count(i, lights.length);
        await untilRight(scope, { ok: (midi) => midi === light.midi, light: () => [light], robot: [light.midi], near: [light.midi], help: !step.dark, flat: /[A-G]b/.test(step.keys), aloud: `${pretty(letterOf(light.midi, /[A-G]b/.test(step.keys)))}${i === 0 && light.finger ? `, finger ${light.finger}` : ""}` });
        stage.tell("");
      }
      stage.count(lights.length, lights.length);
      await scope.wait(350);
      return;
    }
    case "ends": {
      const low = step.end === "low";
      const key = low ? FIRST : LAST;
      stage.menuKey(false);
      stage.light([key]);
      stage.wants = { kind: "keys", keys: [key], together: false };
      let before = 0;
      await scope.promise<void>((done) => scope.onDown(({ midi }) => {
        // Not every piano has 88 keys. Whoever insists has reached the end of theirs.
        if (midi === key || (midi === before && (low ? midi <= 48 : midi >= 72))) { settings[step.end] = midi; saveSettings(); stage.mark(midi, true); done(); return; }
        before = midi;
        stage.tell(low ? "Further left. If that is your last one, press it again." : "Further right. If that is your last one, press it again.");
      }));
      await scope.wait(500);
      return;
    }
    case "find": return void (await find(step, scope));
    case "letters": {
      const pool = words(step.pool);
      const big = el("div", { class: "letter-card" });
      stage.show("big", big);
      const deck = new Deck(shuffle(pool, step.count), pool.length);
      for (let letter = deck.next(); letter; letter = deck.next()) {
        stage.count(deck.asked - 1, deck.asked + deck.left);
        const asked = now();
        big.textContent = pretty(`${letter}4`);
        const pitch = midiOf(`${letter}4`) % 12;
        const flat = letter.includes("b");
        stage.keyboard.names("none", flat);
        const every = Array.from({ length: 88 }, (_, at) => FIRST + at).filter((midi) => midi % 12 === pitch && midi >= settings.low && midi <= settings.high);
        stage.menuKey(!every.includes(settings.low));
        const well = await untilRight(scope, { ok: (midi) => midi % 12 === pitch, light: () => every, robot: [60 + pitch], near: every, help: step.help, flat, aloud: pretty(letter) });
        if (!step.help) deck.answer(letter, well, now() - asked);
        stage.tell(yes(), "good");
        await scope.wait(260);
      }
      stage.count(step.count, step.count);
      return;
    }
    case "notes": {
      stage.show("sheet");
      stage.keyboard.names("c");
      const pool = words(step.pool);
      // The ones you know least come more often.
      const first = weakest(pool).slice(0, Math.max(3, Math.ceil(pool.length / 2)));
      const deck = new Deck(shuffle([...pool, ...first], step.count), pool.length);
      for (let name = deck.next(); name; name = deck.next()) {
        stage.count(deck.asked - 1, deck.asked + deck.left);
        const asked = now();
        const midi = midiOf(name);
        const hand: Hand = midi >= 60 && !(step.key === "bass" && midi === 60) ? "r" : "l";
        const score = read({ id: "note", title: "one note", by: "", bpm: 60, [hand === "r" ? "right" : "left"]: `${name}w` });
        stage.sheet.draw(score, { hands: hand });
        stage.sheet.still();
        const well = await untilRight(scope, { ok: (played) => played === midi, light: () => [midi], robot: [midi], near: [midi], flat: /^[A-G]b/.test(name) });
        const ms = now() - asked;
        deck.answer(name, well, ms);
        if (well) took(ms);
        learned("reading", well ? 1 : 0);
        knew(name, well);
        stage.sheet.mark(0, "good");
        stage.tell(`${yes()} ${pretty(name)}.`, "good");
        await scope.wait(380);
      }
      save();
      stage.count(step.count, step.count);
      return;
    }
    case "chords": {
      const big = el("div", { class: "letter-card" });
      let i = 0;
      for (const name of shuffle(words(step.pool), step.count)) {
        stage.count(i++, step.count);
        big.textContent = name.replace("#", "♯").replace(/^([A-G])b/, "$1♭");
        const pitches = chordOf(name);
        const base = midiOf(`${/^[A-G][#b]?/.exec(name)![0]}3`);
        const keys = pitches.map((pitch) => base + ((pitch - (base % 12) + 12) % 12));
        stage.keyboard.names("all", name.includes("b"));
        stage.zoom(keys, name.includes("b"), big);
        voice.next(name.replace("#", " sharp").replace(/^([A-G])b/, "$1 flat").replace(/m$/, " minor"));
        await holdChord(scope, pitches, keys, step.help);
        stage.tell(yes(), "good");
        await scope.wait(350);
      }
      stage.count(step.count, step.count);
      return;
    }
    case "echo": {
      stage.zoom(step.phrases.flatMap(words).map(midiOf), step.phrases.some((one) => /[A-G]b/.test(one)));
      for (const [i, phrase] of step.phrases.entries()) {
        stage.count(i, step.phrases.length);
        const names = words(phrase);
        const show = async () => {
          stage.tell("Listen...");
          stage.wants = { kind: "nothing" };
          await scope.wait(500);
          for (const name of names) {
            sound.note(midiOf(name), 420, 0.6);
            if (step.lit) stage.light([midiOf(name)]);
            await scope.wait(480);
          }
          stage.light([]);
          stage.tell("Now you.");
        };
        await voice.ready();
        await sound.ready(names.map(midiOf));
        await show();
        let shown = 0;
        for (let at = 0, slips = 0; at < names.length; at++) {
          const midi = midiOf(names[at]);
          const right = await untilRight(scope, { ok: (played) => played === midi, light: () => [midi], robot: [midi], near: [midi], help: shown > 1 });
          if (right) stage.tell(""); else slips++;
          // Heard three times, it is time to finish it with the lights.
          if (slips > 1 && at < names.length - 1 && shown < 2) { shown++; await show(); at = -1; slips = 0; }
        }
        stage.tell(yes(), "good");
        await scope.wait(450);
      }
      stage.count(step.phrases.length, step.phrases.length);
      return;
    }
    case "ask": {
      if (step.sheet) { stage.show("sheet"); const score = musicOf(step.sheet); stage.sheet.draw(score, { hands: handsOf(score) }); stage.sheet.still(); }
      const hear = () => { if (step.play) { const score = musicOf(step.play); const tick = 60000 / score.bpm / 48; for (const note of score.notes) sound.note(note.midi, note.ticks * tick, 0.55, note.start * tick); } };
      if (step.play) { await voice.ready(); await sound.ready(musicOf(step.play).notes.map((note) => note.midi)); await scope.wait(500); hear(); }
      for (;;) {
        stage.menuKey(false);
        const answer = stage.choose(scope, step.answers.map((label) => ({ label })));
        stage.wants = { kind: "choose", count: step.answers.length, main: step.right };
        const chosen = await answer;
        const right = chosen === step.right;
        sound.quiet();
        stage.tell(right ? `${yes()} ${step.why}` : "Not that one. Try again.", right ? "good" : "wrong", "Not that one.");
        if (right) voice.say(`${yes()} ${step.why}`, 120);
        if (right) { await scope.wait(500); await stage.next(scope); return; }
        await voice.ready();
        await scope.wait(300);
        hear();
      }
    }
    case "listen": {
      const score = musicOf(step.music);
      await listen(scope, { score, hands: step.hands ?? handsOf(score), from: step.bars && step.bars[0] - 1, to: step.bars && step.bars[1] - 1, speed: step.speed, view: step.view });
      return;
    }
    case "play": {
      const score = musicOf(step.music);
      const hands = step.hands ?? handsOf(score);
      const from = step.bars ? step.bars[0] - 1 : 0;
      const to = step.bars ? step.bars[1] - 1 : score.bars.length - 1;
      const outcome = await waitMode(scope, { score, hands, from, to, help: step.help ?? ((progress.songs[score.id]?.right ?? 0) >= 0.9 ? "lost" : "stuck"), names: step.names, fingers: true, view: step.view });
      save();
      if (step.balance) { const said = balance(outcome); stage.tell(said.text, said.good ? "good" : ""); if (!said.good) voice.say(said.text); await scope.wait(1800); }
      if (hands !== "b") learned(hands === "l" ? "left" : "right", outcome.share);
      // The bar that went wrong most gets another look, on its own.
      const [worst, slips] = [...outcome.bars].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
      if (slips >= 2 && !step.extra && to > from) {
        const again: Step = { ...step, title: `Just bar ${barName(score, worst)}`, text: "That one was tricky. Play it twice, slowly.", bars: [worst + 1, worst + 1], extra: true };
        return [again, { ...again, title: `Bar ${barName(score, worst)} again`, text: "Once more." }];
      }
      return;
    }
    case "beat": return beat(step, scope);
    case "force": return void (await force(step, scope));
    case "touch": return void (await touch(step, scope));
    case "pedal": return void (await pedal(step, scope));
  }
}

/** All of these keys at the same time. */
async function holdAll(scope: Scope, lights: Light[], dark = false) {
  const keys = lights.map((light) => light.midi);
  const life = scope.child();
  if (!dark) stage.light(lights);
  voice.next(`${keys.map((key) => pretty(letterOf(key))).join(", ")}, together`);
  const timer = after(8000, () => stage.light(lights));
  life.atEnd(() => clearTimeout(timer));
  stage.wants = { kind: "keys", keys, together: true };
  try {
    await life.promise<void>((done) => life.onDown(({ midi }) => {
      if (keys.includes(midi)) stage.mark(midi, true);
      else { stage.mark(midi, false); stage.tell(explain(midi, keys.filter((key) => !input.held.has(key))), "wrong", brief(midi, keys.filter((key) => !input.held.has(key)), true)); stage.light(lights); }
      if (keys.every((key) => input.held.has(key))) done();
    }));
  } finally { life.end(); stage.wants = { kind: "nothing" }; }
  stage.tell(yes(), "good");
  await scope.wait(600);
}

/** A chord counts wherever it is played, in any order of its keys. */
async function holdChord(scope: Scope, pitches: number[], keys: number[], help = false) {
  const life = scope.child();
  const light = () => stage.light(keys);
  stage.light([]);
  if (help) light();
  const timer = after(8000, light);
  life.atEnd(() => clearTimeout(timer));
  let slips = 0;
  // Also when a key goes up: a wrong one was lifted, and what stays is the chord.
  const look = (done: () => void) => {
    const held = new Set([...input.held.keys()].map((key) => key % 12));
    if (held.size === pitches.length && pitches.every((pitch) => held.has(pitch))) done();
  };
  stage.wants = { kind: "keys", keys, together: true };
  try {
    await life.promise<void>((done) => { life.onDown(({ midi }) => {
      if (!pitches.includes(midi % 12)) { stage.mark(midi, false); stage.tell(`${pretty(letterOf(midi))} doesn't belong to it.`, "wrong", `Not ${pretty(letterOf(midi))}.`); if (++slips > 1) light(); }
      look(done);
    }); life.onUp(() => look(done)); });
  } finally { life.end(); stage.wants = { kind: "nothing" }; }
  stage.light([]);
}

async function find(step: Extract<Step, { do: "find" }>, scope: Scope) {
  const found = new Set<number>();
  const all: number[][] = [];
  if (step.group) {
    const [first, ...rest] = step.group === 2 ? [1, 3] : [6, 8, 10];
    for (let midi = FIRST; midi <= 108; midi++) if (midi % 12 === first) all.push([midi, ...rest.map((pitch) => midi + pitch - first)]);
  } else {
    const pitch = midiOf(`${step.letter}4`) % 12;
    for (let midi = FIRST; midi <= 108; midi++) if (midi % 12 === pitch) all.push([midi]);
  }
  const good = all.filter((keys) => keys.every((key) => key >= settings.low && key <= settings.high));
  const count = Math.min(step.count, good.length);
  stage.menuKey(good.every((keys) => !keys.includes(settings.low)));
  stage.keyboard.names(step.help ? "all" : "none");
  const show = () => stage.light(good.flatMap((keys, at): (Light | number)[] => (found.has(at) ? keys.map((midi) => ({ midi, label: "✓" })) : step.help ? keys : [])));
  const robot = () => { const next = good.findIndex((_, at) => !found.has(at)); stage.wants = { kind: "keys", keys: good[next] ?? [], together: true }; };
  show(); robot();
  stage.count(0, count);
  const timer = after(20000, () => { stage.light(good.flat()); });
  scope.atEnd(() => clearTimeout(timer));
  await scope.promise<void>((done) => scope.onDown(({ midi }) => {
    const at = good.findIndex((keys) => keys.includes(midi));
    if (at < 0) {
      stage.mark(midi, false);
      stage.tell(step.group ? (isBlack(midi) ? `That is a group of ${step.group === 2 ? 3 : 2}.` : "Only the black keys this time.") : explain(midi, good.flat()), "wrong", step.group ? (isBlack(midi) ? "Wrong group." : "Black keys.") : brief(midi, good.flat(), true));
      return;
    }
    if (found.has(at)) { stage.tell("You had that one. Find another."); return; }
    if (!good[at].every((key) => input.held.has(key))) { stage.mark(midi, true); if (step.group) stage.tell(`Press all ${step.group} at once.`); return; }
    for (const key of good[at]) stage.mark(key, true);
    found.add(at);
    stage.tell(yes(), "good");
    stage.count(found.size, count);
    show();
    if (found.size >= count) done(); else robot();
  }));
  clearTimeout(timer);
  await scope.wait(700);
}

async function beat(step: Extract<Step, { do: "beat" }>, scope: Scope): Promise<More> {
  const score = musicOf(step.music);
  const hands = step.hands ?? handsOf(score);
  // Exercises on one key are about the beat itself, so they keep their speed.
  const speed = step.exact ? step.speed! : step.anyKey ? step.speed ?? 1 : paced(step.speed ?? 0.7);
  if (!step.exact && !step.anyKey && step.text && /\d+% (of full speed|now)/.test(step.text)) stage.say(step.title, step.text.replace(/\d+%/, `${Math.round(speed * 100)}%`), `${step.title}.`);
  const from = step.bars ? step.bars[0] - 1 : 0;
  const to = step.bars ? step.bars[1] - 1 : score.bars.length - 1;
  const outcome = await beatMode(scope, { score, hands, from, to, speed, help: step.help, anyKey: step.anyKey, names: step.names, fingers: true, view: step.view, talk: lessonLevel < 600 });
  if (outcome.empty) {
    // Nothing was played, so nothing is counted.
    for (;;) {
      stage.clear();
      stage.say(input.waiting ? "Your piano is gone" : "I heard nothing", input.waiting ? "Turn it on. OddKeys looks for it, and then you start again here." : "Is the piano on? Then press any key and start again.");
      if (await stage.choose(scope, [{ label: "Skip this" }, { label: "Start again", main: true }], { calm: true }) === 0) return;
      if (!input.waiting) return [step];
    }
  }
  const said = review(outcome, score);
  const title = said.title;
  const text = step.balance ? balance(outcome).text : outcome.dynamics ?? said.text;
  if (score.id !== "lesson" && hands === handsOf(score) && from === 0 && to === score.bars.length - 1) {
    const best = progress.songs[score.id];
    if (!best || outcome.share * speed >= best.right * best.speed) progress.songs[score.id] = { at: Date.now(), speed, right: outcome.share };
    save();
  }
  const slower = Math.max(0.3, Math.round((speed - 0.15) * 20) / 20);
  const result = count(levelOf(score, hands, handsOf(score), speed, lessonLevel) - (step.view === "falling" || step.help === "lit" ? 150 : 0), outcome.share, outcome.notes);
  if (!step.anyKey) ran(outcome.share);
  learned("timing", outcome.rhythm);
  if (!step.anyKey && hands !== "b") learned(hands === "l" ? "left" : "right", outcome.share);
  const next = await showResult(scope, { outcome, score, from, to, speed, slower, result, title, text, onlyBar: !step.anyKey, tries: step.tries });
  if (next === "on") return;
  const again: Step = { ...step, exact: true, tries: (step.tries ?? 0) + 1, speed: next === "slower" ? slower : speed };
  if (next !== "bar") return [again];
  const bar = barName(score, hardest(outcome)!);
  const alone: Step = { do: "play", music: step.music, hands, bars: [hardest(outcome)! + 1, hardest(outcome)! + 1], view: step.view, extra: true, title: `Only bar ${bar}`, text: "Slowly. Twice in a row without a wrong key." };
  const around: Step = { ...alone, bars: [Math.max(from + 1, hardest(outcome)!), Math.min(to + 1, hardest(outcome)! + 2)], title: `Bar ${bar} and its neighbors`, text: "Now into it and out of it again." };
  return [alone, { ...alone, text: "Again." }, around, again];
}
/** Whether the tune was louder than what accompanies it. */
function balance({ touch }: Outcome): { good: boolean; text: string } {
  const middle = (all: number[]) => all.reduce((sum, one) => sum + one, 0) / Math.max(1, all.length);
  if (new Set([...touch.r, ...touch.l]).size < 3) return { good: true, text: "This piano doesn't tell how hard you press, so listen for it yourself." };
  const more = middle(touch.r) - middle(touch.l);
  return more > 0.09 ? { good: true, text: "The tune sings. The left hand stays behind it." } : more > 0 ? { good: false, text: "Nearly. The left hand can be softer still." } : { good: false, text: "The left hand was as loud as the tune. Let it whisper." };
}
/** How hard this part of the course is, for the rating. */
let lessonLevel = 400;
export const setLevel = (level: number) => { lessonLevel = level; };

async function force(step: Extract<Step, { do: "force" }>, scope: Scope) {
  const pointer = el("i");
  const meter = el("div", { class: "meter" }, el("span", {}, "soft"), el("div", {}, pointer), el("span", {}, "loud"));
  const word = el("div", { class: "letter-card small" });
  stage.show("big", el("div", { class: "force" }, word, meter));
  const usual: number[] = [];
  const press = (check: (velocity: number) => string, robot: number) => {
    stage.wants = { kind: "keys", keys: [60], together: false, velocity: robot };
    const life = scope.child();
    let slips = 0;
    return life.promise<number>((done) => life.onDown(({ velocity, midi }) => {
      pointer.style.left = `${velocity * 100}%`;
      const problem = slips++ < 6 ? check(velocity) : "";
      if (problem) { stage.tell(problem, "wrong"); return; }
      stage.mark(midi, true);
      done(velocity);
    })).finally(() => life.end());
  };
  word.textContent = "As usual";
  stage.tell("First, press any key 5 times as you always do.");
  for (let i = 0; i < 5; i++) { stage.count(i, 5); usual.push(await press(() => "", 0.6)); }
  const middle = [...usual].sort((a, b) => a - b)[2];
  // Some keyboards send the same strength for every key. Then there is nothing to measure.
  const flat = input.held.size > 0 && input.velocities.size < 2 && usual.every((one) => one === middle);
  const soft = Math.max(0.12, middle * 0.72);
  const loud = Math.min(0.88, middle * 1.28);
  const names = { p: "Soft", f: "Loud", m: "In between" } as const;
  const pattern = words(step.pattern) as (keyof typeof names)[];
  for (const [i, want] of pattern.entries()) {
    stage.count(i, pattern.length);
    word.textContent = names[want];
    await press((velocity) => (flat ? "" : want === "p" && velocity > soft ? "Softer. Press the key slowly." : want === "f" && velocity < loud ? "Louder. Let the whole arm fall into the key." : want === "m" && (velocity <= soft || velocity >= loud) ? "Not that much. As usual." : ""), want === "p" ? 0.2 : want === "f" ? 0.95 : 0.6);
    stage.tell(yes(), "good");
  }
  stage.count(pattern.length, pattern.length);
  await scope.wait(500);
}

async function touch(step: Extract<Step, { do: "touch" }>, scope: Scope) {
  const notes = words(step.keys).map((word) => word.split("/")).map(([name, finger]) => ({ midi: midiOf(name), finger: Number(finger) }));
  const joined = step.how === "joined";
  stage.zoom(notes.map(({ midi }) => midi));
  let at = 0;
  let before: { midi: number; down: number; up: number } | null = null;
  const show = () => {
    stage.count(at, notes.length);
    stage.light(notes[at] ? [{ midi: notes[at].midi, finger: notes[at].finger }] : []);
    stage.wants = { kind: "keys", keys: notes[at] ? [notes[at].midi] : [], together: false, short: !joined, smooth: joined };
  };
  let misses = 0;
  // The first times from the start. Then only a step back, and it doesn't have to be as exact.
  const again = (why: string) => { misses++; stage.tell(why, "wrong"); at = misses > 2 ? Math.max(0, at - 2) : 0; before = null; show(); };
  const kind = () => (misses > 9 ? Infinity : misses > 4 ? 2.5 : 1);
  show();
  await scope.promise<void>((done) => {
    scope.onUp(({ midi, time }) => {
      if (before?.midi === midi) {
        before.up = time;
        if (!joined && time - before.down > 260 * kind()) { again("Too long. Let go at once, as if the key were hot."); return; }
      }
      if (at >= notes.length && input.held.size === 0) done();
    });
    scope.onDown(({ midi, time }) => {
      if (at >= notes.length) return;
      if (midi !== notes[at].midi) { stage.mark(midi, false); stage.tell(explain(midi, [notes[at].midi]), "wrong", brief(midi, [notes[at].midi], true)); return; }
      if (joined && before && before.up && time - before.up > 110 * kind()) { stage.mark(midi, false); again("There was a gap. Hold each key until the next one is down."); return; }
      before = { midi, down: time, up: 0 };
      stage.mark(midi, true);
      at++;
      if (at === 2) stage.tell("");
      if (at < notes.length) show(); else { stage.count(at, notes.length); stage.light([]); stage.wants = { kind: "nothing" }; }
    });
  });
  stage.tell(misses > 9 ? "Enough for today. This one takes weeks, not minutes." : yes(), "good");
  await scope.wait(misses > 9 ? 1500 : 600);
}

async function pedal(step: Extract<Step, { do: "pedal" }>, scope: Scope) {
  const big = el("div", { class: "letter-card small" });
  stage.zoom(step.chords.flatMap(words).map(midiOf), false, big);
  const until = (ok: () => boolean) => {
    if (ok()) return Promise.resolve();
    const life = scope.child();
    return life.promise<void>((done) => { const look = () => { if (ok()) done(); }; life.onDown(look); life.onUp(look); life.onPedal(look); }).finally(() => life.end());
  };
  for (const [i, chord] of step.chords.entries()) {
    stage.count(i, step.chords.length);
    const lights = words(chord).map((name) => midiOf(name));
    stage.light(lights);
    big.textContent = i ? "Next chord" : "Press the chord";
    stage.wants = { kind: "keys", keys: lights, together: true, pedal: true };
    await until(() => lights.every((key) => input.held.has(key)));
    if (input.pedalDown) { big.textContent = "Pedal up"; await until(() => !input.pedalDown); }
    big.textContent = "Pedal down";
    await until(() => input.pedalDown);
    big.textContent = "Let go of the keys";
    stage.light([]);
    stage.tell("The sound stays.");
    await until(() => input.held.size === 0);
    await scope.wait(500);
  }
  stage.count(step.chords.length, step.chords.length);
  big.textContent = "Pedal up";
  await until(() => !input.pedalDown);
  await scope.wait(300);
}

/** How a song is learned: hear it, one hand, the other hand, both, and only then with the beat. */
export function learn(music: Score, { parts, speeds = [0.6, 0.8], intro }: { parts?: [number, number][]; speeds?: number[]; intro?: string } = {}): Step[] {
  const all = handsOf(music);
  const size = music.time[0] === 4 ? 4 : 8;
  const sections = parts ?? Array.from({ length: Math.ceil(music.bars.length / size) }, (_, i) => [i * size + 1, Math.min(music.bars.length, (i + 1) * size)] as [number, number]);
  // A last part of one or two bars belongs to the one before it.
  if (!parts && sections.length > 1 && sections[sections.length - 1][1] - sections[sections.length - 1][0] < 2) { const [, end] = sections.pop()!; sections[sections.length - 1][1] = end; }
  const whole: [number, number] = [sections[0][0], sections[sections.length - 1][1]];
  const plays = (hand: Hand, [from, to]: [number, number]) => pick(music, hand, from - 1, to - 1).length > 0;
  const steps: Step[] = [{ do: "listen", title: music.title, text: intro ?? "Listen first. Watch where the notes are.", music, bars: [whole[0], Math.min(whole[1], whole[0] + 15)] }];
  for (const [i, bars] of sections.entries()) {
    const named = sections.length > 1 ? `Part ${i + 1} of ${sections.length}` : "Slowly";
    if (all === "b") {
      steps.push(
        ...(plays("r", bars) ? [{ do: "play", title: `${named}: right hand`, text: "Take your time. The next note waits for you.", music, hands: "r", bars, view: "sheet" } as Step] : []),
        ...(plays("l", bars) ? [{ do: "play", title: `${named}: left hand`, text: plays("r", bars) ? "The same bars, now the left hand." : "Here only the left hand plays.", music, hands: "l", bars, view: "sheet" } as Step] : []),
        ...(plays("r", bars) && plays("l", bars) ? [{ do: "play", title: `${named}: both hands`, text: "Notes above each other are pressed together.", music, bars, view: "sheet" } as Step] : []),
        // The beat comes in small pieces: first one hand while OddKeys plays the other, then both.
        ...(speeds.length && sections.length > 1 && plays("r", bars) && plays("l", bars) ? [
          { do: "beat", title: `${named}: right hand with the beat`, text: "OddKeys plays the left hand for you.", music, hands: "r", bars, view: "sheet", speed: speeds[0] },
          { do: "beat", title: `${named}: both with the beat`, text: "Only these bars, slowly.", music, bars, view: "sheet", speed: speeds[0] }] as Step[] : []),
      );
    } else steps.push({ do: "play", title: named, text: "Take your time. The next note waits for you.", music, bars, view: "sheet" });
  }
  if (sections.length > 1) steps.push({ do: "play", title: "All of it", text: "From start to end, without a hurry.", music, bars: whole, view: "sheet" });
  for (const speed of speeds) steps.push({ do: "beat", title: speed === speeds[0] ? "With the beat" : "With the beat again", text: `${Math.round(speed * 100)}% of full speed. If you miss a note, go on.`, music, bars: whole, view: "sheet", speed });
  return steps;
}

export { nameOf };
