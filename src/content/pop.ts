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
  id: "early-notes", title: "Before the beat", about: "How pop songs play notes early", minutes: 27, song: "early-train",
  steps: [
    { do: "listen", music: { right: "E4q/3 E4 D4/2 C4/1|D4h/2 E4/3|C4w/1", left: "C3w/1|G2/4|C3/1", bpm: 90 }, view: "falling", title: "First, on the beat", text: "Every note lands on a beat, so it sounds calm." },
    { do: "listen", music: { right: "E4e/3 E4 D4/2 C4~/1 C4 D4/2 D4 E4~/3|E4h. rq|C4w/1", left: "C3w/1|G2/4|C3/1", bpm: 90 }, view: "falling", title: "Now a little early", text: "Some notes come half a beat before you expect them. This is called syncopation." },
    { do: "ask", title: "On the beat, or before it?", text: "Listen, then choose.", answers: ["On the beat", "Before it"], right: 1, why: "The third note came half a beat early and was held over the beat.", play: { right: "C4q/1 E4e/3 G4~/5 G4 E4 C4q", left: "C3q/1 C3 C3 C3", bpm: 90 } },
    { do: "ask", title: "And this one?", text: "Listen, then choose.", answers: ["On the beat", "Before it"], right: 0, why: "Every note fell on a beat.", play: { right: "C4q/1 E4/3 G4/5 E4/3", left: "C3q/1 C3 C3 C3", bpm: 90 } },
    { do: "say", title: "How it looks", text: "A small curve between two notes on the same line or space is a tie. Press the first note and hold it through the second. Here you press just before 3, so don't press again on 3. Tap your foot there instead.", sheet: { right: "C4q C4e C4~ C4 C4 C4q" } },
    { do: "beat", anyKey: true, speed: 1, music: { right: "C4e C4 C4 C4 C4 C4 C4 C4|C4e C4 C4 C4 C4 C4 C4 C4", bpm: 60 }, view: "sheet", title: "First, only eighth notes", text: "Use any one key. Say 1 and 2 and 3 and 4 and." },
    { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4e C4~ C4 C4 C4q|C4q C4e C4~ C4 C4 C4q|C4q C4e C4~ C4h", bpm: 60 }, view: "sheet", title: "Hold over the 3", text: "Press on the and after 2, and keep holding. Count the 3, but don't press." },
    { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4 C4e C4~|C4q C4 C4 C4e C4~|C4w", bpm: 60 }, view: "sheet", title: "Hold over the bar line", text: "Press on the and after 4, and hold it into the next bar. Don't press again on 1." },
    { do: "play", music: { right: before, left: roots, chords: "C|G" }, view: "sheet", title: "Add a steady left hand", text: "Play it without the beat first. In bar 1, the last note starts on the and after 3. Hold it to the end of the bar." },
    { do: "beat", music: { right: `${onBeat}|${onBeat}`, left: `${roots}|${roots}`, chords: "C|G|C|G", bpm: 72 }, speed: 0.8, view: "sheet", title: "First with every note on the beat", text: "Play it at 80% of full speed. Your left hand plays on every 1, so listen to it to keep time." },
    { do: "beat", music: { right: `${before}|${before}`, left: `${roots}|${roots}`, chords: "C|G|C|G", bpm: 72 }, speed: 0.7, view: "sheet", title: "Now with early notes", text: "Your left hand still plays on 1. Only your right hand comes in early." },
    { do: "say", title: "A rest on the beat", text: "The small sign with a hook is an eighth rest. It means half a beat of silence. Wait on the beat, then press on the and.", sheet: { right: "C4q re C4e C4q C4q" } },
    { do: "beat", anyKey: true, music: { right: "C4q re C4e C4q C4q|C4q re C4e C4q re C4e|C4w", bpm: 66 }, speed: 1, view: "sheet", title: "Rest, then press", text: "Use any one key. Stay silent on the beat, then press on the and." },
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
    { do: "say", title: "G/B, a chord over another low note", text: "Play a G chord, with B as the lowest note. The letter after the slanted line is the low note. Here it lets the low notes go down by steps, C, B, A.", play: { right: "E4+G4+C5w|D4+G4+B4|E4+A4+C5", left: "C3w|B2|A2", bpm: 90 } },
    { do: "play", music: { right: "E4+G4+C5w/125|D4+G4+B4/135|E4+A4+C5/135|F4+A4+C5/135", left: "C3w/1|B2/2|A2/3|F2/5", chords: "C|G/B|Am|F" }, view: "sheet", title: "Low notes that go down by steps", text: "The left hand plays C, B, A, and then F. The right hand plays shapes you know." },
    { do: "press", keys: shapes.Am7, hand: "l", together: true, title: "Am7", text: "This is A minor with one more note on top. With your left hand, play A, C, E, and G." },
    { do: "press", keys: shapes.Dm7, hand: "l", together: true, title: "Dm7", text: "Build it the same way from D. Play D, F, A, and C." },
    { do: "press", keys: shapes.Cmaj7, hand: "l", together: true, title: "Cmaj7", text: "This is a C chord plus B, the key just below the next C. It sounds soft and dreamy." },
    { do: "ask", title: "C7 or Cmaj7?", text: "C7 has B flat, and it sounds as if F should come next. Cmaj7 has B and sounds calmer. Listen, then choose.", answers: ["C7", "Cmaj7"], right: 1, why: "The top note was B, not B flat.", play: { left: "C3+E3+G3+B3w" } },
    { do: "press", keys: "G2/5 C3/2 D3/1", hand: "l", together: true, title: "Gsus4", text: "This is a G chord with C in place of B. It sounds as if the C should move down." },
    { do: "press", keys: "G2/5 B2/3 D3/1", hand: "l", together: true, title: "And back to G", text: "Now the C goes down to B. Do you hear that it sounds finished?" },
    { do: "chords", pool: "Am7 Dm7 Cmaj7 Gsus4", shapes, count: 8, help: true, title: "The four with lights", text: "Say the name of the chord, then play it." },
    { do: "chords", pool: "Am7 Dm7 Cmaj7 Gsus4", shapes, count: 10, title: "Without the lights", text: "The lights come back if you wait." },
    { do: "play", music: signsSheet, view: "sheet", title: "All of them in 8 bars", text: "Look at the next chord name while you hold this one." },
    { do: "beat", music: signsSheet, speed: 0.6, view: "sheet", title: "With the beat", text: "Play it at 60% of full speed." },
    { do: "say", title: "If you see a name you don't know", text: "Leave out the part you don't know. For Am9 you can play Am, and for Cadd9 you can play C. It sounds simpler, but it still fits." },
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
  { do: "beat", music: loop(key, "q"), speed: 0.65, view: "sheet", title: `${key}, with the beat`, text: "Play it at 65% of full speed. Look ahead to the next chord." },
];
export const chordsInKeys: Lesson = {
  id: "four-chords-keys", title: "The four chords in other keys", about: "Use numbers to find them in G, D, and F", minutes: 14,
  steps: [
    { do: "say", title: "Chords 1, 5, 6, and 4", text: "In C, the chords C, G, Am, and F are numbers 1, 5, 6, and 4. In another key the numbers stay the same, but the letters change.", play: { right: "E4+G4+C5w|D4+G4+B4|E4+A4+C5|F4+A4+C5", left: "C3w|G2|A2|F2", bpm: 120 } },
    { do: "ask", title: "In G, which chord is 5?", text: "Count up from G.", answers: ["C", "D", "Em"], right: 1, why: "Count G, A, B, C, D. The fifth one is D." },
    { do: "ask", title: "In G, which chord is 6?", text: "It's one letter after chord 5. In a major key, chord 6 is minor.", answers: ["Em", "E", "Am"], right: 0, why: "E comes after D, and chord 6 is minor. So it's Em." },
    ...inKey("G", "Your right hand plays the chords G, D, Em, and C. Your left hand plays one low note for each, the letter of the chord."),
    { do: "ask", title: "What are these chords in D?", text: "Find chords 1, 5, 6, and 4.", answers: ["D, G, A, Bm", "D, A, Bm, G", "D, A, B, G"], right: 1, why: "D is 1. Counting up from there, A is 5, B minor is 6, and G is 4." },
    { do: "press", keys: "E4/1 A4/3 C#5/5", hand: "r", together: true, title: "The A chord, close by", text: "With your right hand, play A, C sharp, and E. E is at the bottom." },
    { do: "press", keys: "F#4/1 B4/3 D5/5", hand: "r", together: true, title: "The B minor chord, close by", text: "With your right hand, play B, D, and F sharp. F sharp is at the bottom." },
    ...inKey("D", "The chords are D, A, Bm, and G. In D, every F and C is sharp. The A chord has C sharp in it, and Bm has F sharp."),
    ...inKey("F", "The chords are F, C, Dm, and B flat."),
    { do: "chords", pool: "G D Em C A Bm F Dm Bb", count: 9, title: "All of them, mixed", text: "Play each chord anywhere on the piano. Any of its notes can be at the bottom." },
    { do: "say", title: "Why this helps", text: "Singers often ask for a different key. If you know the chord numbers, you can play the song there without a new page." },
  ],
};

export const yourFingers: Lesson = {
  id: "your-fingers", title: "Choose your own fingers", about: "For pages without finger numbers", minutes: 9,
  steps: [
    { do: "say", title: "Most pages have few finger numbers", text: "So you choose the fingers yourself. Look for the lowest and the highest note in the next few bars. They show you where to put your hand.", sheet: { right: "G4q B4 D5 B4|A4 C5 B4h" } },
    { do: "ask", title: "Where does the thumb go?", answers: ["On C", "On G", "On D"], right: 1, why: "The lowest note is G and the highest is D. That's five keys, one for each finger.", sheet: { right: "G4q B4 D5 B4|A4 C5 B4h" } },
    { do: "play", music: { right: "G4q B4 D5 B4|A4 C5 B4h|D5q C5 B4 A4|G4w" }, view: "sheet", title: "Try it", heed: "Try it. Right thumb on G, one finger for each key.", text: "This time there are no numbers. Put your thumb on G, and use one finger for each key." },
    { do: "ask", title: "Six notes, five fingers", text: "The tune goes from C up to A. Which fingers work better?", answers: ["1 2 3 1 2 3", "1 2 3 4 5 5"], right: 0, why: "The thumb goes under to F, so you have enough fingers for G and A. With the other fingers, finger 5 has to play two keys in a row.", sheet: { right: "C4q D4 E4 F4|G4 A4h." } },
    { do: "play", music: { right: "C4q D4 E4 F4|G4 A4h.|G4q F4 E4 D4|C4w" }, view: "sheet", title: "Choose, then play", heed: "First decide where the thumb goes under. Then play.", text: "Before you play the first note, decide where the thumb goes under." },
    { do: "play", music: { right: "C4q D4 E4 F4|G4 A4h.|G4q F4 E4 D4|C4w" }, view: "sheet", title: "The same fingers again", text: "Play it again with exactly the same fingers. If you use the same ones every time, you'll remember them sooner." },
    { do: "say", title: "Write down only what you need", text: "On paper, write a number where your hand moves, or where you keep making a mistake. The other notes don't need one." },
    { do: "play", once: true, help: "lost", music: { right: "E4q G4 C5 G4|A4 F4 G4h|E4q G4 C5 D5|B4w|C5q A4 F4 A4|G4 E4 C4h|D4q F4 E4 D4|C4w" }, hands: "r", view: "sheet", title: "Choose fingers for 8 new bars", text: "Find the places where your hand has to move, and choose your fingers. Then play as slowly as you like." },
  ],
};

export const chordsByEar: Lesson = {
  id: "chords-by-ear", title: "Hear the chords", about: "Listen for the lowest note", minutes: 8,
  steps: [
    { do: "say", title: "Listen to the lowest note", text: "The lowest note is called the bass, and in most songs it names the chord. Try to hum it. You'll hear C, then G.", play: { right: "C4+E4+G4w|B3+D4+G4", left: "C3w|G2", bpm: 90 } },
    { do: "echo", phrases: ["C3 G2", "C3 C3 G2", "G2 C3"], lit: true, title: "First, only the low notes", text: "Put your left thumb on C and finger 4 on the G below it. Listen, then play it back." },
    { do: "ask", title: "C or G?", text: "It starts with C. What is the second chord?", answers: ["C", "G"], right: 1, why: "The bass went down to G.", play: { right: "C4+E4+G4w|B3+D4+G4", left: "C3w|G2", bpm: 90 } },
    { do: "ask", title: "And here?", text: "It starts with C. What is the second chord?", answers: ["C", "G"], right: 0, why: "The bass stayed on C, so it was the same chord twice.", play: { right: "C4+E4+G4w|C4+E4+G4", left: "C3w|C3", bpm: 90 } },
    { do: "say", title: "Now add F", text: "F sounds like the music is moving away from home. G sounds like it wants to go back. You'll hear C, F, G, C.", play: { right: "C4+E4+G4w|C4+F4+A4|B3+D4+G4|C4+E4+G4", left: "C3w|F2|G2|C3", bpm: 100 } },
    { do: "ask", title: "C, F, or G?", text: "You hear C first. What comes after it?", answers: ["C", "F", "G"], right: 1, why: "The bass went down to F.", play: { right: "C4+E4+G4w|C4+F4+A4", left: "C3w|F2", bpm: 90 } },
    { do: "ask", title: "C, F, or G?", text: "You hear C first. What comes after it?", answers: ["C", "F", "G"], right: 2, why: "The bass went down to G. That chord wants to go back to C.", play: { right: "C4+E4+G4w|B3+D4+G4", left: "C3w|G2", bpm: 90 } },
    { do: "echo", phrases: ["C3 F2 C3", "C3 G2 C3", "C3 F2 G2 C3"], title: "Play the bass notes", text: "Put your left thumb on C, finger 4 on G, and your little finger on F. Listen, then play the low notes back." },
    { do: "ask", title: "A tune you know", text: "Which chords fit under Mary Had a Little Lamb?", answers: ["C, C, G, C", "C, C, F, F"], right: 0, why: "The bar with only Ds fits G. The other bars fit C.", play: { right: "E4q D4 C4 D4|E4 E4 E4h|D4q D4 D4h|E4q G4 G4h", left: "C3w|C3|G2|C3", bpm: 110 } },
    { do: "say", title: "Try it with a real song", text: "Hum the lowest note and find it on the piano. Then try the major and the minor chord that start on that note. One of them will usually fit." },
  ],
};
