/** The screen that shows where your hands go, before a song or a part of it begins. */
import { forget, known, placesOf, placeText, saw, type Place } from "./place.ts";
import type { Scope } from "./scope.ts";
import { flatKey, namesIn, pick, type Names, type Hands, type Score } from "./score.ts";
import { stage } from "./stage.ts";
import { settings } from "./store.ts";

export { forget };
/** Shows it, unless your hands are there already. Returns whether there was something to see. */
export async function place(scope: Scope, score: Score, hands: Hands, from: number, to: number): Promise<boolean> {
  return placeAt(scope, placesOf(pick(score, hands, from, to), score.notes), flatKey(score.key) || score.notes.some(({ name }) => /[A-G]b/.test(name)), score.guessed, namesIn(score.notes, flatKey(score.key)));
}
export async function placeAt(scope: Scope, places: Place[], flat = false, guessed = false, names: Names = flat): Promise<boolean> {
  if (!settings.places || !places.length || known(places)) { saw(places); return false; }
  saw(places);
  const all = places.flatMap(({ fingers }) => fingers.filter((midi): midi is number => midi !== null && midi >= 21 && midi <= 108));
  stage.say(places.length > 1 ? "Put your hands here" : "Put your hand here", `${placeText(places, names)}${guessed ? " These fingers are only a suggestion." : ""}`);
  stage.zoom(all, names, undefined, true);
  for (const { side, fingers, first, waits } of places) stage.closeup.hold(fingers, side, waits ? [] : first);
  stage.light(places.flatMap(({ side, fingers, first, waits }) => (waits ? [] : first).map((finger) => ({ midi: fingers[finger - 1]!, finger, hand: side }))));
  await stage.next(scope, "Press any key when you're ready");
  return true;
}
