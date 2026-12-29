/** Learn mode: takes you through a whole song, a few bars at a time, until you can play them at full speed. Your hands stay on the piano. */
import { place } from "./hands.ts";
import { handAt, moveTo } from "./hand.ts";
import { placeText, saw } from "./place.ts";
import { untilRight } from "./steps.ts";
import { did } from "./goals.ts";
import { input } from "./input.ts";
import { climb, goals, kept, nextPart, partsOf, planOf, replan, sizes, starts, tasksOf, type Climb, type Kept, type Plan } from "./lead.ts";
import { beatMode, waitMode } from "./practice.ts";
import { isGood } from "./result.ts";
import { letterOf, named, namesIn, pick, pretty, type Hand, type Score } from "./score.ts";
import { Stop, type Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { save, settings, today } from "./store.ts";
import { voice } from "./voice.ts";
import { party } from "./xp.ts";

const key = (id: string) => `oddkeys.learn.${id}`;
const get = (score: Score): { plan: Plan; state: Kept } => {
  let text = null, plan = planOf(null);
  try { text = localStorage.getItem(key(score.id)); plan = planOf(JSON.parse(text ?? "null")?.plan); } catch { /* it starts from the front */ }
  return { plan, state: { ...kept(text, score.notes.length, partsOf(score, plan).length), plan } };
};
const percentOf = (speed: number) => `${Math.round(speed * 100)}%`;
const after = <T>(all: readonly T[], one: T) => all[(all.indexOf(one) + 1) % all.length];
/** Whether somebody is in the middle of learning this song. */
export const learningSong = (score: Score) => { const { at, task } = get(score).state; return at + task > 0; };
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
  const flat = score.notes.some(({ name }) => /[A-G]b/.test(name)), names = namesIn(score.notes, flat), name = (midi: number) => pretty(letterOf(midi, names));
  stage.clear();
  stage.menuKey(true);
  const first = way[0];
  stage.say(side === "r" ? "Suggested fingers, right hand" : "Suggested fingers, left hand", `${placeText([{ side, fingers: first.fingers, first: [first.finger], key: first.midi }], names)} This is only a suggestion. Use another finger if it feels better.`, side === "r" ? "Suggested fingers, right hand." : "Suggested fingers, left hand.");
  stage.zoom([...new Set(way.flatMap(({ midi, fingers }) => [midi, ...fingers]))].filter((midi): midi is number => midi !== null && midi >= 21 && midi <= 108), names, undefined, true);
  for (const [i, one] of way.entries()) {
    const before = way[i - 1], moves = !!before && String(before.fingers) !== String(one.fingers);
    stage.count(i, way.length);
    stage.closeup.hold(one.fingers, side, [one.finger]);
    if (moves) stage.tell(moveTo(before, one, side, name(one.midi)));
    await untilRight(life, { ok: (midi) => midi === one.midi, light: () => [one], robot: [one.midi], near: [one.midi], help: true, flat: names, aloud: `${name(one.midi)}, finger ${one.finger}` });
    stage.tell("");
  }
  stage.count(way.length, way.length);
  saw([{ side, fingers: way.at(-1)!.fingers, first: [], key: 0 }]);
  await life.wait(350);
}

