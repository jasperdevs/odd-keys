/** Learn mode: takes you through a whole song, a few bars at a time, until you can play them at full speed. Your hands stay on the piano. */
import { place } from "./hands.ts";
import { handAt, moveTo } from "./hand.ts";
import { placeText, saw } from "./place.ts";
import { untilRight } from "./steps.ts";
import { named } from "./fix.ts";
import { did } from "./goals.ts";
import { input } from "./input.ts";
import { climb, kept, nextPart, partsOf, tasksOf, type Climb, type Kept } from "./lead.ts";
import { beatMode, waitMode } from "./practice.ts";
import { isGood } from "./result.ts";
import { letterOf, pick, pretty, type Hand, type Score } from "./score.ts";
import { Stop, type Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { save, settings } from "./store.ts";
import { voice } from "./voice.ts";
import { party } from "./xp.ts";

const key = (id: string) => `oddkeys.learn.${id}`;
const get = (score: Score, parts: number): Kept => { let text = null; try { text = localStorage.getItem(key(score.id)); } catch { /* it starts from the front */ } return kept(text, score.notes.length, parts); };
/** Whether somebody is in the middle of learning this song. */
export const learningSong = (score: Score) => { const { at, task } = get(score, partsOf(score).length); return at + task > 0; };
const called = { r: "Right hand", l: "Left hand", b: "Both hands" };
/** So often without getting faster, and other bars help more. */
const ENOUGH = 8;

/** More keys than this and the first ones are forgotten again. */
const MOST = 14;
/** The way of one hand through these bars: every key once for each place where the hand lies, with its finger. */
export function wayOf(score: Score, side: Hand, from: number, to: number) {
  const notes = pick(score, side, from, to).filter(({ finger }) => finger && finger < 6), hands = handAt(notes, side), seen = new Set<string>();
  return notes.map(({ midi, finger }, i) => ({ midi, finger: finger!, hand: side, fingers: hands[i] }))
    .filter(({ midi, finger, fingers }) => { const what = `${midi} ${finger} ${fingers}`; return !seen.has(what) && !!seen.add(what); }).slice(0, MOST);
}
/** Which finger goes on which key, one after the other and without a beat, before these bars are played. */
async function showFingers(life: Scope, score: Score, side: Hand, from: number, to: number) {
  const way = wayOf(score, side, from, to);
  if (!settings.places || !way.length) return;
  const flat = score.notes.some(({ name }) => /[A-G]b/.test(name)), name = (midi: number) => pretty(letterOf(midi, flat));
  stage.clear();
  stage.menuKey(true);
  const first = way[0];
  stage.say(side === "r" ? "Right hand fingers" : "Left hand fingers", `${placeText([{ side, fingers: first.fingers, first: [first.finger], key: first.midi }], flat)} ${score.guessed ? "These fingers are a suggestion. Another one is fine if it feels better." : "The number on the key is your finger."}`, side === "r" ? "Right hand fingers." : "Left hand fingers.");
  stage.zoom([...new Set(way.flatMap(({ midi, fingers }) => [midi, ...fingers]))].filter((midi): midi is number => midi !== null && midi >= 21 && midi <= 108), flat, undefined, true);
  for (const [i, one] of way.entries()) {
    const before = way[i - 1], moves = !!before && String(before.fingers) !== String(one.fingers);
    stage.count(i, way.length);
    stage.closeup.hold(one.fingers, side, [one.finger]);
    if (moves) stage.tell(moveTo(before, one, side, name(one.midi)));
    await untilRight(life, { ok: (midi) => midi === one.midi, light: () => [one], robot: [one.midi], near: [one.midi], help: true, flat, aloud: `${name(one.midi)}, finger ${one.finger}` });
    stage.tell("");
  }
  stage.count(way.length, way.length);
  saw([{ side, fingers: way.at(-1)!.fingers, first: [], key: 0 }]);
  await life.wait(350);
}

/** Returns what to say in the room afterwards. */
export async function learnSong(outer: Scope, score: Score, progress: (at: number, all: number) => void): Promise<string> {
  const parts = partsOf(score);
  if (!parts.length) return "There is nothing to play in this song.";
  const state = get(score, parts.length);
  const keep = () => { try { localStorage.setItem(key(score.id), JSON.stringify(state)); } catch { /* full */ } save(); };
  const go = (at: number) => { Object.assign(state, { at, task: 0, speed: 0 }); keep(); };
  let run: Climb | null = null;
  let menu = false;
  /** The hands that have seen their fingers for a part today. */
  const shown = new Set<string>();
  /** One turn, that the lowest key can end. */
  const turn = async <T>(what: (life: Scope) => Promise<T>): Promise<T | null> => {
    const life = outer.child();
    stage.onMenu = () => { menu = true; life.end(); };
    try { return await what(life); }
    catch (error) { if (!(error instanceof Stop) || outer.ended || !menu) throw error; sound.quiet(); return null; }
    finally { life.end(); }
  };
  const ask = async (title: string, text: string, labels: string[], main = 0) => {
    const life = outer.child();
    stage.onMenu = null;
    stage.clear();
    stage.say(title, text, `${title}${/[.?]$/.test(title) ? "" : "."}`);
    try { return await stage.choose(life, labels.map((label, i) => ({ label, main: i === main })), { calm: true }); } finally { life.end(); }
  };
  const later = "OddKeys remembers where you are in this song.";
  /** Goes on with other bars. False when there are none left. */
  const next = () => { const at = nextPart(state.known, state.at); if (at === null) return false; go(at); run = null; return true; };

  for (;;) {
    const [from, to] = parts[state.at], tasks = tasksOf(score, parts, state.at);
    const task = tasks[Math.min(state.task, tasks.length - 1)];
    const name = named(score, task.from, task.to);
    progress(state.known.filter(Boolean).length, parts.length);
    menu = false;
    const calm = task.calm || run?.calm;
    if (!calm) run ??= { speed: Math.min(task.goal, Math.max(task.start, state.speed)), row: 0, tries: 0 };
    const speed = run?.speed ?? 1, percent = `${Math.round(speed * 100)}%`;
    const good = await turn(async (life) => {
      let fresh = false;
      if (!task.join) for (const side of ["r", "l"] as const) {
        const what = `${state.at} ${side}`;
        if (task.hands !== "b" && task.hands !== side || shown.has(what)) continue;
        await showFingers(life, score, side, task.from, task.to);
        shown.add(what);
        fresh = settings.places;
      }
      stage.clear();
      stage.menuKey(true);
      // Right after the fingers nobody has to see the hand once more.
      if (!fresh && await place(life, score, task.hands, task.from, task.to)) { stage.clear(); stage.menuKey(true); }
      const part = { score, hands: task.hands, from: task.from, to: task.to, fingers: true, noCount: true, view: "sheet" as const };
      const what = calm ? `${called[task.hands]}. No beat, OddKeys waits for you.` : `${called[task.hands]}, ${percent}. ${speed >= task.goal ? task.goal < 1 ? "Then comes the next step." : "Play it well twice." : "It gets faster when it goes well."}`;
      stage.say(name, task.join ? `Now with the bars before. ${what}` : what, `${task.join ? "With the bars before. " : ""}${called[task.hands]}${calm ? "." : `, ${percent}.`}`);
      const outcome = calm ? await waitMode(life, { ...part, help: score.written ? "stuck" : "lit" }) : await beatMode(life, { ...part, speed });
      if (outcome.empty) return "empty" as const;
      const well = calm ? outcome.share >= 0.9 : isGood(outcome);
      if (well) sound.done(); else sound.over();
      stage.tell(well ? "Good." : calm ? "Once more, for the notes you missed." : outcome.hit < 0.8 ? "Again." : outcome.late > outcome.early ? "A bit late." : outcome.early > outcome.late ? "A bit early." : "Again.", well ? "good" : "");
      did("song");
      await voice.ready();
      await life.wait(900);
      return well;
    });
    if (good === "empty") return input.waiting ? "The connection to your piano was lost. OddKeys is looking for it." : `Nobody played, so it stopped. ${later}`;
    if (good === null) {
      const other = parts.length > 1;
      const picked = await ask("Paused", later, ["Stop", ...(other ? ["Bars before", "Next bars"] : []), "Skip this step", "Keep going"], other ? 4 : 2);
      const label = other ? picked : [0, 3, 4][picked];
      if (label === 0) { keep(); return later; }
      if (label === 1) { go(Math.max(0, state.at - 1)); run = null; }
      if (label === 2) { go((state.at + 1) % parts.length); run = null; }
      if (label === 3) { run = null; if (state.task < tasks.length - 1) { state.task++; state.speed = 0; keep(); } else if (!next()) go(0); }
      continue;
    }
    if (calm) {
      // Without the beat it was only a break from the climb.
      if (!task.calm) { run = { ...run!, calm: false }; continue; }
      if (good) { state.task++; state.speed = 0; run = null; keep(); }
      continue;
    }
    run = climb(run!, good, task.goal);
    state.speed = run.speed;
    if (!run.done) {
      keep();
      if (run.tries >= ENOUGH) {
        run.tries = 0;
        const picked = await ask("A good place to change", `${name} can rest now. Your hands go on learning in between, and these bars come back.`, ["Stop for today", "Keep going", "Next bars"], 2);
        if (picked === 0) return later;
        if (picked === 2 && !next()) run = null;
      }
      continue;
    }
    run = null;
    state.speed = 0;
    if (state.task < tasks.length - 1) { state.task++; keep(); continue; }
    state.known[state.at] = true;
    party(16);
    const at = nextPart(state.known, state.at);
    progress(state.known.filter(Boolean).length, parts.length);
    if (at === null) { go(0); state.known.fill(false); keep(); return "You know every part at full speed. Now play all of it with the beat, for your stars."; }
    const ready = named(score, from, to);
    go(at);
    if (await ask(`You can play ${ready.toLowerCase()}`, `At full speed. Next: ${named(score, ...parts[at]).toLowerCase()}.`, ["Stop for today", "Next bars"], 1) === 0) return later;
  }
}
