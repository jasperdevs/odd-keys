/** The screen that shows where your hands go, before a song or a part of it begins. */
import { forget, known, placesOf, placeText, saw } from "./place.ts";
import type { Scope } from "./scope.ts";
import { pick, type Hands, type Score } from "./score.ts";
import { stage } from "./stage.ts";
import { settings } from "./store.ts";

export { forget };
/** Shows it, unless your hands are there already. Returns whether there was something to see. */
export async function place(scope: Scope, score: Score, hands: Hands, from: number, to: number): Promise<boolean> {
  const places = placesOf(pick(score, hands, from, to), score.notes);
  if (!settings.places || !places.length || known(places)) { saw(places); return false; }
  saw(places);
  const all = places.flatMap(({ fingers }) => fingers.filter((midi): midi is number => midi !== null && midi >= 21 && midi <= 108)), flat = /b/.test(score.key ?? "") || score.notes.some(({ name }) => /[A-G]b/.test(name));
  stage.say(places.length > 1 ? "Put your hands here" : "Put your hand here", `${placeText(places, flat)}${score.guessed ? " These fingers are only a suggestion." : ""}`);
  stage.zoom(all, flat, undefined, true);
  for (const { side, fingers, first } of places) stage.closeup.hold(fingers, side, first);
  stage.light(places.flatMap(({ side, fingers, first }) => first.map((finger) => ({ midi: fingers[finger - 1]!, finger, hand: side }))));
  await stage.next(scope, "Press any key when you're ready");
  return true;
}