/** The hands that have seen their fingers for these bars today. */
const shown = new Set<string>();
/** Returns what to say in the room afterwards. */
export async function learnSong(outer: Scope, score: Score, progress: (at: number, all: number) => void): Promise<string> {
  let { plan, state } = get(score);
  let parts = partsOf(score, plan);
  if (!score.notes.length) return "There is nothing to play in this song.";
  const keep = () => { try { localStorage.setItem(key(score.id), JSON.stringify(state)); } catch { /* full */ } save(); };
  const go = (at: number) => { Object.assign(state, { at, task: 0, speed: 0 }); keep(); };
  let run: Climb | null = null;
  let menu = false;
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
    // Escape and the button at the top take the main answer. They must not lead out of the song.
    let menu = false;
    stage.clear();
    stage.onMenu = () => { menu = true; life.end(); };
    stage.say(title, text, `${title}${/[.?]$/.test(title) ? "" : "."}`);
    try { return await stage.choose(life, labels.map((label, i) => ({ label, main: i === main })), { calm: true }); }
    catch (error) { if (!(error instanceof Stop) || outer.ended || !menu) throw error; return main; }
    finally { life.end(); stage.onMenu = null; }
  };
  const later = "OddKeys remembers where you are in this song.";
  /** Goes on with other bars. False when there are none left. */
  const next = () => { const at = nextPart(state.known, state.at); if (at === null || at === state.at) return false; go(at); run = null; return true; };

  /** Everything about the way to learn is yours to choose. The main button just starts. Returns false for back to the song. */
  const setUp = async () => {
    const sides = ((["r", "l"] as const).filter((side) => score.notes.some(({ hand }) => hand === side)));
    /** After a change only the new choice is said, and not everything again. */
    let changed = -1;
    // Looking through the choices changes nothing yet. What you know is only looked at again for the plan you start with.
    const old = { plan, state: JSON.stringify(state) };
    /** The bars you chose to begin with, if they aren't the ones from before. */
    let begin: number | null = null;
    const redraw = () => {
      const before = JSON.parse(old.state) as Kept, same = (["size", "hands", "goal"] as const).every((one) => plan[one] === old.plan[one]);
      state = same ? { ...before, plan, speed: plan.start === old.plan.start ? before.speed : 0 } : replan(before, score, old.plan, plan);
      parts = partsOf(score, plan);
      const at = begin === null ? state.at : Math.max(0, parts.findIndex(([, to]) => to >= begin!));
      if (at !== state.at) Object.assign(state, { at, task: 0, speed: 0 });
    };
    for (;;) {
      const life = outer.child();
      let left = false;
      const going = state.task > 0 || state.at > 0 && begin === null || state.known.some(Boolean);
      const how = { each: "First each hand alone, then both.", b: "Both hands right away.", r: "Only the right hand.", l: "Only the left hand." }[sides.length > 1 ? plan.hands : sides[0]];
      stage.clear();
      stage.menuKey(true);
      stage.onMenu = () => { left = true; life.end(); };
      const options = [
          { label: plan.size ? `${plan.size} ${plan.size === 1 ? "bar" : "bars"}` : "Auto bars", about: "At a time", quiet: true },
          { label: sides.length < 2 ? called[sides[0]] : plan.hands === "each" ? "Each hand" : called[plan.hands], about: sides.length < 2 ? "Only this one" : plan.hands === "each" ? "Then both" : plan.hands === "b" ? "Right away" : "Only this one", quiet: true },
          { label: `From ${percentOf(plan.start)}`, about: "First speed", quiet: true },
          { label: `To ${percentOf(plan.goal)}`, about: "Goal", quiet: true },
          { label: plan.fingers ? "Fingers on" : "Fingers off", about: "Suggested", quiet: true },
          { label: named(score, ...parts[state.at]), about: "First", quiet: true },
          { label: going ? "Go on" : "Start", main: true },
      ];
      stage.say("How do you want to learn it?", `${how} From ${percentOf(plan.start)} up to ${percentOf(plan.goal)} speed. Change anything below, or just start.`, changed >= 0 ? `${options[changed].label}.` : going ? "Go on, or change how you learn." : "Start, or change how you learn.");
      try {
        const picked = await stage.choose(life, options, { calm: changed < 0 });
        changed = picked;
        if (picked === 6) { keep(); return true; }
        if (picked === 5) { begin = parts[(state.at + 1) % parts.length][0]; redraw(); continue; }
        plan = picked === 4 ? { ...plan, fingers: !plan.fingers } : planOf(picked === 0 ? { ...plan, size: after(sizes.filter((size) => size <= score.bars.length), plan.size) } : picked === 1 ? { ...plan, hands: sides.length < 2 ? plan.hands : after(["each", "b", "r", "l"] as const, plan.hands) } : picked === 2 ? { ...plan, start: after(starts.filter((one) => one <= plan.goal), plan.start) } : { ...plan, goal: after(goals, plan.goal) });
        redraw();
      } catch (error) { if (!(error instanceof Stop) || outer.ended || !left) throw error; ({ plan } = old); begin = null; redraw(); return false; }
      finally { life.end(); stage.onMenu = null; }
    }
  };
  if (!await setUp()) return "";

  for (;;) {
    const [from, to] = parts[state.at], tasks = tasksOf(score, parts, state.at, plan);
    const task = tasks[Math.min(state.task, tasks.length - 1)];
    const name = named(score, task.from, task.to);
    progress(state.known.filter(Boolean).length, parts.length);
    menu = false;
    const calm = task.calm || run?.calm;
    if (!calm) run ??= { speed: Math.min(task.goal, Math.max(task.start, state.speed)), row: 0, tries: 0 };
    const speed = run?.speed ?? 1, percent = `${Math.round(speed * 100)}%`;
    const good = await turn(async (life) => {
      let fresh = false;
      if (!task.join && plan.fingers) for (const side of ["r", "l"] as const) {
        const what = `${today()} ${score.id} ${task.from} ${task.to} ${side}`;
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
      const what = calm ? `${called[task.hands]}. No beat, OddKeys waits for you.` : `${called[task.hands]}, ${percent}. ${speed >= task.goal ? task.twice ? "Play it well twice." : "Then comes the next step." : "It gets faster when it goes well."}`;
      stage.say(name, task.join ? `Now with the bars before. ${what}` : what, `${task.join ? "With the bars before. " : ""}${called[task.hands]}${calm ? "." : `, ${percent}.`}`);
      const outcome = calm ? await waitMode(life, { ...part, help: score.written ? "stuck" : "lit" }) : await beatMode(life, { ...part, speed });
      if (outcome.empty) return "empty" as const;
      const well = calm ? outcome.share >= 0.9 : isGood(outcome);
      if (well) sound.done(); else sound.over();
      const why = calm ? "Once more, for the notes you missed." : outcome.hit < 0.8 ? "Again." : outcome.late > outcome.early ? "A bit late." : outcome.early > outcome.late ? "A bit early." : "Again.";
      stage.tell(well ? "Good." : why, well ? "good" : "");
      // Otherwise somebody who looks at the keys only hears that the same bars come again.
      if (!well) voice.next(calm ? "Once more." : why);
      did("song");
      await voice.ready();
      await life.wait(900);
      return well;
    });
    if (good === "empty") return input.deaf || input.waiting ? input.why : input.cut ? "The connection to your piano was lost. Check the cable." : `Nobody played, so it stopped. ${later}`;
    if (good === null) {
      const ways = [[0, "Stop"], ...(state.at ? [[1, "Bars before"]] : []), ...(parts.length > 1 ? [[2, "Next bars"]] : []), [3, "Skip this step"], [4, "Change the plan"], [5, "Keep going"]] as [number, string][];
      const [label] = ways[await ask("Paused", later, ways.map(([, name]) => name), ways.length - 1)];
      if (label === 4) { run = null; await setUp(); }
      if (label === 0) { keep(); return later; }
      if (label === 1) { go(Math.max(0, state.at - 1)); run = null; }
      if (label === 2) { go((state.at + 1) % parts.length); run = null; }
      if (label === 3) { run = null; if (state.task < tasks.length - 1) { state.task++; state.speed = 0; keep(); } else if (!next()) return "That was the last step. Learn goes on here next time."; }
      continue;
    }
    if (calm) {
      // Without the beat it was only a break from the climb.
      if (!task.calm) { run = { ...run!, calm: false }; continue; }
      if (good) { state.task++; state.speed = 0; run = null; keep(); }
      continue;
    }
    run = climb(run!, good, task.goal, task.twice, Math.min(0.5, plan.start));
    state.speed = run.speed;
    if (!run.done) {
      keep();
      if (run.tries >= ENOUGH) {
        run.tries = 0;
        const other = nextPart(state.known, state.at);
        if (other === null || other === state.at) {
          if (await ask("Time for a break?", "These bars are hard. A break helps more now than another try.", ["Stop for today", "Keep going"], 0) === 0) return later;
          run = null;
          continue;
        }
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
    if (at === null) { go(0); state.known.fill(false); keep(); return `You know every part at ${plan.goal < 1 ? percentOf(plan.goal) : "full speed"}. ${plan.goal < 1 || plan.hands === "r" || plan.hands === "l" ? "Now you can choose more in Learn." : "Now play all of it with the beat, for your stars."}`; }
    const ready = named(score, from, to);
    go(at);
    if (await ask(`You can play ${ready.toLowerCase()}`, `At ${plan.goal < 1 ? percentOf(plan.goal) : "full speed"}. Next: ${named(score, ...parts[at]).toLowerCase()}.`, ["Stop for today", "Next bars"], 1) === 0) return later;
  }
}
