/** The kinds of things a lesson is made of, and how each one runs. A step ends when it is done right, never by a mistake. */
import { place, placeAt } from "./hands.ts";
import { readingPlaces, saw } from "./place.ts";
import { handAt, moveTo, type Fingers } from "./hand.ts";
import { effort } from "./effort.ts";
import { chordOf } from "./chords.ts";
import { keepFirst } from "./firsts.ts";
import { asGood } from "./stars.ts";
import { handsOf, learn } from "./learn.ts";
import { el } from "./dom.ts";
import { input } from "./input.ts";
import { FIRST, LAST, type Light } from "./keyboard.ts";
import { beatMode, brief, explain, explained, hearBoth, jam, listen, review, waitMode, type Help, type Outcome } from "./practice.ts";
import { slowestFor, Deck, isSlow, learned, notice, paced, patience, ran, took } from "./adapt.ts";
import { chance, neediest, outlook, speedFor, timesNeeded, twin } from "./mind.ts";
import { after, now } from "./clock.ts";
import { count, levelOf } from "./rating.ts";
import { fixBars } from "./fix.ts";
import { pictureOf, type Picture } from "./pictures.ts";
import { hardest, isGood, showResult } from "./result.ts";
import { barName, isBlack, letterOf, midiOf, nameOf, namesIn, type Names, pick, pretty, read, type Hand, type Hands, type Score } from "./score.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { choicesAloud, stage } from "./stage.ts";
import { runsNeeded, type Round } from "./rounds.ts";
import { cardOf, lineOf, onBass, placeOf, type Moves, type Sorting } from "./cards.ts";
import { voice } from "./voice.ts";
import { isNew, knew, progress, save, saveSettings, settings } from "./store.ts";

/** Music can be a song's Score, or a few bars written down right in the lesson. */
export type Music = Score | { right?: string | string[]; left?: string | string[]; time?: [number, number]; key?: string; bpm?: number; chords?: string; pedal?: boolean; dynamics?: string; phrases?: string; marks?: Record<number, string[]>; order?: string };

/** Low keys are always the first answer. Whoever knows that only hears the answers. */
const answersAloud = (answers: string[]) => {
  // Three rows of letters would run into each other.
  if (answers.some((one) => one.includes(","))) return answers.map((one, i) => `${["First", "Second", "Third", "Fourth"][i]}: ${one}.`).join(" ");
  const all = choicesAloud(answers); return !all || isNew() ? all : `${answers.slice(0, -1).join(", ")}, or ${answers.at(-1)}?`; };
interface Said { title: string; text?: string; /** What the hands should do, said out loud the first time. */ heed?: string; /** Which time this is. */ round?: Round; /** Only a last look, so once is enough. */ once?: boolean; /** The question at the end of a lesson: do you know it now? The number says which try this is. */ check?: number; /** The lesson that this check is about, when it comes back on a later day. */ from?: string }
/** Whether the step that just ended went well, without help. "instead" is the first wrong key. */
export const went: { well: boolean; instead: number | null; /** Cards that were wrong or needed help. */ missed: string[]; /** What is asked right now: a note, a letter, a chord, or a key. */ asked: string | null; /** How fast the last piece with the beat really was. */ speed: number } = { well: true, instead: null, missed: [], asked: null, speed: 0 };
/** Where an exercise with several questions is, so that a pause doesn't start it over. */
let going: { deck?: Deck; well?: number; asked?: number; phrase?: number } = {}, goesOn = false;
/** The next step is the same one, after a pause. */
export const goOn = () => { goesOn = true; };
/** When the last right key went down. */
let answered = -Infinity;
/** A check is passed with 9 of 10 right. One slip in 6 cards is fine, too, because everybody slips. In a shorter one everything has to be right. */
const passed = (asked: number) => went.missed.length <= Math.max(asked >= 6 && effort().forgives <= 10 ? 1 : 0, Math.floor(asked / effort().forgives));
/** Cards of one kind: what to ask, how often, and in which order depends on what you know. */
function deckOf(kind: string, pool: string[], step: { once?: boolean; check?: number; count: number; times?: number }, most: number): Deck {
  if (going.deck) return going.deck;
  const { mind } = progress;
  const name = (item: string) => `${kind}:${item}`;
  const sure = (item: string) => chance(mind, [kind], name(item));
  return going.deck = new Deck(neediest(mind, pool.map(name), () => [kind]).map((item) => item.slice(kind.length + 1)).slice(0, step.once && !step.check ? Math.max(3, step.count) : undefined),
    // What is new has to go well as often as the lesson says. What you know for sure needs less.
    (item) => { const needed = timesNeeded(mind, name(item), [kind]); return step.check ? (pool.length > 8 ? 1 : 2) : step.once ? 1 : step.times && needed > 1 ? Math.max(step.times, needed) : step.times ? 2 : needed; },
    step.check ? pool.length * 3 : step.once ? step.count + 2 : most, sure,
    (item) => twin(mind, name(item))?.slice(kind.length + 1) ?? null);
}
export type Step =
  /** Something to know. Any key goes on. */
  | (Said & { do: "say"; light?: (number | string | Light)[]; /** Black keys whose names come in a later lesson. */ nameless?: boolean; sheet?: Music; names?: boolean; fingers?: boolean; /** Without the time signature. */ plain?: boolean; /** A drawing of the body or the hands. */ picture?: Picture; play?: Music; button?: string })
  /** Press these keys, one after the other, or all at once. */
  | (Said & { do: "press"; keys: string; hand?: Hand; /** So many keys are for the left hand, and the rest for the right. */ split?: number; together?: boolean; dark?: boolean; velocity?: number; /** What to play from memory, in words. Without it the letters are listed, and here they would be the answer. */ ask?: string })
  /** Find every key with this letter, or groups of black keys. */
  | (Said & { do: "find"; letter?: string; group?: 2 | 3; count: number; help?: boolean })
  /** The lowest and the highest key. */
  | (Said & { do: "ends"; end: "low" | "high" })
  /** A letter is shown, you press it anywhere. */
  | (Said & { do: "letters"; pool: string; count: number; help?: boolean })
  /** A note on the sheet is shown, you press exactly that key. */
  | (Said & { do: "notes"; pool: string; count: number; key?: string; /** How often each one has to be right. */ times?: number })
  /** Two or three kinds, and you say which one it is. */
  | (Said & { do: "sort"; kind: Sorting; answers: string[]; count: number })
  /** Short lines that are new each time, so they are read and not remembered. */
  | (Said & { do: "lines"; pool: string; moves: Moves; count: number; names?: "first"; hand?: Hand })
  /** A chord is named, you hold it, in any order of its keys. */
  | (Said & { do: "chords"; pool: string; count: number; help?: boolean; /** Which keys light up, if not the plain order: { F: "C3/5 F3/2 A3/1" }. */ shapes?: Record<string, string> })
  /** OddKeys plays a few notes, you play them back. */
  | (Said & { do: "echo"; phrases: string[]; lit?: boolean })
  /** A question. The answers lie on the piano. */
  | (Said & { do: "ask"; answers: string[]; right: number; why: string; play?: Music; sheet?: Music; /** Goes on by itself. */ quick?: boolean; /** The same question with another answer. One of both comes, so that nobody can learn the answers by heart. */ other?: { right: number; why: string; play: Music } })
  | (Said & { do: "listen"; music: Music; hands?: Hands; bars?: [number, number]; speed?: number; view?: "sheet" | "falling" | "both" })
  /** Play it, and OddKeys waits for you. */
  | (Said & { do: "play"; music: Music; hands?: Hands; bars?: [number, number]; help?: Help; names?: boolean; view?: "sheet" | "falling" | "both"; extra?: boolean; balance?: boolean; lead?: boolean })
  /** Make something up, while OddKeys accompanies. */
  | (Said & { do: "jam"; music: Music; keys: string })
  /** Play it with the beat. */
  | (Said & { do: "beat"; music: Music; hands?: Hands; bars?: [number, number]; speed?: number; help?: Help; anyKey?: boolean; names?: boolean; view?: "sheet" | "falling" | "both"; balance?: boolean; exact?: boolean; /** This run is a try at a higher speed. If it goes wrong, it goes on from this speed, and nothing is lost. */ safe?: number; /** How often you did this one already. */ tries?: number; /** And how often it went well. */ goods?: number })
  /** A few bars again and again, faster as soon as they go well. */
  | (Said & { do: "fix"; music: Music; hands?: Hands; bars: [number, number]; speed: number; goal: number; view?: "sheet" | "falling" | "both" })
  /** Soft and loud. */
  | (Said & { do: "force"; pattern: string })
  /** Long and joined, or short. */
  | (Said & { do: "touch"; how: "joined" | "short"; keys: string; hand?: Hand })
  /** Hold chords with the pedal. */
  | (Said & { do: "pedal"; /** Keys, with or without fingers: "C4/1 E4/3 G4/5". */ chords: string[]; hand?: Hand; /** So many keys are for the left hand, and the rest for the right. */ split?: number })
  /** Several steps that teach a whole song. */
  | { do: "learn"; music: Score; parts?: [number, number][]; speeds?: number[]; intro?: string };

