/** Harder pieces for the end of the course. The notes were compared with the editions of the Mutopia Project (mutopiaproject.org). The music itself is old enough to be free for everyone, and the fingers were written for OddKeys. */
import type { Score, SongText } from "../app/score.ts";
import type { Unit } from "./course.ts";

type Text = SongText & { level: 1 | 2 | 3 | 4; about: string };

/** The left hand of Chopin's Prelude repeats chords in eighths. "G3+B3+E4/531*8" is that chord eight times. */
const repeated = (bars: string) => bars.split("|").map((bar) => bar.trim().split(/\s+/).map((word) => {
  const [chord, times] = word.split("*");
  if (!times) return chord;
  const [keys, fingers] = chord.split("/");
  return Array.from({ length: Number(times) }, () => `${keys}e/${fingers}`).join(" ");
}).join(" ")).join("|");
/** Three triplet notes, one or more times. */
const roll = (keys: string, fingers: string, times = 1) => Array.from({ length: times }, () => keys.split(" ").map((key, i) => `${key}t/${fingers[i]}`).join(" ")).join(" ");

const sonatinaEnd = "D5e/5 C5/4 B4/3 A4/2 G4q/1 r";
const chopinLeft = repeated(`rq|G3+B3+E4/531*8|F#3+A3+E4/531*4 F#3+A3+D#4/531*4|F3+A3+D#4/531*4 F3+A3+D4/531*2 F3+G#3+D4/531*2|E3+G#3+D4/531*4 E3+G3+D4/531*2 E3+G3+C#4/531*2
|E3+G3+C4/531*4 E3+F#3+C4/541*4|E3+F#3+C4/541*4 D#3+F#3+C4/531*4|D3+F#3+C4/531*8|D3+F3+C4/531*4 D3+F3+B3/531*4
|C3+E3+B3/531*2 C3+E3+A3/531*6|B2+E3+A3/521*2 B2+D#3+A3/531*2 C3+E3+A3/531*4|B2+D#3+A3/531*4 C3+E3+A3/531*4|B2+D#3+A3q/531 r rh
|G3+B3+E4/531*8|F#3+A3+E4/531*4 F3+A3+D#4/531*4|F3+G#3+D#4/531*2 F3+G#3+D4/531*2 E3+G#3+D4/531*4|E3+G3+D4/531*2 E3+G3+C#4/531*2 C#3+E3+A#3/531*2 C3+E3+A3/531*2
|B1+B2/51*1 A3+C4+F#4+A4/5421*3 G3+B3+D#4+F#4/5321*1 G3+B3+E4/531*3|A3+C4+E4/531*2 A2/5*1 E3+F#3+C4/541*1 B2+E3+B3/521*2 C3+E3+A3/531*2|B2+E3+B3/521*4 C3+E3+A3/531*4|B2+E3+B3/521*4 B2+D#3+B3/531*2 B2+D#3+A3/531*2
|C3+G3/51*4 C3+Bb3/51*2 C3+E3+A3/531*2|B2+E3+A3/521*2 B2+E3+G#3/521*2 B2+E3+G3/521*4|Bb2+C3+G3h/541 rh|B1+B2h/51 B1+F#2+B2/521|E1+E2w/51`);

