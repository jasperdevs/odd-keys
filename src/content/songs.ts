/** The songs. All of them are free for everyone: they are old enough, or were written for OddKeys. See score.ts for how to read them. */
import { early } from "./pop.ts";
import { library } from "./library.ts";
import { harder } from "./pieces.ts";
import { read, type Score, type SongText } from "../app/score.ts";

/** Bach's Prelude moves five notes through every bar, always in the same order. */
/** The fingers of these notes, bar by bar: two on the left, three on the right. */
const preludeFingers = "31124 21124 31124 31124 31135 21125 31135 21125 31125 51125 31124 42125 42135 42125 42135 21125 31125 51125 31124 51124 51124 51124 51123 51135 51124 51125 51125 51125 51125 51125 51125 51125".split(" ");
/** The same notes as whole chords, to learn where the hands go. */
export const preludeChords = (from: number, to: number) => {
  const bars = prelude.slice(from - 1, to);
  const fingers = preludeFingers.slice(from - 1, to);
  return { left: bars.map((bar, i) => `${bar[0]}+${bar[1]}w/${fingers[i].slice(0, 2)}`).join("|"), right: bars.map((bar, i) => `${bar.slice(2).join("+")}w/${fingers[i].slice(2)}`).join("|") };
};
const prelude = `C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5
|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 Bb3 E4 G4 C#5|F3 A3 D4 A4 D5|F3 Ab3 D4 F4 B4|E3 G3 C4 G4 C5|E3 F3 A3 C4 F4
|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4|C3 G3 Bb3 C4 E4|F2 F3 A3 C4 E4|F#2 C3 A3 C4 Eb4|Ab2 F3 B3 C4 D4|G2 F3 G3 B3 D4
|G2 E3 G3 C4 E4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|G2 Eb3 A3 C4 F#4|G2 E3 G3 C4 G4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|C2 C3 G3 Bb3 E4`
  .split("|").map((bar) => bar.trim().split(" "));
const twice = (half: string) => `${half} ${half}`;

