/** What pop songs and songbooks need: notes before the beat, longer chord names, other keys, your own fingers, and chords by ear. */
import type { Music, Step } from "../app/steps.ts";
import type { Lesson } from "./course.ts";
import type { Score, SongText } from "../app/score.ts";

type Get = (id: string) => Score;

/** Two short songs that live from notes before the beat. */
export const early: (SongText & { level: 1 | 2 | 3 | 4; about: string })[] = [
  {
    id: "early-train", title: "Early Train", by: "Written for OddKeys", level: 3, about: "A pop tune that comes before the beat", bpm: 84, chords: "C|G|Am|F|C|Am|G|C",
    right: "E4e/3 E4 D4/2 E4~/3 E4 G4/5 E4q/3|D4e/2 D4 C4/1 D4~/2 D4h|C4e/1 C4 D4/2 E4~/3 E4 D4/2 C4q/1|C4e/1 D4/2 C4/1 F4~/4 F4h"
      + "|E4e/3 E4 D4/2 E4~/3 E4 G4/5 E4q/3|E4e/3 E4 D4/2 C4~/1 C4h|F4e/4 F4 E4/3 D4~/2 D4 E4/3 D4q/2|C4w/1",
    left: "C3w/1|G2/4|A2/3|F2/5|C3/1|A2/3|G2/4|C3/1",
  },
  {
    id: "rooftop", title: "Rooftop", by: "Written for OddKeys", level: 3, about: "The tune arrives before the chord", bpm: 80, chords: "Am|F|C|G|Am|F|G|C", pedal: true,
    right: "E4q/3 E4e D4/2 C4q/1 D4e/2 F4~/4|F4q. E4e/3 D4q/2 C4e/1 E4~/3|E4q. D4e/2 C4q/1 C4e D4~/2|D4h. rq"
      + "|E4q/3 E4e D4/2 C4q/1 D4e/2 F4~/4|F4q. E4e/3 F4q/4 E4e/3 D4~/2|D4q. E4e/3 D4q/2 D4e C4~/1|C4w",
    left: "A2w/3|F2/5|C3/1|G2/4|A2/3|F2/5|G2/4|C3/1",
  },
];

const onBeat = "E4q/3 E4 D4/2 E4/3|D4h/2 C4/1", before = "E4q/3 E4e D4~/2 D4 E4q./3|D4q./2 C4e~/1 C4h";
const roots = "C3w/1|G2/4";