const words = (text: string) => text.trim().split(/\s+/);
/** A key by its number, its name, or its name and finger: "Eb4/2". */
const keyOf = (one: number | string | Light): number | Light => { if (typeof one !== "string") return one; const [name, finger] = one.split("/"); return finger ? { midi: midiOf(name), finger: Number(finger) } : midiOf(name); };

export function musicOf(music: Music): Score {
  if ("bars" in music) return music;
  return read({ id: "lesson", title: "", by: "", bpm: music.bpm ?? 80, ...music });
}

// Not "Right.", because right is also a side of the piano.
const praise = ["Yes.", "Correct.", "That's it.", "Got it."];
let praised = 0;
const yes = () => praise[praised++ % praise.length];

/** Between two cards: first the keys go up, and after a mistake there is a moment to look at what was right. */
async function breathe(scope: Scope, well: boolean) {
  await scope.wait((well ? 480 : 900) * settings.pace);
  for (let i = 0; i < 20 && input.held.size; i++) await scope.wait(80);
}

/** Waits until exactly the right thing was pressed. The first mistake only sounds wrong, the second is told, and after the third the answer lights up. The same when nothing happens for a while. */
export async function untilRight(scope: Scope, wanted: { ok: (midi: number) => boolean; light: () => (Light | number)[]; robot: number[]; near: number[]; help?: boolean; flat?: Names; /** What to press, said out loud. Left out when finding it is the exercise. */ aloud?: string; /** For playing by ear: plays it again. Then a wrong key says which way to go. */ again?: () => void }): Promise<boolean> {
  const life = scope.child();
  // The lowest key only opens the menu when it isn't asked for itself.
  stage.menuKey(!wanted.ok(settings.low));
  let slips = 0;
  let slipAt = -Infinity;
  let hinted = false;
  went.instead = null;
  const light = () => stage.light(wanted.light());
  stage.light([]);
  if (wanted.help) light();
  const letter = pretty(letterOf(wanted.near[0], wanted.flat));
  if (wanted.aloud) voice.next(wanted.aloud, 80);
  // Time to think starts when the teacher is done talking.
  void voice.ready().then(() => {
    if (life.ended) return;
    const show = () => { hinted = !wanted.help; light(); voice.next(letter); };
    // Somebody who searches by ear hears it once more before the key lights up.
    const timer = after(patience() + 1500, () => { if (!wanted.again) { show(); return; } wanted.again(); const later = after(patience() + 6000, show); life.atEnd(() => clearTimeout(later)); });
    life.atEnd(() => clearTimeout(timer));
  });
  stage.wants = { kind: "keys", keys: wanted.robot, together: false };
  try {
    await life.promise<void>((done) => life.onDown(({ midi, velocity, time }) => {
      // A finger that brushes the neighbor in the same moment didn't mean the next key.
      if (time - answered < 50) return;
      if (wanted.again) sound.quiet();
      if (wanted.ok(midi)) {
        // The same when the neighbor comes a moment before the right key.
        if (slips === 1 && time - slipAt < 50 && Math.abs(midi - went.instead!) <= 2) { slips = 0; went.instead = null; stage.tell(""); }
        answered = time; voice.quiet(); stage.mark(midi, true); done(); return;
      }
      if (velocity < 0.1) return;
      if (wanted.again && midi === settings.high) { stage.tell(""); wanted.again(); return; }
      slips++;
      slipAt = time;
      went.instead ??= midi;
      stage.mark(midi, false);
      if (wanted.again) {
        const higher = midi < wanted.near[0];
        stage.tell(higher ? "Go higher, to the right." : "Go lower, to the left.", "wrong", higher ? "Higher." : "Lower.");
        if (slips === 2) wanted.again();
        if (slips > 2) light();
        return;
      }
      stage.tell(explain(midi, wanted.near, wanted.flat), "wrong", slips === 2 || !settings.sounds ? brief(midi, wanted.near, true, wanted.flat) : "");
      if (slips > 2) light();
    }));
  } finally { life.end(); stage.wants = { kind: "nothing" }; }
  stage.light([]);
  if (slips || hinted) went.well = false;
  return slips === 0 && !hinted;
}

/** Steps that a step adds after itself, for example a bar that needs another look. */
export type More = Step[] | void;

/** The hand that played last. Who looks at the keys has to hear when it changes. */
let lastHand: Hands | null = null;
/** Which hand a step is for. Only steps where the hand is clear. */
const handOf = (step: Step): Hands | null => (step.do === "lines" ? step.hand ?? "r" : step.do === "play" || step.do === "fix" || step.do === "beat" && !step.anyKey ? step.hands ?? handsOf(musicOf(step.music)) : null);
/** Another hand than before is named first, unless the words say it already. */
function handFirst(step: Exclude<Step, { do: "learn" }>, said: string): string {
  const hand = handOf(step), name = hand === "l" ? "Left hand" : hand === "r" ? "Right hand" : "Both hands";
  return !said || !hand || !lastHand || hand === lastHand || new RegExp(name, "i").test(`${said} ${step.title}`) ? said : `${name}. ${said}`;
}
const measured = () => !!touchOf && Date.now() - touchOf.at <= 600_000;
/** What the teacher says at the start of a step. Explanations are read out, but during an exercise you look at your hands and only need the next key. */
function aloud(step: Exclude<Step, { do: "learn" }>): string {
  const full = [step.title, step.text].filter(Boolean).map((one) => (/[.?!]$/.test(one!) ? one : `${one}.`)).join(" ");
  // From memory means from memory: the letters are said once at the start, and then only if you are stuck.
  const left = step.do !== "press" ? "" : step.hand === "l" && !/left hand/i.test(step.ask ?? "") ? "Left hand. " : step.hand === "r" && lastHand && lastHand !== "r" && !/right hand/i.test(step.ask ?? "") ? "Right hand. " : "";
  if (step.do === "press" && step.ask && (step.check || fromMemory(step))) return `${left}${step.ask}`;
  if (step.do === "press" && fromMemory(step)) { const all = lettersOf(step.keys); return `${left}${step.title === "Before you go" ? "Before you go, from memory" : "From memory"}${all.length < 9 ? `: ${all.join(", ")}` : ""}.`; }
  if (step.check) return step.check > 1 ? "Now the check again." : full;
  if (step.round) return step.do === "press" || step.do === "play" || step.do === "echo" ? "Again." : step.do === "find" && step.text?.includes("lights") ? "Again, without lights." : "Once more.";
  // The result before it already said what comes now, and then come the clicks.
  if (step.do === "beat" && step.tries) return "";
  switch (step.do) {
    case "press": return step.heed ? (/left|right/i.test(step.heed) ? step.heed : left + step.heed) : left.trim();
    case "letters": return "";
    case "find": return step.group ? `Groups of ${step.group}.` : `Find ${step.count} ${step.letter}s.`;
    // Low keys are the first answer, high keys the last one.
    case "ask": return step.heed ?? `${full} ${answersAloud(step.answers)}`;
    case "echo": return step.heed ?? full;
    // First comes how you normally press, and only then what to do.
    case "force": return measured() ? full : "";
    case "say": return step.heed ?? full;
    case "ends": case "listen": case "jam": case "touch": case "pedal": case "lines": return full;
    case "sort": return /low key/.test(full) ? full : `${full} ${answersAloud(step.answers)}`;
    default: return step.heed ?? `${step.title}.${step.do === "beat" && step.anyKey ? " Use any one key." : ""}`;
  }
}