export const harder: Text[] = [
  {
    id: "chopin-prelude", title: "Prelude in E minor", by: "Frédéric Chopin", level: 4, about: "Op. 28 No. 4. All of it, without the quick extra notes", bpm: 56, key: "Em", pickup: true, pedal: true, dynamics: "p||||||||||||||||<|f|>|p||>|>|>|pp",
    right: "B3e./1 B4s/5|B4h./4 C5q/5|B4h./4 C5q/5|B4h./4 C5q/5|B4h./4 Bb4q/3|A4h./2 B4q/3|A4h./2 B4q/3|A4h./2 B4e./3 A4s/2|A4h./3 G#4q~/2"
      + "|G#4q A4e/3 B4/4 D5/5 C5/4 E4/1 A4/3|F#4h./2 A4q/4|F#4h./2 A4q/4|G4e/3 F#4/2 C4/1 B3/2 D#4/1 F#4/2 D5t/5 C5/4 B4/3"
      + "|B4h./4 C5q/5|B4h./4 C5q/5|B4h./4 C5q/5|B4e./3 A#4s/2 A#4q/1 G5q/5 F#5e./4 E5s/3|E5e/3 D#5/2 C6/5 D#5/2 D#5/2 E5/3 G5/5 B4/1|D5e/3 C5/2 E5t/5 E4/1 A4/3 F#4q./2 A4e/4"
      + "|F#4h./2 A4q/4|F#4h.~/2 F#4e. E4s/1|E4h./1 F#4q/2|E4h./1 F#4q/2|E4h/1 rh|E3+F#3+B3+E4h/1235 D#3+F#3+B3+D#4/1235|E3+G3+B3+E4w/1235",
    left: chopinLeft,
  },
  {
    id: "arabesque", title: "Arabesque", by: "Friedrich Burgmüller", level: 4, about: "Op. 100 No. 2. All of it, with each part once", bpm: 132, time: [2, 4], key: "Am",
    dynamics: "p||||<|<|mf||||f||||||>|>|p||||||||<|<|<|f",
    right: "R|R|A4s/1 B4/2 C5/3 B4/2 A4e'/1 r|A4s/1 B4/2 C5/3 D5/4 E5e'/5 r|D5s/1 E5/2 F5/3 G5/4 A5e'/5 r|A5s/1 B5/2 C6/3 D6/4 E6e'/5 r|re E5'/3 E5/3 F5/4|D5e'/2 r D5q~>/1|D5e G5/5 D5/1 E5/3|C5q/1 C6e'/5 r"
      + "|E5q./5 B4e/2|C5q./3 A4e/1|E5q./5 B4e/2|C5q./3 A4e/1|A5q.>/5 E5e/2|F5q./3 E5e/2|D5e/1 C5/3 B4/2 A4/1|G#4q/2 E5/5"
      + "|A4s/1 B4/2 C5/3 B4/2 A4e'/1 r|A4s/1 B4/2 C5/3 D5/4 E5e'/5 r|D5s/1 E5/2 F5/3 G5/4 A5e'/5 r|A5s/1 B5/2 C6/3 D6/4 E6e'/5 r|re B4'/2 B4/2 C5/3|A4q/1 E5~/5|E5e B4'/2 B4/2 C5/3|A4s/1 B4/2 C5/3 B4/2 A4e'/1 r"
      + "|D5s/1 E5/2 F5/3 G5/4 A5e'/5 r|A5s/1 B5/2 C6/3 B5/2 A5e'/1 r|D6s/1 E6/2 F6/3 G6/4 A6e'/5 r|E4s/5 D4/4 C4/3 B3/2 A3e'/1 r|C5+A5h/15",
    left: "A3+C4+E4q'/531 A3+C4+E4'/531|A3+C4+E4q'/531 A3+C4+E4'/531|A3+C4+E4q/531 A3+C4+E4/531|A3+C4+E4q/531 A3+C4+E4/531|A3+D4+F4q/521 A3+D4+F4/521|A3+C4+E4q/531 A3+C4+E4/531|G3+C4+E4q/521 G3+C4+E4/521|G3+B3+F4q/531 G3+B3+F4/531|G3+B3+F4q/531 G3+B3+F4/531|C4+E4q./31 re"
      + "|G#3s/3 A3/2 B3/1 A3/2 G#3e'/3 r|A3s/5 B3/4 C4/3 D4/2 E4e'/1 r|G#3s/3 A3/2 B3/1 A3/2 G#3e'/3 r|A3s/5 B3/4 C4/3 D4/2 E4e'/1 r|C#4s/3 D4/2 E4/1 D4/2 C#4e'/3 r|D4s/5 E4/4 F4/3 G4/2 A4e'/1 G4/2|F4e/1 E4/2 D4/3 D#4/2|E4e/1 D4/2 C4/3 B3/4"
      + "|A3+C4+E4q/531 A3+C4+E4/531|A3+C4+E4q/531 A3+C4+E4/531|A3+D4+F4q/521 A3+D4+F4/521|A3+C4+E4q/531 A3+C4+E4/531|A3+D4+E4q/521 A3+D4+E4/521|A3+C4+E4q/531 A3+C4+E4/531|A3+D4+E4q/521 A3+D4+E4/521|A3+C4+E4q/531 A3+C4+E4/531"
      + "|A3+D4+F4q/521 A3+D4+F4/521|A3+C4+E4q/531 A3+C4+E4/531|A3+D4+F4q/521 A3+D4+F4/521|E3s/1 D3/2 C3/3 B2/4 A2e'/5 r|A3+E4h/51",
  },
  {
    id: "sonatina", title: "Sonatina in C, first movement", by: "Muzio Clementi", level: 4, about: "Op. 36 No. 1. The whole movement, with each half once", bpm: 144,
    right: "C5q/2 E5e/4 C5/2 G4q/1 G4/1|C5q/2 E5e/4 C5/2 G4q/1 G5/5|F5e/4 E5/3 D5/2 C5/1 B4/3 C5/4 B4/3 C5/4|" + sonatinaEnd + "|C5q/2 E5e/4 C5/2 G4q/1 G4/1|E5q/3 G5e/5 E5/3 C5q/1 E5e/3 C5/1|D5e/5 B4/3 C5/4 A4/2 B4/3 G4/1 A4/3 F#4/2|G4e/1 A4/2 B4/3 C5/1 D5/2 E5/3 F#5/4 G5/5"
      + "|A4q/1 A5/5 A5/5 A5/5|B4e/1 C5/2 D5/3 E5/1 F#5/2 G5/3 A5/4 B5/5|C5q/1 C6/5 C6/5 C6/5|D5e/1 G5/2 B5/3 D6/5 C6/4 B5/3 A5/2 G5/1|F#5e/3 E5/2 G5/4 F#5/3 A5/5 G5/4 F#5/3 E5/2|E5e/5 D5/4 C5/3 B4/2 D5/4 C5/3 B4/2 A4/1|G4h/2 r"
      + "|B4q/3 D5e/5 B4/3 G4q/1 G4/1|C5q/3 Eb5e/5 C5/3 G4q/1 G5/5|F5q/4 D5/2 Eb5/3 C5/1|B4e/2 C5/3 D5/4 B4/2 G4q/1 G4/1|G5e/5 G4/1 G5/5 G4/1 G5/5 G4/1 G5/5 G4/1|G5e/5 G4/1 G5/5 G4/1 G5/5 G4/1 G5/5 G4/1|D5e/2 Eb5/3 F5/4 D5/2 F5/4 Eb5/3 D5/2 C5/1|B4+G5q/15 r rh"
      + "|C4q/2 E4e/4 C4/2 G3q/1 G3/1|C4q/2 E4e/4 C4/2 G3q/1 G4/5|F4e/4 E4/3 D4/2 C4/1 B3/3 C4/4 B3/3 C4/4|D4e/5 C4/4 B3/3 A3/2 G3q/1 r|C4q/3 G3e/1 C4/3 E4q/5 E4/5|E4q/2 C4e/1 E4/2 G4q/3 C5/5|E4+G4q/35 D4+F4/24 C4+E4/13 B3+D4/24"
      + "|C4e/1 D4/2 E4/3 F4/1 G4/2 A4/3 B4/4 C5/5|D4q/1 D5/5 D5/5 D5/5|E4e/1 F4/2 G4/3 A4/1 B4/2 C5/3 D5/4 E5/5|F4q/1 F5/5 F5/5 F5/5|G4e/1 C5/2 E5/3 G5/5 F5/4 E5/3 D5/2 C5/1|A5e/5 G5/4 F5/3 E5/2 D5/1 C5/3 B4/2 A4/1|G4e/4 A4/5 F4/3 G4/4 E4/2 F4/3 D4/1 E4/2|C4q/1 r rh",
    left: "C3q/5 r rh|C3q/5 r rh|C3q/5 r C3/5 r|G2q/5 r G3e/1 F3/2 E3/3 D3/4|C3q/5 r rh|C4q/1 r r F#3/3|G3q/2 C3/5 D3/1 D2/5|G2q/2 r rh"
      + "|F#3e/5 D4/1 A3/3 D4/1 F#3/5 D4/1 A3/3 D4/1|G3q/5 r rh|A3e/4 D4/1 C4/2 D4/1 A3/4 D4/1 C4/2 D4/1|B3q/3 r rh|C4q/1 r C3/5 r|D3q/1 r D2/5 r|G2e/5 B2/4 D3/2 G3/1 G2q/5 r"
      + "|F4w/1|Eb4w/2|B3h/3 C4/2|G3h/5 r|F4q/1 G3/5 D4/2 G3/5|Eb4q/1 G3/5 C4/2 G3/5|B3q/3 r C4/2 r|G3q/1 G2/5 G3e/1 F3/2 E3/3 D3/4"
      + "|C3q/5 r rh|C3q/5 r rh|C3q/5 r C3/5 r|G2q/1 r G2e/1 F2/2 E2/3 D2/4|C2q/5 r rh|C3q/5 r rh|G3q/1 r G2/5 r"
      + "|C3q/2 r rh|B2e/5 G3/1 D3/3 G3/1 B2/5 G3/1 D3/3 G3/1|C3q/5 r rh|D3e/4 G3/1 F3/2 G3/1 D3/4 G3/1 F3/2 G3/1|E3q/3 r rh|F3q/2 r F3/2 r|G3q/1 r G2/5 r|C2e/5 E2/4 G2/2 C3/1 C2q/5 r",
  },
  {
    id: "moonlight", title: "Moonlight Sonata, the beginning", by: "Ludwig van Beethoven", level: 4, about: "The first 9 bars of the first movement", bpm: 54, key: "C#m", pedal: true, dynamics: "pp",
    right: [
      "R|R|R|R|rh rq G#4e./5 G#4s/5|G#4h./5 G#4e./5 G#4s/5|G#4h/5 A4/5|G#4h/5 F#4q/4 B4/5|E4q/3 r rh",
      [
        roll("G#3 C#4 E4", "135", 4), roll("G#3 C#4 E4", "135", 4), `${roll("A3 C#4 E4", "124", 2)} ${roll("A3 D4 F#4", "135", 2)}`,
        `${roll("G#3 B#3 F#4", "125")} ${roll("G#3 C#4 E4", "135")} ${roll("G#3 C#4 D#4", "134")} ${roll("F#3 B#3 D#4", "135")}`,
        `${roll("E3 G#3 C#4", "124")} ${roll("G#3 C#4 E4", "123", 3)}`, roll("G#3 D#4 F#4", "123", 4),
        `${roll("G#3 C#4 E4", "123", 2)} ${roll("A3 C#4 F#4", "124", 2)}`, `${roll("G#3 B3 E4", "123", 2)} ${roll("A3 B3 D#4", "123", 2)}`, roll("G#3 B3 E4", "123", 4),
      ].join("|"),
    ],
    left: "C#2+C#3w/51|B1+B2/51|A1+A2h/51 F#1+F#2/51|G#1+G#2h/51 G#1+G#2/51|C#2+G#2+C#3w/521|B#1+G#2+B#2/521|C#2+C#3h/51 F#1+F#2/51|B1+B2h/51 B1+B2/51|E2+E3w/51",
  },
];