/** Off the beat. Comes after the four chords, because it needs a calm left hand. */
export const earlyNotes = (song: Get): Lesson => ({
  id: "early-notes", title: "Before the beat", about: "Why pop songs feel alive", minutes: 20, song: "early-train",
  steps: [
    { do: "listen", music: { right: "E4q/3 E4 D4/2 C4/1|D4h/2 E4/3|C4w/1", left: "C3w/1|G2/4|C3/1", bpm: 90 }, view: "falling", title: "First, on the beat", text: "Every note lands on a beat. It sounds calm." },
    { do: "listen", music: { right: "E4e/3 E4 D4/2 C4~/1 C4 D4/2 D4 E4~/3|E4h. rq|C4w/1", left: "C3w/1|G2/4|C3/1", bpm: 90 }, view: "falling", title: "Now a little early", text: "Some notes come half a beat before you expect them. This is called syncopation." },
    { do: "ask", title: "On the beat, or before it?", text: "Listen, then choose.", answers: ["On the beat", "Before it"], right: 1, why: "The third note came early and was held over the beat.", play: { right: "C4q/1 E4e/3 G4~/5 G4 E4 C4q", left: "C3q/1 C3 C3 C3", bpm: 90 } },
    { do: "ask", title: "And this one?", text: "Listen, then choose.", answers: ["On the beat", "Before it"], right: 0, why: "Every note fell on a beat.", play: { right: "C4q/1 E4/3 G4/5 E4/3", left: "C3q/1 C3 C3 C3", bpm: 90 } },
    { do: "say", title: "How it looks", text: "A small curve between two equal notes is a tie. Press the first note and hold it through the second. You press before 3, and nothing on 3. Tap your foot on the 3.", sheet: { right: "C4q C4e C4~ C4 C4 C4q" } },
    { do: "beat", anyKey: true, speed: 1, music: { right: "C4e C4 C4 C4 C4 C4 C4 C4|C4e C4 C4 C4 C4 C4 C4 C4", bpm: 60 }, view: "sheet", title: "First, all eighths", text: "On any one key. Say 1 and 2 and 3 and 4 and." },
    { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4e C4~ C4 C4 C4q|C4q C4e C4~ C4 C4 C4q|C4q C4e C4~ C4h", bpm: 60 }, view: "sheet", title: "Held over the 3", text: "Press on the and after 2. Think the 3, but don't press." },
    { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4 C4e C4~|C4q C4 C4 C4e C4~|C4w", bpm: 60 }, view: "sheet", title: "Held over the bar line", text: "Press on the last and. The next 1 is already there." },
    { do: "play", music: { right: before, left: roots, chords: "C|G" }, view: "sheet", title: "Over a calm left hand", text: "First only the keys. In bar 1 the last note starts on the and after 3. Hold it to the end." },
    { do: "beat", music: { right: `${onBeat}|${onBeat}`, left: `${roots}|${roots}`, chords: "C|G|C|G", bpm: 72 }, speed: 0.8, view: "sheet", title: "On the beat first", text: "80% of full speed. The left hand is your clock." },
    { do: "beat", music: { right: `${before}|${before}`, left: `${roots}|${roots}`, chords: "C|G|C|G", bpm: 72 }, speed: 0.7, view: "sheet", title: "Now before the beat", text: "The left hand stays on 1. Only the right hand is early." },
    { do: "say", title: "Silence on the beat", text: "This small sign with a hook is an eighth rest: half a beat of silence. Stay silent on the beat, then press on the and.", sheet: { right: "C4q re C4e C4q C4q" } },
    { do: "beat", anyKey: true, music: { right: "C4q re C4e C4q C4q|C4q re C4e C4q re C4e|C4w", bpm: 66 }, speed: 1, view: "sheet", title: "Rest, then press", text: "Any one key. Stay silent on the beat, and press on the and." },
    { do: "learn", music: song("early-train"), parts: [[1, 4], [5, 8]], speeds: [0.6, 0.8], intro: "Listen for the notes that come early. Tap the beat with your foot while you listen." },
  ],
});

const shapes = { Am7: "A2/5 C3/3 E3/2 G3/1", Dm7: "D3/5 F3/3 A3/2 C4/1", Cmaj7: "C3/5 E3/3 G3/2 B3/1", Gsus4: "G2/5 C3/2 D3/1" };
const signsSheet: Music = {
  right: "E4q/3 G4/5 E4/3 D4/2|D4h/2 G4/5|E4q/3 D4/2 C4h/1|A4h/5 G4q/4 F4/3|E4h/2 G4/5|F4h/4 E4q/3 D4/2|C4h/1 D4/2|C4w/1",
  left: "C3+E3+G3+B3w/5321|B2+D3+G3/531|A2+C3+E3+G3/5321|F2+A2+C3/531|C3+E3+G3+B3/5321|D3+F3+A3+C4/5321|G2+C3+D3h/521 G2+B2+D3/531|C3+E3+G3w/531",
  chords: "Cmaj7|G/B|Am7|F|Cmaj7|Dm7|Gsus4 G|C", bpm: 76,
};
export const chordSigns: Lesson = {
  id: "chord-signs", title: "Longer chord names", about: "G/B, Am7, Cmaj7, and sus4", minutes: 14,
  steps: [
    { do: "say", title: "G/B: the letter after the line goes low", text: "Play a G chord, and B as the lowest note. Songbooks use it to walk the bass down.", play: { right: "E4+G4+C5w|D4+G4+B4|E4+A4+C5", left: "C3w|B2|A2", bpm: 90 } },
    { do: "play", music: { right: "E4+G4+C5w/125|D4+G4+B4/135|E4+A4+C5/135|F4+A4+C5/135", left: "C3w/1|B2/2|A2/3|F2/5", chords: "C|G/B|Am|F" }, view: "sheet", title: "The bass walks", text: "C, B, A. The right hand plays shapes that you know." },
    { do: "press", keys: shapes.Am7, hand: "l", together: true, title: "Am7", text: "A minor, and one more skip on top. A, C, E, and G." },
    { do: "press", keys: shapes.Dm7, hand: "l", together: true, title: "Dm7", text: "The same recipe from D. D, F, A, and C." },
    { do: "press", keys: shapes.Cmaj7, hand: "l", together: true, title: "Cmaj7", text: "A C chord with B, the key just below the next C. It sounds soft and dreamy." },
    { do: "ask", title: "C7 or Cmaj7?", text: "C7 has B flat and pulls to F. Cmaj7 has B and can rest.", answers: ["C7", "Cmaj7"], right: 1, why: "That was B on top, not B flat.", play: { left: "C3+E3+G3+B3w" } },
    { do: "press", keys: "G2/5 C3/2 D3/1", hand: "l", together: true, title: "Gsus4", text: "The middle note is one step too high. It waits to come down." },
    { do: "press", keys: "G2/5 B2/3 D3/1", hand: "l", together: true, title: "And home to G", text: "C goes down to B. Do you hear it relax?" },
    { do: "chords", pool: "Am7 Dm7 Cmaj7 Gsus4", shapes, count: 8, help: true, title: "The four with lights", text: "Say the name, then play it." },
    { do: "chords", pool: "Am7 Dm7 Cmaj7 Gsus4", shapes, count: 10, title: "Without the lights", text: "They come back if you wait." },
    { do: "play", music: signsSheet, view: "sheet", title: "All of them in 8 bars", text: "Look at the next chord name while you hold this one." },
    { do: "beat", music: signsSheet, speed: 0.6, view: "sheet", title: "With the beat", text: "60% of full speed." },
    { do: "say", title: "If you meet another one", text: "Leave out what you don't know. Am9 can be Am, and Cadd9 can be C. It is simpler, and it still fits." },
  ],
};

/** 1, 5, 6, 4 in four keys: the same shapes, moved. */
const loops = {
  G: { right: ["B3+D4+G4/125", "A3+D4+F#4/135", "B3+E4+G4/135", "C4+E4+G4/135"], left: ["G3/1", "D3/4", "E3/3", "C3/5"], chords: "G|D|Em|C" },
  D: { right: ["F#4+A4+D5/125", "E4+A4+C#5/135", "F#4+B4+D5/135", "G4+B4+D5/135"], left: ["D3/1", "A2/4", "B2/3", "G2/5"], chords: "D|A|Bm|G" },
  F: { right: ["A3+C4+F4/125", "G3+C4+E4/135", "A3+D4+F4/135", "Bb3+D4+F4/135"], left: ["F3/1", "C3/4", "D3/3", "Bb2/5"], chords: "F|C|Dm|Bb" },
};
const loop = (key: keyof typeof loops, long = "w"): Music => {
  const write = (one: string) => { const [keys, fingers] = one.split("/"); return long === "w" ? `${keys}w/${fingers}` : `${keys}q/${fingers} ${keys} ${keys} ${keys}`; };
  const once = loops[key].right.map(write).join("|");
  const bass = loops[key].left.map((one) => one.replace("/", "w/")).join("|");
  return { right: long === "w" ? once : `${once}|${once}`, left: long === "w" ? bass : `${bass}|${bass}`, chords: long === "w" ? loops[key].chords : `${loops[key].chords}|${loops[key].chords}`, key, bpm: 84 };
};
const inKey = (key: keyof typeof loops, text: string): Step[] => [
  { do: "play", music: loop(key), view: "sheet", title: `1, 5, 6, 4 in ${key}`, text },
  { do: "beat", music: loop(key, "q"), speed: 0.65, view: "sheet", title: `${key}, with the beat`, text: "65% of full speed. Look at the next chord early." },
];
export const chordsInKeys: Lesson = {
  id: "four-chords-keys", title: "The four chords in other keys", about: "G, D, and F, by number", minutes: 14,
  steps: [
    { do: "say", title: "1, 5, 6, 4", text: "C, G, Am, and F are chords 1, 5, 6, and 4 in C. In another key the numbers stay, and only the letters change.", play: { right: "E4+G4+C5w|D4+G4+B4|E4+A4+C5|F4+A4+C5", left: "C3w|G2|A2|F2", bpm: 120 } },
    { do: "ask", title: "In G, which chord is 5?", text: "Count up from G.", answers: ["C", "D", "Em"], right: 1, why: "G, A, B, C, D. The fifth one is D." },
    { do: "ask", title: "And 6 in G?", text: "One letter above 5. In a major key, chord 6 is minor.", answers: ["Em", "E", "Am"], right: 0, why: "After D comes E, and chord 6 is minor. So it is Em." },
    ...inKey("G", "G, D, Em, C. The hand moves as little as it did in C."),
    { do: "ask", title: "What are they in D?", text: "Count 1, 5, 6, 4.", answers: ["D, G, A, Bm", "D, A, Bm, G", "D, A, B, G"], right: 1, why: "A is 5, B minor is 6, and G is 4." },
    { do: "press", keys: "E4/1 A4/3 C#5/5", hand: "r", together: true, title: "A, close by", text: "A, C sharp, and E, with E at the bottom." },
    { do: "press", keys: "F#4/1 B4/3 D5/5", hand: "r", together: true, title: "B minor, close by", text: "B, D, and F sharp, with F sharp at the bottom." },
    ...inKey("D", "D, A, Bm, G. F and C are sharp here. A has A, C sharp, and E. Bm has B, D, and F sharp."),
    ...inKey("F", "F, C, Dm, B flat."),
    { do: "chords", pool: "G D Em C A Bm F Dm Bb", count: 9, title: "All of them, mixed", text: "In any order of their keys, anywhere on the piano." },
    { do: "say", title: "Why this helps", text: "Singers often ask for another key. Think in numbers, and you can move a song without a new page." },
  ],
};

export const yourFingers: Lesson = {
  id: "your-fingers", title: "Choose your own fingers", about: "For pages without finger numbers", minutes: 9,
  steps: [
    { do: "say", title: "Most pages have few numbers", text: "So you decide. Look for the lowest and the highest note of the next few bars. That tells you where the hand goes.", sheet: { right: "G4q B4 D5 B4|A4 C5 B4h" } },
    { do: "ask", title: "Where does the thumb go?", answers: ["On C", "On G", "On D"], right: 1, why: "G is the lowest and D is the highest. That is five keys for five fingers.", sheet: { right: "G4q B4 D5 B4|A4 C5 B4h" } },
    { do: "play", music: { right: "G4q B4 D5 B4|A4 C5 B4h|D5q C5 B4 A4|G4w" }, view: "sheet", title: "Try it", text: "No numbers now. Thumb on G, and every finger has its key." },
    { do: "ask", title: "Six notes, five fingers", text: "Which one works better?", answers: ["1 2 3 1 2 3", "1 2 3 4 5 5"], right: 0, why: "The thumb goes under and brings a new hand. One finger can't join two keys.", sheet: { right: "C4q D4 E4 F4|G4 A4h." } },
    { do: "play", music: { right: "C4q D4 E4 F4|G4 A4h.|G4q F4 E4 D4|C4w" }, view: "sheet", title: "Choose, then play", text: "Plan where the thumb goes under, before the first note." },
    { do: "play", music: { right: "C4q D4 E4 F4|G4 A4h.|G4q F4 E4 D4|C4w" }, view: "sheet", title: "The same fingers again", text: "Your fingers remember best when they do the same each time." },
    { do: "say", title: "Write only what you need", text: "On paper, write a number where the hand moves or where you slip. Leave the rest empty." },
    { do: "play", once: true, help: "lost", music: { right: "E4q G4 C5 G4|A4 F4 G4h|E4q G4 C5 D5|B4w|C5q A4 F4 A4|G4 E4 C4h|D4q F4 E4 D4|C4w" }, hands: "r", view: "sheet", title: "8 new bars, all yours", text: "Look for the places where the hand moves. Then start, as slowly as you like." },
  ],
};

export const chordsByEar: Lesson = {
  id: "chords-by-ear", title: "Hear the chords", about: "From the lowest note up", minutes: 8,
  steps: [
    { do: "say", title: "Listen to the bottom", text: "The lowest note is called the bass. In most songs it names the chord. Try to hum it. This is C, and then G.", play: { right: "C4+E4+G4w|B3+D4+G4", left: "C3w|G2", bpm: 90 } },
    { do: "echo", phrases: ["C3 G2", "C3 C3 G2", "G2 C3"], lit: true, title: "First only the low notes", text: "Left thumb on C, finger 4 on the G below it. Listen, then play it back." },
    { do: "ask", title: "C or G?", text: "It starts with C. What is the second chord?", answers: ["C", "G"], right: 1, why: "The bass went down to G.", play: { right: "C4+E4+G4w|B3+D4+G4", left: "C3w|G2", bpm: 90 } },
    { do: "ask", title: "And here?", text: "It starts with C. What is the second chord?", answers: ["C", "G"], right: 0, why: "Nothing moved. It was C two times.", play: { right: "C4+E4+G4w|C4+E4+G4", left: "C3w|C3", bpm: 90 } },
    { do: "say", title: "Now F joins", text: "F is brighter and feels like going out. G feels like it wants to come back. This is C, F, G, C.", play: { right: "C4+E4+G4w|C4+F4+A4|B3+D4+G4|C4+E4+G4", left: "C3w|F2|G2|C3", bpm: 100 } },
    { do: "ask", title: "C, F, or G?", text: "You hear C first. What comes after it?", answers: ["C", "F", "G"], right: 1, why: "That was F.", play: { right: "C4+E4+G4w|C4+F4+A4", left: "C3w|F2", bpm: 90 } },
    { do: "ask", title: "C, F, or G?", text: "You hear C first. What comes after it?", answers: ["C", "F", "G"], right: 2, why: "That was G. It wants to go home.", play: { right: "C4+E4+G4w|B3+D4+G4", left: "C3w|G2", bpm: 90 } },
    { do: "echo", phrases: ["C3 F2 C3", "C3 G2 C3", "C3 F2 G2 C3"], title: "Play the bass", text: "Left thumb on C, finger 4 on G, little finger on F. Listen, then find the low notes." },
    { do: "ask", title: "A tune you know", text: "Which chords fit under Mary Had a Little Lamb?", answers: ["C, C, G, C", "C, C, F, F"], right: 0, why: "D, D, D belongs to G. Everything else sits on C.", play: { right: "E4q D4 C4 D4|E4 E4 E4h|D4q D4 D4h|E4q G4 G4h", left: "C3w|C3|G2|C3", bpm: 110 } },
    { do: "say", title: "With a real song", text: "Hum the lowest note, find it on the piano, and try the major and the minor chord on it. One of them will fit." },
  ],
};