/** Every key that a finger lies on. */
const onKeys = (hands: Fingers[]) => [...new Set(hands)].flat().filter((midi): midi is number => midi !== null && midi >= FIRST && midi <= LAST);
const lettersOf = (keys: string) => words(keys).map((key) => pretty(key.split("/")[0]));
/** The names that are written there, also C flat or E sharp for a white key. */
const namesOf = (keys: string): Names => namesIn(words(keys).map((key) => { const [name] = key.split("/"); return { name, midi: midiOf(name) }; }), /[A-G]b/.test(keys));
/** The letters stay for the second round and go for the third. */
const fromMemory = (step: Extract<Step, { do: "press" }>) => !!step.dark && (!!step.once || (step.round?.at ?? 0) > 1 || !!step.ask && (!step.round || !!step.round.dark));

/** How likely a step goes well without help, as far as the keys in it tell. */
export function forecast(step: Step): number {
  const { mind } = progress;
  if (mind.seen < 40) return 0.7;
  const score = step.do === "press" && !step.together ? musicOf({ [step.hand === "l" ? "left" : "right"]: `${words(step.keys)[0].split("/")[0]}q${words(step.keys).slice(1).map((key) => ` ${key}`).join("")}`, time: [words(step.keys).length, 4] } as Music) : step.do === "play" ? musicOf(step.music) : null;
  if (!score) return 0.7;
  const bars = step.do === "play" ? step.bars : undefined;
  return outlook(mind, pick(score, (step.do === "play" ? step.hands : undefined) ?? handsOf(score), bars ? bars[0] - 1 : 0, bars ? bars[1] - 1 : score.bars.length - 1));
}

/** The microphone can't hear when a key comes up, or the pedal. Then you still learn it, and listen for yourself. */
function byEar(step: Step): Step {
  if (step.do === "touch") return { do: "press", keys: step.keys, hand: step.hand ?? "r", title: step.title, text: `${step.text ?? ""} The microphone can't hear when you let go, so listen for it yourself.`.trim() };
  if (step.do === "pedal") return { do: "play", music: { right: step.chords.map((chord) => `${words(chord).map((key) => key.split("/")[0]).join("+")}w`).join("|"), pedal: true }, title: step.title, text: `${step.text ?? ""} The microphone can't hear the pedal, so listen for it yourself.`.trim(), view: "sheet" };
  return step;
}

/** Somebody who only looks around has a mouse, and no pedal. */
function byMouse(step: Step): Step {
  if (step.do === "pedal") return { ...byEar(step), text: "The pedal needs a real piano. Here you play only the chords." } as Step;
  if (step.do === "say" && step.text?.startsWith("You don't need a mouse here.")) return { ...step, title: "Try OddKeys without a piano", text: "Click the keys on the screen, or use the letters A to L. When you see a button above the keys, click it.", button: "Click any key to go on" };
  return step;
}

