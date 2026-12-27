/** Every sign that the course explains, to look up what you forgot. */
import type { SongText } from "./score.ts";

export interface SignCard { name: string; about: string; /** The lesson that teaches it. */ lesson: string; sheet: Pick<SongText, "right" | "left" | "time" | "key" | "dynamics" | "phrases" | "chords" | "marks">; /** Shows the time signature. */ time?: boolean; fingers?: boolean }
export const signs: { title: string; all: SignCard[] }[] = [
  { title: "How long", all: [
    { name: "Whole note", about: "4 beats. It is hollow and has no stem.", lesson: "whole-notes", sheet: { right: "C5w" } },
    { name: "Half note", about: "2 beats. It is hollow, with a stem.", lesson: "note-lengths", sheet: { right: "C5h", time: [2, 4] } },
    { name: "Quarter note", about: "1 beat. It is filled, with a stem.", lesson: "note-lengths", sheet: { right: "C5q", time: [1, 4] } },
    { name: "Eighth notes", about: "Half a beat each. A beam joins two or more of them.", lesson: "eighths", sheet: { right: "C5e C5", time: [1, 4] } },
    { name: "Sixteenth notes", about: "Four of them fit in one beat. Two beams join them.", lesson: "sixteenths", sheet: { right: "C5s C5 C5 C5", time: [1, 4] } },
    { name: "Dot", about: "It makes a note longer, by half of what it was. This one is 3 beats.", lesson: "three-beats", sheet: { right: "C5h.", time: [3, 4] } },
    { name: "Tie", about: "A curve between two notes on the same key. Press once, and hold it for both.", lesson: "early-notes", sheet: { right: "C5h~ C5h" } },
  ] },
  { title: "Silence", all: [
    { name: "Eighth rest", about: "Half a beat of silence. It has one flag.", lesson: "early-notes", sheet: { right: "C5e re", time: [1, 4] } },
    { name: "Quarter rest", about: "1 beat of silence.", lesson: "first-rests", sheet: { right: "C5q rq", time: [2, 4] } },
    { name: "Half rest", about: "2 beats of silence. The block sits on a line.", lesson: "first-rests", sheet: { right: "C5h rh" } },
    { name: "Whole bar rest", about: "A whole bar of silence. The block hangs from a line.", lesson: "first-rests", sheet: { right: "R" } },
  ] },
  { title: "Where it is", all: [
    { name: "Treble clef", about: "The higher staff, mostly for the right hand. Its curl goes around the G line.", lesson: "c-and-g", sheet: { right: "G4w" } },
    { name: "Bass clef", about: "The lower staff, mostly for the left hand. The F line runs between its two dots.", lesson: "bass-fg", sheet: { left: "F3w" } },
    { name: "Middle C", about: "It has a short line of its own, just below the treble staff.", lesson: "c-and-g", sheet: { right: "C4w" } },
    { name: "Time signature", about: "The top number is how many beats a bar has. A 4 below means that a quarter note is one beat.", lesson: "three-beats", sheet: { right: "G4q A4 B4", time: [3, 4] }, time: true },
  ] },
  { title: "Black keys", all: [
    { name: "Sharp", about: "Play the very next key to the right. It counts until the bar ends.", lesson: "black-notes", sheet: { right: "F#4w" } },
    { name: "Flat", about: "Play the very next key to the left. It counts until the bar ends.", lesson: "black-notes", sheet: { right: "Bb4w" } },
    { name: "Natural", about: "It cancels a sharp or a flat.", lesson: "black-notes", sheet: { right: "F#4h F4" } },
    { name: "Key signature", about: "A sharp or flat at the start counts for the whole piece, in every octave.", lesson: "g-major", sheet: { right: "G4w", key: "G" } },
  ] },
  { title: "Where to go next", all: [
    { name: "Repeat", about: "Play the part between the dotted lines twice.", lesson: "repeats", sheet: { right: "C5q B4 A4 G4", marks: { 1: ["open", "close"] } } },
    { name: "Two endings", about: "The first time, play the bar under 1. The second time, skip it and play the bar under 2.", lesson: "repeats", sheet: { right: "G4w|C5w", marks: { 1: ["1.", "close"], 2: ["2."] } } },
    { name: "D.C. al Fine", about: "Go back to the first bar, and stop at the word Fine.", lesson: "from-the-top", sheet: { right: "C5q B4 A4 G4", marks: { 1: ["D.C. al Fine"] } } },
    { name: "8va", about: "Play one octave higher than written.", lesson: "octave-sign", sheet: { right: "C5h E5", marks: { 1: ["8va"] } } },
  ] },
  { title: "How to play it", all: [
    { name: "Staccato", about: "A dot above or below a note means you play it short. A dot beside it makes it longer.", lesson: "dots-accents", sheet: { right: "C5h' A4'" } },
    { name: "Accent", about: "This note is stronger than the others.", lesson: "dots-accents", sheet: { right: "C5h> A4>" } },
    { name: "Fermata", about: "Hold it longer than written, as long as it feels right.", lesson: "dots-accents", sheet: { right: "C5w^" } },
    { name: "Crescendo", about: "The wedge gets wider. Play louder, little by little.", lesson: "getting-louder", sheet: { right: "G4q A4 B4 C5", dynamics: "<" } },
    { name: "Diminuendo", about: "The wedge gets narrower. Play softer, little by little.", lesson: "getting-louder", sheet: { right: "C5q B4 A4 G4", dynamics: ">" } },
    { name: "Mezzo", about: "It means medium. mp is a little soft, mf is a little loud.", lesson: "tempo-words", sheet: { right: "C5h G4", dynamics: "mf" } },
    { name: "rit.", about: "Get slower, little by little.", lesson: "tempo-words", sheet: { right: "C5q B4 A4 G4", marks: { 1: ["rit."] } } },
    { name: "Phrase", about: "The notes under the curve belong together. Join them, and lift your hand a little at the end.", lesson: "phrases", sheet: { right: "C5q B4 A4 G4", phrases: "1-1" } },
    { name: "Forte", about: "An f means loud.", lesson: "loud-soft", sheet: { right: "C5h G4", dynamics: "f" } },
    { name: "Piano", about: "A p means soft.", lesson: "loud-soft", sheet: { right: "C5h G4", dynamics: "p" } },
    { name: "Finger numbers", about: "1 is the thumb and 5 is the little finger, on both hands.", lesson: "fingers", sheet: { right: "C5q/1 E5/3 G5/5 r" }, fingers: true },
    { name: "Chord letter", about: "The chord to play here. A letter alone is major, and a small m is minor.", lesson: "lead-sheet", sheet: { right: "E4h G4", chords: "C" } },
  ] },
];
