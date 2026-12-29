/** Before you play: where each hand goes. Only when it is another place than the last one you saw. */
import { handAt, type Fingers } from "./hand.ts";
import { isBlack, letterOf, midiOf, nameOf, pretty, type Hand, type Names, type Note } from "./score.ts";

export interface Place { side: Hand; fingers: Fingers; first: number[]; key: number; /** The other hand starts, and this one comes in later. */ waits?: boolean; /** The fingers that press a key before the hand moves. The others only rest. */ plays?: number[]; /** The song has another key with the same letter, so a finger that only rests may lie wrong. */ guess?: boolean }
const names = ["Thumb", "Finger 2", "Middle finger", "Finger 4", "Little finger"];

/** Where the hands lie when these notes begin. Without fingers in the music there is nothing to show. */
export function placesOf(given: Note[], song: Note[] = []): Place[] {
  // A part that begins without a finger has the one that the same key had before.
  const notes = given.map((note, i) => (note.finger || given.slice(0, i).some((one) => one.hand === note.hand && one.start < note.start) ? note : { ...note, finger: [...song].filter((one) => one.start < note.start).reverse().find((one) => one.hand === note.hand && one.midi === note.midi && one.finger)?.finger }));
  const begin = Math.min(...given.map((note) => note.start));
  return (["l", "r"] as const).flatMap((side): Place[] => {
    const own = notes.filter((note) => note.hand === side).sort((a, b) => a.start - b.start || a.midi - b.midi), start = own[0]?.start;
    // Without a finger on the first note nobody can say where the hand goes.
    if (!own.length || !own.some((note) => note.start === start && note.finger)) return [];
    const known = own.filter((note) => note.finger && String(note.finger).length === 1), all = handAt(known, side), fingers = all[0];
    if (!fingers) return [];
    const plays = [...new Set(known.filter((_, i) => all[i] === fingers).map((note) => note.finger!))].sort();
    const first = own.filter((note) => note.start === start && note.finger).map((note) => note.finger!);
    const guess = [fingers[0], fingers[4]].some((midi) => midi !== null && !song.some((note) => note.midi % 12 === midi % 12) && song.some((note) => note.name[0] === nameOf(midi)[0]));
    return [{ side, fingers, first, key: fingers[first[0] - 1]!, waits: start > begin, plays, guess }];
  });
}
/** "Right hand: thumb on C, little finger on G." The two ends say it all, and the first finger if it is none of them. */
export function placeText(places: Place[], flat: Names = false): string {
  return places.map(({ side, fingers, first, waits, plays, guess }) => {
    const say = (finger: number) => { const midi = fingers[finger - 1]; return midi === null ? "" : `${names[finger - 1].toLowerCase()} on ${pretty(letterOf(midi, flat))}`; };
    const start = first[0], five = !guess && fingers.every((midi) => midi !== null && !isBlack(midi)) && Math.abs(fingers[4]! - fingers[0]!) <= 8;
    // A finger that only rests is named when all five lie next to each other. Anywhere else its key would be a guess.
    const out = five || !plays?.length ? [1, 5] : [plays[0], plays.at(-1)!], ends = [...new Set(side === "r" ? out : [...out].reverse())];
    // Two keys with the same letter are an octave apart, and that has to be said.
    const [low, high] = [ends[0], ends.at(-1)!].map((finger) => fingers[finger - 1]), twins = ends.length > 1 && low !== null && high !== null && low % 12 === high % 12, other = (text: string, i: number) => (i && twins ? text.replace(" on ", " on the next ") : text);
    // By ear, "on C" is the nearest C. Anywhere else it has to be said which one.
    const far = (text: string, midi: number | null) => {
      if (midi === null || (side === "l" ? midi > 47 && midi < 60 : midi > 59 && midi < 72)) return text;
      if (midi === 60) return text.replace(" on ", " on middle ");
      const above = midi > 60, count = Math.floor(Math.abs(midi - 60) / 12) + (midi % 12 ? 1 : 0), nth = ["next", "second", "third", "fourth"][count - 1];
      return nth ? `${text.replace(" on ", ` on the ${nth} `)} ${above ? "above" : "below"} middle C` : text;
    };
    return `${side === "r" ? "Right" : "Left"} hand: ${ends.map((finger, i) => (i ? other(say(finger), i) : far(say(finger), fingers[finger - 1]))).filter(Boolean).join(", ")}.${start && !waits ? ` ${ends.includes(start) ? names[start - 1] : `${say(start)[0].toUpperCase()}${say(start).slice(1)}`} plays first.` : ""}`;
  }).join(" ");
}
/** The five white keys that these notes are read on, one hand or both. Notes that need a move have no place. */
export function readingPlaces(pool: string[], hand?: Hand): Place[] {
  const keys = pool.map(midiOf), at = (side: Hand, ...thumbs: number[][]) => {
    const own = keys.filter((midi) => (hand ? hand === side : side === "l" ? midi < 60 : midi >= 60)), fingers = thumbs.find((five) => own.every((midi) => five.includes(midi)));
    return !own.length ? [] : fingers ? [{ side, fingers: (side === "l" ? [...fingers].reverse() : fingers) as Fingers, first: [], key: fingers[0] }] : null;
  };
  const left = at("l", [48, 50, 52, 53, 55]), right = at("r", [60, 62, 64, 65, 67], [67, 69, 71, 72, 74]);
  return left && right ? [...left, ...right] : [];
}
const shown = new Map<Hand, Fingers>();
/** A finger that isn't needed says nothing. So a hand is where it was if all fingers that are known both times lie on the same keys. */
const same = (one: Fingers, other: Fingers) => { const both = one.map((midi, i) => [midi, other[i]]).filter(([a, b]) => a !== null && b !== null); return both.length > 1 && both.every(([a, b]) => a === b); };
/** Whether every hand is still where it was shown last. */
export const known = (places: Place[]) => places.every(({ side, fingers }) => shown.has(side) && same(fingers, shown.get(side)!));
export const saw = (places: Place[]) => { for (const { side, fingers } of places) { const before = shown.get(side); shown.set(side, before && same(fingers, before) ? fingers.map((midi, i) => midi ?? before[i]) as Fingers : fingers); } };
export const forget = () => shown.clear();