export async function run(given: Step, scope: Scope): Promise<More> {
  const step = input.listening ? byEar(given) : !input.piano && settings.way === "none" ? byMouse(given) : given;
  stage.clear();
  const { music, bars } = step as { music?: Music; bars?: [number, number] };
  // A break before the first note must not go on from a bar of the step before.
  stage.bar = bars ? bars[0] - 1 : 0;
  // Reading at sight is about finding the place yourself.
  let placed = false;
  if ((step.do === "play" || step.do === "beat" && !step.anyKey || step.do === "fix") && music && !step.check && !/yourself/i.test(step.text ?? "")) {
    const score = musicOf(music);
    if (await place(scope, score, step.hands ?? handsOf(score), bars ? bars[0] - 1 : 0, bars ? bars[1] - 1 : score.bars.length - 1)) { stage.clear(); placed = true; }
  }
  if ((step.do === "lines" || step.do === "notes") && !step.check && await placeAt(scope, readingPlaces(words(step.pool), step.do === "lines" ? step.hand ?? "r" : undefined))) { stage.clear(); placed = true; }
  went.well = true;
  went.speed = 0;
  // After a pause it goes on where it was, and what was wrong before still counts.
  if (goesOn) went.well = !went.missed.length; else { went.missed = []; going = {}; }
  goesOn = false;
  went.asked = null;
  if (step.do === "learn") return learn(step.music, step);
  stage.say(step.title, step.text, placed ? aloud(step) : handFirst(step, aloud(step)));
  if (step.do === "press") lastHand = step.split ? "b" : step.hand ?? lastHand;
  else if (step.do === "touch" || step.do === "lines") lastHand = step.hand ?? "r";
  else if (step.do === "play" || step.do === "fix" || step.do === "beat" && !step.anyKey) lastHand = step.hands ?? handsOf(musicOf(step.music));
  stage.menuKey(true);

  switch (step.do) {
    case "say": {
      if (step.light) {
        const lights = step.light.map(keyOf).map((one) => (typeof one === "number" ? { midi: one } : one) as Light);
        const flat = !step.nameless && step.light.some((one) => typeof one === "string" && /^[A-G]b/.test(one)) || step.title.includes("♭"), side = lights[0].hand ?? "r", [hand] = lights.length > 2 && !step.sheet && !step.picture ? handAt(lights, side) : [];
        if (!step.sheet) stage.zoom([...lights.map(({ midi }) => midi), ...onKeys(hand ? [hand] : [])], flat, undefined, !!hand);
        if (flat) stage.keyboard.names(settings.letters ? "all" : "c", true);
        if (step.nameless) stage.closeup.nameless = true;
        stage.light(lights);
        if (hand) stage.closeup.hold(hand, side, lights.map(({ finger }) => finger!));
      }
      if (step.sheet) { stage.show("sheet"); const score = musicOf(step.sheet); stage.sheet.draw(score, { hands: handsOf(score), names: step.names, fingers: step.fingers, ...explained(), ...(step.plain ? { time: false } : {}) }); stage.sheet.still(); }
      if (step.picture) stage.show("own", pictureOf(step.picture));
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
      const lights = parts.map(([name, finger], i) => ({ midi: midiOf(name), hand: step.split ? (i < step.split ? "l" as const : "r" as const) : step.hand, finger: finger ? Number(finger) : undefined }));
      // Two keys with both hands: the lower one is for the left.
      const pair = step.together && !step.hand && lights.length === 2 && lights.every(({ finger }) => finger) && lights[0].midi < lights[1].midi;
      if (pair) { lights[0].hand = "l"; lights[1].hand = "r"; }
      const two = pair ? lights.map((one) => handAt([one], one.hand!)[0]) : [];
      const alone = fromMemory(step), hands = alone ? [] : step.split ? [...handAt(lights.slice(0, step.split), "l"), ...handAt(lights.slice(step.split), "r")] : step.hand ? handAt(lights, step.hand) : [];
      stage.zoom([...lights.map(({ midi }) => midi), ...onKeys([...hands, ...two])], namesOf(step.keys), undefined, hands.length + two.length > 0);
      if (!alone) two.forEach((fingers, i) => stage.closeup.hold(fingers, i ? "r" : "l"));
      if (alone) stage.bare();
      if (hands.length) for (const at of step.split ? [0, step.split] : [0]) { const side = lights[at].hand!; stage.closeup.hold(hands[at], side); saw([{ side, fingers: hands[lights.findLastIndex(({ hand }) => hand === side)], first: [], key: 0 }]); }
      if (step.together) { await holdAll(scope, lights, step.dark, namesOf(step.keys)); return; }
      let missed = 0;
      for (const [i, light] of lights.entries()) {
        stage.count(i, lights.length);
        went.asked = parts[i].join("/");
        const moves = i > 0 && light.hand === lights[i - 1].hand && hands[i] !== hands[i - 1];
        if (hands.length) stage.closeup.hold(hands[i], light.hand);
        if (moves && !step.dark) stage.tell(moveTo(lights[i - 1], light, light.hand!, pretty(parts[i][0]), /under|over/.test(`${step.heed} ${step.text}`) || (lights.length > 3 && !/\b(?:lift|move)\b/i.test(`${step.title} ${step.heed} ${step.text}`)) ? 5 : 2));
        if (!await untilRight(scope, { ok: (midi) => midi === light.midi, light: () => [light], robot: [light.midi], near: [light.midi], help: !step.dark, flat: namesOf(step.keys), aloud: alone ? undefined : `${pretty(parts[i][0])}${(i === 0 || moves) && light.finger ? `, finger ${light.finger}` : ""}` })) missed++;
        // The next one must not stand beside the answer to the last one.
        stage.tell("");
      }
      // One slip in a long row is not a reason to do all of it again.
      went.well = missed <= (lights.length >= 7 ? 1 : 0);
      stage.count(lights.length, lights.length);
      await scope.wait(350);
      return;
    }
    case "ends": {
      const low = step.end === "low";
      const key = low ? FIRST : LAST;
      stage.menuKey(false);
      stage.light([key]);
      // The microphone hears the last keys badly, and any key near the end will do.
      stage.wants = { kind: "keys", keys: [input.listening ? (low ? 33 : 96) : key], together: false };
      const timer = input.listening ? after(8000, () => { stage.light([low ? 33 : 96]); const text = `I can't hear the last keys. Press one a little further ${low ? "right" : "left"}.`; stage.tell(text); voice.say(text); }) : 0;
      scope.atEnd(() => clearTimeout(timer));
      let before = 0, enough = 0;
      await scope.promise<void>((done) => {
        // Nobody gets stuck because of a microphone. You have found the key, even if it wasn't heard.
        if (input.listening) { enough = after(20000, () => { voice.say("I didn't hear it, but that's fine."); done(); }); scope.atEnd(() => clearTimeout(enough)); }
        scope.onDown(({ midi }) => {
          // Not every piano has 88 keys. Whoever insists has reached the end of theirs.
          if (input.listening ? (low ? midi <= 48 : midi >= 72) : midi === key || (midi === before && (low ? midi <= 48 : midi >= 72))) { if (!input.listening) { settings[step.end] = midi; saveSettings(); } stage.mark(midi, true); done(); return; }
          before = midi;
          stage.tell(low ? "Go further left. If that was your last key, press it again." : "Go further right. If that was your last key, press it again.");
        });
      });
      clearTimeout(timer);
      clearTimeout(enough);
      await scope.wait(500);
      return;
    }
    case "find": return void (await find(step, scope));
    case "letters": {
      const pool = words(step.pool);
      const big = el("div", { class: "letter-card" });
      stage.show("big", big);
      const deck = deckOf("letter", pool, step, Math.max(step.count, Math.min(24, pool.length * 3 + 3)));
      for (let letter = deck.next(); letter; letter = deck.next()) {
        stage.count(deck.asked - 1, deck.asked + deck.left);
        const asked = now();
        went.asked = letter;
        big.textContent = pretty(`${letter}4`);
        const pitch = midiOf(`${letter}4`) % 12;
        const flat = letter.includes("b");
        stage.keyboard.names("none", flat);
        const every = Array.from({ length: 88 }, (_, at) => FIRST + at).filter((midi) => midi % 12 === pitch && midi >= settings.low && midi <= settings.high);
        stage.menuKey(!every.includes(settings.low));
        const well = await untilRight(scope, { ok: (midi) => midi % 12 === pitch, light: () => every, robot: [60 + pitch], near: every, help: step.help, flat, aloud: pretty(letter) });
        deck.answer(letter, well);
        if (!well) went.missed.push(letter);
        if (!step.help) notice(letter.length > 1 ? ["letter", "black"] : ["letter"], well, { item: `letter:${letter}`, instead: went.instead === null ? undefined : `letter:${letterOf(went.instead, flat)}`, slow: isSlow(now() - asked) });
        stage.tell(yes(), "good");
        await breathe(scope, well);
        stage.tell("");
      }
      if (step.check) went.well = passed(deck.asked);
      return;
    }
    case "notes": {
      stage.show("sheet");
      stage.keyboard.names("c");
      const pool = words(step.pool);
      const deck = deckOf("note", pool, step, Math.max(step.count, step.times ? pool.length * step.times * 2 : Math.min(24, pool.length * 3 + 3)));
      for (let name = deck.next(); name; name = deck.next()) {
        stage.count(deck.asked - 1, deck.asked + deck.left);
        const asked = now();
        went.asked = name;
        const midi = midiOf(name);
        const hand: Hand = onBass(name, step) ? "l" : "r";
        const score = read({ id: "note", title: "one note", by: "", bpm: 60, [hand === "r" ? "right" : "left"]: `${name}w` });
        stage.sheet.draw(score, { hands: hand, time: false });
        stage.sheet.still();
        const well = await untilRight(scope, { ok: (played) => played === midi, light: () => [midi], robot: [midi], near: [midi], flat: /^[A-G]b/.test(name) });
        const ms = now() - asked;
        deck.answer(name, well);
        if (well) took(ms);
        learned("reading", well ? 1 : 0);
        knew(name, well);
        notice(["note"], well, { item: `note:${name}`, instead: went.instead === null ? undefined : `note:${nameOf(went.instead)}`, slow: isSlow(ms) });
        stage.sheet.mark(0, "good");
        // After a miss it says where the note sits, so that you know how to find it next time.
        const where = !well && placeOf(name, step);
        if (!well) went.missed.push(name);
        stage.tell(where ? `${pretty(name)} is ${where}.` : `${yes()} ${pretty(name)}.`, "good");
        if (where) await scope.wait(900 * settings.pace);
        await breathe(scope, well);
        stage.tell("");
      }
      if (step.check) went.well = passed(deck.asked);
      save();
      return;
    }
    case "sort": {
      stage.show("sheet");
      let { well = 0, asked = 0 } = going, row = 0, last = -1;
      while (well < step.count && asked < step.count * 2) {
        let card = cardOf(step.kind);
        while (card.right === last && row >= 2) card = cardOf(step.kind);
        row = card.right === last ? row + 1 : 1;
        last = card.right;
        asked++;
        stage.count(well, step.count);
        const score = musicOf(card.sheet);
        stage.sheet.draw(score, { hands: handsOf(score), time: false });
        stage.sheet.still();
        let clean = true;
        for (;;) {
          const answer = stage.choose(scope, step.answers.map((label) => ({ label })));
          stage.wants = { kind: "choose", count: step.answers.length, main: card.right };
          if (await answer === card.right) break;
          clean = false;
          stage.tell(card.why, "wrong", "Not that one.");
        }
        if (clean) well++; else went.missed.push(step.kind);
        going = { well, asked };
        stage.tell(card.why, "good");
        await breathe(scope, clean);
        stage.tell("");
      }
      went.well = went.missed.length <= 1;
      return;
    }
    case "lines": {
      const seen = new Set<string>();
      let { well = 0, asked = 0 } = going;
      while (well < step.count && asked < step.count * 2) {
        const text = lineOf(words(step.pool), step.moves, seen, !!step.names);
        asked++;
        stage.count(well, step.count);
        const life = scope.child();
        let clean = false;
        try {
          const outcome = await waitMode(life, { score: musicOf({ [step.hand === "l" ? "left" : "right"]: text }), hands: step.hand ?? "r", help: "stuck", names: step.names, fingers: true, view: "read", plain: true });
          clean = outcome.share >= 0.99 && !outcome.hints;
        } finally { life.end(); }
        stage.light([]);
        if (clean) well++; else went.missed.push("line");
        going = { well, asked };
        stage.tell(clean ? yes() : "Good. Here is another one.", "good");
        await breathe(scope, clean);
        stage.tell("");
      }
      went.well = went.missed.length <= 1;
      save();
      return;
    }
    case "chords": {
      const big = el("div", { class: "letter-card" });
      const pool = words(step.pool);
      const deck = deckOf("chord", pool, step, Math.max(step.count, Math.min(14, pool.length * 2 + 3)));
      // The shape is only shown the first time.
      const shown = new Set<string>();
      for (let name = deck.next(); name; name = deck.next()) {
        stage.count(deck.asked - 1, deck.asked + deck.left);
        went.asked = name;
        stage.menuKey(!chordOf(name).includes(settings.low % 12));
        big.textContent = name.replace("#", "♯").replace(/^([A-G])b/, "$1♭");
        const pitches = chordOf(name);
        const base = midiOf(`${/^[A-G][#b]?/.exec(name)![0]}3`);
        const shape = step.shapes?.[name] ? words(step.shapes[name]).map((word) => word.split("/")) : null;
        const lights: Light[] = shape ? shape.map(([key, finger]) => ({ midi: midiOf(key), finger: Number(finger), hand: "l" })) : pitches.map((pitch) => ({ midi: base + ((pitch - (base % 12) + 12) % 12) }));
        const keys = lights.map(({ midi }) => midi);
        stage.keyboard.names("all", name.includes("b"));
        stage.zoom(keys, name.includes("b"), big);
        voice.next(name.replace("#", " sharp").replace(/^([A-G])b/, "$1 flat").replace(/maj7$/, " major 7").replace(/m(7?)$/, " minor $1").replace(/sus(\d)$/, " sus $1").trim());
        const well = await holdChord(scope, pitches, lights, step.help && !shown.has(name), /b/.test(name));
        if (!step.help || shown.has(name)) notice(["chord", ["chord:l", 0.5], ["chord:r", 0.5]], well, { item: `chord:${name}` });
        shown.add(name);
        deck.answer(name, well);
        if (!well) went.missed.push(name);
        stage.tell(yes(), "good");
        await breathe(scope, well);
        stage.tell("");
      }
      went.well = step.check ? passed(deck.asked) : !went.missed.length;
      return;
    }
    case "echo": {
      stage.zoom(step.phrases.flatMap(words).map(midiOf), step.phrases.some((one) => /[A-G]b/.test(one)));
      for (const [i, phrase] of step.phrases.entries()) {
        if (i < (going.phrase ?? 0)) continue;
        going.phrase = i;
        stage.count(i, step.phrases.length);
        const names = words(phrase);
        const gap = 600 * settings.pace;
        /** Plays it up to one note, while you may already try. */
        const play = (last: number, wait: number) => names.slice(0, last + 1).forEach((name, k) => sound.note(midiOf(name), gap * 0.9, 0.6, wait + k * gap));
        await scope.until(Promise.all([voice.ready(), sound.ready(names.map(midiOf))]));
        // Without a first note, finding the start would only be a guess.
        stage.tell(step.lit ? "Listen." : `Listen. It starts on ${pretty(letterOf(midiOf(names[0]), names[0].includes("b")))}.`);
        if (!step.lit) stage.light([midiOf(names[0])]);
        stage.wants = { kind: "nothing" };
        await scope.wait(500);
        for (const name of names) {
          sound.note(midiOf(name), gap * 0.9, 0.6);
          if (step.lit) stage.light([midiOf(name)]);
          await scope.wait(gap);
        }
        stage.light([]);
        stage.tell(i === 0 ? "Your turn. The highest key plays it again." : "Your turn.");
        for (const [at, name] of names.entries()) {
          const midi = midiOf(name);
          if (await untilRight(scope, { ok: (played) => played === midi, light: () => [midi], robot: [midi], near: [midi], again: () => play(at, 700) })) { if (at) stage.tell(""); }
        }
        stage.tell(yes(), "good");
        await scope.wait(600 * settings.pace);
      }
      stage.count(step.phrases.length, step.phrases.length);
      return;
    }
    case "ask": {
      const turned = !!step.other && Math.random() < 0.5, one = turned ? { ...step, ...step.other } : step;
      went.asked = turned ? "other" : "right";
      if (step.sheet) { stage.show("sheet"); const score = musicOf(step.sheet); stage.sheet.draw(score, { hands: handsOf(score) }); stage.sheet.still(); }
      const hear = (show = false) => {
        if (!one.play) return 0;
        const score = musicOf(one.play), tick = 60000 / score.bpm / 48;
        for (const note of score.notes) {
          sound.note(note.midi, note.ticks * tick, 0.55, note.start * tick);
          if (show) void scope.wait(note.start * tick).then(() => stage.light(score.notes.filter(({ start }) => start === note.start).map(({ midi }) => midi)), () => {});
        }
        return Math.max(...score.notes.map((note) => (note.start + note.ticks) * tick));
      };
      if (one.play) { await scope.until(Promise.all([voice.ready(), sound.ready(musicOf(one.play).notes.map((note) => note.midi))])); await scope.wait(500); hear(); }
      for (;;) {
        const answer = stage.choose(scope, step.answers.map((label) => ({ label })), { high: one.play && (() => { sound.quiet(); hear(); }) });
        stage.wants = { kind: "choose", count: step.answers.length, main: one.right };
        const chosen = await answer;
        const right = chosen === one.right;
        if (!right) went.well = false;
        sound.quiet();
        const praise = right ? `${yes()} ${one.why}` : "";
        stage.tell(right ? praise : "Not that one. Try again.", right ? "good" : "wrong", "Not that one.");
        if (right) voice.say(praise, 120);
        if (right) { if (step.quick) await Promise.all([scope.until(voice.ready()), scope.wait(1200 * settings.pace)]); else { await scope.wait(500); await stage.next(scope); } return; }
        await scope.until(voice.ready());
        await scope.wait(300);
        // Hearing it again while the keys light up connects the sound with the place. The other answer alone would teach nothing.
        if (one.play) {
          if (step.quick) stage.tell(one.why, "wrong", one.why);
          await scope.until(voice.ready());
          await scope.wait(hear(true) + 300);
          stage.light([]);
          if (step.quick) return;
        }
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
      const outcome = await waitMode(scope, { score, hands, from, to, help: step.help ?? "stuck", names: step.names, fingers: true, view: step.view, lead: step.lead });
      save();
      if (step.balance) { const said = balance(outcome); stage.tell(said.text, said.good ? "good" : ""); if (!said.good) voice.say(said.text); await scope.wait(1800); }
      went.well = outcome.notes - outcome.right <= Math.max(outcome.notes >= 6 ? 1 : 0, outcome.notes * 0.1) && outcome.hints <= Math.max(1, outcome.notes * 0.1);
      if (hands !== "b") learned(hands === "l" ? "left" : "right", outcome.share);
      // The bar that went wrong most gets another look, on its own.
      const [worst, slips] = [...outcome.bars].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
      if (slips >= 2 && !step.extra && to > from) {
        const again: Step = { ...step, title: `Only bar ${barName(score, worst)}`, text: "That one was tricky. Play it twice, slowly.", bars: [worst + 1, worst + 1], extra: true };
        return [again, { ...again, title: `Bar ${barName(score, worst)} again`, text: "Play it one more time." }];
      }
      return;
    }
    case "beat": return beat(step, scope);
    case "fix": {
      const score = musicOf(step.music);
      const reached = await fixBars(scope, { score, hands: step.hands ?? handsOf(score), from: step.bars[0] - 1, to: step.bars[1] - 1, speed: step.speed, goal: step.goal, runs: 8, fingers: true, view: step.view, inLesson: true });
      went.well = reached >= step.goal;
      return;
    }
    case "jam": {
      const keys = words(step.keys).map(midiOf);
      stage.zoom(keys, namesOf(step.keys));
      for (;;) {
        stage.tell("");
        const played = await jam(scope, musicOf(step.music), keys);
        if (!played) stage.tell("I didn't hear anything. You can press any key.");
        else stage.tell("That was your own music.", "good");
        // The last notes are still part of the tune.
        await scope.wait(900);
        if (await stage.choose(scope, [{ label: "Play another one" }, { label: "Go on", main: true }], { calm: true }) === 1) return;
        stage.menuKey(true);
      }
    }
    case "force": return void (await force(step, scope));
    case "touch": return void (await touch(step, scope));
    case "pedal": return void (await pedal(step, scope));
  }
}

/** All of these keys at the same time. */
async function holdAll(scope: Scope, lights: Light[], dark = false, names: Names = false) {
  const keys = lights.map((light) => light.midi);
  const life = scope.child();
  let slips = settings.sounds ? 0 : 1;
  let whole = false;
  stage.menuKey(!keys.includes(settings.low));
  if (!dark) stage.light(lights);
  voice.next(`${keys.map((key) => pretty(letterOf(key, names))).join(", ")}, together`);
  const timer = after(8000, () => { if (dark) went.well = false; stage.light(lights); });
  life.atEnd(() => clearTimeout(timer));
  stage.wants = { kind: "keys", keys, together: true };
  try {
    await life.promise<void>((done) => life.onDown(({ midi }) => {
      if (whole) return;
      if (keys.includes(midi)) stage.mark(midi, true);
      else { went.well = false; stage.mark(midi, false); stage.tell(explain(midi, keys.filter((key) => !input.held.has(key)), names), "wrong", slips++ ? brief(midi, keys.filter((key) => !input.held.has(key)), true, names) : ""); if (slips > 2) stage.light(lights); }
      if (keys.every((key) => input.held.has(key))) { whole = true; done(); }
    }));
  } finally { life.end(); stage.wants = { kind: "nothing" }; }
  stage.tell(yes(), "good");
  await scope.wait(600 * settings.pace);
}

/** A chord counts wherever it is played, in any order of its keys. */
async function holdChord(scope: Scope, pitches: number[], lights: Light[], help = false, flat = false): Promise<boolean> {
  const life = scope.child();
  const keys = lights.map(({ midi }) => midi);
  const light = () => stage.light(lights);
  stage.light([]);
  if (help) light();
  let slips = 0;
  let hinted = false;
  const timer = after(8000, () => { hinted = !help; light(); });
  life.atEnd(() => clearTimeout(timer));
  // What was down before and isn't part of it. Bluetooth sometimes loses that a key came up.
  const stale = new Set([...input.held.keys()].filter((key) => !pitches.includes(key % 12)));
  // Also when a key goes up: a wrong one was lifted, and what stays is the chord.
  const look = (done: () => void) => {
    const held = new Set([...input.held.keys()].filter((key) => !stale.has(key)).map((key) => key % 12));
    if (held.size === pitches.length && pitches.every((pitch) => held.has(pitch))) done();
  };
  stage.wants = { kind: "keys", keys, together: true };
  try {
    await life.promise<void>((done) => { life.onDown(({ midi }) => {
      if (!pitches.includes(midi % 12)) { stage.mark(midi, false); stage.tell(`${pretty(letterOf(midi, flat))} isn't in this chord.`, "wrong", `Not ${pretty(letterOf(midi, flat))}.`); if (++slips > 1) light(); }
      look(done);
    }); life.onUp(() => look(done)); });
  } finally { life.end(); stage.wants = { kind: "nothing" }; }
  stage.light([]);
  return !slips && !hinted;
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
  let slips = settings.sounds ? 0 : 1;
  const show = () => stage.light(good.flatMap((keys, at): (Light | number)[] => (found.has(at) ? keys.map((midi) => ({ midi, label: "✓" })) : step.help ? keys : [])));
  const robot = () => { const next = good.findIndex((_, at) => !found.has(at)); stage.wants = { kind: "keys", keys: good[next] ?? [], together: true }; };
  show(); robot();
  stage.count(0, count);
  // Every one that you find gives you the whole time again.
  let timer = 0;
  const wait = () => { clearTimeout(timer); timer = after(20000, () => { if (!step.help) went.well = false; stage.light(good.flat()); }); };
  wait();
  scope.atEnd(() => clearTimeout(timer));
  await scope.promise<void>((done) => scope.onDown(({ midi }) => {
    const at = good.findIndex((keys) => keys.includes(midi));
    if (at < 0) {
      went.well = false;
      stage.mark(midi, false);
      stage.tell(step.group ? (isBlack(midi) ? `That is a group of ${step.group === 2 ? 3 : 2}.` : "Only the black keys this time.") : explain(midi, good.flat()), "wrong", step.group ? (slips++ ? (isBlack(midi) ? "Wrong group." : "Black keys.") : "") : slips++ ? brief(midi, good.flat(), true) : "");
      return;
    }
    if (found.has(at)) { stage.tell("You already found that one. Find another."); voice.say("Another one.", 120); return; }
    if (!good[at].every((key) => input.held.has(key))) { stage.mark(midi, true); if (step.group) stage.tell(`Press all ${step.group} at once.`); return; }
    for (const key of good[at]) stage.mark(key, true);
    found.add(at);
    wait();
    // Somebody who looks at the keys has to hear that it was right.
    stage.tell(yes(), "good");
    stage.count(found.size, count);
    show();
    if (found.size >= count) done(); else robot();
  }));
  clearTimeout(timer);
  await scope.wait(700);
}

/** The piece that was just played with the beat, and how fast it may be next. */
let lastRun: { piece: string; top: number; /** What went well stays the least. */ low: number } | null = null;
async function beat(step: Extract<Step, { do: "beat" }>, scope: Scope): Promise<More> {
  const score = musicOf(step.music);
  const hands = step.hands ?? handsOf(score);
  // Exercises on one key are about the beat itself, so they keep their speed.
  const piece = JSON.stringify([score.id === "lesson" ? step.music : score.id, hands, step.bars ?? null]);
  const planned = step.exact ? step.speed! : step.anyKey ? step.speed ?? 1 : Math.max(slowestFor(score, step.speed ?? 0.7), speedFor(progress.mind, score, pick(score, hands, step.bars ? step.bars[0] - 1 : 0, step.bars ? step.bars[1] - 1 : score.bars.length - 1), paced(step.speed ?? 0.7)));
  // The same piece never jumps ahead: a small step up after a good run, and none after a bad one.
  const speed = !step.exact && !step.anyKey && lastRun?.piece === piece ? Math.min(Math.max(planned, lastRun.low), lastRun.top) : planned;
  went.speed = speed;
  if (!step.anyKey && step.text && /\d+% (of full speed|now)/.test(step.text)) stage.say(step.title, step.text.replace(/\d+%/, `${Math.round(speed * 100)}%`), `${step.title}.`);
  const from = step.bars ? step.bars[0] - 1 : 0;
  const to = step.bars ? step.bars[1] - 1 : score.bars.length - 1;
  const outcome = await beatMode(scope, { score, hands, from, to, speed, help: step.help, anyKey: step.anyKey, names: step.names, fingers: true, view: step.view, talk: lessonLevel < 600 });
  // Whoever is lost now gets help for the bar that was hardest, not for the last one.
  stage.bar = hardest(outcome) ?? from;
  if (outcome.empty) {
    // Nothing was played, so nothing is counted, and nothing is passed.
    went.well = false;
    for (;;) {
      stage.clear();
      stage.say(input.deaf ? "The microphone stopped" : input.cut ? "Your piano is disconnected" : "I didn't hear anything", input.deaf ? "Turn it on again at the top of the screen. Then press any key." : input.waiting ? "Turn it back on. When OddKeys finds it, you start again here." : input.cut ? "Check the cable. Then press any key and start again." : "Check that the piano is on. Then press any key and start again.");
      if (await stage.choose(scope, [{ label: "Skip this" }, { label: "Start again", main: true }], { calm: true }) === 0) return;
      if (!input.waiting) return [step];
    }
  }
  went.well = isGood(outcome);
  lastRun = { piece, low: isGood(outcome) ? speed : 0, top: Math.min(1, Math.round((speed + (!isGood(outcome) ? 0 : outcome.share >= 0.95 ? 0.15 : 0.1)) * 20) / 20) };
  const said = review(outcome, score);
  const title = said.title;
  const text = !isGood(outcome) ? said.text : step.balance ? balance(outcome).text : outcome.dynamics ?? said.text;
  if (score.id !== "lesson" && hands === handsOf(score) && from === 0 && to === score.bars.length - 1) {
    const best = progress.songs[score.id];
    if (score.id !== "made" && asGood({ right: outcome.share, speed }, best)) progress.songs[score.id] = { at: Date.now(), speed, right: outcome.share };
    else if (best) best.at = Date.now();
    if (score.id !== "made" && !best) keepFirst(score.id, outcome.take, speed);
    save();
  }
  const slower = Math.max(slowestFor(score, speed, 50), Math.round((speed - 0.1) * 20) / 20);
  const faster = step.anyKey || speed >= 1 ? undefined : Math.min(1, Math.round((speed + 0.1) * 20) / 20);
  const result = count(levelOf(score, hands, handsOf(score), speed, lessonLevel) - (step.view === "falling" || step.help === "lit" ? 150 : 0), outcome.share, outcome.notes);
  if (!step.anyKey && !(step.safe && !isGood(outcome))) ran(outcome.hit >= 0.8 ? Math.max(0.8, outcome.share) : outcome.share);
  // What goes well at a higher speed says that the next songs can start faster, too.
  if (step.safe && isGood(outcome)) ran(1);
  learned("timing", outcome.rhythm);
  if (!step.anyKey && hands !== "b") learned(hands === "l" ? "left" : "right", outcome.share);
  const next = await showResult(scope, { outcome, score, from, to, speed, slower, faster, safe: step.safe, result, title, text, onlyBar: !step.anyKey, tries: step.tries, goods: step.goods, need: step.once ? 1 : runsNeeded(step), hear: step.anyKey ? undefined : () => hearBoth(scope, { score, hands, from, to, speed, fingers: true, view: step.view }, outcome.take!) });
  if (next === "on") return;
  const back = !isGood(outcome) && step.safe !== undefined;
  // Choosing it says that the next songs may start faster, too.
  if (next === "faster" && !isGood(outcome)) ran(1);
  const again: Step = { ...step, exact: true, tries: (step.tries ?? 0) + 1, goods: isGood(outcome) ? (step.goods ?? 0) + 1 : step.goods, speed: next === "slower" ? slower : next === "faster" ? (back ? speed : faster) : back ? step.safe : speed, safe: next !== "faster" ? undefined : back ? step.safe : speed };
  if (next !== "bar") return [again];
  const bar = barName(score, hardest(outcome)!);
  const at = hardest(outcome)! + 1;
  const alone: Step = { do: "fix", music: step.music, hands, bars: [at, at], speed: slower, goal: speed, view: step.view, title: `Fix bar ${bar}`, text: "Play only this bar, again and again." };
  const around: Step = { do: "play", music: step.music, hands, bars: [Math.max(from + 1, at - 1), Math.min(to + 1, at + 1)], view: step.view, extra: true, title: `Bar ${bar} and its neighbors`, text: "Now play it together with the bars around it." };
  return [alone, around, again];
}
/** Whether the tune was louder than what accompanies it. */
function balance({ touch }: Outcome): { good: boolean; text: string } {
  const middle = (all: number[]) => all.reduce((sum, one) => sum + one, 0) / Math.max(1, all.length);
  if (new Set([...touch.r, ...touch.l]).size < 3) return { good: true, text: "This piano doesn't tell how hard you press, so listen for it yourself." };
  const more = middle(touch.r) - middle(touch.l);
  return more > 0.09 ? { good: true, text: "The tune was clearly louder than the left hand." } : more > 0 ? { good: false, text: "Almost. Play the left hand even softer." } : { good: false, text: "The left hand was as loud as the tune. Play it much softer." };
}
/** How hard this part of the course is, for the rating. */
let lessonLevel = 400;
export const setLevel = (level: number) => { lessonLevel = level; };

/** How hard you usually press. It is measured once, and again when it doesn't seem to fit. */
let touchOf: { middle: number; flat: boolean; at: number } | null = null;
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
    life.atEnd(() => { if (slips > 3) { went.well = false; touchOf = null; } });
    return life.promise<number>((done) => life.onDown(({ velocity, midi }) => {
      pointer.style.left = `${velocity * 100}%`;
      const problem = slips++ < 6 ? check(velocity) : "";
      // Two words are enough, except when it keeps happening.
      if (problem) { stage.tell(problem, "wrong", slips === 3 ? problem : `${problem.split(".")[0]}.`); return; }
      voice.quiet();
      stage.mark(midi, true);
      done(velocity);
    })).finally(() => life.end());
  };
  if (!measured()) {
  word.textContent = "Normal";
  voice.next("Press any key 5 times, as you normally do.");
  stage.tell("First, press any key 5 times, as you normally do.");
  for (let i = 0; i < 5; i++) { stage.count(i, 5); usual.push(await press(() => "", 0.6)); }
  voice.quiet();
  const middle = [...usual].sort((a, b) => a - b)[2];
  // Some keyboards send the same strength for every key. Then there is nothing to measure.
  const flat = input.held.size > 0 && input.velocities.size < 2 && usual.every((one) => one === middle);
  touchOf = { middle, flat, at: Date.now() };
  stage.tell("");
  voice.next(`${step.title}. ${step.text ?? ""}`);
  }
  const { middle, flat } = touchOf!;
  const soft = Math.max(0.12, middle * 0.72);
  const loud = Math.min(0.88, middle * 1.28);
  const names = { p: "Soft", f: "Loud", m: "In between" } as const;
  const pattern = words(step.pattern) as (keyof typeof names)[];
  for (const [i, want] of pattern.entries()) {
    stage.count(i, pattern.length);
    word.textContent = names[want];
    voice.next(`${names[want]}.`);
    await press((velocity) => (flat ? "" : want === "p" && velocity > soft ? "Softer. Press the key slowly." : want === "f" && velocity < loud ? "Louder. Press the key faster, with a loose arm." : want === "m" && (velocity <= soft || velocity >= loud) ? "In between. Press the way you normally do." : ""), want === "p" ? 0.2 : want === "f" ? 0.95 : 0.6);
    stage.tell(yes(), "good");
    // The word stays until you have seen that it was right.
    if (i < pattern.length - 1) { await scope.wait(500 * settings.pace); stage.tell(""); }
  }
  stage.count(pattern.length, pattern.length);
  await scope.wait(500);
}

