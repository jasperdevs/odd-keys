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
    return `${side === "r" ? "Right" : "Left"} hand: ${ends.map(say).filter(Boolean).join(", ")}. ${names[start - 1]} starts.`;
  }).join(" ");
}
let shown = "";
const mark = (places: Place[]) => places.map(({ side, fingers }) => `${side}${fingers.join()}`);
/** Whether every hand is still where it was shown last. */
export const known = (places: Place[]) => mark(places).every((one) => shown.split("|").includes(one));
export const saw = (places: Place[]) => { const own = mark(places), rest = shown.split("|").filter((one) => one && !own.some((two) => two[0] === one[0])); shown = [...rest, ...own].join("|"); };
export const forget = () => { shown = ""; };
