/** Turns the microphone on, and learns how this piano is tuned. */
import { after } from "./clock.ts";
import { HEARS, microphone } from "./mic.ts";
import type { Scope } from "./scope.ts";
import { stage } from "./stage.ts";
import { saveSettings, settings } from "./store.ts";

export function micProblem(error: unknown): string {
  const { name } = error as DOMException;
  return /NotAllowed|Security/.test(name) ? "The browser didn't allow it. Click the icon to the left of the address to change that."
    : /NotFound/.test(name) ? "This computer has no microphone, or it isn't plugged in."
    : "The microphone didn't start. Another program may be using it.";
}
/** Each way to connect has its own range and its own delay. */
export function chooseWay(way: typeof settings.way) {
  if ((way === "mic") !== (settings.way === "mic")) Object.assign(settings, way === "mic" ? HEARS : { low: 21, high: 108 }, settings.device ? {} : { late: 0 });
  if (way !== "mic") microphone.stop();
  settings.way = way;
  saveSettings();
}
/** False means that you want to choose another way. */
export async function tuneIn(mine: Scope): Promise<boolean> {
  let all: number[] = [];
  for (;;) {
    all = [];
    stage.clear();
    stage.show("nothing");
    stage.say("Turn the microphone on", "Allow it if the browser asks. The sound stays in this browser.");
    try { await microphone.start(); } catch (error) {
      if (mine.ended) return false;
      stage.say("The microphone isn't on yet", micProblem(error));
      if (await stage.choose(mine, [{ label: "Another way" }, { label: "Try again", main: true }]) === 0) return false;
      continue;
    }
    if (mine.ended) return false;
    stage.say("Press middle C 3 times", "It is near the middle, left of two black keys. Wait a moment each time.");
    stage.light([60]);
    const life = mine.child();
    life.atEnd(() => { microphone.onPitch = null; });
    const tuned = await Promise.race([life.promise<boolean>((done) => {
      const quiet = after(15000, () => { if (!all.length) stage.tell("I don't hear your piano yet. Move this computer closer."); });
      life.atEnd(() => clearTimeout(quiet));
      microphone.onPitch = (cents, like) => {
        if (like < 0.3 || Math.abs(cents) > 70) { stage.tell("That sounded like another key.", "wrong"); return; }
        all.push(cents);
        stage.tell(all.length < 3 ? `Good, ${3 - all.length} more.` : "", "good", all.length < 3 ? `${3 - all.length} more.` : "");
        stage.mark(60, true);
        stage.count(all.length, 3);
        if (all.length === 3) done(true);
      };
    }), mine.wait(45000).then(() => false)]);
    life.end();
    stage.light([]);
    if (tuned) break;
    stage.say("I don't hear a clear C", "Move this computer closer to the piano, and make sure the room is quiet.");
    if (await stage.choose(mine, [{ label: "Another way" }, { label: "Try again", main: true }]) === 0) { microphone.stop(); return false; }
  }
  settings.cents = all.sort((a, b) => a - b)[1];
  microphone.tune(settings.cents);
  await mine.wait(500);
  stage.say("Where do you hear this computer?", "With headphones, OddKeys hears your piano best. You can leave one ear free.");
  settings.speakers = await stage.choose(mine, [{ label: "Speakers" }, { label: "Headphones", main: true }]) === 0;
  settings.examples = "computer";
  saveSettings();
  return true;
}