async function touch(step: Extract<Step, { do: "touch" }>, scope: Scope) {
  const notes = words(step.keys).map((word) => word.split("/")).map(([name, finger]) => ({ midi: midiOf(name), finger: Number(finger) }));
  const joined = step.how === "joined";
  const side = step.hand ?? "r", hands = handAt(notes, side);
  stage.zoom([...notes.map(({ midi }) => midi), ...onKeys(hands)], false, undefined, hands.length > 0);
  let at = 0;
  let before: { midi: number; down: number; up: number } | null = null;
  const show = () => {
    stage.count(at, notes.length);
    if (notes[at] && hands.length) stage.closeup.hold(hands[at], side);
    stage.light(notes[at] ? [{ midi: notes[at].midi, finger: notes[at].finger, hand: step.hand }] : []);
    stage.wants = { kind: "keys", keys: notes[at] ? [notes[at].midi] : [], together: false, short: !joined, smooth: joined };
  };
  let misses = 0;
  // A wrong key makes the next one come late, or stays down. That was one mistake and not two.
  let slipped = false;
  // The first times from the start. Then only a step back, and it doesn't have to be as exact.
  const again = (why: string, short: string) => { misses++; stage.tell(why, "wrong", misses === 1 || misses === 4 ? why : short); at = misses > 2 ? Math.max(0, at - 2) : 0; before = null; show(); };
  const kind = () => (misses > 9 ? Infinity : misses > 4 ? 2.5 : 1);
  show();
  await scope.promise<void>((done) => {
    scope.onUp(({ midi, time }) => {
      if (before?.midi === midi) {
        before.up = time;
        if (!joined && time - before.down > 260 * kind()) { again("Too long. Let the key come up sooner, with a loose hand.", "Shorter."); return; }
      }
      if (at >= notes.length && input.held.size === 0) done();
    });
    scope.onDown(({ midi, time }) => {
      if (at >= notes.length) return;
      if (midi !== notes[at].midi) { went.well = false; slipped = true; stage.mark(midi, false); stage.tell(explain(midi, [notes[at].midi]), "wrong", brief(midi, [notes[at].midi], true)); return; }
      if (joined && !slipped && before && before.up && time - before.up > 110 * kind()) { stage.mark(midi, false); again("There was a gap. Hold each key until the next one is down.", "Hold it longer."); return; }
      // Joined is not glued: only the last key may still be down, and only until the next one sounds.
      if (joined && !slipped && misses <= 4 && [...input.held.keys()].some((key) => key !== midi && key !== before?.midi)) { stage.mark(midi, false); again("You held the old key too long. Let go when you press the next one.", "Let the old one go."); return; }
      slipped = false;
      before = { midi, down: time, up: 0 };
      voice.quiet();
      stage.mark(midi, true);
      at++;
      if (at === 2) stage.tell("");
      if (at < notes.length) show(); else { stage.count(at, notes.length); stage.light([]); stage.wants = { kind: "nothing" }; }
    });
  });
  if (misses) went.well = false;
  stage.tell(misses > 9 ? "This takes a few weeks of practice, and that's normal." : yes(), "good");
  await scope.wait(misses > 9 ? 1500 : 600);
}

