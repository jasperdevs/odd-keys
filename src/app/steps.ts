/** The kinds of things a lesson is made of, and how each one runs. A step ends when it is done right, never by a mistake. */
import { after } from "./clock.ts";
import { el } from "./dom.ts";
import { input } from "./input.ts";
import { FIRST, type Light } from "./keyboard.ts";
import { beatMode, explain, listen, review, waitMode, type Help } from "./practice.ts";
import { isBlack, letterOf, midiOf, nameOf, pretty, read, type Hand, type Hands, type Score } from "./score.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { knew, progress, save, weakest } from "./store.ts";

/** Music can be a song's Score, or a few bars written down right in the lesson. */
export type Music = Score | { right?: string | string[]; left?: string | string[]; time?: [number, number]; key?: string; bpm?: number; chords?: string; pedal?: boolean };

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
  | (Said & { do: "play"; music: Music; hands?: Hands; bars?: [number, number]; help?: Help; names?: boolean; view?: "sheet" | "falling" | "both"; extra?: boolean })
  /** Play it with the beat. */
  | (Said & { do: "beat"; music: Music; hands?: Hands; bars?: [number, number]; speed?: number; help?: Help; anyKey?: boolean; names?: boolean; view?: "sheet" | "falling" | "both"; tries?: number })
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
async function untilRight(scope: Scope, wanted: { ok: (midi: number) => boolean; light: () => (Light | number)[]; robot: number[]; near: number[]; help?: boolean }): Promise<boolean> {
  const life = scope.child();
  let slips = 0;
  const light = () => stage.light(wanted.light());
  stage.light([]);
  if (wanted.help) light();
  const timer = after(7000, light);
  life.atEnd(() => clearTimeout(timer));
  stage.wants = { kind: "keys", keys: wanted.robot, together: false };
  try {
    await life.promise<void>((done) => life.onDown(({ midi, velocity }) => {
      if (wanted.ok(midi)) { stage.keyboard.mark(midi, true); done(); return; }
      if (velocity < 0.1) return;
      slips++;
      stage.keyboard.mark(midi, false);
      stage.tell(explain(midi, wanted.near), "wrong");
      if (slips > 1) light();
    }));
  } finally { life.end(); stage.wants = { kind: "nothing" }; }
  stage.light([]);
  return slips === 0;
}

/** Steps that a step adds after itself, for example a bar that needs another look. */
export type More = Step[] | void;