/** The lessons for these pieces. The songs come in from outside, because songs.ts takes its texts from here. */
export const harderUnit = (song: (id: string) => Score): Unit => ({
  id: "harder", title: "Harder pieces", about: "Four pieces, and the scales they need. Go from top to bottom. Each piece takes weeks, and that is normal.",
  lessons: [
    {
      id: "chopin-prelude", title: "Prelude in E minor", about: "Chopin. A slow tune over soft chords", minutes: 38, song: "chopin-prelude",
      steps: [
        { do: "say", title: "Long, then very short", text: "An eighth with a dot is as long as three sixteenths. One more sixteenth fills the beat.", sheet: { right: "C4e. C4s C4q C4e. C4s C4q" }, play: { right: "C4e. C4s C4q C4e. C4s C4q", bpm: 60 } },
        { do: "beat", anyKey: true, speed: 1, music: { right: "C4s C4 C4 C4 C4q C4e. C4s C4q|C4e. C4s C4e. C4s C4h", bpm: 50 }, view: "sheet", title: "Just before the beat", text: "On any one key. First press on all of 1 e and a. At a dotted note, press only on the number and on a." },
        { do: "beat", music: { right: "C4e./1 D4s/2 E4q/3 E4e./3 F4s/4 G4q/5|G4e./5 F4s/4 E4q/3 D4e./2 E4s/3 C4q/1", bpm: 50 }, speed: 0.8, view: "sheet", title: "Now on five keys", text: "The short note leads into the next beat." },
        { do: "press", keys: "G3/5 B3/3 E4/1", hand: "l", together: true, title: "Where the left hand begins", text: "Three keys, very soft. They repeat all the time, so keep the wrist loose." },
        { do: "play", music: { left: "G3+B3+E4w/531|F#3+A3+E4h/531 F#3+A3+D#4/531|F3+A3+D#4h/531 F3+A3+D4q/531 F3+G#3+D4/531|E3+G#3+D4h/531 E3+G3+D4q/531 E3+G3+C#4/531", key: "Em" }, view: "sheet", title: "The chords sink", text: "Mostly only one finger moves at a time, and only to the next key. Look for the one that moves. A natural sign before F cancels the F sharp of the key, for that bar." },
        { do: "play", music: { left: "E3+G3+C4h/531 E3+F#3+C4/541|E3+F#3+C4h/541 D#3+F#3+C4/531|D3+F#3+C4w/531|D3+F3+C4h/531 D3+F3+B3/531", key: "Em" }, view: "sheet", title: "And they sink further", text: "These are bars 5 to 8, each chord only once." },
        { do: "pedal", hand: "l", chords: ["G3/5 B3/3 E4/1", "F#3/5 A3/3 E4/1", "F#3/5 A3/3 D#4/1", "F3/5 A3/3 D#4/1"], title: "Change the pedal with the chord", text: "Left hand only. Hold each new chord. Let the pedal up, then press it again." },
        { do: "say", title: "Three in one beat", text: "You know the small 3 from triplets. All three notes fill 1 beat, evenly.", sheet: { right: "C5q B4 D5t C5 B4 A4q" } },
        { do: "play", music: { right: "A4h./4 G4e/3 F#4/2|C4e/1 B3/2 D#4/1 F#4/2 D5t/5 C5/4 B4/3 B4q/4", key: "Em" }, view: "sheet", title: "The turn in the middle", text: "Down, up, and then the three fast ones." },
        { do: "learn", music: song("chopin-prelude"), parts: [[1, 5], [6, 9], [10, 13]], speeds: [0.6, 0.8], intro: "The first half. Learn the notes without the pedal. Then change it when the left hand chord changes, not on every repeat. The left hand stays far behind the tune. Chopin wrote it in 2/2, two half notes in each bar. OddKeys counts four quarters." },
      ],
    },
    {
      id: "chopin-prelude-2", title: "Prelude in E minor, to the end", about: "The loud part, and the quiet end", minutes: 48, song: "chopin-prelude",
      steps: [
        { do: "press", keys: "E5/3 D#5/2 C6/5 D#5/2 D#5/2 E5/3 G5/5 B4/1", hand: "r", title: "The highest point", text: "The jump up to C is the loudest place of the piece. Let the arm carry the hand." },
        { do: "say", title: "Below low C", text: "B hangs under the second short line. A is on the third, and G hangs under it. F is on the fourth, and E hangs under it.", sheet: { left: "C2q B1 A1 r|G1 F1 E1 r" }, names: true, light: ["B1", "A1", "F1", "E1"] },
        { do: "play", music: { left: "C2h B1|A1 G1|F1 E1|B1 E1" }, view: "sheet", title: "Read them once", text: "Down from low C, one white key at a time. Then a jump back up." },
        { do: "play", music: { left: "B1+B2q/51 A3+C4+F#4+A4/5421 G3+B3+D#4+F#4/5321 G3+B3+E4/531|A3+C4+E4q/531 A2/5 E3+F#3+C4/541 B2+E3+B3/521", key: "Em", pedal: true }, view: "sheet", title: "From far below", text: "The pedal holds the low keys while your hand moves up. Look at the next chord before you go. If a chord is too wide, roll it from the lowest key." },
        { do: "play", music: { right: "E3+F#3+B3+E4h/1235 D#3+F#3+B3+D#4/1235|E3+G3+B3+E4w/1235", left: "B1+B2h/51 B1+F#2+B2/521|E1+E2w/51", key: "Em" }, view: "sheet", title: "The last three chords", text: "The right hand goes far down here. Soft, and all keys at once." },
        { do: "play", music: { right: "C4t/1 D4/2 E4/3 C4q/1 C4t/1 D4/2 E4/3 C4q/1", left: "C3e/5 G3/1 C3q/5 C3e/5 G3/1 C3q/5" }, view: "sheet", title: "Three over two", text: "Press both hands together. Then play right, left, right. The left note falls between the second and third right notes." },
        { do: "learn", music: song("chopin-prelude"), parts: [[14, 17], [18, 20], [21, 26]], speeds: [0.6, 0.8], intro: "The second half. It grows until the high C, and then it fades. In bar 18, three right hand notes meet two on the left. Three ornaments, which are quick extra notes, are left out." },
        { do: "play", music: song("chopin-prelude"), once: true, view: "sheet", title: "The whole Prelude", text: "From the first note to the last, without a hurry." },
        { do: "beat", music: song("chopin-prelude"), speed: 0.7, view: "sheet", title: "And with the beat", text: "70% of full speed." },
      ],
    },
    {
      id: "arabesque", title: "Arabesque", about: "Burgmüller. Quick turns for the right hand", minutes: 30, song: "arabesque",
      steps: [
        { do: "press", keys: "A4/1 B4/2 C5/3 B4/2 A4/1", hand: "r", title: "The small turn", text: "The whole piece grows from these five notes. Light fingers, and a loose thumb." },
        { do: "press", keys: "D5/1 E5/2 F5/3 G5/4 A5/5", hand: "r", title: "Five in a row", text: "The last one is short. Let the hand bounce off it." },
        { do: "say", title: "Above the staff", text: "Here the notes climb onto short lines above the staff. A is on the first one, C on the second, and E on the third.", sheet: { right: "A5q C6 E6 r" }, names: true, light: ["A5", "C6", "E6"] },
        { do: "press", keys: "A5/1 B5/2 C6/3 D6/4 E6/5", hand: "r", title: "The same, up there", text: "Move the arm first, then play. The thumb takes A." },
        { do: "play", music: { left: "A3+C4+E4q/531 A3+C4+E4/531|A3+D4+F4q/521 A3+D4+F4/521|G3+C4+E4q/521 G3+C4+E4/521|G3+B3+F4q/531 G3+B3+F4/531", time: [2, 4], key: "Am" }, view: "sheet", title: "Four chords on the left", text: "Light and soft. They only keep the beat. 2/4 means two beats in each bar." },
        { do: "play", music: { right: "A4q/1 B4/2|C5/3 D5/4|E5/5 D5/4|C5/3 B4/2|A4h/1", left: "A3+C4+E4q'/531 A3+C4+E4'/531|A3+C4+E4'/531 A3+C4+E4'/531|A3+C4+E4'/531 A3+C4+E4'/531|A3+C4+E4'/531 G#3+B3+E4'/531|A3+C4+E4h/531", time: [2, 4], key: "Am" }, view: "sheet", title: "One hand joined, one hand short", text: "The right hand sings and joins its notes. The left hand lets go at once." },
        { do: "learn", music: song("arabesque"), parts: [[1, 6], [7, 10]], speeds: [0.4, 0.5], intro: "From Burgmüller's 25 easy studies. Slow and even comes first. The speed comes over weeks." },
      ],
    },
    {
      id: "arabesque-2", title: "Arabesque, to the end", about: "Now the left hand turns, too", minutes: 50, song: "arabesque",
      steps: [
        { do: "press", keys: "G#3/3 A3/2 B3/1 A3/2 G#3/3", hand: "l", title: "The turn on the left", text: "This hand often feels slower here. Take it slowly, and keep every note even." },
        { do: "press", keys: "A3/5 B3/4 C4/3 D4/2 E4/1", hand: "l", title: "And up", text: "Fingers 5 and 4 start. Let the arm help them." },
        { do: "press", keys: "D4/5 E4/4 F4/3 G4/2 A4/1 G4/2 F4/1 E4/2 D4/3 D#4/2 E4/1 D4/2 C4/3 B3/4", hand: "l", title: "The way back", text: "The left hand goes above middle C, turns around, and leads back. After finger 2 on G, the thumb goes under to F." },
        { do: "play", music: { right: "D6s/1 E6/2 F6/3 G6/4 A6e/5 r|E4s/5 D4/4 C4/3 B3/2 A3e/1 r|C5+A5h/15", left: "A3+D4+F4q/521 A3+D4+F4/521|E3s/1 D3/2 C3/3 B2/4 A2e/5 r|A3+E4h/51", time: [2, 4], key: "Am" }, view: "sheet", title: "The end", text: "The highest note is A, just above the fourth short line. F is just above the third one, and G is on the fourth. Then both hands run down together." },
        { do: "learn", music: song("arabesque"), parts: [[11, 14], [15, 18], [19, 26], [27, 31]], speeds: [0.4, 0.5], intro: "The middle part and the end. Printed music repeats both parts, and here each one comes once." },
        { do: "play", music: song("arabesque"), once: true, view: "sheet", title: "The whole Arabesque", text: "At your own pace, as evenly as you can." },
        { do: "beat", music: song("arabesque"), speed: 0.45, view: "sheet", title: "And with the beat", text: "45% of full speed. More comes over weeks, not today." },
      ],
    },
    {
      id: "sonatina", title: "Sonatina in C", about: "Clementi. Scales inside a real piece", minutes: 40, song: "sonatina",
      steps: [
        { do: "press", keys: "G4/1 A4/2 B4/3 C5/1 D5/2 E5/3 F#5/4 G5/5", hand: "r", title: "A scale you know", heed: "The thumb goes under after finger 3.", text: "G major, up. The thumb goes under after finger 3." },
        { do: "press", keys: "B4/1 C5/2 D5/3 E5/1 F#5/2 G5/3 A5/4 B5/5", hand: "r", title: "The same keys, from B", text: "The same fingers, now from B. The thumb goes under after D." },
        { do: "press", keys: "G5/5 F5/4 E5/3 D5/2 C5/1 B4/3 C5/4 B4/3 C5/4 D5/5 C5/4 B4/3 A4/2 G4/1", hand: "r", title: "Down, and over the thumb", text: "After the thumb on C, finger 3 climbs over to B." },
        { do: "press", keys: "F#3/5 D4/1 A3/3 D4/1", hand: "l", title: "A rocking left hand", text: "The thumb comes back to D again and again. Let the forearm turn, like a key in a lock." },
        { do: "learn", music: song("sonatina"), parts: [[1, 4], [5, 8], [9, 12], [13, 15]], speeds: [0.4, 0.55], intro: "The first 15 bars. The original is in 2/2, two half notes in each bar. OddKeys counts four quarters. Clear and light, without the pedal." },
      ],
    },
    {
      id: "sonatina-2", title: "Sonatina in C, to the end", about: "A darker middle, and the tune comes home", minutes: 60, song: "sonatina",
      steps: [
        { do: "press", keys: "C5/3 Eb5/5 C5/3 G4/1", hand: "r", title: "C minor for a moment", text: "The same tune with E flat. It sounds darker right away." },
        { do: "press", keys: "G5/5 G4/1 G5/5 G4/1", hand: "r", title: "Octaves, one key at a time", text: "Rock from side to side with the forearm. The hand stays open but loose." },
        { do: "play", music: { right: "E4+G4q/35 D4+F4/24 C4+E4/13 B3+D4/24" }, view: "sheet", title: "Two keys at a time", text: "The right hand walks down in pairs. Both keys of a pair sound together." },
        { do: "press", keys: "G4/4 A4/5 F4/3 G4/4 E4/2 F4/3 D4/1 E4/2 C4/1", hand: "r", title: "Zigzag down to C", text: "Up one, down two. This leads to the last bar." },
        { do: "learn", music: song("sonatina"), parts: [[16, 19], [20, 23], [24, 30], [31, 34], [35, 38]], speeds: [0.4, 0.55], intro: "The second half. In bar 24 the first tune comes back, one octave lower. In print both halves are repeated." },
        { do: "play", music: song("sonatina"), once: true, view: "sheet", title: "The whole movement", text: "A movement is one complete part of a longer piece. Play all 38 bars, at your own pace." },
        { do: "beat", music: song("sonatina"), speed: 0.5, view: "sheet", title: "And with the beat", text: "50% of full speed." },
      ],
    },
    {
      id: "moonlight", title: "Moonlight Sonata", about: "Beethoven. The first 9 bars", minutes: 35, song: "moonlight",
      steps: [
        { do: "say", title: "Four sharps", text: "F, C, G, and D are sharp here. The piece is in C sharp minor. Black keys lie well under the long fingers.", light: ["C#4", "D#4", "F#4", "G#4"] },
        { do: "say", title: "Three in one beat", text: "You know the small 3 from triplets. All three notes fill 1 beat, evenly.", sheet: { right: "G#3t C#4 E4 G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4", key: "C#m" } },
        { do: "press", keys: "G#3/1 C#4/3 E4/5 G#3/1 C#4/3 E4/5", hand: "r", title: "The wave", text: "Soft and even. The hand rolls a little toward each key." },
        { do: "say", title: "B sharp", text: "A sharp goes one key up, and right above B is C. So B sharp is the white key that you know as C.", sheet: { left: "B#2w", key: "C#m" }, light: ["B#2"] },
        { do: "say", title: "Very low notes", text: "A is on the third short line. G sharp hangs under it, and F sharp is on the fourth.", sheet: { left: "A1h G#1|F#1w", key: "C#m" }, names: true, light: ["A1", "G#1", "F#1"] },
        { do: "press", keys: "C#2/5 C#3/1", hand: "l", together: true, title: "Octaves on the left", heed: "Left hand. Little finger and thumb.", text: "Little finger and thumb. Open the hand before you press, then relax. If it is too wide in the piece, roll it from the low key." },
        { do: "pedal", hand: "l", chords: ["C#2/5 C#3/1", "B1/5 B2/1", "A1/5 A2/1", "F#1/5 F#2/1", "G#1/5 G#2/1"], title: "A new pedal for each low note", text: "Left hand only. Hold the new octave. Let the pedal up, then press it again." },
        { do: "play", music: { right: "G#3+C#4+E4w/135|A3+C#4+E4h/124 A3+D4+F#4/135|G#3+B#3+F#4q/125 G#3+C#4+E4/135 G#3+C#4+D#4/134 F#3+B#3+D#4/135|G#3+C#4+E4w/135", left: "C#2+C#3w/51|A1+A2h/51 F#1+F#2/51|G#1+G#2w/51|C#2+G#2+C#3w/521", key: "C#m", pedal: true }, view: "sheet", title: "First as chords", text: "The chords of the first bars, all keys at once. Your hands learn where to go." },
        { do: "play", music: { right: ["G#4h./5 G#4e./5 G#4s/5|G#4h/5 A4/5", `${roll("G#3 D#4 F#4", "123", 4)}|${roll("G#3 C#4 E4", "123", 2)} ${roll("A3 C#4 F#4", "124", 2)}`], key: "C#m" }, view: "sheet", title: "Two voices in one hand", text: "Finger 5 sings the tune. The other fingers whisper under it. The short G sharp comes just after the third small note." },
        { do: "press", keys: "A3/1 B4/5", hand: "r", together: true, title: "A wide reach", text: "One white key more than an octave. It comes on the last beat of bar 8. If it is too far, roll it from the lower key. Then let go, and let the pedal hold it. Never force your hand open." },
        { do: "learn", music: song("moonlight"), parts: [[1, 4], [5, 9]], speeds: [0.6, 0.8], intro: "Published in 1802. The name Moonlight came later, and not from Beethoven. Press the pedal anew with each new low note." },
      ],
    },
  ],
});
