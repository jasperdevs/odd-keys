/** Before you play: where each hand goes. Only when it is another place than the last one you saw. */
import { handAt, type Fingers } from "./hand.ts";
import { isBlack, letterOf, pretty, type Hand, type Note } from "./score.ts";

export interface Place { side: Hand; fingers: Fingers; first: number[]; key: number }
const names = ["Thumb", "Finger 2", "Middle finger", "Finger 4", "Little finger"];

/** Where the hands lie when these notes begin. Without fingers in the music there is nothing to show. */
export function placesOf(given: Note[], song: Note[] = []): Place[] {
  // A part that begins without a finger has the one that the same key had before.
  const notes = given.map((note, i) => (note.finger || given.slice(0, i).some((one) => one.hand === note.hand) ? note : { ...note, finger: [...song].filter((one) => one.start < note.start).reverse().find((one) => one.hand === note.hand && one.midi === note.midi && one.finger)?.finger }));
  return (["l", "r"] as const).flatMap((side): Place[] => {
    const own = notes.filter((note) => note.hand === side).sort((a, b) => a.start - b.start || a.midi - b.midi), start = own[0]?.start;
    // Without a finger on the first note nobody can say where the hand goes.
    if (!own.length || !own.some((note) => note.start === start && note.finger)) return [];
    const [fingers] = handAt(own.filter((note) => note.finger && String(note.finger).length === 1), side);
    if (!fingers) return [];
    const first = own.filter((note) => note.start === start && note.finger).map((note) => note.finger!);
    return [{ side, fingers, first, key: fingers[first[0] - 1]! }];
  });
}
/** "Right hand: thumb on C, little finger on G." The two ends say it all, and the first finger if it is none of them. */
export function placeText(places: Place[], flat = false): string {
  return places.map(({ side, fingers, first }) => {
    const say = (finger: number) => { const midi = fingers[finger - 1]; return midi === null ? "" : `${names[finger - 1].toLowerCase()} on ${pretty(letterOf(midi, flat && isBlack(midi)))}`; };
    const start = first[0], ends = side === "r" ? [1, 5] : [5, 1];
    return `${side === "r" ? "Right" : "Left"} hand: ${ends.map(say).filter(Boolean).join(", ")}. ${names[start - 1]} plays first.`;
  }).join(" ");
}
const shown = new Map<Hand, Fingers>();
/** A finger that isn't needed says nothing. So a hand is where it was if all fingers that are known both times lie on the same keys. */
const same = (one: Fingers, other: Fingers) => { const both = one.map((midi, i) => [midi, other[i]]).filter(([a, b]) => a !== null && b !== null); return both.length > 1 && both.every(([a, b]) => a === b); };
/** Whether every hand is still where it was shown last. */
export const known = (places: Place[]) => places.every(({ side, fingers }) => shown.has(side) && same(fingers, shown.get(side)!));
export const saw = (places: Place[]) => { for (const { side, fingers } of places) { const before = shown.get(side); shown.set(side, before && same(fingers, before) ? fingers.map((midi, i) => midi ?? before[i]) as Fingers : fingers); } };
export const forget = () => shown.clear();