async function pedal(step: Extract<Step, { do: "pedal" }>, scope: Scope) {
  const big = el("div", { class: "letter-card small" });
  stage.zoom(step.chords.flatMap(words).map((key) => midiOf(key.split("/")[0])), false, big);
  /** On the screen and out loud, because your eyes are on the keys and your foot is busy. */
  let told = false;
  // Only the first one waits for what the step says. After that your foot is ahead of the old words.
  const cue = (text: string, short = `${text}.`) => { big.textContent = text; if (told) voice.say(short); else voice.next(short); told = true; };
  const until = (ok: () => boolean) => {
    if (ok()) return Promise.resolve();
    const life = scope.child();
    return life.promise<void>((done) => { const look = () => { if (ok()) done(); }; life.onDown(look); life.onUp(look); life.onPedal(look); }).finally(() => life.end());
  };
  let lifted = 0, earlies = 0;
  scope.onPedal((down) => { if (!down) lifted = now(); });
  for (const [i, chord] of step.chords.entries()) {
    stage.count(i, step.chords.length);
    const keys = words(chord).map((key) => key.split("/")), lights = keys.map(([name]) => midiOf(name));
    stage.light(keys.map(([, finger], at) => ({ midi: lights[at], finger: finger ? Number(finger) : undefined, hand: step.split ? (at < step.split ? "l" : "r") : step.hand })));
    cue(i ? "Next chord" : "Press the chord", `${lettersOf(chord).join(", ")}.`);
    stage.wants = { kind: "keys", keys: lights, together: true, pedal: true };
    await until(() => lights.every((key) => input.held.has(key)));
    // Up long before the new chord leaves a gap, and that is what most people do at first.
    const early = i > 0 && !input.pedalDown && now() - lifted > 300;
    if (early) { earlies++; went.well = false; stage.tell("The pedal came up too early. Play the new chord first, then lift your foot.", "wrong", ""); }
    if (input.pedalDown) { cue("Pedal up"); await until(() => !input.pedalDown); }
    cue("Pedal down", early ? (earlies > 1 ? "Too early. Pedal down." : "Too early. Play the chord first. Pedal down now.") : undefined);
    await until(() => input.pedalDown);
    cue("Let go of the keys", "Let go.");
    stage.light([]);
    stage.tell("The pedal holds the sound.");
    await until(() => input.held.size === 0);
    await scope.wait(500);
  }
  stage.count(step.chords.length, step.chords.length);
  cue("Pedal up");
  await until(() => !input.pedalDown);
  await scope.wait(300);
}

export { nameOf };
