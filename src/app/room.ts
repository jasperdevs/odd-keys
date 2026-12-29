/** The room where you practice one song: which part, which hand, how fast. The keys choose, so your hands stay on the piano. */
import { forget, place } from "./hands.ts";
import { fixBars, pickBars } from "./fix.ts";
import { learningSong, learnSong } from "./guide.ts";
import { beatMode, hearBoth, lay, listen, replay, review, waitMode } from "./practice.ts";
import { firstOf, keepFirst } from "./firsts.ts";
import { did } from "./goals.ts";
import { asGood, nextStar, starsOf } from "./stars.ts";
import { lefts, withLeft, type Left } from "./lefts.ts";
import { named, pick, type Hands, type Score } from "./score.ts";
import { Stop, type Scope } from "./scope.ts";
import { count, levelOf } from "./rating.ts";
import { hardest, showResult } from "./result.ts";
import { input } from "./input.ts";
import { starsLand } from "./feel.ts";
import { party } from "./xp.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { handsOf } from "./learn.ts";
import { learning, readable } from "./taught.ts";
import { playedToday, progress, save, saveSettings, settings } from "./store.ts";
import type { Top } from "./player.ts";

const speeds = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

/** How fast a part of a long song went well. Without it, a song that you never played as a whole would always begin slowly again. */
const partSpeed = (id: string, went?: number): number => {
  try { if (went) localStorage.setItem(`oddkeys.room.${id}`, String(went)); return Number(localStorage.getItem(`oddkeys.room.${id}`)) || 0.6; } catch { return 0.6; }
};
/** What you chose in a song, so that it is still chosen when you come back. */
interface Chosen { part: [number, number] | null; hand: Hands; speed: number; style?: Left }
const chosenIn = (id: string): Partial<Chosen> => { try { return JSON.parse(localStorage.getItem(`oddkeys.chosen.${id}`) ?? "{}") ?? {}; } catch { return {}; } };
export async function room(written: Score, scope: Scope, top: Top): Promise<void> {
  let score = written;
  forget();
  /** The left hands that this song can have. Only with chord letters there is a choice. */
  const styles = lefts.map((one) => ({ ...one, score: withLeft(written, one.id) })).filter((one) => one.score);
  let style: Left = "written";
  const size = score.time[0] === 4 ? 4 : 8;
  const end = score.bars.length - 1;
  const all = handsOf(score);
  const hands: Hands[] = all === "b" ? ["b", "r", "l"] : [all];
  const called = { b: "Both hands", r: "Right hand", l: "Left hand" };
  /** The bars you practice, or null for all of it. */
  let part: [number, number] | null = score.bars.length > size * 4 ? [0, size - 1] : null;
  let hand = 0;
  // Lessons have more speeds than this room.
  let speed = Math.max(0, speeds.findLastIndex((one) => one <= (progress.songs[score.id]?.speed ?? partSpeed(score.id)) + 0.001));
  let main = 4;
  const before = chosenIn(score.id), bars = before.part;
  if (bars === null) part = null;
  else if (Array.isArray(bars) && bars.every(Number.isInteger) && bars[0] >= 0 && bars[0] <= bars[1] && bars[1] <= end) part = bars[0] === 0 && bars[1] === end ? null : bars;
  if (before.hand && hands.includes(before.hand)) hand = hands.indexOf(before.hand);
  if (speeds.includes(before.speed!)) speed = speeds.indexOf(before.speed!);
  const same = styles.find((one) => one.id === before.style);
  if (same) { style = same.id; score = same.score!; }
  /** Another left hand is learned on its own. */
  const toLearn = () => (style === "written" ? written : { ...score, id: `${written.id}.${style}` });
  if (learningSong(toLearn())) main = 9;
  let message = "", lost = false;
  /** What was started over with the button. */
  let redo: number | null = null;
  top.name(score.title, score.by);
  top.progress(0, 0);
  playedToday();

  const gone = () => (input.deaf || input.waiting ? input.why : "The connection to your piano was lost. Check the cable.");
  const fix = async (life: Scope, about: Parameters<typeof waitMode>[1], start: [number, number]) => {
    const bars = await pickBars(life, score, about.hands, start);
    if (!bars) return;
    if (!pick(score, about.hands, ...bars).length) { message = "This hand has nothing to play in these bars."; return; }
    const reached = await fixBars(life, { ...about, from: bars[0], to: bars[1], speed: Math.max(0.4, speeds[speed] - 0.1) });
    message = reached ? `${named(score, ...bars)} went well at ${Math.round(reached * 100)}%.` : `${named(score, ...bars)} needs more time. Try it again whenever you like.`;
    main = 6;
    lost = input.cut;
    if (lost) message = gone();
  };
  for (;;) {
    const [from, to] = part ?? [0, end];
    try { localStorage.setItem(`oddkeys.chosen.${score.id}`, JSON.stringify({ part, hand: hands[hand], speed: speeds[speed], style } satisfies Chosen)); } catch { /* full */ }
    const life = scope.child();
    let left = false;
    /** Leaves only a question, not the room. */
    let back = false;
    let again = false;
    const asking = () => { stage.onMenu = () => { back = true; life.end(); }; };
    stage.clear();
    stage.say(score.title, message || (score.undrawn ? "OddKeys can't draw this sheet music, so you see falling notes. The numbers are suggested fingers. The lowest key takes you back." : score.written ? "Press a key to choose. The lowest key takes you back." : "Your file has no sheet music, so you see falling notes. The numbers are suggested fingers. The lowest key takes you back."), message);
    lay({ score, hands: hands[hand], from, to, fingers: true, view: "sheet", names: learning() && !readable(score) });
    stage.menuKey(true);
    stage.onMenu = () => { left = true; life.end(); };
    if (lost) life.atEnd(input.on("change", () => { if (input.piano && !input.waiting) { lost = false; message = "Your piano is back."; back = true; life.end(); } }));
    const about = { score, hands: hands[hand], from, to, fingers: true, noCount: true, band: settings.band };
    try {
      const picked = redo ?? await stage.choose(life, [
        { label: part ? named(score, from, to) : "All of it", quiet: true },
        { label: called[hands[hand]], about: hands.length < 2 ? "Only this one" : style !== "written" && hands[hand] !== "r" ? lefts.find((one) => one.id === style)!.label : undefined, quiet: true },
        { label: `Speed ${Math.round(speeds[speed] * 100)}%`, quiet: true },
        { label: settings.band ? "Band on" : "Band off", quiet: true },
        { label: "Listen", main: main === 3 },
        { label: "Learn", about: "Bar by bar", main: main === 9 },
        { label: "At my pace", main: main === 4 },
        { label: "Loop", about: "Again and again", main: main === 5 },
        { label: "With the beat", main: main === 6 },
      ], { calm: main === 6 });
      message = ""; lost = false;
      redo = null;
      // While you play, the lowest key only goes back to these choices.
      if (picked > 3 && picked !== 5) { stage.onAgain = () => { redo = picked; again = true; life.end(); }; asking(); }
      if (picked === 5) {
        let finished = false;
        message = await learnSong(life, toLearn(), (at, all) => { finished = at === all; top.progress(at, all); });
        top.progress(0, 0);
        main = 9;
        lost = input.cut;
        // Now all of it counts, as fast as you learned it.
        if (finished && /for your stars/.test(message)) { part = null; hand = 0; speed = speeds.length - 1; main = 6; }
        continue;
      }
      if (picked === 3) {
        settings.band = !settings.band;
        if (settings.band) void sound.loadBand();
        saveSettings();
        message = !settings.band ? "The band is off. The clicks are back." : input.listening ? "The band only works with a cable or Bluetooth, because the microphone would hear it too." : "Drums and a bass play along when you choose Listen or With the beat.";
        continue;
      }
      // Band and Learn are no way of playing the chosen bars, so the others count without them.
      const chosen = picked > 5 ? picked - 2 : picked > 3 ? picked - 1 : picked;
      if (chosen === 0) {
        const bars = await pickBars(life, score, hands[hand], part ?? [0, Math.min(end, size - 1)], true);
        if (bars) { part = bars[0] === 0 && bars[1] === end ? null : bars; }
      }
      else if (chosen === 1 && styles.length > 1) {
        asking();
        stage.say(score.title, "Which hand do you want to play? The left hand can also be made easier or fuller.", "Which hand?");
        const which = await stage.choose(life, [{ label: "Left hand", main: hands[hand] === "l" }, { label: "Both hands", main: hands[hand] === "b" }, { label: "Right hand", main: hands[hand] === "r" }], { calm: true });
        hand = hands.indexOf((["l", "b", "r"] as const)[which]);
        if (which < 2) {
          stage.say(score.title, "What should the left hand play?", "What should the left hand play?");
          const one = styles[await stage.choose(life, styles.map(({ id, label }) => ({ label, main: id === style })), { calm: true })];
          style = one.id;
          score = one.score!;
        }
      } else if (chosen === 1) hand = (hand + 1) % hands.length;
      else if (chosen === 2) { asking(); stage.say(score.title, "How fast? 100% is the full speed.", "How fast? Low keys are slow, high keys are fast."); speed = await stage.choose(life, speeds.map((one, at) => ({ label: `${Math.round(one * 100)}%`, main: at === speed })), { calm: true }); }
      else if (!pick(score, hands[hand], from, to).length) message = `Your ${called[hands[hand]].toLowerCase()} has nothing to play in these bars.`;
      else {
        stage.clear();
        stage.menuKey(true);
        stage.say(score.title, part ? named(score, from, to) : "", "");
        if (chosen === 3) {
          const first = firstOf(written.id);
          let mine = false;
          if (first) {
            asking();
            stage.say(score.title, `You first played all of it on ${new Date(first.at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}. Listen to how much you've improved.`, "The song, or your first try?");
            mine = await stage.choose(life, [{ label: "My first try" }, { label: "The song", main: true }], { calm: true }) === 0;
          }
          asking();
          stage.clear();
          if (mine) { stage.say("Your first try", "", "This was your first try."); await replay(life, { score: written, hands: all, fingers: true, view: "sheet", speed: first!.speed }, first!.take); }
          else await listen(life, { ...about, speed: speeds[speed] });
          main = 4;
        }
        // Where the hands go, the first time in this song and whenever that changes.
        if (chosen > 3 && await place(life, score, hands[hand], from, to)) { stage.clear(); stage.menuKey(true); stage.say(score.title, part ? named(score, from, to) : "", ""); }
        if (chosen === 4) {
          const outcome = await waitMode(life, { ...about, help: score.written ? "stuck" : "lit" });
          did("song");
          message = outcome.wrong ? `${outcome.right} of ${outcome.notes} notes were right on the first try.` : "No wrong keys.";
          main = outcome.share > 0.9 ? 6 : 4;
        }
        if (chosen === 5) {
          // What is chosen above, again and again, without a beat. Only the lowest key ends it.
          asking();
          for (let round = 0; ; round++) {
            stage.clear();
            stage.menuKey(true);
            stage.say(part ? named(score, from, to) : score.title, "It repeats at your pace. The lowest key stops it.", "");
            if (round) stage.tell(round === 1 ? "Played once. Again." : `Played ${round} times. Again.`, "good");
            main = 5;
            await waitMode(life, { ...about, help: score.written ? "stuck" : "lit" });
            did("song");
            save();
            sound.done();
            await life.wait(500);
          }
        }
        if (chosen === 6) {
          const outcome = await beatMode(life, { ...about, speed: speeds[speed] });
          if (outcome.empty) { main = 6; lost = input.cut; message = outcome.away ? "OddKeys stopped while you were in another window. Nothing was counted." : lost ? gone() : "No key was pressed, so nothing was counted."; continue; }
          did("song");
          const { title, text } = review(outcome, score);
          const before = starsOf(progress.songs[score.id]);
          if (!part && hands[hand] === all && style === "written") {
            const best = progress.songs[score.id];
            if (asGood({ right: outcome.share, speed: speeds[speed] }, best)) progress.songs[score.id] = { at: Date.now(), speed: speeds[speed], right: outcome.share };
            // Playing it again counts as practice, even if it was better before.
            else if (best) best.at = Date.now();
            // Whoever played it before OddKeys kept first tries has none.
            if (!best) keepFirst(score.id, outcome.take, speeds[speed]);
          }
          if (part && outcome.share >= 0.8) partSpeed(score.id, speeds[speed]);
          const stars = starsOf(progress.songs[score.id]);
          const result = outcome.why?.place ? { accuracy: outcome.share, rating: progress.rating, change: 0 } : count(levelOf(score, hands[hand], all, speeds[speed]), outcome.share, outcome.notes);
          save();
          const next = await showResult(life, { outcome, score, from, to, speed: speeds[speed], slower: speeds[Math.max(0, speed - 1)], faster: speeds[speed + 1], result, title, text, hear: () => hearBoth(life, { ...about, speed: speeds[speed] }, outcome.take!) });
          main = 6;
          if (stars > before) { message = stars === 3 ? "3 stars. That is the whole song at full speed." : `${stars === 1 ? "Your first star" : "2 stars"}. The next one: ${nextStar(stars)}.`; party(); starsLand(stars, before); }
          if (next === "slower") speed = Math.max(0, speed - 1);
          if (next === "faster") speed = Math.min(speeds.length - 1, speed + 1);
          // It plays right away, except when there is a new star to look at.
          if ((next === "again" || next === "slower" || next === "faster") && !message) redo = 8;
          if (next === "bar") {
            const bar = hardest(outcome)!;
            await fix(life, about, [bar, bar]);
            asking();
          }
          if (next === "on" && outcome.share >= 0.9 && speed < speeds.length - 1) { speed++; if (stars === before) message = `Next time at ${Math.round(speeds[speed] * 100)}%.`; }
        }
        save();
      }
    } catch (error) {
      if (error instanceof Stop && !scope.ended && (back || again)) { sound.quiet(); continue; }
      if (!(error instanceof Stop) || scope.ended || !left) throw error;
      sound.quiet();
      return;
    } finally { life.end(); stage.onMenu = stage.onAgain = null; }
  }
}
