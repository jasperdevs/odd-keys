/** Play along: a real song from the first weeks on. OddKeys plays it, and you add as much as you can. Nothing here can be failed, and no lesson waits for it. */
import type { Song } from "../content/songs.ts";
import { has } from "./compose.ts";
import { easy, tuneKnown, whole, type Easy, type Few } from "./easy.ts";
import { did } from "./goals.ts";
import { input } from "./input.ts";
import { beatMode, lay, listen, type Part } from "./practice.ts";
import { midiOf } from "./score.ts";
import { Stop, type Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { playedToday, progress, save, saveSettings, settings } from "./store.ts";
import { learning, lettersTaught } from "./taught.ts";
import type { Top } from "./player.ts";
import { party } from "./xp.ts";

const every = ["C", "D", "E", "F", "G", "A", "B", "C#", "D#", "F#", "G#", "A#", "Db", "Eb", "Gb", "Ab", "Bb"];
export const lettersNow = () => (learning() ? lettersTaught() : new Set(every));

/** From the first song on, with the beat and a hand that stays in its place. */
export const canJoin = () => has("hot-cross-buns");
/** 1 and 2 are a few notes and more of them, 3 is the tune. */
export type Step = 1 | 2 | 3;
export const stepNames: Record<Step, string> = { 1: "A few notes", 2: "More notes", 3: "The tune" };
const fews: Record<1 | 2, Few> = { 1: "one", 2: "more" };

export async function along(one: Song, scope: Scope, top: Top): Promise<"left" | "song"> {
  const letters = lettersNow(), song = whole(one.score)!;
  const parts = new Map<Step, Easy>();
  for (const at of [1, 2] as const) { const made = easy(one.score, fews[at], letters); if (made && (at === 1 || made.score.notes.length > parts.get(1)!.score.notes.length)) parts.set(at, made); }
  const steps: Step[] = [...parts.keys()];
  // Both hands and the page are a matter of the lessons, so the tune waits until its keys are known.
  const tune = tuneKnown(one.score, letters) && (one.level < 3 || !learning() || has(one.id));
  if (tune) steps.push(3);
  let step = steps.findLast((at) => at <= (progress.along[one.id]?.step ?? 0) + 1) ?? 1;
  let message = "", ready = false;
  /** What was started over with the button. */
  let redo: number | null = null;
  top.name(one.score.title, one.score.by);
  top.progress(0, 0);
  playedToday();
  await scope.until(sound.ready(song.notes.map(({ midi }) => midi)));
  let lost = false;
  for (;;) {
    const life = scope.child();
    let left = false, again = false;
    if (lost) life.atEnd(input.on("change", () => { if (input.cut) return; lost = false; message = "Your piano is back."; again = true; life.end(); }));
    stage.clear();
    stage.menuKey(true);
    stage.onMenu = () => { left = true; life.end(); };
    const mine = step < 3 ? parts.get(step)! : null;
    const about: Part & { speed: number } = mine
      ? { score: mine.score, song: mine.song, hands: "r", fingers: true, names: true, help: "lit", band: settings.band, noCount: true, speed: mine.speed }
      : { score: song, hands: "r", fingers: true, help: "lit", band: settings.band, noCount: true, speed: 0.6 };
    // Only a letter could be any of seven keys.
    const thumb = mine ? midiOf(mine.thumb) : 60, there = thumb === 60 ? "middle C" : `the ${thumb > 71 ? "second " : ""}${mine!.thumb[0]} ${thumb > 60 ? "above" : "below"} middle C`;
    const where = mine ? `Put your right thumb on ${there}, with one finger on each key. Keep your hand there.` : "Now you play the tune. It's slower, and OddKeys plays the left hand.";
    stage.say(one.score.title, `${message} ${where}`.trim(), message || (mine ? `Right thumb on ${there}.` : "Now the tune."));
    lay(about);
    if (mine) stage.light([{ midi: thumb, finger: 1, hand: "r" }]);
    try {
      const picked = redo ?? await stage.choose(life, [
        { label: stepNames[step], about: steps.length > 1 ? undefined : "More comes with your lessons", quiet: steps.length > 1 },
        { label: settings.band ? "Band on" : "Band off", quiet: true },
        { label: "Listen" },
        { label: ready ? "Play again" : "Play along", main: true },
        ...(tune ? [{ label: "The whole song", about: "Practice it" }] : []),
      ], { calm: !!message });
      message = ""; lost = false;
      redo = null;
      if (picked === 2 || picked === 3) stage.onAgain = () => { redo = picked; again = true; life.end(); };
      if (picked === 0) { step = steps[(steps.indexOf(step) + 1) % steps.length]; ready = false; }
      if (picked === 1) {
        settings.band = !settings.band;
        if (settings.band) void sound.loadBand();
        saveSettings();
        message = !settings.band ? "The band is off." : input.listening ? "The band only works if your piano is connected with a cable or Bluetooth." : "Drums and a bass play along now.";
      }
      if (picked === 4) return "song";
      if (picked < 2) continue;
      stage.clear();
      stage.menuKey(true);
      if (picked === 2) { stage.say(one.score.title, "This is the whole song.", ""); await listen(life, { score: song, hands: "b", band: settings.band, noCount: true, speed: 1 }); continue; }
      stage.say(one.score.title, "The song keeps playing. If you miss a note, join in at the next one.", "");
      const outcome = await beatMode(life, about);
      if (outcome.empty) { lost = input.cut; message = lost ? "The connection to your piano was lost." : "No key was pressed. Join in whenever you like."; continue; }
      did("fun");
      ready = true;
      const good = outcome.right >= outcome.notes * 0.85;
      message = `You played ${outcome.right} of ${outcome.notes} notes.`;
      if (good) {
        const best = progress.along[one.id]?.step ?? 0;
        if (step >= best) progress.along[one.id] = { at: Date.now(), step };
        if (step > best) party();
        const next = steps[steps.indexOf(step) + 1];
        if (next) { step = next; ready = false; message += " If you like, try a bigger part now."; }
      }
      save();
    } catch (error) {
      if (error instanceof Stop && !scope.ended && again) { sound.quiet(); continue; }
      if (!(error instanceof Stop) || scope.ended || !left) throw error;
      sound.quiet();
      return "left";
    } finally { life.end(); stage.onMenu = stage.onAgain = null; }
  }
}