export async function run(step: Step, scope: Scope): Promise<More> {
  stage.clear();
  if (step.do === "learn") return learn(step.music, step);
  stage.say(step.title, step.text);
  stage.menuKey(true);

  switch (step.do) {
    case "say": {
      if (step.light) stage.light(step.light.map(keyOf));
      if (step.sheet) { stage.show("sheet"); const score = musicOf(step.sheet); stage.sheet.draw(score, { hands: handsOf(score), names: step.names }); stage.sheet.still(); }
      if (step.play) {
        const score = musicOf(step.play);
        const life = scope.child();
        const tick = 60000 / score.bpm / 48;
        for (const note of score.notes) {
          const timer = after(500 + note.start * tick, () => { sound.note(note.midi, note.ticks * tick, 0.55); if (!step.light) stage.keyboard.mark(note.midi, true); });
          life.atEnd(() => clearTimeout(timer));
        }
        try { await stage.next(scope, step.button); } finally { life.end(); sound.quiet(); }
      } else await stage.next(scope, step.button);
      return;
    }
    case "press": {
      const parts = words(step.keys).map((word) => word.split("/"));
      const lights = parts.map(([name, finger]) => ({ midi: midiOf(name), hand: step.hand, finger: finger ? Number(finger) : undefined }));
      if (step.together) { await holdAll(scope, lights, step.dark); return; }
      for (const [i, light] of lights.entries()) {
        stage.count(i, lights.length);
        await untilRight(scope, { ok: (midi) => midi === light.midi, light: () => [light], robot: [light.midi], near: [light.midi], help: !step.dark });
        stage.tell("");
      }
      stage.count(lights.length, lights.length);
      await scope.wait(350);
      return;
    }
    case "ends": {
      const low = step.end === "low";
      const key = low ? FIRST : 108;
      stage.menuKey(false);
      stage.light([key]);
      stage.wants = { kind: "keys", keys: [key], together: false };
      await scope.promise<void>((done) => scope.onDown(({ midi }) => {
        if (midi === key) { stage.keyboard.mark(midi, true); done(); } else stage.tell(low ? "Further left. The very last key." : "Further right. The very last key.");
      }));
      await scope.wait(500);
      return;
    }
    case "find": return void (await find(step, scope));
    case "letters": {
      const pool = words(step.pool);
      const big = el("div", { class: "letter-card" });
      stage.show("big", big);
      let i = 0;
      for (const letter of shuffle(pool, step.count)) {
        stage.count(i++, step.count);
        big.textContent = pretty(`${letter}4`);
        const pitch = midiOf(`${letter}4`) % 12;
        const flat = letter.includes("b");
        stage.keyboard.names("none", flat);
        const every = Array.from({ length: 88 }, (_, at) => FIRST + at).filter((midi) => midi % 12 === pitch);
        await untilRight(scope, { ok: (midi) => midi % 12 === pitch, light: () => every, robot: [60 + pitch], near: every, help: step.help });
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
      let i = 0;
      for (const name of shuffle([...pool, ...first], step.count)) {
        stage.count(i++, step.count);
        const midi = midiOf(name);
        const hand: Hand = midi >= 60 && !(step.key === "bass" && midi === 60) ? "r" : "l";
        const score = read({ id: "note", title: "one note", by: "", bpm: 60, [hand === "r" ? "right" : "left"]: `${name}w` });
        stage.sheet.draw(score, { hands: hand });
        stage.sheet.still();
        const well = await untilRight(scope, { ok: (played) => played === midi, light: () => [midi], robot: [midi], near: [midi] });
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
      stage.show("big", big);
      let i = 0;
      for (const name of shuffle(words(step.pool), step.count)) {
        stage.count(i++, step.count);
        big.textContent = name.replace("#", "♯").replace(/^([A-G])b/, "$1♭");
        const pitches = chordOf(name);
        const base = midiOf(`${/^[A-G][#b]?/.exec(name)![0]}3`);
        const keys = pitches.map((pitch) => base + ((pitch - (base % 12) + 12) % 12));
        stage.keyboard.names("all", name.includes("b"));
        await holdChord(scope, pitches, keys, step.help);
        stage.tell(yes(), "good");
        await scope.wait(350);
      }
      stage.count(step.count, step.count);
      return;
    }
    case "echo": {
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
        await show();
        for (let at = 0, slips = 0; at < names.length; at++) {
          const midi = midiOf(names[at]);
          const right = await untilRight(scope, { ok: (played) => played === midi, light: () => [midi], robot: [midi], near: [midi] });
          if (right) stage.tell(""); else slips++;
          if (slips > 1 && at < names.length - 1) { await show(); at = -1; slips = 0; }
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
      if (step.play) { await scope.wait(500); hear(); }
      for (;;) {
        stage.menuKey(false);
        const answer = stage.choose(scope, step.answers.map((label) => ({ label })));
        stage.wants = { kind: "choose", count: step.answers.length, main: step.right };
        const chosen = await answer;
        const right = chosen === step.right;
        sound.quiet();
        stage.tell(right ? `${yes()} ${step.why}` : "Not that one. Try again.", right ? "good" : "wrong");
        if (right) { await scope.wait(500); await stage.next(scope); return; }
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
      const outcome = await waitMode(scope, { score, hands, from, to, help: step.help, names: step.names, fingers: true, view: step.view });
      save();
      // The bar that went wrong most gets another look, on its own.
      const [worst, slips] = [...outcome.bars].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
      if (slips >= 2 && !step.extra && to > from) {
        const again: Step = { ...step, title: `Just bar ${worst + 1}`, text: "That one was tricky. Play it twice, slowly.", bars: [worst + 1, worst + 1], extra: true };
        return [again, { ...again, title: `Bar ${worst + 1} again` }];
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
  const timer = after(8000, () => stage.light(lights));
  life.atEnd(() => clearTimeout(timer));
  stage.wants = { kind: "keys", keys, together: true };
  try {
    await life.promise<void>((done) => life.onDown(({ midi }) => {
      if (keys.includes(midi)) stage.keyboard.mark(midi, true);
      else { stage.keyboard.mark(midi, false); stage.tell(explain(midi, keys.filter((key) => !input.held.has(key))), "wrong"); stage.light(lights); }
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
  stage.wants = { kind: "keys", keys, together: true };
  try {
    await life.promise<void>((done) => life.onDown(({ midi }) => {
      if (!pitches.includes(midi % 12)) { stage.keyboard.mark(midi, false); stage.tell(`${pretty(letterOf(midi))} doesn't belong to it.`, "wrong"); if (++slips > 1) light(); }
      const held = new Set([...input.held.keys()].map((key) => key % 12));
      if (held.size === pitches.length && pitches.every((pitch) => held.has(pitch))) done();
    }));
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
  const good = all.filter((keys) => keys.every((key) => key <= 108));
  stage.menuKey(good.every((keys) => !keys.includes(FIRST)));
  stage.keyboard.names(step.help ? "all" : "none");
  const show = () => stage.light(good.flatMap((keys, at): (Light | number)[] => (found.has(at) ? keys.map((midi) => ({ midi, label: "✓" })) : step.help ? keys : [])));
  const robot = () => { const next = good.findIndex((_, at) => !found.has(at)); stage.wants = { kind: "keys", keys: good[next] ?? [], together: true }; };
  show(); robot();
  stage.count(0, step.count);
  const timer = after(20000, () => { stage.light(good.flat()); });
  scope.atEnd(() => clearTimeout(timer));
  await scope.promise<void>((done) => scope.onDown(({ midi }) => {
    const at = good.findIndex((keys) => keys.includes(midi));
    if (at < 0) {
      stage.keyboard.mark(midi, false);
      stage.tell(step.group ? (isBlack(midi) ? `That is a group of ${step.group === 2 ? 3 : 2}.` : "Only the black keys this time.") : explain(midi, good.flat()), "wrong");
      return;
    }
    if (found.has(at)) { stage.tell("You had that one. Find another."); return; }
    if (!good[at].every((key) => input.held.has(key))) { stage.keyboard.mark(midi, true); if (step.group) stage.tell(`Press all ${step.group} at once.`); return; }
    for (const key of good[at]) stage.keyboard.mark(key, true);
    found.add(at);
    stage.tell(yes(), "good");
    stage.count(found.size, step.count);
    show();
    if (found.size >= step.count) done(); else robot();
  }));
  clearTimeout(timer);
  await scope.wait(700);
}

async function beat(step: Extract<Step, { do: "beat" }>, scope: Scope): Promise<More> {
  const score = musicOf(step.music);
  const hands = step.hands ?? handsOf(score);
  const speed = step.speed ?? 0.7;
  const from = step.bars ? step.bars[0] - 1 : 0;
  const to = step.bars ? step.bars[1] - 1 : score.bars.length - 1;
  const outcome = await beatMode(scope, { score, hands, from, to, speed, help: step.help, anyKey: step.anyKey, names: step.names, fingers: true, view: step.view });
  const { title, text } = review(outcome);
  if (score.id !== "lesson" && hands === handsOf(score) && from === 0 && to === score.bars.length - 1) {
    const best = progress.songs[score.id];
    if (!best || outcome.share * speed >= best.right * best.speed) progress.songs[score.id] = { at: Date.now(), speed, right: outcome.share };
    save();
  }
  const good = outcome.share >= 0.8;
  stage.menuKey(false);
  stage.say(title, text);
  if (good) sound.done();
  const slower = Math.max(0.3, Math.round((speed - 0.15) * 20) / 20);
  const choices = [
    { label: "Slower", about: `${Math.round(slower * 100)}%`, main: outcome.share < 0.55 },
    { label: "Again", about: `${Math.round(speed * 100)}%`, main: !good && outcome.share >= 0.55 },
    { label: "Go on", main: good },
  ];
  const chosen = await stage.choose(scope, choices);
  if (chosen === 2) return;
  return [{ ...step, speed: chosen === 0 ? slower : speed }];
}

async function force(step: Extract<Step, { do: "force" }>, scope: Scope) {
  const pointer = el("i");
  const meter = el("div", { class: "meter" }, el("span", {}, "soft"), el("div", {}, pointer), el("span", {}, "loud"));
  const word = el("div", { class: "letter-card small" });
  stage.show("big", el("div", { class: "force" }, word, meter));
  const usual: number[] = [];
  const press = (check: (velocity: number) => string, robot: number) => {
    stage.wants = { kind: "keys", keys: [60], together: false, velocity: robot };
    const life = scope.child();
    return life.promise<number>((done) => life.onDown(({ velocity, midi }) => {
      pointer.style.left = `${velocity * 100}%`;
      const problem = check(velocity);
      if (problem) { stage.tell(problem, "wrong"); return; }
      stage.keyboard.mark(midi, true);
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
  let at = 0;
  let before: { midi: number; down: number; up: number } | null = null;
  const show = () => {
    stage.count(at, notes.length);
    stage.light(notes[at] ? [{ midi: notes[at].midi, finger: notes[at].finger }] : []);
    stage.wants = { kind: "keys", keys: notes[at] ? [notes[at].midi] : [], together: false, short: !joined, smooth: joined };
  };
  const again = (why: string) => { stage.tell(why, "wrong"); at = 0; before = null; show(); };
  show();
  await scope.promise<void>((done) => {
    scope.onUp(({ midi, time }) => {
      if (before?.midi === midi) {
        before.up = time;
        if (!joined && time - before.down > 260) { again("Too long. Let go at once, as if the key were hot."); return; }
      }
      if (at >= notes.length && input.held.size === 0) done();
    });
    scope.onDown(({ midi, time }) => {
      if (at >= notes.length) return;
      if (midi !== notes[at].midi) { stage.keyboard.mark(midi, false); stage.tell(explain(midi, [notes[at].midi]), "wrong"); return; }
      if (joined && before && before.up && time - before.up > 90) { stage.keyboard.mark(midi, false); again("There was a gap. Hold each key until the next one is down."); return; }
      before = { midi, down: time, up: 0 };
      stage.keyboard.mark(midi, true);
      at++;
      if (at === 2) stage.tell("");
      if (at < notes.length) show(); else { stage.count(at, notes.length); stage.light([]); stage.wants = { kind: "nothing" }; }
    });
  });
  stage.tell(yes(), "good");
  await scope.wait(600);
}

async function pedal(step: Extract<Step, { do: "pedal" }>, scope: Scope) {
  const big = el("div", { class: "letter-card small" });
  stage.show("big", big);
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
  const steps: Step[] = [{ do: "listen", title: music.title, text: intro ?? "Listen first. Watch where the notes are.", music, bars: [1, Math.min(music.bars.length, 16)] }];
  for (const [i, bars] of sections.entries()) {
    const named = sections.length > 1 ? `Part ${i + 1} of ${sections.length}` : "Slowly";
    if (all === "b") {
      steps.push(
        { do: "play", title: `${named}: right hand`, text: "Take your time. The next note waits for you.", music, hands: "r", bars },
        { do: "play", title: `${named}: left hand`, text: "The same bars, now the left hand.", music, hands: "l", bars },
        { do: "play", title: `${named}: both hands`, text: "Notes above each other are pressed together.", music, bars },
      );
    } else steps.push({ do: "play", title: named, text: "Take your time. The next note waits for you.", music, bars });
  }
  if (sections.length > 1) steps.push({ do: "play", title: "All of it", text: "From the first bar to the last, without a hurry.", music });
  for (const speed of speeds) steps.push({ do: "beat", title: speed === speeds[0] ? "With the beat" : "A little faster", text: `${Math.round(speed * 100)}% of full speed. If you miss a note, go on.`, music, speed });
  return steps;
}

export { nameOf };