const texts: (SongText & { level: 1 | 2 | 3 | 4; about: string })[] = [
  {
    id: "hot-cross-buns", title: "Hot Cross Buns", by: "Traditional", level: 1, about: "3 keys, one hand", bpm: 100,
    right: "E4h/3 D4/2|C4w/1|E4h/3 D4/2|C4w/1|C4q/1 C4 C4 C4|D4/2 D4 D4 D4|E4h/3 D4/2|C4w/1",
  },
  {
    id: "mary", title: "Mary Had a Little Lamb", by: "Traditional, United States", level: 1, about: "4 keys, one hand", bpm: 110,
    right: "E4q/3 D4/2 C4/1 D4/2|E4/3 E4 E4h|D4q/2 D4 D4h|E4q/3 G4/5 G4h|E4q/3 D4/2 C4/1 D4/2|E4/3 E4 E4 E4|D4/2 D4 E4/3 D4/2|C4w/1",
  },
  {
    id: "ode-first", title: "Ode to Joy, first part", by: "Ludwig van Beethoven", level: 1, about: "5 keys, one hand, a little simpler", bpm: 110,
    right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|E4/3 D4/2 D4h|E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|D4/2 C4/1 C4h",
  },
  {
    id: "clair-de-la-lune", title: "Au clair de la lune", by: "Traditional, France", level: 1, about: "The first part, 3 keys, one hand", bpm: 110,
    right: "C4q/1 C4 C4 D4/2|E4h/3 D4/2|C4q/1 E4/3 D4/2 D4|C4w/1|C4q/1 C4 C4 D4/2|E4h/3 D4/2|C4q/1 E4/3 D4/2 D4|C4w/1",
  },
  {
    id: "jingle-first", title: "Jingle Bells, one hand", by: "James Lord Pierpont", level: 1, about: "The part everyone knows, a little simpler", bpm: 130,
    right: "E4q/3 E4 E4h|E4q/3 E4 E4h|E4q/3 G4/5 C4/1 D4/2|E4w/3|F4q/4 F4 F4 F4|F4/4 E4/3 E4 E4|E4/3 D4/2 D4 E4/3|D4h/2 G4/5"
      + "|E4q/3 E4 E4h|E4q/3 E4 E4h|E4q/3 G4/5 C4/1 D4/2|E4w/3|F4q/4 F4 F4 F4|F4/4 E4/3 E4 E4|G4/5 G4 F4/4 D4/2|C4w/1",
  },
  {
    id: "aunt-rhody", title: "Go Tell Aunt Rhody", by: "Traditional", level: 1, about: "For the left hand alone", bpm: 110,
    left: "E3h/3 E3q D3/4|C3h/5 C3|D3h/4 D3q F3/2|E3q/3 D3/4 C3h/5|G3h/1 G3q F3/2|E3h/3 E3q E3|D3q/4 C3/5 D3/4 E3/3|C3w/5",
  },
  {
    id: "mary-both", title: "Mary, with both hands", by: "Traditional, United States", level: 2, about: "The left hand plays one long note in each bar", bpm: 110, phrases: "1-4 5-8",
    right: "E4q/3 D4/2 C4/1 D4/2|E4/3 E4 E4h|D4q/2 D4 D4h|E4q/3 G4/5 G4h|E4q/3 D4/2 C4/1 D4/2|E4/3 E4 E4 E4|D4/2 D4 E4/3 D4/2|C4w/1",
    left: "C3w/5|C3|G3/1|C3/5|C3|C3|G3/1|C3/5",
  },
  {
    id: "mary-chords", title: "Mary, with chords", by: "Traditional, United States", level: 2, about: "Only two chords", bpm: 110, chords: "C|C|G|C|C|C|G|C",
    right: "E4q/3 D4/2 C4/1 D4/2|E4/3 E4 E4h|D4q/2 D4 D4h|E4q/3 G4/5 G4h|E4q/3 D4/2 C4/1 D4/2|E4/3 E4 E4 E4|D4/2 D4 E4/3 D4/2|C4w/1",
    left: "C3+E3+G3w/531|C3+E3+G3|B2+D3+G3/531|C3+E3+G3/531|C3+E3+G3|C3+E3+G3|B2+D3+G3/531|C3+E3+G3/531",
  },
  {
    id: "saints", title: "When the Saints Go Marching In", by: "Traditional", level: 2, about: "A tune over long notes", bpm: 130, chords: "|C||C||C||G||C|C|F||C|G|C",
    right: "rq C4/1 E4/3 F4/4|G4w/5|rq C4/1 E4/3 F4/4|G4w/5|rq C4/1 E4/3 F4/4|G4h/5 E4/3|C4/1 E4/3|D4w/2|rq E4/3 E4 D4/2|C4h./1 C4q|E4h/3 G4q/5 G4|G4q/5 F4h./4|rh E4q/3 F4/4|G4h/5 E4/3|C4/1 D4/2|C4w/1",
    left: "R|C3w/5|R|C3w/5|R|C3w/5|C3/5|G3/1|G3|C3/5|C3|F3/2|F3|C3/5|G3/1|C3/5",
  },
  {
    id: "ode", title: "Ode to Joy", by: "Ludwig van Beethoven", level: 2, about: "The whole tune with both hands. Here in C, with one early note moved onto the beat", bpm: 120, chords: "C|G|C|G|C|G|C|G C|G|G|G|C G|C|G|C|G C",
    right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|E4q./3 D4e/2 D4h|E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|D4q./2 C4e/1 C4h"
      + "|D4q/2 D4 E4/3 C4/1|D4/2 E4e/3 F4/4 E4q/3 C4/1|D4/2 E4e/3 F4/4 E4q/3 D4/2|C4/1 D4/2 rh|E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|D4q./2 C4e/1 C4h",
    left: "C3w/5|G3/1|C3/5|G3/1|C3w/5|G3/1|C3/5|G3h/1 C3/5|G3w/1|G3|G3|rh G3/1|C3w/5|G3/1|C3/5|G3h/1 C3/5",
  },
  {
    id: "first-waltz", title: "First Waltz", by: "Written for OddKeys", level: 2, about: "3 beats in a bar", bpm: 110, time: [3, 4], chords: "C|G|G|C|C|G|G|C",
    right: "C4q/1 E4/3 G4/5|G4h/5 F4q/4|D4/2 F4/4 F4|E4h./3|C4q/1 E4/3 G4/5|G4h/5 F4q/4|E4/3 D4/2 D4|C4h./1",
    left: "C3h./5|G3/1|G3|C3/5|C3|G3/1|G3|C3/5",
  },
  {
    id: "jingle", title: "Jingle Bells", by: "James Lord Pierpont", level: 2, about: "The chorus, both hands, with the real rhythm", bpm: 150, chords: "C|C|C|C|F|C|D|G|C|C|C|C|F|C|G|C",
    right: "E4q/3 E4 E4h|E4q/3 E4 E4h|E4q/3 G4/5 C4q./1 D4e/2|E4w/3|F4q/4 F4 F4q. F4e|F4q/4 E4/3 E4 E4e E4|E4q/3 D4/2 D4 E4/3|D4h/2 G4/5"
      + "|E4q/3 E4 E4h|E4q/3 E4 E4h|E4q/3 G4/5 C4q./1 D4e/2|E4w/3|F4q/4 F4 F4q. F4e|F4q/4 E4/3 E4 E4e E4|G4q/5 G4 F4/4 D4/2|C4w/1",
    left: "C3w/5|C3|C3|C3|F3/2|C3/5|D3/4|G3/1|C3/5|C3|C3|C3|F3/2|C3/5|G3/1|C3/5",
  },
  {
    id: "frere-jacques", title: "Frère Jacques", by: "Traditional, France", level: 2, about: "With eighth notes. The right hand moves over by one key", bpm: 110, dynamics: "f|p|f|p|f|p|f|p", chords: "C|C|C|C|C|C|C G C C|C G C C",
    right: "C4q/1 D4/2 E4/3 C4/1|C4/1 D4/2 E4/3 C4/1|E4/2 F4/3 G4h/4|E4q/2 F4/3 G4h/4|G4e/4 A4/5 G4/4 F4/3 E4q/2 C4/1|G4e/4 A4/5 G4/4 F4/3 E4q/2 C4/1|C4q/1 r C4h|C4q/1 r C4h",
    left: "C3w/5|C3|C3|C3|C3|C3|rq G3/1 C3h/5|rq G3/1 C3h/5",
  },
  {
    id: "london-bridge", title: "London Bridge", by: "Traditional, England", level: 2, about: "With dotted notes", bpm: 120, phrases: "1-4 5-8", chords: "C|C|G|C|C|C|G|C",
    right: "G4q./4 A4e/5 G4q/4 F4/3|E4/2 F4/3 G4h/4|D4q/1 E4/2 F4h/3|E4q/2 F4/3 G4h/4|G4q./4 A4e/5 G4q/4 F4/3|E4/2 F4/3 G4h/4|D4h/1 G4/4|E4q/2 C4h./1",
    left: "C3w/5|C3|G3/1|C3/5|C3|C3|G3/1|C3/5",
  },
  {
    id: "twinkle", title: "Twinkle, Twinkle, Little Star", by: "Traditional, France", level: 2, about: "A tune over chords", bpm: 110,
    chords: "C|F C|F C|G C|C F|C G|C F|C G|C|F C|F C|G C",
    right: "C4q/1 C4 G4/4 G4|A4/5 A4 G4h/4|F4q/4 F4 E4/3 E4|D4/2 D4 C4h/1|G4q/5 G4 F4/4 F4|E4/3 E4 D4h/2|G4q/5 G4 F4/4 F4|E4/3 E4 D4h/2|C4q/1 C4 G4/4 G4|A4/5 A4 G4h/4|F4q/4 F4 E4/3 E4|D4/2 D4 C4h/1",
    left: "C3+E3+G3w/531|C3+F3+A3h/521 C3+E3+G3/531|C3+F3+A3/521 C3+E3+G3/531|B2+D3+G3/531 C3+E3+G3/531|C3+E3+G3/531 C3+F3+A3/521|C3+E3+G3/531 B2+D3+G3/531|C3+E3+G3/531 C3+F3+A3/521|C3+E3+G3/531 B2+D3+G3/531"
      + "|C3+E3+G3w/531|C3+F3+A3h/521 C3+E3+G3/531|C3+F3+A3/521 C3+E3+G3/531|B2+D3+G3/531 C3+E3+G3/531",
  },
  {
    id: "four-chords", title: "Four Chords", by: "Written for OddKeys", level: 3, about: "The chords of many pop songs", bpm: 90, chords: "C|G|Am|F|C|G|Am|F|C", pedal: true,
    right: "E4+G4+C5q/125 E4+G4+C5 E4+G4+C5 E4+G4+C5|D4+G4+B4/135 D4+G4+B4 D4+G4+B4 D4+G4+B4|E4+A4+C5/135 E4+A4+C5 E4+A4+C5 E4+A4+C5|F4+A4+C5/135 F4+A4+C5 F4+A4+C5 F4+A4+C5"
      + "|E4+G4+C5/125 E4+G4+C5 E4+G4+C5 E4+G4+C5|D4+G4+B4/135 D4+G4+B4 D4+G4+B4 D4+G4+B4|E4+A4+C5/135 E4+A4+C5 E4+A4+C5 E4+A4+C5|F4+A4+C5/135 F4+A4+C5 F4+A4+C5 F4+A4+C5|E4+G4+C5w/125",
    left: "C3w/1|G2/4|A2/3|F2/5|C3/1|G2/4|A2/3|F2/5|C3/1",
  },
  {
    id: "silent-night", title: "Silent Night", by: "Franz Xaver Gruber", level: 3, about: "The right hand moves up and down a lot. Here in C", bpm: 90, time: [3, 4], pedal: true,
    chords: "C|C|C|C|G|G|C|C|F|F|C|C|F|F|C|C|G|G|C|C|C|G|C|C",
    right: "G4q./3 A4e/4 G4q/3|E4h./1|G4q./3 A4e/4 G4q/3|E4h./1|D5h/5 D5q|B4h./3|C5h/4 C5q|G4h./1|A4h/3 A4q|C5q./5 B4e/4 A4q/3|G4q./2 A4e/3 G4q/2|E4h./1|A4h/3 A4q|C5q./5 B4e/4 A4q/3|G4q./2 A4e/3 G4q/2|E4h./1"
      + "|D5h/3 D5q|F5q./5 D5e/3 B4q/1|C5h./2|E5/4|C5q./5 G4e/3 E4q/1|G4q./5 F4e/4 D4q/2|C4h.~/1|C4",
    left: "C3q/5 G3/1 E3/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|G2/5 D3/1 B2/3|G2/5 D3/1 B2/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|F2/5 C3/1 A2/3|F2/5 C3/1 A2/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|F2/5 C3/1 A2/3|F2/5 C3/1 A2/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3"
      + "|G2/5 D3/1 B2/3|G2/5 D3/1 B2/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|G2/5 D3/1 B2/3|C3/5 G3/1 E3/3|C3h./5",
  },
  {
    id: "amazing-grace", title: "Amazing Grace", by: "Traditional", level: 3, about: "In G, with chords", bpm: 90, time: [3, 4], key: "G", pickup: true, pedal: true,
    chords: "|G|G|C|G|G|G|D|D|G|G|C|G|G|D|G|G",
    right: "D4q/1|G4h/2 B4e/4 G4/2|B4h/5 A4q/4|G4h/3 E4q/2|D4h/1 D4q|G4h/2 B4e/4 G4/2|B4h/4 A4q/3|D5h.~/5|D5h B4q/3|D5q./5 B4e/3 D5e/5 B4/3|G4h/2 D4q/1|E4q./2 G4e/4 G4 E4/2|D4h/1 D4q|G4h/2 B4e/4 G4/2|B4h/4 A4q/3|G4h.~/2|G4h",
    left: "rq|B2+D3+G3h./531|B2+D3+G3|C3+E3+G3/531|B2+D3+G3/531|B2+D3+G3|B2+D3+G3|A2+D3+F#3/521|A2+D3+F#3|B2+D3+G3/531|B2+D3+G3|C3+E3+G3/531|B2+D3+G3/531|B2+D3+G3|A2+D3+F#3/521|G2+D3+G3h.~/521|G2+D3+G3h",
  },
  {
    id: "happy-birthday", title: "Happy Birthday", by: "Patty and Mildred Hill", level: 3, about: "In F, with chords", bpm: 110, time: [3, 4], key: "F", pickup: true,
    chords: "|F|C|C|F|F|Bb|F F C|F",
    right: "C4e/1 C4|D4q/2 C4/1 F4/4|E4h/3 C4e/1 C4|D4q/2 C4/1 G4/5|F4h/4 C4e/1 C4|C5q/5 A4/3 F4/1|E4/2 D4/1 Bb4e/4 Bb4|A4q/3 F4/1 G4/2|F4h/1",
    left: "rq|C3+F3+A3h./521|C3+E3+G3/531|C3+E3+G3|C3+F3+A3/521|C3+F3+A3|D3+F3+Bb3/531|C3+F3+A3h/521 C3+E3+G3q/531|C3+F3+A3h/521",
  },
  {
    id: "greensleeves", title: "Greensleeves", by: "Traditional, England", level: 3, about: "In a minor key", bpm: 110, time: [3, 4], key: "Am", pickup: true, pedal: true, dynamics: "p|p|p|p|p|p|p|p|p|p|p|p|p|p|p|p|p|f|f|f|f|f|f|f|f|p|p|p|p|p|p|p|p",
    chords: "|Am|Am|G|G|Am|Am|E|E|Am|Am|G|G|Am|E|Am|Am|C|C|G|G|Am|Am|E|E|C|C|G|G|Am|E|Am|Am",
    right: "A4q/1|C5h/2 D5q/3|E5q./4 F5e/5 E5q/4|D5h/3 B4q/2|G4q./1 A4e/2 B4q/3|C5h/4 A4q/2|A4q./3 G#4e/2 A4q/3|B4h/4 G#4q/2|E4h/1 A4q/1|C5h/2 D5q/3|E5q./4 F5e/5 E5q/4|D5h/3 B4q/2|G4q./1 A4e/2 B4q/3|C5q./4 B4e/3 A4q/1|G#4q./3 F#4e/2 G#4q/3|A4h.~/4|A4h rq"
      + "|G5h./3|G5q./3 F#5e/2 E5q/1|D5h/4 B4q/2|G4q./1 A4e/2 B4q/3|C5h/4 A4q/2|A4q./3 G#4e/2 A4q/3|B4h/4 G#4q/2|E4h./1|G5/3|G5q./3 F#5e/2 E5q/1|D5h/4 B4q/2|G4q./1 A4e/2 B4q/3|C5q./4 B4e/3 A4q/1|G#4q./3 F#4e/2 G#4q/3|A4h.~/4|A4h",
    left: "rq|A2/5 E3/2 A3/1|A2/5 E3/2 A3/1|G2/5 D3/2 G3/1|G2/5 D3/2 G3/1|A2/5 E3/2 A3/1|A2/5 E3/2 A3/1|E2/5 B2/2 E3/1|E2/5 B2/2 E3/1|A2/5 E3/2 A3/1|A2/5 E3/2 A3/1|G2/5 D3/2 G3/1|G2/5 D3/2 G3/1|A2/5 E3/2 A3/1|E2/5 B2/2 E3/1|A2/5 E3/2 A3/1|A2h./5"
      + "|C3q/5 G3/2 C4/1|C3/5 G3/2 C4/1|G2/5 D3/2 G3/1|G2/5 D3/2 G3/1|A2/5 E3/2 A3/1|A2/5 E3/2 A3/1|E2/5 B2/2 E3/1|E2/5 B2/2 E3/1|C3/5 G3/2 C4/1|C3/5 G3/2 C4/1|G2/5 D3/2 G3/1|G2/5 D3/2 G3/1|A2/5 E3/2 A3/1|E2/5 B2/2 E3/1|A2/5 E3/2 A3/1|A2h/5",
  },
  {
    id: "canon", title: "Canon in D", by: "Johann Pachelbel", level: 3, about: "The same 8 chords repeat until the end. A shorter version", bpm: 90, key: "D", pedal: true,
    chords: "D A|Bm F#m|G D|G A|D A|Bm F#m|G D|G A|D A|Bm F#m|G D|G A|D A|Bm F#m|G D|G A|D",
    right: "F#5h/5 E5/4|D5/3 C#5/2|B4/1 A4/2|B4/1 C#5/2|D5/3 C#5/2|B4/1 A4/4|G4/3 F#4/2|G4/3 E4/2|D4q/1 F#4/2 A4/4 G4/3|F#4/2 D4/1 F#4/4 E4/3|D4/2 B3/1 D4/2 A4/5|G4/2 B4/4 A4/3 G4/1|F#4/3 D4/2 E4/1 C#5/4|D5/1 F#5/3 A5/5 A4/1|B4/2 G4/1 A4/3 F#4/2|D4/1 D5/5 D5q. C#5e/4|D5w/5",
    left: "D3h/1 A2/2|B2/1 F#2/4|G2/3 D2/5|G2/3 A2/2|D3/1 A2/2|B2/1 F#2/4|G2/3 D2/5|G2/3 A2/2|D3/1 A2/2|B2/1 F#2/4|G2/3 D2/5|G2/3 A2/2|D3/1 A2/2|B2/1 F#2/4|G2/3 D2/5|G2/3 A2/2|D2+D3w/51",
  },
  {
    id: "minuet", title: "Minuet in G", by: "Christian Petzold", level: 3, about: "The first half, without the quick extra notes", bpm: 110, time: [3, 4], key: "G",
    right: "D5q/5 G4e/1 A4/2 B4/3 C5/4|D5q/5 G4'/1 G4'|E5/3 C5e/1 D5/2 E5/3 F#5/4|G5q/5 G4'/1 G4'|C5/4 D5e/5 C5/4 B4/3 A4/2|B4q/3 C5e/4 B4/3 A4/2 G4/1|F#4q/2 G4e/1 A4/2 B4/3 G4/1|A4h./2"
      + "|D5q/5 G4e/1 A4/2 B4/3 C5/4|D5q/5 G4'/1 G4'|E5/3 C5e/1 D5/2 E5/3 F#5/4|G5q/5 G4'/1 G4'|C5/4 D5e/5 C5/4 B4/3 A4/2|B4q/3 C5e/4 B4/3 A4/2 G4/1|A4q/2 B4e/3 A4/2 G4/1 F#4/2|G4h./1",
    left: "G3+B3+D4h/531 A3q/4|B3h./3|C4/2|B3/3|A3/4|G3/5|D4q/1 B3/2 G3/4|D4q/1 D3e/5 C4/1 B3/2 A3/3|B3h/2 A3q/3|G3/4 B3/2 G3/4|C4h./1|B3q/2 C4e/1 B3/2 A3/3 G3/4|A3h/3 F#3q/5|G3h/4 B3q/3|C4/2 D4/1 D3/5|G3h/1 G2q/5",
  },
  {
    id: "fur-elise", title: "Für Elise, the beginning", by: "Ludwig van Beethoven", level: 4, about: "The part everyone knows", bpm: 60, time: [3, 8], key: "Am", pickup: true, pedal: true, dynamics: "pp",
    right: "E5s/5 D#5/4|E5/5 D#5/4 E5/5 B4/2 D5/4 C5/3|A4e/1 rs C4/1 E4/2 A4/4|B4e/5 rs E4/1 G#4/2 B4/4|C5e/5 rs E4/1 E5/5 D#5/4|E5/5 D#5/4 E5/5 B4/2 D5/4 C5/3|A4e/1 rs C4/1 E4/2 A4/4|B4e/5 rs E4/1 C5/4 B4/3"
      + "|A4e/2 r E5s/5 D#5/4|E5/5 D#5/4 E5/5 B4/2 D5/4 C5/3|A4e/1 rs C4/1 E4/2 A4/4|B4e/5 rs E4/1 G#4/2 B4/4|C5e/5 rs E4/1 E5/5 D#5/4|E5/5 D#5/4 E5/5 B4/2 D5/4 C5/3|A4e/1 rs C4/1 E4/2 A4/4|B4e/5 rs E4/1 C5/4 B4/3|A4q/2",
    left: "re|R|A2s/5 E3/2 A3/1 r re|E2s/5 E3/1 G#3/2 r re|A2s/5 E3/2 A3/1 r re|R|A2s/5 E3/2 A3/1 r re|E2s/5 E3/1 G#3/2 r re|A2s/5 E3/2 A3/1 r re|R|A2s/5 E3/2 A3/1 r re|E2s/5 E3/1 G#3/2 r re|A2s/5 E3/2 A3/1 r re|R|A2s/5 E3/2 A3/1 r re|E2s/5 E3/1 G#3/2 r re|A2s/5 E3/2 A3/1 r",
  },
  {
    id: "gymnopedie", title: "Gymnopédie No. 1, the beginning", by: "Erik Satie", level: 4, about: "Slow, with a left hand that jumps", bpm: 76, time: [3, 4], key: "D", pedal: true, dynamics: "p||||<|mf|>|>|p||||<|mf|>|>",
    right: "R|R|R|R|rq F#5/3 A5/5|G5/4 F#5/3 C#5/2|B4/1 C#5/2 D5/3|A4h./1|F#4~/1|F#4~|F#4~|F#4|rq F#5/3 A5/5|G5/4 F#5/3 C#5/2|B4/1 C#5/2 D5/3|A4h./1",
    left: [
      "G2h./5|D2/5|G2/5|D2/5|G2/5|D2/5|G2/5|D2/5|G2/5|D2/5|G2/5|D2/5|G2/5|D2/5|G2/5|D2/5",
      "rq B3+D4+F#4h/421|rq A3+C#4+F#4h/521|rq B3+D4+F#4h/421|rq A3+C#4+F#4h/521|rq B3+D4+F#4h/421|rq A3+C#4+F#4h/521|rq B3+D4+F#4h/421|rq A3+C#4+F#4h/521|rq B3+D4+F#4h/421|rq A3+C#4+F#4h/521|rq B3+D4+F#4h/421|rq A3+C#4+F#4h/521|rq B3+D4+F#4h/421|rq A3+C#4+F#4h/521|rq B3+D4+F#4h/421|rq A3+C#4+F#4h/521",
    ],
  },
  {
    id: "prelude", title: "Prelude in C", by: "Johann Sebastian Bach", level: 4, about: "The whole piece, all 35 bars", bpm: 66, pedal: true,
    right: [
      ...prelude.map(([, , c, d, e], bar) => { const [, , x, y, z] = preludeFingers[bar]; return twice(`re ${c}s/${x} ${d}/${y} ${e}/${z} ${c}/${x} ${d}/${y} ${e}/${z}`); }),
      "re F3s/1 A3/2 C4/3 F4/5 C4/3 A3/2 C4/3 A3/2 F3/1 A3/4 F3/2 D3/1 F3/2 D3/1", "re G4s/1 B4/2 D5/3 F5/5 D5/3 B4/2 D5/3 B4/2 G4/1 B4/4 D4/1 F4/3 E4/2 D4/1", "E4+G4+C5w/125",
    ].join("|"),
    left: [
      [...prelude.map(([a], bar) => twice(`${a}h/${preludeFingers[bar][0]}`)), "C2w/5", "C2w/5", "C2w/5"].join("|"),
      [...prelude.map(([, b], bar) => twice(`rs ${b}e.~/${preludeFingers[bar][1]} ${b}q`)), "rs C3e.~/1 C3q~ C3h", "rs B2e.~/1 B2q~ B2h", "C3w/1"].join("|"),
    ],
  },
  { id: "buns-black", title: "Hot Cross Buns on black keys", by: "Traditional", level: 1, about: "3 black keys, one hand", bpm: 90,
    right: "A#4h/4 G#4/3|F#4w/2|A#4h/4 G#4/3|F#4w/2|F#4q/2 F#4 F#4 F#4|G#4/3 G#4 G#4 G#4|A#4h/4 G#4/3|F#4w/2" },
  { id: "lightly-row", title: "Lightly Row", by: "Traditional, Germany", level: 2, about: "The right hand in a new place. The first half of the song", bpm: 110,
    right: "D5q/5 B4/3 B4h|C5q/4 A4/2 A4h|G4q/1 A4/2 B4/3 C5/4|D5/5 D5 D5h|D5q/5 B4/3 B4h|C5q/4 A4/2 A4h|G4q/1 B4/3 D5/5 D5|G4w/1",
    left: "G3w/1|D3/4|G3/1|G3|G3|D3/4|D3|G3/1" },
  { id: "skip-to-my-lou", title: "Skip to My Lou", by: "Traditional, United States", level: 2, about: "Two chords, mostly two bars each", bpm: 110, chords: "C|C|G|G|C|C|G|C",
    right: "E4h/3 C4/1|E4q/3 E4e E4 G4h/5|D4h/3 B3/1|D4q/3 D4e D4 F4h/5|E4h/3 C4/1|E4q/3 E4e E4 G4h/5|D4q/2 E4e/3 F4/4 E4q/3 D4/2|C4h/1 C4",
    left: "C3+E3+G3w/531|C3+E3+G3|B2+D3+G3/531|B2+D3+G3|C3+E3+G3/531|C3+E3+G3|B2+D3+G3/531|C3+E3+G3/531" },
  { id: "aunt-rhody-lead", title: "Go Tell Aunt Rhody, from chord letters", by: "Traditional", level: 2, about: "A lead sheet: the tune and its chord letters", bpm: 100, chords: "C|C|G|C|C|C|G|C",
    right: "E4h/3 E4q D4/2|C4h/1 C4|D4h/2 D4q F4/4|E4q/3 D4/2 C4h/1|G4h/5 G4q F4/4|E4h/3 E4q E4|D4q/2 C4/1 D4/2 E4/3|C4w/1",
    left: "C3+E3+G3w/531|C3+E3+G3|B2+D3+G3/531|C3+E3+G3/531|C3+E3+G3|C3+E3+G3|B2+D3+G3/531|C3+E3+G3/531" },
  { id: "rolling-waltz", title: "First Waltz, rolling", by: "Written for OddKeys", level: 2, about: "A left hand that moves on every beat", bpm: 100, time: [3, 4], chords: "C|G|G|C|C|G|G|C",
    right: "C4q/1 E4/3 G4/5|G4h/5 F4q/4|D4/2 F4/4 F4|E4h./3|C4q/1 E4/3 G4/5|G4h/5 F4q/4|E4/3 D4/2 D4|C4h./1",
    left: "C3q/5 G3/1 E3/3|B2/5 G3/1 D3/3|B2/5 G3/1 D3/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|B2/5 G3/1 D3/3|B2/5 G3/1 D3/3|C3h./5" },
  { id: "joy-to-the-world", title: "Joy to the World", by: "Lowell Mason", level: 3, about: "The D major scale as a tune", bpm: 110, key: "D", chords: "D|D|D A|D|G|A|D|D|D|D|D|D|D|D|A|A|D G|D|D A|D",
    right: "D5h/5 C#5q./4 B4e/3|A4h./2 G4q/1|F#4h/3 E4/2|D4h./1 A4q/2|B4h./3 B4q|C#5h./4 C#5q|D5w~/5|D5h. D5q|D5/5 C#5/4 B4/3 A4/2|A4q./2 G4e/1 F#4q/2 D5/5|D5/5 C#5/4 B4/3 A4/2|A4q./2 G4e/1 F#4q/3 F#4|F#4/3 F#4 F#4 F#4e G4/4|A4h./5 G4e/4 F#4/3|E4q/2 E4 E4 E4e F#4/3|G4h./4 F#4e/3 E4/2|D4q/1 D5h/5 B4q/3|A4q./2 G4e/1 F#4q/3 G4/4|F#4h/3 E4/2|D4w/1",
    left: "D3w/1|D3|D3h/1 A2/4|D3w/1|G2/5|A2/4|D3/1|D3|D3|D3|D3|D3|D3|D3|A2/4|A2|D3h/1 G2/5|D3w/1|D3h/1 A2/4|D3w/1" },
  { id: "clementine", title: "Oh My Darling, Clementine", by: "Traditional, words credited to Percy Montrose", level: 3, about: "The left hand jumps, but slowly. The short notes are even here. Many singers make them long and short", bpm: 100, time: [3, 4], key: "F", pickup: true, pedal: true, chords: "|F|F|F|C|C7|F|C7|F",
    right: "F4e/4 F4|F4q/4 C4/1 A4e/5 A4|A4q/5 F4/3 F4e/1 A4/3|C5q./5 C5e Bb4/4 A4/3|G4h/2 G4e/2 A4/3|Bb4q/4 Bb4 A4e/3 G4/2|A4q/3 F4/1 F4e/1 A4/3|G4q/2 C4/1 E4e/3 G4/5|F4h/4",
    left: "rq|F2q/5 F3+A3h/21|F2q/5 F3+A3h/21|F2q/5 F3+A3h/21|C3q/5 E3+G3h/31|C3q/5 E3+Bb3h/31|F2q/5 F3+A3h/21|C3q/5 E3+Bb3h/31|F2q/5 F3+A3/21" },
  { id: "frere-round", title: "Frère Jacques, as a round", by: "Traditional, France", level: 3, about: "Both hands have the tune", bpm: 100,
    right: "C4q/1 D4/2 E4/3 C4/1|C4/1 D4/2 E4/3 C4/1|E4/2 F4/3 G4h/4|E4q/2 F4/3 G4h/4|G4e/4 A4/5 G4/4 F4/3 E4q/2 C4/1|G4e/4 A4/5 G4/4 F4/3 E4q/2 C4/1|C4q/1 G4/5 C4h/1|C4q/1 G4/5 C4h/1|E4w/3|E4",
    left: "R|R|C3q/5 D3/4 E3/3 C3/5|C3/5 D3/4 E3/3 C3/5|E3/4 F3/3 G3h/2|E3q/4 F3/3 G3h/2|G3e/2 A3/1 G3/2 F3/3 E3q/4 C3/5|G3e/2 A3/1 G3/2 F3/3 E3q/4 C3/5|C3q/1 G2/4 C3h/1|C3q/1 G2/4 C3h/1" },
];

export interface Song { id: string; title: string; by: string; level: 1 | 2 | 3 | 4; about: string; score: Score }
export const songs: Song[] = [...texts, ...early, ...harder, ...library].sort((a, b) => a.level - b.level).map((text) => ({ id: text.id, title: text.title, by: text.by, level: text.level, about: text.about, score: read(text) }));

export function song(id: string): Score {
  const found = songs.find((one) => one.id === id);
  if (!found) throw new Error(`No song ${id}`);
  return found.score;
}
