/** The course: from the first key to whole pieces. Every lesson has one new thing, and ends with playing it. */
import type { Music, Step } from "../app/steps.ts";
import { bothHands, leftHand } from "./hands.ts";
import { signsOnPage } from "./page.ts";
import { reading } from "./reading.ts";
import { harderUnit } from "./pieces.ts";
import { chordsByEar, chordSigns, chordsInKeys, earlyNotes, yourFingers } from "./pop.ts";
import { preludeChords, song } from "./songs.ts";
import { more, technique } from "./technique.ts";

export interface Lesson { id: string; title: string; about: string; minutes: number; steps: Step[]; song?: string; /** Lessons that a warm-up brings back. */ back?: string[] }
export interface Unit { id: string; title: string; about: string; lessons: Lesson[] }

const C = "C4/1 D4/2 E4/3 F4/4 G4/5";
const harder = harderUnit(song);
/** Each scale comes right before the piece that needs it. A long row of scales teaches less than one that is used at once. */
const uses: Record<string, string[]> = { "chopin-prelude": ["minor-scales-a-e"], arabesque: ["arpeggios-minor", "scales-speed"], moonlight: ["scales-a-e", "minor-scales-f-b"] };
const prepared = harder.lessons.flatMap((piece) => [...(uses[piece.id] ?? []).map((id) => technique.lessons.find((one) => one.id === id)!), piece]);
/** These three stand between lessons from other files. */
const sixteenths: Lesson = {
  id: "sixteenths", title: "Sixteenth notes", about: "Four for every beat", minutes: 6,
  steps: [
    { do: "say", title: "Two beams", text: "Four of these fit in one beat. Count: 1 e and a, 2 e and a. Say it like this: one, ee, and, uh.", sheet: { right: "C4q C4e C4 C4s C4 C4 C4 C4q" } },
    { do: "beat", anyKey: true, music: { right: "C4q C4e C4 C4s C4 C4 C4 C4q|C4s C4 C4 C4 C4e C4 C4s C4 C4 C4 C4q", bpm: 46 }, speed: 1, view: "sheet", title: "One, two, four", text: "On any key. The beat stays the same." },
    { do: "play", music: { right: "C4s/1 D4/2 E4/3 F4/4 G4q/5 G4s/5 F4/4 E4/3 D4/2 C4q/1|C4s/1 D4/2 E4/3 D4/2 C4e/1 E4/3 G4s/5 F4/4 E4/3 D4/2 C4q/1" }, view: "sheet", title: "On five keys", text: "Small, light fingers. If your arm gets tight, stop, drop your shoulders, and go slower." },
    { do: "beat", music: { right: "C4s/1 D4/2 E4/3 F4/4 G4q/5 G4s/5 F4/4 E4/3 D4/2 C4q/1|C4s/1 D4/2 E4/3 D4/2 C4e/1 E4/3 G4s/5 F4/4 E4/3 D4/2 C4q/1", bpm: 50 }, speed: 0.8, view: "sheet", title: "With the beat", text: "Every one as long as the others." },
    { do: "play", music: { right: "E4s/3 F4/4 E4/3 D4/2 C4q/1 G4s/5 F4/4 E4/3 F4/4 G4q/5|G4s/5 F4/4 E4/3 D4/2 E4q/3 D4e/2 E4/3 D4q/2|E4s/3 F4/4 E4/3 D4/2 C4q/1 G4s/5 F4/4 E4/3 F4/4 G4q/5|G4s/5 F4/4 E4/3 D4/2 E4e/3 D4/2 C4h/1", left: "C3+E3+G3w/531|C3+E3+G3h/531 B2+D3+G3/531|C3+E3+G3w/531|B2+D3+G3h/531 C3+E3+G3/531", bpm: 50 }, view: "sheet", title: "A tune over chords", text: "The left hand stays calm. The right hand moves in fours." },
    { do: "beat", music: { right: "E4s/3 F4/4 E4/3 D4/2 C4q/1 G4s/5 F4/4 E4/3 F4/4 G4q/5|G4s/5 F4/4 E4/3 D4/2 E4q/3 D4e/2 E4/3 D4q/2|E4s/3 F4/4 E4/3 D4/2 C4q/1 G4s/5 F4/4 E4/3 F4/4 G4q/5|G4s/5 F4/4 E4/3 D4/2 E4e/3 D4/2 C4h/1", left: "C3+E3+G3w/531|C3+E3+G3h/531 B2+D3+G3/531|C3+E3+G3w/531|B2+D3+G3h/531 C3+E3+G3/531", bpm: 50 }, speed: 0.7, view: "sheet", title: "The tune with the beat", text: "70% of full speed. Eighths and sixteenths take turns." },
  ],
};
const frereRound: Lesson = {
  id: "frere-round", title: "Frère Jacques, as a round", about: "Two hands, two tunes", minutes: 25, song: "frere-round",
  steps: [
    { do: "play", music: song("frere-round"), hands: "l", bars: [3, 10], view: "sheet", title: "The left hand can sing too", text: "The same tune, one octave lower." },
    { do: "learn", music: song("frere-round"), parts: [[1, 4], [5, 10]], speeds: [0.5, 0.65], intro: "The left hand comes in two bars late. Then both hands have a tune. The bell note near the end is usually low. Here the right hand takes it up high, so the hands don't meet." },
  ],
};
const gymnopedie: Lesson = {
  id: "gymnopedie", title: "Gymnopédie No. 1", about: "Slow, soft, and a hand that jumps", minutes: 30, song: "gymnopedie",
  steps: [
    { do: "press", keys: "G2/5 B3/4 D4/2 F#4/1", hand: "l", title: "Find the first jump", heed: "Look at the chord before you leave the low note.", text: "A low note, then a chord far above it. Look at the chord before you leave the low note." },
    { do: "press", keys: "D2/5 A3/5 C#4/2 F#4/1", hand: "l", title: "And the second", text: "These two take turns through the whole beginning." },
    { do: "say", title: "Far above the bass staff", text: "The left hand reads up here, too. F sharp is just above the second short line.", sheet: { left: "D4q E4 F#4 r" }, names: true, light: ["F#4"] },
    { do: "say", title: "Two layers", text: "Stems down is the low note. It lasts 3 beats. Stems up is the chord. It waits 1 beat, then sounds for 2.", sheet: { left: ["D2h.", "rq A3+C#4+F#4h"], time: [3, 4], key: "D" } },
    { do: "pedal", hand: "l", chords: ["B3/4 D4/2 F#4/1", "A3/5 C#4/2 F#4/1", "B3/4 D4/2 F#4/1", "A3/5 C#4/2 F#4/1"], title: "A new pedal for each bar", text: "Left hand only. Play the new chord and hold it. Let the pedal up, then press it again." },
    { do: "say", title: "Two hands, one key", text: "In bars 9 to 12 both hands want the same F sharp. Play it with the right hand, let the pedal hold it, and lift." },
    { do: "learn", music: song("gymnopedie"), parts: [[1, 4], [5, 12], [13, 16]], speeds: [0.6, 0.85], intro: "Erik Satie, 1888. Use the pedal, one press for each bar. It holds the low note while your hand jumps. The chord comes on 2." },
    { do: "beat", music: song("gymnopedie"), speed: 0.7, once: true, balance: true, view: "sheet", title: "Let the tune float", text: "Grow a little toward the high notes, then fade. The chords stay far behind." },
  ],
};
const tuneFirst: Step = { do: "play", music: song("red-river-valley"), hands: "r", view: "sheet", title: "First the tune", text: "Red River Valley, in G. Right hand only. It starts before the 1. Say each chord letter when you pass it." };
const fromLetters: Step = { do: "play", music: song("red-river-valley"), lead: true, view: "sheet", title: "A song from its letters", text: "Now add the left hand. Play each chord when its letter comes. For D, use A, D, and F sharp, as in Amazing Grace." };
/** Written for the last lesson, so that nobody has heard it before. */
const alone = { right: "B4q. A4e G4q B4|D5h B4|C5q. B4e A4q C5|B4h. rq|B4q. A4e G4q B4|D5h G5|F#5q E5 D5 A4|G4w", left: "G2e D3 B3 D3 G2 D3 B3 D3|G2 D3 B3 D3 G2 D3 B3 D3|A2 E3 C4 E3 D3 F#3 C4 F#3|G2 D3 B3 D3 G2h|G2e D3 B3 D3 G2 D3 B3 D3|B2 D3 G3 D3 C3 E3 G3 E3|D3 F#3 A3 F#3 D3 F#3 C4 F#3|G2w", chords: "G|G|Am D7|G|G|G C|D D7|G", key: "G", bpm: 84 };

/** The first line of The First Noel. It walks the C scale, with the fingers of the scale. */
const noel: Music = { right: "rh E4e/3 D4/2|C4q./1 D4e/2 E4/3 F4/1|G4h/2 A4e/3 B4/4|C5q/5 B4/4 A4/3|G4h/2 A4e/3 B4/4|C5q/5 B4/4 A4/3|G4/2 A4/3 B4/4|C5/5 G4/2 F4/1|E4h./3", time: [3, 4], bpm: 90 };
const noelLeft: Music = { left: "rh E3e/3 D3/4|C3q./5 D3e/4 E3/3 F3/2|G3h/1 A3e/3 B3/2|C4q/1 B3/2 A3/3|G3h/1 A3e/3 B3/2|C4q/1 B3/2 A3/3|G3/1 A3/3 B3/2|C4/1 G3/2 F3/3|E3h./4", time: [3, 4], bpm: 90 };
const leftBuns = "E3h/3 D3/4|C3w/5|E3h/3 D3/4|C3w/5|C3q/5 C3 C3 C3|D3/4 D3 D3 D3|E3h/3 D3/4|C3w/5";

export const units: Unit[] = [
  {
    id: "keys", title: "Find your way", about: "What all these keys are called.",
    lessons: [
      {
        id: "hello", title: "Say hello to the piano", about: "Low, high, and how you steer OddKeys", minutes: 2,
        steps: [
          { do: "say", title: "Your piano is the remote", text: "You need no mouse here. When you see a button above the keys, press any key under it.", button: "Press any key to go on" },
          { do: "ends", end: "low", title: "Press the lowest key", text: "It is the very first one on the left. On the left, notes are low." },
          { do: "ends", end: "high", title: "Now the highest one", text: "All the way to the right. On the right, notes are high." },
          { do: "ask", title: "Which way do notes get higher?", text: "Press a key on the side you mean.", answers: ["To the left", "To the right"], right: 1, why: "Right is higher, left is lower. Always." },
          { do: "say", title: "The lowest key opens the menu", text: "While you play, the very first key on the left pauses the lesson. From there you can go back, skip, or stop." },
          { do: "say", title: "When you are lost", text: "The same menu has I'm lost. You can also click it on the screen. OddKeys then explains it another way and makes it smaller. Nobody counts how often." },
        ],
      },
      {
        id: "black-keys", title: "Groups of two and three", about: "The map that is printed on every piano", minutes: 2,
        steps: [
          { do: "say", title: "Look at the black keys", text: "They come in groups: two, three, two, three. That pattern tells you where you are. The single one at the far left is cut off.", light: ["C#4", "D#4", "F#4", "G#4", "A#4"] },
          { do: "find", group: 2, count: 4, title: "Find groups of two", text: "Press both black keys of a group at once. Then find another group.", help: true },
          { do: "find", group: 3, count: 4, title: "Now groups of three", text: "All three at once, in four different places.", help: true },
          { do: "find", group: 2, count: 3, title: "Two again, without the lights", text: "Three different groups of two." },
          { do: "ask", title: "How many black keys are in a group?", answers: ["Always two", "Two or three", "Always four"], right: 1, why: "Two, then three, then two again, all the way up." },
        ],
      },
      {
        id: "sit", title: "Sit well", about: "Bench, shoulders, heavy arms", minutes: 2,
        steps: [
          { do: "say", picture: "sit", title: "Move the bench", text: "Sit in front of the middle of the keys, on the front half of the bench. Put your feet flat on the floor. Your elbows are level with the keys, or a little higher. Sit far enough back that they hang freely." },
          { do: "say", title: "Let your shoulders fall", text: "Lift them, hold, and drop them. Raised shoulders, a tight jaw, or a stiff thumb are signs of tension. Breathe out and let go." },
          { do: "say", title: "Pain is a stop sign", text: "If anything hurts, tingles, or goes numb, stop for today. If it stays or comes back, see a doctor." },
          { do: "press", keys: "E4/3 E4/3 E4/3", hand: "r", once: true, title: "Heavy arm, soft wrist", heed: "Right hand, middle finger, on the lit key. Let the arm sink in, then let the wrist float up.", text: "Find the lit key, just right of two black keys. Let your right arm sink into it with your middle finger, three times. Then let the wrist float up." },
        ],
      },
      {
        id: "black-tune", title: "A tune on black keys", about: "Music in your first 10 minutes", minutes: 4, song: "buns-black",
        steps: [
          { do: "say", picture: "sit", title: "Before you play", text: "Is the bench right? Are the shoulders down? Then put your right hand on the keys." },
          { do: "say", title: "Fingers have numbers", text: "Count from the thumb, which is 1. Put your pointer finger, 2, on the first of the three black keys. The middle finger is 3, and the ring finger is 4.", light: [{ midi: 66, finger: 2 }, { midi: 68, finger: 3 }, { midi: 70, finger: 4 }] },
          { do: "press", keys: "F#4/2 G#4/3 A#4/4", hand: "r", ask: "The three black keys, from left to right.", title: "Three black keys", text: "Play them from left to right with fingers 2, 3, and 4. You will hear the names of the keys, but you don't need them yet." },
          { do: "press", keys: "A#3/2 G#3/3 F#3/4", hand: "l", ask: "Left hand. The three black keys, from right to left.", title: "The same with your left hand", text: "Fingers 2, 3, and 4 again. Now finger 2 is on the right. A ring means left hand." },
          { do: "play", music: song("buns-black"), help: "lit", view: "falling", title: "Hot Cross Buns", text: "Right hand again. Start with finger 4, on the right one of the three keys. Each falling block shows the next key. It waits until you press." },
          { do: "jam", keys: "F#4 G#4 A#4 C#5 D#5", music: { left: "F#2+C#3w|D#3+A#3|F#2+C#3w|D#3+A#3|F#2+C#3w|D#3+A#3|C#3+G#3|F#2+C#3", bpm: 76 }, title: "Now make one up", text: "First you hear 4 clicks. Then OddKeys plays along. Any black keys, slow or fast, all of them fit." },
        ],
      },
      {
        id: "find-c", title: "Find every C", about: "The key you will always find first", minutes: 3,
        steps: [
          { do: "say", title: "This is C", text: "C is the white key just to the left of a group of two black keys.", light: ["C4"] },
          { do: "press", keys: "C4", once: true, title: "Press this C", heed: "This one is called middle C.", text: "It is called middle C, because it is near the middle of the piano." },
          { do: "find", letter: "C", count: 8, title: "Find all 8 of them", text: "Left of every group of two. The very last key on the right is a C, too. For the far ones, move your body along instead of stretching.", help: true },
          { do: "find", letter: "C", count: 5, title: "Now without help", text: "Any 5 different Cs. Look for the two black keys." },
          { do: "press", keys: "C4", dark: true, title: "Where was middle C?", text: "With 88 keys it is the fourth C from the left. The keys light up if you need them." },
        ],
      },
      {
        id: "cde", title: "C, D, and E", about: "The neighbors around the two black keys", minutes: 4,
        steps: [
          { do: "press", keys: "C4 D4 E4", title: "Three keys around two", heed: "C is left of the two black keys, D between them, and E right of them.", text: "Any finger is fine for now. C is left of the two black keys, D between them, and E right of them." },
          { do: "press", keys: "E4 D4 C4 D4 E4 C4", title: "Back and forth", text: "Say the letters out loud while you play. It helps more than you think." },
          { do: "find", letter: "D", count: 4, title: "Find 4 Ds", text: "D sits between the two black keys." },
          { do: "find", letter: "E", count: 4, title: "Find 4 Es", text: "E is right of the two black keys." },
          { do: "letters", pool: "C D E", count: 9, title: "Press the letter", text: "Anywhere on the piano." },
        ],
      },
      {
        id: "fgab", title: "F, G, A, and B", about: "The neighbors around the three black keys", minutes: 6,
        steps: [
          { do: "press", keys: "F4 G4 A4 B4", title: "Four keys around three", heed: "F is left of the three black keys, and B is right of them.", text: "Any finger again. F is left of the three black keys. Then come G and A, and B is right of them." },
          { do: "press", keys: "B4 A4 G4 F4 G4 A4 B4", title: "Down and up again", text: "Say the letters. After G the alphabet starts over with A." },
          { do: "find", letter: "F", count: 4, title: "Find 4 Fs", text: "Left of the group of three." },
          { do: "find", letter: "B", count: 4, title: "Find 4 Bs", text: "Right of the group of three." },
          { do: "find", letter: "G", count: 4, title: "Find 4 Gs", text: "Between the first and the second of the three black keys." },
          { do: "find", letter: "A", count: 4, title: "Find 4 As", text: "Between the second and the third of them." },
          { do: "letters", pool: "F G A B", count: 10, title: "Press the letter", text: "Anywhere on the piano." },
        ],
      },
      {
        id: "all-letters", title: "All seven letters", about: "A to G, everywhere", minutes: 5,
        steps: [
          { do: "press", keys: "C4 D4 E4 F4 G4 A4 B4 C5", title: "Walk from C to C", heed: "From one C to the next is an octave.", text: "One finger is enough. Which finger goes where comes in the next part. From one C to the next is called an octave." },
          { do: "ask", title: "Which letter comes after G?", answers: ["H", "A", "C"], right: 1, why: "There are only seven letters: A, B, C, D, E, F, G." },
          { do: "letters", pool: "C D E F G A B", count: 14, title: "Any letter now", text: "Look for the black keys first, then the letter." },
        ],
      },
    ],
  },
  {
    id: "right-hand", title: "Your hands", about: "Five fingers, a steady beat, first songs, and the left hand early.",
    lessons: [
      {
        id: "loose-hand", title: "A loose hand", about: "Four small tests for your body", minutes: 3,
        steps: [
          { do: "say", picture: "curve", title: "Let one arm hang", text: "Look at the hand. The fingers are slightly curved, without any effort. Bring exactly that hand to the keys. Keep your nails short, so that the fingertips can touch them." },
          { do: "say", title: "Does your arm fall?", text: "Rest one forearm on the other hand. Now take that hand away. A loose arm drops at once. If it stays up, it was tense." },
          { do: "say", title: "Make an O", text: "Touch your thumb with each fingertip, one after the other. The fingertip stays round and doesn't cave in." },
          { do: "press", keys: "E4/3 E4/3 E4/3", hand: "r", once: true, title: "How little is enough?", heed: "Right middle finger on E. Hold it with as little force as you can.", text: "Put your right middle finger on the E right of middle C. Press the key and hold it. Now relax until it nearly comes up. That little force is enough." },
          { do: "press", keys: "C4/1 D4/2 C4/1 D4/2", hand: "r", once: true, title: "The thumb lies on its side", heed: "Right thumb on middle C. It touches the key beside its nail.", text: "Right thumb on middle C, pointer finger on D. Play them in turn. The thumb touches the key beside its nail, and it stays loose." },
        ],
      },
      {
        id: "fingers", title: "Fingers have numbers", about: "Five fingers on five keys", minutes: 6,
        steps: [
          { do: "say", picture: "fingers", title: "Your thumb is 1", text: "Then come 2, 3, 4, and the little finger is 5. Curve your hand as if you held an orange, and keep your wrist loose and about level with your hand.", light: [{ midi: 60, finger: 1 }, { midi: 62, finger: 2 }, { midi: 64, finger: 3 }, { midi: 65, finger: 4 }, { midi: 67, finger: 5 }] },
          { do: "press", keys: C, hand: "r", title: "Thumb on middle C", heed: "Right thumb on middle C, one finger for each key.", text: "Use your right hand. The left one rests in your lap. One finger for each key, 1 to 5. OddKeys hears keys, not fingers, so check the fingers yourself." },
          { do: "press", keys: "G4/5 F4/4 E4/3 D4/2 C4/1", hand: "r", title: "And back down", text: "Rest the other fingers lightly on their keys. Don't press them, and don't lift them high." },
          { do: "press", keys: "C4/1 E4/3 D4/2 F4/4 E4/3 G4/5 F4/4 D4/2 C4/1", hand: "r", title: "A bit of zigzag", text: "Fingers 4 and 5 often feel weak at first. Don't press harder. Let the hand move with them." },
          { do: "press", keys: "C4/1 G4/5 D4/2 E4/3 F4/4 C4/1", hand: "r", dark: true, title: "From memory now", text: "Play C, G, D, E, F, C. The keys only light up if you wait." },
        ],
      },
      {
        id: "first-ear", title: "Use your ears", about: "Two notes, then three", minutes: 6,
        steps: [
          { do: "ask", title: "Did it go up or down?", text: "Hum both notes, then choose.", answers: ["Down", "Up"], right: 1, why: "The second note was higher. That is further right.", play: { right: "C4h C5h" }, other: { right: 0, why: "The second note was lower. That is further left.", play: { right: "C5h C4h" } } },
          { do: "ask", title: "And now?", text: "Listen, then choose.", answers: ["Down", "Up"], right: 0, why: "The second note was lower. That is further left.", play: { right: "G4h C4h" }, other: { right: 1, why: "The second note was higher. That is further right.", play: { right: "C4h G4h" } } },
          { do: "ask", title: "A smaller move", text: "Listen, then choose.", answers: ["Down", "Up"], right: 1, why: "Only a small move, but it went up.", play: { right: "C4h D4h" }, other: { right: 0, why: "Only a small move, but it went down.", play: { right: "D4h C4h" } } },
          { do: "echo", lit: true, phrases: ["C4 G4", "G4 C4", "C4 C4 G4"], title: "Only C and G", text: "Right thumb on middle C, little finger on G. Listen and watch the lights, then play the same." },
          { do: "echo", lit: true, phrases: ["C4 D4", "C4 E4", "E4 C4"], title: "Now C, D, and E", text: "The next key, or one further? Take your time." },
          { do: "echo", lit: true, phrases: ["C4 D4 E4", "E4 D4 C4"], title: "Three notes", text: "Up, and back down." },
          { do: "say", title: "Wrong keys are part of it", text: "Nobody hears it right away. You try a key, and your ear says higher or lower. With practice you need fewer tries." },
        ],
      },
      {
        id: "steps-skips", title: "Steps and skips", about: "How tunes move", minutes: 7,
        steps: [
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/4 G4/5", hand: "r", title: "These are steps", heed: "These are steps, from one white key to the next.", text: "From one white key to the next one." },
          { do: "press", keys: "C4/1 E4/3 G4/5 E4/3 C4/1", hand: "r", title: "These are skips", heed: "These are skips. One key is left out.", text: "One key is left out in between." },
          { do: "ask", title: "Step or skip?", text: "Listen, then choose.", answers: ["A step", "A skip"], right: 1, why: "It left one key out.", play: { right: "C4h E4h" } },
          { do: "ask", title: "And this one?", text: "Listen, then choose.", answers: ["A step", "A skip"], right: 0, why: "They are neighbors.", play: { right: "F4h G4h" } },
          { do: "ask", title: "One more", text: "Listen, then choose.", answers: ["A step", "A skip"], right: 1, why: "E and G. The F between them is left out.", play: { right: "E4h G4h" } },
          { do: "press", keys: "C4/1 D4/2 E4/3 G4/5 E4/3 C4/1", hand: "r", title: "Both together", text: "Two steps up, then a skip. And skips back down." },
        ],
      },
      {
        id: "beat", title: "The beat", about: "One, two, three, four", minutes: 4,
        steps: [
          { do: "say", title: "Music has a pulse", text: "You can tap your foot to it. We count it in fours: 1, 2, 3, 4. Four beats together are one bar." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4q C4 C4 C4|C4 C4 C4 C4", bpm: 70 }, title: "One key on each beat", text: "Any key will do. First you hear 4 clicks. Then press each time a block reaches the keys." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4q C4 rh|C4q C4 rh|C4q C4 C4 C4|C4q C4 rh", bpm: 70 }, title: "Count through the gaps", text: "Say 1, 2, 3, 4 out loud the whole time. Play only when a note comes." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4h C4|C4 C4|C4w|C4w", bpm: 70 }, title: "Longer notes", text: "A long block is a long note. For 2 beats, press on 1 and let go on 3. For 4 beats, press on 1 and let go on the next 1." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4q C4 C4h|C4q C4 C4h|C4w|C4q C4 C4h", bpm: 75 }, title: "Mix them", text: "Short, short, long. Keep counting to 4." },
        ],
      },
      {
        id: "hot-cross-buns", title: "Your first song on white keys", about: "Hot Cross Buns again", minutes: 8, song: "hot-cross-buns",
        steps: [
          { do: "listen", view: "falling", music: song("hot-cross-buns"), title: "Hot Cross Buns", text: "You know it from the black keys. Now it needs E, D, and C." },
          { do: "play", music: song("hot-cross-buns"), help: "lit", view: "falling", title: "Now you", text: "The next note waits for you. Nobody is counting." },
          { do: "play", music: song("hot-cross-buns"), help: "stuck", view: "falling", title: "Once more, without the lights", text: "Watch the falling notes. If you get stuck, the key lights up." },
          { do: "beat", music: song("hot-cross-buns"), view: "falling", speed: 0.7, title: "With the beat", text: "4 clicks, then you play. If you miss one, just go on." },
          { do: "say", title: "You played a song", text: "Every other song works the same way: listen, go slowly, then add the beat." },
          { do: "say", title: "Little and often", text: "10 to 15 minutes on most days beats one long evening. Take a break before you feel tired, and add time slowly." },
        ],
      },
      {
        id: "joined", title: "One sound into the next", about: "Legato, from the start", minutes: 5,
        steps: [
          { do: "ask", title: "Which one was joined?", text: "You hear three notes, two times. Listen for the gaps.", answers: ["The first one", "The second one"], right: 0, why: "The first one had no gaps. Each sound went right into the next.", play: { right: "C4q D4 E4 r|C4e r D4 r E4 r rq", bpm: 90 }, other: { right: 1, why: "The second one had no gaps. Each sound went right into the next.", play: { right: "C4e r D4 r E4 r rq|C4q D4 E4 r", bpm: 90 } } },
          { do: "say", title: "Like walking", text: "One foot is always on the ground. In the same way, one key stays down until the next one sounds. This is called legato." },
          { do: "touch", how: "joined", keys: "C4/1 D4/2 C4/1 D4/2", title: "Two keys", text: "Hold the first key until the second one is down. Then let go of the first." },
          { do: "touch", how: "joined", keys: C, title: "Five keys", text: "Hold each key until the next one is down." },
          { do: "touch", how: "joined", keys: "G4/5 F4/4 E4/3 D4/2 C4/1", title: "Also on the way down", text: "The sound never stops between two keys." },
          { do: "press", keys: "C4/1 C4/1 C4/1 C4/1", hand: "r", title: "The same key again", heed: "Let the key come up, then press it again.", text: "Let the key come up, then press it again. Your finger stays on it. A tiny gap is normal here." },
        ],
      },
      {
        id: "mary", title: "Mary Had a Little Lamb", about: "One more key", minutes: 8, song: "mary",
        steps: [
          { do: "listen", view: "falling", music: song("mary"), title: "Mary Had a Little Lamb", text: "You know this one. Listen for the high G in the middle." },
          { do: "play", music: song("mary"), bars: [1, 4], help: "lit", view: "falling", title: "The first half", text: "Thumb on middle C, one finger for each key." },
          { do: "play", music: song("mary"), bars: [5, 8], help: "lit", view: "falling", title: "The second half", text: "It starts the same way." },
          { do: "play", music: song("mary"), view: "falling", title: "All of it", text: "Try to feel the next key before you look down." },
          { do: "beat", music: song("mary"), view: "falling", speed: 0.7, title: "With the beat", text: "70% of full speed." },
          { do: "beat", music: song("mary"), view: "falling", speed: 0.9, title: "With the beat again", text: "90% now." },
        ],
      },
      {
        id: "by-touch", title: "Find keys without looking", about: "The black keys are your guide", minutes: 5,
        steps: [
          { do: "say", title: "Quick looks are fine", text: "Everyone looks down sometimes. But when your fingers know the way, your eyes are free for the music." },
          { do: "say", title: "Black keys have names, too", text: "Sharp means the very next key to the right, written ♯. The black key right of C is C sharp. The one right of D is D sharp.", light: ["C#4", "D#4"] },
          { do: "press", keys: "C#4/2 D#4/3 D4/2", hand: "r", title: "Feel the group of two", heed: "Press the two black keys with fingers 2 and 3. Then play D with finger 2.", text: "Look first. Press the two black keys with fingers 2 and 3. Then let finger 2 drop onto D, the white key between them." },
          { do: "press", keys: "D4/2 C4/1 E4/3 D4/2", hand: "r", dark: true, title: "Now look up", heed: "Finger 2 on D. Now look up, and play.", text: "Put finger 2 on D. The thumb is then on C, and finger 3 on E. Look up, and play D, C, E, D." },
          { do: "press", keys: "C4/1 G4/5 E4/3 C4/1 F4/4 D4/2", hand: "r", dark: true, title: "Keep your hand on the five keys", heed: "Eyes up. One finger for each key.", text: "Play C, G, E, C, F, D. One finger for each key, without looking down." },
          { do: "play", music: song("mary"), bars: [1, 4], view: "falling", title: "Mary, with your eyes up", text: "Keep your eyes on the screen. Your fingers know these keys." },
        ],
      },
      {
        id: "left-five", title: "Five fingers on the left", about: "The thumb is 1 here too", minutes: 6,
        steps: [
          { do: "say", title: "The left hand is a mirror", text: "The thumb is still 1 and the little finger 5. So now 5 is on the left.", light: [{ midi: 48, finger: 5, hand: "l" }, { midi: 50, finger: 4, hand: "l" }, { midi: 52, finger: 3, hand: "l" }, { midi: 53, finger: 2, hand: "l" }, { midi: 55, finger: 1, hand: "l" }] },
          { do: "press", keys: "C3/5 D3/4 E3/3", hand: "l", title: "Little finger on C", heed: "Left hand. Little finger on the next C to the left of middle C.", text: "Now the right hand rests in your lap. Find middle C, then go left to the next C. Keys with a ring are for the left hand." },
          { do: "press", keys: "C3/5 D3/4 E3/3 F3/2 G3/1", hand: "l", title: "All five", text: "From the little finger to the thumb." },
          { do: "press", keys: "G3/1 F3/2 E3/3 D3/4 C3/5", hand: "l", title: "And back", text: "From the thumb to the little finger." },
          { do: "press", keys: "C3/5 E3/3 G3/1 F3/2 D3/4 E3/3 C3/5", hand: "l", title: "Zigzag", text: "This hand is probably slower. That is normal." },
          { do: "play", music: { left: "C3q/5 D3/4 E3h/3|F3q/2 E3/3 D3h/4|E3q/3 F3/2 G3h/1|F3q/2 D3/4 C3h/5" }, help: "lit", view: "falling", title: "A small tune for the left hand", text: "It uses all five fingers. The next note waits for you." },
        ],
      },
      {
        id: "reach", title: "Which finger, and when to move", about: "How to reach A, B, and every other key", minutes: 7,
        steps: [
          { do: "say", title: "The place you know", text: "Right thumb on C, and one finger on each white key up to G. From here you can't reach A and B. That is normal.", light: [{ midi: 60, finger: 1 }, { midi: 62, finger: 2 }, { midi: 64, finger: 3 }, { midi: 65, finger: 4 }, { midi: 67, finger: 5 }] },
          { do: "say", title: "A second place: thumb on G", text: "G is between the first and the second of the three black keys. Put your thumb there, and one finger on each white key: G, A, B, C, D.", light: [{ midi: 67, finger: 1 }, { midi: 69, finger: 2 }, { midi: 71, finger: 3 }, { midi: 72, finger: 4 }, { midi: 74, finger: 5 }] },
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/4 D5/5", hand: "r", title: "Thumb on G, then up", heed: "Right thumb on G, one finger for each key.", text: "Put your hand where you see it. Then play one key after the other." },
          { do: "press", keys: "D5/5 C5/4 B4/3 A4/2 G4/1", hand: "r", title: "And back down", text: "Your hand stays where it is. Only the fingers play." },
          { do: "press", keys: "C4/1 D4/2 E4/3 G4/1 A4/2 B4/3", hand: "r", title: "From the first place to the second", heed: "Thumb on C. After E, lift your hand and put the thumb on G.", text: "Play C, D, E. Then lift your whole hand, and put the thumb on G. Take all the time you need. Don't stretch." },
          { do: "press", keys: "G4/1 A4/2 B4/3 C4/1 D4/2 E4/3", hand: "r", title: "And back again", heed: "Thumb on G. After B, the thumb goes back to C.", text: "Look at the key where the thumb goes, then move. Let your elbow come along." },
          { do: "play", music: { right: "C4q/1 D4/2 E4h/3|G4q/1 A4/2 B4h/3|C5q/4 B4/3 G4h/1|E4q/3 D4/2 C4h/1" }, help: "lit", view: "falling", title: "One tune, two places", text: "After the first long note, move your thumb to G. After the long G, move back. Nobody is counting." },
          { do: "say", title: "The number tells you the finger", text: "No finger owns a key. 1 is always the thumb and 5 the little finger, wherever your hand is. If something hurts, stop." },
        ],
      },
      {
        id: "left-buns", title: "Hot Cross Buns, on the left", about: "A tune you know, in the other hand", minutes: 6,
        steps: [
          { do: "press", keys: "E3/3 D3/4 C3/5", hand: "l", title: "Three keys", heed: "Left hand. Little finger on C, middle finger on E.", text: "Left hand. Little finger on the next C to the left of middle C. Your middle finger is then on E." },
          { do: "play", music: { left: leftBuns }, bars: [1, 4], view: "falling", title: "The first half", text: "The left hand gets the tune now." },
          { do: "play", music: { left: leftBuns }, view: "falling", title: "All of it", text: "Take your time. The next note waits." },
          { do: "beat", music: { left: leftBuns, bpm: 100 }, view: "falling", speed: 0.7, title: "With the beat", text: "70% of full speed." },
          { do: "beat", music: { left: leftBuns, bpm: 100 }, view: "falling", speed: 0.85, title: "With the beat again", text: "85% now." },
        ],
      },
      {
        id: "buns-on-g", title: "The same tune, somewhere else", about: "No finger belongs to one key", minutes: 6,
        steps: [
          { do: "press", keys: "G4/1 A4/2 B4/3", hand: "r", title: "Thumb on G", heed: "Right hand again. Thumb on the G above middle C.", text: "Right hand again. The same three fingers, on new keys. G, A, and B are around the group of three." },
          { do: "play", music: { right: "B4h/3 A4/2|G4w/1|B4h/3 A4/2|G4w/1|G4q/1 G4 G4 G4|A4/2 A4 A4 A4|B4h/3 A4/2|G4w/1" }, help: "lit", view: "falling", title: "Hot Cross Buns on G", text: "It is the same tune, only higher. Your hand can play it from many places." },
          { do: "press", keys: "D4/1 E4/2 F#4/3", hand: "r", title: "Thumb on D", heed: "Right thumb on D, beside middle C. Finger 3 goes on F sharp, the black key right of F.", text: "From D the tune needs a black key to sound the same: F sharp, just right of F. Move your whole hand a little toward the black keys. Don't stretch the finger." },
          { do: "play", music: { right: "F#4h/3 E4/2|D4w/1|F#4h/3 E4/2|D4w/1" }, help: "lit", view: "falling", title: "And on D", text: "Only the first half." },
          { do: "say", title: "Move your hand on purpose", text: "Look where the thumb goes, then let the arm carry the hand. The fingers follow." },
        ],
      },
      {
        id: "loud-soft", title: "Soft and loud", about: "It depends on your touch", minutes: 4,
        steps: [
          { do: "say", title: "Why it is called a piano", text: "Its full name is pianoforte, Italian for soft and loud. What counts is how fast the key goes down. Loud doesn't mean stiff: after the sound starts, pressing harder changes nothing." },
          { do: "force", pattern: "p p f f p f", title: "Soft, then loud", text: "Any key will do. Let it down slowly for soft, and faster for loud. The line shows how loud it was." },
          { do: "force", pattern: "p m f m p", title: "And in between", text: "Up and down again." },
          { do: "beat", view: "falling", help: "lit", speed: 0.8, music: { right: "C4q/1 D4 E4 C4|C4 D4 E4 C4|C4q D4 E4 C4|C4 D4 E4 C4", bpm: 80, dynamics: "f|p|f|p" }, title: "Say it, then echo it", text: "Four notes loud, then the same four soft. And once more." },
        ],
      },
      {
        id: "ode-first", title: "Ode to Joy", about: "Beethoven, with five fingers", minutes: 11, song: "ode-first",
        steps: [
          { do: "listen", view: "falling", music: song("ode-first"), title: "Ode to Joy", text: "Beethoven wrote it for his ninth symphony. The tune is almost only steps. The rhythm is a little simpler here, and the real one comes later." },
          { do: "play", music: song("ode-first"), bars: [1, 4], help: "lit", view: "falling", title: "Up and down", text: "All five fingers have work now." },
          { do: "play", music: song("ode-first"), bars: [5, 8], help: "lit", view: "falling", title: "Nearly the same again", text: "Only the end is different." },
          { do: "play", music: song("ode-first"), view: "falling", title: "All of it", text: "Slowly and evenly is better than fast." },
          { do: "beat", music: song("ode-first"), view: "falling", speed: 0.7, title: "With the beat", text: "70% of full speed." },
          { do: "beat", music: song("ode-first"), view: "falling", speed: 0.85, title: "With the beat again", text: "85% now." },
        ],
      },
      {
        id: "start-anywhere", title: "Start anywhere", about: "How to practice a song", minutes: 7,
        steps: [
          { do: "say", title: "Not always from the top", text: "If you always start at bar 1, the beginning gets good and the rest doesn't. So start where it is hard." },
          { do: "play", music: song("ode-first"), bars: [3, 4], view: "falling", title: "Start in the middle", text: "Two bars of Ode to Joy, from the middle." },
          { do: "play", music: song("ode-first"), bars: [7, 8], view: "falling", title: "Now the end", text: "Only the last two bars." },
          { do: "say", title: "Two ways to play", text: "To repair something, stop, go slowly, and fix that one spot. To perform, keep going whatever happens. Don't mix the two." },
          { do: "beat", music: { right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|E4/3 D4/2 D4h|E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|D4/2 C4/1 C4h", bpm: 110, dynamics: "p|p|p|p|f|f|f|f" }, speed: 0.6, view: "falling", title: "Now perform it", text: "60% of full speed. The first half soft, the second half loud. If a note is wrong, go on." },
        ],
      },
      {
        id: "touch", title: "Joined or short", about: "Legato and staccato, side by side", minutes: 7,
        steps: [
          { do: "touch", how: "joined", keys: C, title: "Joined, once more", text: "Hold each key until the next one is down." },
          { do: "touch", how: "joined", keys: "G4/5 F4/4 E4/3 D4/2 C4/1", title: "Also on the way down", text: "The sound never stops between two keys." },
          { do: "touch", how: "joined", hand: "l", keys: "C3/5 D3/4 E3/3 F3/2 G3/1", title: "Now the left hand", heed: "Left hand. Little finger on the next C to the left of middle C.", text: "Hold each key until the next one is down." },
          { do: "ask", title: "Which one was short?", text: "The same three notes, two times. Listen for the air between them.", answers: ["The first one", "The second one"], right: 1, why: "The second one was short. Each sound stopped early.", play: { right: "C4q D4 E4 r|C4e r D4 r E4 r rq", bpm: 90 }, other: { right: 0, why: "The first one was short. Each sound stopped early.", play: { right: "C4e r D4 r E4 r rq|C4q D4 E4 r", bpm: 90 } } },
          { do: "touch", how: "short", keys: C, title: "Short: staccato", text: "Right hand again. Touch the key and leave at once." },
          { do: "touch", how: "short", keys: "C4/1 E4/3 G4/5 E4/3 C4/1", title: "Hop", text: "Small and light. Keep the wrist loose, and let the forearm move with it." },
          { do: "play", music: { right: "E4h/3 D4/2|C4w/1|E4q/3 r D4/2 r|C4q/1 r rh" }, view: "falling", title: "One tune, two ways", text: "First joined and calm. Then the same notes, short and light. Listen to how the song changes." },
        ],
      },
      {
        id: "by-ear", title: "Play by ear", about: "Find tunes without the page", minutes: 7,
        steps: [
          { do: "ask", title: "Up or down?", text: "Listen, then choose.", answers: ["Down", "Up"], right: 0, why: "It went lower, to the left.", play: { right: "G4q E4 C4h" }, other: { right: 1, why: "It went higher, to the right.", play: { right: "C4q E4 G4h" } } },
          { do: "ask", title: "Same or different?", text: "You hear two short tunes.", answers: ["The same", "Different"], right: 1, why: "The last note was higher.", play: { right: "C4q D4 E4 r|C4q D4 G4 r" }, other: { right: 0, why: "Both times it was C, D, E.", play: { right: "C4q D4 E4 r|C4q D4 E4 r" } } },
          { do: "echo", lit: true, phrases: ["C4 D4", "C4 G4", "E4 C4"], title: "Two notes to warm up", text: "Right thumb on middle C, one finger for each key. Each key you need is one of these five." },
          { do: "echo", lit: true, phrases: ["C4 D4 C4", "C4 E4 G4", "G4 E4 C4"], title: "Three notes", text: "Steps or skips? The keys light up the first time." },
          { do: "echo", lit: true, phrases: ["C4 D4 E4 F4", "G4 F4 E4 C4"], title: "Four notes", text: "They mostly walk from key to key." },
          { do: "say", title: "Homework", text: "After this lesson, find the start of a song you know, from any key. Wrong keys are part of it." },
        ],
      },
      {
        id: "your-answer", title: "Your first melody", about: "You finish what the piano starts", minutes: 3,
        steps: [
          { do: "echo", lit: true, once: true, phrases: ["C4 D4 E4", "G4 E4 D4", "C4 D4 E4 G4 E4 D4"], title: "The question", text: "First in two halves, then all of it. It stops on D, so it sounds open." },
          { do: "listen", view: "falling", music: { right: "C4q/1 D4 E4 G4|E4h/3 D4/2|E4q/3 F4 E4 D4|C4w/1", bpm: 80 }, title: "One possible answer", text: "The second half ends on C. That sounds like home." },
          { do: "jam", keys: "C4 D4 E4 F4 G4", music: { left: "C3+E3+G3w|C3+E3+G3|B2+D3+G3|B2+D3+G3|C3+E3+G3|C3+E3+G3|B2+D3+G3|C3+E3+G3", bpm: 84 }, title: "Your own", text: "Any keys from C to G. Leave gaps, repeat what you like, and end on C." },
          { do: "jam", keys: "C4 D4 E4 F4 G4", music: { left: "C3+E3+G3w|C3+E3+G3|B2+D3+G3|B2+D3+G3|C3+E3+G3|C3+E3+G3|B2+D3+G3|C3+E3+G3", bpm: 84 }, title: "Keep the best one", text: "Find your favorite bit again and play it three times. Change one note if you like. That is composing." },
        ],
      },
    ],
  },
  reading,
  leftHand,
  bothHands,
  {
    id: "rhythm", title: "Rhythm", about: "Shorter notes, the dot, and a few keys more.",
    lessons: [
      {
        id: "past-five", title: "A and B", about: "Past the five keys", minutes: 5,
        steps: [
          { do: "notes", pool: "E4 F4 G4", count: 4, once: true, title: "First, some you know", text: "E, F, and G." },
          { do: "press", keys: "G4/1 A4/2 B4/3", hand: "r", title: "Move the thumb to G", heed: "Right hand. Move the thumb from C up to G.", text: "Your arm carries the hand to the right. Fingers 1, 2, and 3 play G, A, and B." },
          { do: "say", title: "A, right above the G line", text: "In the second space. One step above G.", sheet: { right: "G4h A4" }, names: true, light: ["A4"] },
          { do: "notes", pool: "G4 A4", count: 8, times: 4, title: "G or A?", text: "On the curl line, or right above it?" },
          { do: "say", title: "B, on the middle line", text: "Two lines above it, two lines below. One step above A.", sheet: { right: "A4h B4" }, names: true, light: ["B4"] },
          { do: "notes", pool: "A4 B4", count: 8, times: 4, title: "A or B?", text: "The middle line is B." },
          { do: "play", music: { right: "G4q/1 A4/2 B4/3 B4|B4/3 A4/2 G4/1 G4" }, help: "lit", names: true, view: "sheet", title: "G, A, and B, with letters", text: "Your thumb stays on G." },
          { do: "notes", pool: "G4 A4 B4", count: 9, times: 3, title: "All three mixed", text: "Start from the curl line or from the middle line." },
        ],
      },
      {
        id: "high-c", title: "High C and D", about: "The top of the new five", minutes: 5,
        steps: [
          { do: "notes", pool: "G4 A4 B4", count: 5, once: true, title: "First, G, A, and B", text: "Mixed." },
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/4 D5/5", hand: "r", title: "Five keys from G", heed: "Right thumb on G, one finger for each key.", text: "Thumb on G. Finger 4 plays C, and finger 5 plays D." },
          { do: "say", title: "C, in the third space", text: "One step above the middle line. It is the next C up from middle C.", sheet: { right: "B4h C5" }, names: true, light: ["C5"] },
          { do: "notes", pool: "B4 C5", count: 8, times: 4, title: "B or C?", text: "On the middle line, or right above it?" },
          { do: "say", title: "D, on the fourth line", text: "One step above C.", sheet: { right: "C5h D5" }, names: true, light: ["D5"] },
          { do: "notes", pool: "C5 D5", count: 8, times: 4, title: "C or D?", text: "Third space, or fourth line?" },
          { do: "notes", pool: "G4 A4 B4 C5 D5", count: 15, times: 3, title: "All five new places", text: "G is on the curl line. C is in the third space." },
          { do: "lines", pool: "G4 A4 B4 C5 D5", moves: "steps", count: 3, title: "Four notes in a row", text: "Thumb on G. The five fingers cover all five notes." },
        ],
      },
      {
        id: "lightly-row", title: "Lightly Row", about: "Your right hand in a new place", minutes: 15, song: "lightly-row",
        steps: [
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/4 D5/5", hand: "r", title: "Thumb on G", heed: "Right thumb on G, one finger for each key.", text: "Right hand. The same five fingers. The thumb moves from C up to G." },
          { do: "lines", pool: "G4 A4 B4 C5 D5", moves: "mixed", count: 3, title: "Steps and skips up here", text: "The song is made of these." },
          { do: "learn", music: song("lightly-row"), speeds: [0.6, 0.8], intro: "The right thumb sits on G. The new top note is D, on the fourth line." },
        ],
      },
      {
        id: "eighths", title: "Eighth notes", about: "Two for every beat", minutes: 7,
        steps: [
          { do: "say", title: "Two notes in one beat", text: "Eighth notes are twice as fast as quarters. A beam joins two or more of them. Count: 1 and 2 and 3 and 4 and.", sheet: { right: "C4e C4 C4 C4 C4 C4 C4 C4|C4q C4 C4h" }, play: { right: "C4e C4 C4 C4 C4 C4 C4 C4|C4q C4 C4h", bpm: 60 } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4 C4|C4e C4 C4 C4 C4 C4 C4 C4|C4q C4 C4 C4|C4e C4 C4 C4 C4q C4", bpm: 60 }, view: "sheet", title: "First one kind, then the other", text: "Any one key. The beat stays the same." },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4e C4 C4q C4|C4q C4 C4e C4 C4q|C4e C4 C4q C4e C4 C4q|C4q C4e C4 C4h", bpm: 60 }, view: "sheet", title: "Mixed", text: "The first bar goes 1, 2 and, 3, 4. Say the others the same way." },
          { do: "play", music: { right: "C4q/1 D4e/2 D4 E4q/3 E4|E4e/3 D4/2 C4/1 D4/2 E4q/3 C4/1" }, view: "sheet", title: "On three keys", text: "First without the beat." },
          { do: "beat", music: { right: "C4q/1 D4e/2 D4 E4q/3 E4|E4e/3 D4/2 C4/1 D4/2 E4q/3 C4/1", bpm: 80 }, speed: 0.65, view: "sheet", title: "Three keys with the beat", text: "65% of full speed." },
          { do: "play", music: { right: "C4q/1 D4e/2 E4/3 F4q/4 D4/2|E4e/3 F4/4 G4/5 F4/4 E4q/3 C4/1|D4e/2 E4/3 F4/4 D4/2 E4q/3 G4/5|F4e/4 E4/3 D4/2 E4/3 C4h/1" }, view: "sheet", title: "On five keys", text: "Take your time. Find the keys first." },
          { do: "beat", music: { right: "C4q/1 D4e/2 E4/3 F4q/4 D4/2|E4e/3 F4/4 G4/5 F4/4 E4q/3 C4/1|D4e/2 E4/3 F4/4 D4/2 E4q/3 G4/5|F4e/4 E4/3 D4/2 E4/3 C4h/1", bpm: 80 }, speed: 0.6, view: "sheet", title: "Five keys with the beat", text: "60% of full speed." },
        ],
      },
      {
        id: "hand-moves", title: "The hand moves", about: "New fingers on keys you know", minutes: 5,
        steps: [
          { do: "say", title: "A finger number means: look", text: "The bold number above a note is a finger. The small one at the line still counts the bars. A new finger in the middle means that your hand moves. Then the other fingers follow along.", sheet: { right: "C4q/1 D4 E4 C4|E4/2 F4 G4h" }, fingers: true },
          { do: "press", keys: "E4/3 C4/1 E4/2 F4/3 G4/4", hand: "r", title: "Finger 2 takes over E", heed: "Right hand. E, C, then E with finger 2.", text: "First E with finger 3, then with finger 2. The hand slides one key to the right." },
          { do: "press", keys: "G4/4 A4/5 G4/4 F4/3 E4/2 C4/1", hand: "r", title: "Now 5 reaches A", text: "From here the little finger is on A. At the end the thumb goes back to C." },
          { do: "play", music: { right: "C4q/1 D4/2 E4/3 C4/1|E4/2 F4/3 G4h/4|G4q/4 A4/5 G4/4 F4/3|E4/2 C4/1 C4h" }, view: "sheet", title: "Both moves in four bars", text: "Watch for the numbers." },
        ],
      },
      {
        id: "frere-jacques", title: "Frère Jacques", about: "Eighth notes in a song", minutes: 15, song: "frere-jacques",
        steps: [
          { do: "learn", music: song("frere-jacques"), speeds: [0.6, 0.8], intro: "In bar 3 the hand moves one key to the right, as you just practiced. Every bar comes twice. Once the notes are easy, play the second one softer." },
        ],
      },
      {
        id: "dots", title: "The dot", about: "Half as long again", minutes: 6,
        steps: [
          { do: "say", title: "A dot makes a note longer", text: "By half of what it was. A quarter with a dot is 1 and a half beats. The eighth after it is short, and together they make 2. A single eighth has a small flag instead of a beam.", sheet: { right: "C4q. C4e C4h" }, play: { right: "C4q. C4e C4h", bpm: 60 } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4e C4 C4 C4 C4h|C4q. C4e C4h|C4e C4 C4 C4 C4h|C4q. C4e C4h", bpm: 60 }, view: "sheet", title: "First count it", text: "Any one key. In the second bar, press on 1, hold through 2, and play the short note on the and after 2." },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q. C4e C4h|C4q. C4e C4h|C4q. C4e C4q C4|C4w", bpm: 60 }, view: "sheet", title: "Long, short, long", text: "Any one key." },
          { do: "play", music: { right: "E4q./3 F4e/4 G4h/5|G4q./5 F4e/4 E4h/3|D4q./2 E4e/3 F4q/4 D4/2|C4w/1" }, view: "sheet", title: "On five keys", text: "Hold the note with the dot." },
          { do: "beat", music: { right: "E4q./3 F4e/4 G4h/5|G4q./5 F4e/4 E4h/3|D4q./2 E4e/3 F4q/4 D4/2|C4w/1", bpm: 80 }, speed: 0.65, view: "sheet", title: "With the beat", text: "65% of full speed." },
        ],
      },
      {
        id: "london-bridge", title: "London Bridge", about: "The dot in a song", minutes: 20, song: "london-bridge",
        steps: [
          { do: "press", keys: "G4/4 A4/5 G4/4 F4/3 E4/2 F4/3 G4/4", hand: "r", title: "Finger 4 on G", heed: "Right hand. Finger 4 on G, finger 5 on A.", text: "The hand lies one key to the right again, so that 5 reaches A." },
          { do: "learn", music: song("london-bridge"), parts: [[1, 4], [5, 8]], speeds: [0.6, 0.8], intro: "London Bridge starts with the long and short notes of the dot. In the last bar the thumb moves from D down to C." },
        ],
      },
      {
        id: "ode", title: "Ode to Joy, the whole tune", about: "The whole tune, both hands", minutes: 25, song: "ode",
        steps: [{ do: "learn", music: song("ode"), speeds: [0.6, 0.8], intro: "Now with the dots, the middle part, and a left hand. In bar 12 the left thumb plays the last note of the middle part, G." }],
      },
      {
        id: "jingle", title: "Jingle Bells, both hands", about: "With the real rhythm", minutes: 20, song: "jingle",
        steps: [{ do: "learn", music: song("jingle"), speeds: [0.5, 0.7], intro: "You know the tune. New are the dots and the left hand." }],
      },
      {
        id: "sight-2", title: "Second sight", about: "New bars for both hands", minutes: 4,
        steps: [
          { do: "say", title: "Tap the rhythm first", text: "Count out loud once. Then find the first note of each hand.", sheet: { right: "G4q F4e E4 D4q E4|F4 E4e D4 C4h|D4q. E4e F4q D4|E4q D4 C4h", left: "C3w|G3|G3|C3" } },
          { do: "beat", anyKey: true, music: { right: "G4q F4e E4 D4q E4|F4 E4e D4 C4h|D4q. E4e F4q D4|E4q D4 C4h", bpm: 54 }, speed: 1, view: "sheet", title: "Only the rhythm", text: "On any key." },
          { do: "beat", music: { right: "G4q F4e E4 D4q E4|F4 E4e D4 C4h|D4q. E4e F4q D4|E4q D4 C4h", left: "C3w|G3|G3|C3", bpm: 54 }, speed: 0.85, view: "sheet", once: true, title: "Both hands", text: "If you miss one, go on." },
          { do: "beat", anyKey: true, music: { right: "E4q G4 E4|F4h D4q|E4q. F4e G4q|C4h.", time: [3, 4], bpm: 54 }, speed: 1, view: "sheet", title: "A rhythm in three", text: "Any one key. Bar 3 has a quarter with a dot." },
          { do: "beat", music: { right: "E4q G4 E4|F4h D4q|E4q. F4e G4q|C4h.", left: "C3h.|G3|C3|C3", time: [3, 4], bpm: 54 }, speed: 1, view: "sheet", once: true, title: "And a new waltz", text: "The same rhythm, now with the notes." },
        ],
      },
    ],
  },
  {
    id: "chords", title: "Chords", about: "Several keys at once, and most songs open up.",
    lessons: [
      {
        id: "c-chord", title: "Your first chord", about: "C, E, and G", minutes: 4,
        steps: [
          { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", title: "C, E, G", heed: "Right hand. Fingers 1, 3, and 5.", text: "Right hand, from middle C. Every other white key, with fingers 1, 3, and 5." },
          { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", together: true, title: "All at once", heed: "All three at once. Then stop pressing.", text: "Several notes at once are a chord. This one is C. Start with your fingers on the keys. Let the arm sink in, then stop pressing." },
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, title: "Now the left hand", text: "Fingers 5, 3, and 1." },
          { do: "say", title: "Small hands", text: "Never force a stretch. If a chord is too wide, play its notes from low to high and let go of the low one." },
          { do: "say", title: "How it looks on the page", text: "Notes on top of each other are played together. The right one sits on 3 lines, the left one in 3 spaces.", sheet: { right: "C4+E4+G4w", left: "C3+E3+G3w" } },
          { do: "play", music: { right: "C4q/1 E4/3 G4/5 E4/3|C4+E4+G4w/135" }, view: "sheet", title: "Broken, then whole", text: "One after the other, then together." },
          { do: "play", music: { left: "C3q/5 E3/3 G3/1 E3/3|C3+E3+G3w/531" }, view: "sheet", title: "The same on the left", text: "Fingers 5, 3, 1." },
          { do: "play", music: { right: "C4+E4+G4w/135|C4+E4+G4", left: "C3+E3+G3w/531|C3+E3+G3" }, view: "sheet", title: "All six keys", text: "Both hands at one moment." },
        ],
      },
      {
        id: "past-five-left", title: "A and B on the left", about: "One above, one below", minutes: 6,
        steps: [
          { do: "notes", pool: "C3 F3 G3", key: "bass", count: 4, once: true, title: "First, three you know", text: "C, F, and G." },
          { do: "press", keys: "G3/2 A3/1 G3/2 C3/5 B2/5 C3/5", hand: "l", title: "Move a little up, then down", heed: "Left hand. Start with finger 2 on G.", text: "Finger 2 on G, thumb on A. Then move the hand back. The little finger plays C, then B, one key further left." },
          { do: "say", title: "A, on the top line", text: "One step above G.", sheet: { left: "G3h A3" }, names: true, light: ["A3"] },
          { do: "notes", pool: "G3 A3", key: "bass", count: 8, times: 4, title: "G or A?", text: "The top line is A." },
          { do: "say", title: "B, on the second line", text: "On the second line from the bottom. One step below C.", sheet: { left: "C3h B2" }, names: true, light: ["B2"] },
          { do: "notes", pool: "B2 C3", key: "bass", count: 8, times: 4, title: "B or C?", text: "On the second line, or in the space above it?" },
          { do: "play", music: { left: "G3q/2 A3/1 G3/2 A3/1|C3/5 B2/5 C3/5 C3" }, help: "lit", names: true, view: "sheet", title: "Both new notes", text: "The hand moves a little up, then a little down." },
          { do: "notes", pool: "B2 C3 G3 A3", key: "bass", count: 12, times: 3, title: "All mixed", text: "Two low ones, two high ones." },
        ],
      },
      {
        id: "side-by-side", title: "Side by side", about: "The same letters, other fingers", minutes: 6,
        steps: [
          { do: "say", title: "Harder than the mirror", text: "Both hands play the same letters now. So the right one starts with the thumb, and the left one with the little finger." },
          { do: "play", music: { right: "C4h/1 D4/2|E4/3 D4/2|C4w/1", left: "C3h/5 D3/4|E3/3 D3/4|C3w/5" }, view: "sheet", title: "Three letters", text: "Slowly. Touch the next two keys before you press them." },
          { do: "play", music: { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "C3q/5 D3 E3 F3|G3 F3 E3 D3|C3w" }, view: "sheet", title: "All five", text: "If it falls apart, play one hand alone for a moment." },
          { do: "beat", music: { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "C3q/5 D3 E3 F3|G3 F3 E3 D3|C3w", bpm: 90 }, speed: 0.65, view: "sheet", title: "With the beat", text: "65% of full speed." },
        ],
      },
      {
        id: "f-chord", title: "From C to F, and back", about: "The hand stays put", minutes: 5,
        steps: [
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, title: "First, the C chord", text: "Fingers 5, 3, and 1." },
          { do: "say", title: "The same chord in another order", text: "An F chord has F, A, and C. You can play the C at the bottom. It is still an F chord, and your hand hardly moves.", light: [{ midi: 48, finger: 5, hand: "l" }, { midi: 53, finger: 2, hand: "l" }, { midi: 57, finger: 1, hand: "l" }] },
          { do: "press", keys: "C3/5 F3/2 A3/1", hand: "l", together: true, title: "F", heed: "Left hand. Little finger on C, finger 2 on F, thumb on A.", text: "The little finger stays on C. Finger 2 plays F, and the thumb goes up to A." },
          { do: "chords", pool: "C F", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 6, help: true, title: "C and F", text: "The letter says which chord. The lights show the keys." },
          { do: "chords", pool: "C F", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 8, title: "Without the lights", text: "They come back if you wait." },
          { do: "play", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|C3+F3+A3/521|C3+E3+G3/531", chords: "C|F|C|F|C" }, view: "sheet", title: "On the page", text: "The letter names the chord. Lift your hand each time, and press all three keys again." },
          { do: "beat", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|C3+F3+A3/521|C3+E3+G3/531", chords: "C|F|C|F|C", bpm: 80 }, speed: 0.8, view: "sheet", title: "With the beat", text: "You have 4 beats to get to the next one." },
        ],
      },
      {
        id: "f-and-g", title: "And the G chord", about: "Three chords, and the hand stays put", minutes: 7,
        steps: [
          { do: "chords", pool: "C F", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 4, once: true, title: "First, C and F", text: "From memory." },
          { do: "say", title: "G has G, B, and D", text: "Here B is at the bottom. Fingers 5 and 3 go down one white key from the C chord, and the thumb stays on G.", light: [{ midi: 47, finger: 5, hand: "l" }, { midi: 50, finger: 3, hand: "l" }, { midi: 55, finger: 1, hand: "l" }] },
          { do: "press", keys: "B2/5 D3/3 G3/1", hand: "l", together: true, title: "G", text: "The thumb stays on G. The little finger goes down to B." },
          { do: "chords", pool: "C G", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 6, help: true, title: "C and G", text: "Only two fingers move." },
          { do: "chords", pool: "C F G", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 9, title: "All three", text: "Use the shapes you just learned. The lights come back if you wait." },
          { do: "play", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|C|G|C" }, help: "stuck", view: "sheet", title: "From chord to chord", text: "Let go of everything together, and land together." },
          { do: "beat", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|C|G|C", bpm: 80 }, speed: 0.8, view: "sheet", title: "With the beat", text: "You have 4 beats to get to the next one." },
        ],
      },
      {
        id: "mary-chords", title: "Mary, with chords", about: "Only two chords, under a tune you know", minutes: 9, song: "mary-chords",
        steps: [
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, title: "C", text: "The thumb stays on G all the time." },
          { do: "press", keys: "B2/5 D3/3 G3/1", hand: "l", together: true, title: "G", text: "Fingers 5 and 3 move one white key down." },
          { do: "beat", music: song("mary-chords"), hands: "l", speed: 0.6, view: "sheet", title: "Only the chords", text: "OddKeys plays the tune. Change on 1." },
          { do: "play", music: song("mary-chords"), view: "sheet", title: "Both hands", text: "Press each chord together with the first note of its bar." },
          { do: "beat", music: song("mary-chords"), speed: 0.55, view: "sheet", title: "With the beat", text: "55% of full speed." },
        ],
      },
      {
        id: "skip-to-my-lou", title: "Skip to My Lou", about: "The same two chords, a new tune", minutes: 15, song: "skip-to-my-lou",
        steps: [
          { do: "say", title: "B, just below middle C", text: "It hangs under the short line of C.", sheet: { right: "C4h B3" }, names: true, light: ["B3"] },
          { do: "notes", pool: "B3 C4", count: 8, times: 4, title: "C or B?", text: "The short line goes through C. B hangs under it." },
          { do: "press", keys: "E4/3 C4/1 D4/3 B3/1 D4/3 F4/5", hand: "r", title: "One key lower", heed: "Right hand. After C, the hand moves one key lower.", text: "In bars 3 and 4 the hand sits one key lower. In bar 7 it stays in its usual place." },
          { do: "learn", music: song("skip-to-my-lou"), speeds: [0.55, 0.75], intro: "C and G again. The new low note is B, just below middle C." },
        ],
      },
      {
        id: "twinkle", title: "Twinkle, Twinkle, Little Star", about: "A tune over chords", minutes: 22, song: "twinkle",
        steps: [
          { do: "press", keys: "C4/1 G4/4 A4/5 G4/4", hand: "r", title: "A wide start", heed: "Right hand. Thumb on C, finger 4 on G.", text: "The thumb plays C, and finger 4 plays G. So 5 reaches A." },
          { do: "press", keys: "G4/4 F4/4 E4/3 D4/2 C4/1", hand: "r", title: "Then move down", heed: "Finger 4 goes from G to F.", text: "After G, finger 4 takes F, too. The whole hand moves one key." },
          { do: "play", music: { left: "C3+F3+A3h/521 C3+E3+G3/531|C3+F3+A3/521 C3+E3+G3/531|B2+D3+G3/531 C3+E3+G3/531", chords: "F C|F C|G C" }, view: "sheet", title: "Two chords in each bar", text: "First without the beat." },
          { do: "beat", music: { left: "C3+F3+A3h/521 C3+E3+G3/531|C3+F3+A3/521 C3+E3+G3/531|B2+D3+G3/531 C3+E3+G3/531", chords: "F C|F C|G C", bpm: 90 }, speed: 0.55, view: "sheet", title: "Change on 1 and 3", text: "55% of full speed." },
          { do: "learn", music: song("twinkle"), speeds: [0.5, 0.7], intro: "Now put them together. After bar 2 the right hand moves down, and finger 4 plays F." },
        ],
      },
      {
        id: "sharps-flats", title: "Names for the black keys", about: "Sharp is up, flat is down", minutes: 3,
        steps: [
          { do: "say", title: "Sharp and flat", text: "A sharp is the next key to the right, a flat is the next key to the left. So this black key has two names: F sharp and G flat. The first note has the sharp sign. The second has the flat sign, which looks like a small b.", light: ["F#4"], sheet: { right: "F#4h Gb4h" } },
          { do: "say", title: "The natural sign", text: "It cancels a sharp or a flat. The second note here is a plain F again. A sharp counts until the end of the bar. The natural sign ends it sooner.", sheet: { right: "F#4q F4 G4 r" } },
          { do: "letters", pool: "F# C# G#", count: 6, title: "Three sharps", text: "Find the letter, then go one to the right." },
          { do: "letters", pool: "Bb Eb Ab", count: 6, title: "Three flats", text: "Find the letter, then go one to the left." },
          { do: "letters", pool: "F# C# G# Bb Eb Ab", count: 12, title: "All six, mixed", text: "A sharp is one key to the right. A flat is one key to the left." },
        ],
      },
      {
        id: "black-notes", title: "Black keys on the page", about: "Read the signs", minutes: 5,
        steps: [
          { do: "say", title: "The sign stands before the note", text: "The note keeps its place. The sign says: one key up, or one key down.", sheet: { right: "F4q F#4 E4 Eb4" }, names: true },
          { do: "notes", pool: "F4 F#4", count: 6, times: 3, title: "F or F sharp?", text: "Is there a sign before it?" },
          { do: "notes", pool: "E4 Eb4", count: 6, times: 3, title: "E or E flat?", text: "A flat looks like a small b." },
          { do: "say", title: "C sharp, the same way", text: "It sits where C sits, with a sharp before it. So it is one key up.", sheet: { right: "C4h C#4" }, names: true, light: ["C#4"] },
          { do: "notes", pool: "C#4 D4", count: 6, times: 3, title: "C sharp or D?", text: "They are neighbors on the piano." },
          { do: "say", title: "It lasts for the whole bar", text: "Both notes in the first bar are F sharp. In the next bar it is a plain F again.", sheet: { right: "F#4h F#4|F4w" }, names: true },
          { do: "notes", pool: "F4 F#4 E4 Eb4 D4 C#4", count: 12, times: 2, title: "Mixed", text: "The place first, then the sign." },
          { do: "play", music: { right: "D4q/1 E4/2 F#4/3 G4/4|A4/5 G4/4 F#4/3 E4/2|D4w/1" }, view: "sheet", title: "A tune with F sharp", text: "Thumb on D. Finger 3 is on the black key." },
        ],
      },
      {
        id: "build-chords", title: "Build a major chord", about: "4 keys, then 3", minutes: 5,
        steps: [
          { do: "say", title: "Count every key, black ones too", text: "C, F, and G are major chords. Start on any key. The very next key is 1. Count up to 4, and press it. From there count up to 3.", light: ["C4", "E4", "G4"] },
          { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", title: "Count it on C", heed: "Right hand. From C, count 4 keys up, then 3 more.", text: "C sharp, D, E flat, E makes 4. Then F, F sharp, G makes 3." },
          { do: "press", keys: "F4/1 A4/3 C5/5", hand: "r", together: true, title: "F major", text: "4 up from F is A. 3 up from there is C." },
          { do: "press", keys: "D4/1 F#4/3 A4/5", hand: "r", together: true, title: "D major", text: "From D, 4 up is F sharp. Then 3 up is A." },
          { do: "chords", pool: "C F G D", count: 8, title: "Build them", text: "Use either hand. A letter alone, like D, means major. 4 up, then 3 up, in any order of the keys." },
        ],
      },
      {
        id: "minor-chords", title: "Build a minor chord", about: "3 keys, then 4", minutes: 6,
        steps: [
          { do: "say", title: "Minor is the other way round", text: "Minor goes up 3, then 4. You hear A major first, then A minor. Only the middle key changes, and it sounds darker.", light: ["A3", "C4", "E4"], play: { right: "A3+C#4+E4w|A3+C4+E4" } },
          { do: "press", keys: "A3/1 C4/3 E4/5", hand: "r", together: true, title: "A minor", heed: "Right hand. Thumb on the A just below middle C.", text: "It is written Am. The thumb plays the A just below middle C." },
          { do: "press", keys: "D4/1 F4/3 A4/5", hand: "r", together: true, title: "D minor", text: "It is written Dm." },
          { do: "press", keys: "E4/1 G4/3 B4/5", hand: "r", together: true, title: "E minor", text: "It is written Em." },
          { do: "ask", title: "Major or minor?", text: "Listen, then choose.", answers: ["Major, brighter", "Minor, darker"], right: 1, why: "The middle key is one lower.", play: { right: "D4+F4+A4w" } },
          { do: "ask", title: "And this one?", text: "Listen, then choose.", answers: ["Major, brighter", "Minor, darker"], right: 0, why: "4 up, then 3 up.", play: { right: "F4+A4+C5w" } },
          { do: "chords", pool: "Am Dm Em", count: 6, help: true, title: "The three with lights", text: "Use either hand. A small m means minor." },
          { do: "chords", pool: "Am Dm Em C G D", count: 12, title: "All mixed", text: "Major is 4 and 3. Minor is 3 and 4." },
        ],
      },
      {
        id: "pedal", title: "The pedal", about: "Hands off, and it still sounds", minutes: 2,
        steps: [
          { do: "say", title: "The right pedal holds the sound", text: "While it is down, every note goes on ringing. Put the ball of your foot on it, leave the heel on the floor, and move only the ankle. No pedal? Press the lowest key and choose Skip this." },
          { do: "pedal", hand: "r", chords: ["C4/1 E4/3 G4/5"], title: "One chord first", text: "Right hand, fingers 1, 3, and 5. Press the chord, then the pedal. Now lift your hand and listen." },
          { do: "pedal", hand: "r", chords: ["C4/1 E4/3 G4/5", "A3/1 C4/3 E4/5", "F3/1 A3/3 C4/5", "G3/1 B3/3 D4/5", "C4/1 E4/3 G4/5"], title: "Press, pedal, let go", text: "Right hand only. Play the new chord and keep holding it. Let the pedal up, press it again, and only then move your hand. Too late sounds muddy, too early leaves a gap." },
        ],
      },
      {
        id: "four-shapes", title: "Four chords, close together", about: "C, G, Am, and F", minutes: 8,
        steps: [
          { do: "say", title: "C, G, Am, F", text: "Many pop songs use only these four chords. Learn them and you can play along with a lot." },
          { do: "chords", pool: "C G Am F", count: 8, help: true, title: "The four", text: "Use either hand, and any order of the keys." },
          { do: "press", keys: "E4/1 G4/2 C5/5", hand: "r", together: true, title: "C, close by", heed: "Right hand. Fingers 1, 2, and 5.", text: "The same three letters, with E at the bottom." },
          { do: "press", keys: "D4/1 G4/3 B4/5", hand: "r", together: true, title: "G, close by", text: "G stays, now with finger 3. The other two move one white key down." },
          { do: "press", keys: "E4/1 A4/3 C5/5", hand: "r", together: true, title: "A minor, close by", text: "Nearly the same place again." },
          { do: "press", keys: "F4/1 A4/3 C5/5", hand: "r", together: true, title: "F, close by", text: "Only the thumb moves, from E to F." },
          { do: "play", music: { right: "E4+G4+C5w/125|D4+G4+B4/135|E4+A4+C5/135|F4+A4+C5/135", chords: "C|G|Am|F" }, view: "sheet", title: "One after the other", text: "Look at the next chord while you hold this one." },
          { do: "beat", music: { right: "E4+G4+C5w/125|D4+G4+B4/135|E4+A4+C5/135|F4+A4+C5/135", chords: "C|G|Am|F", bpm: 80 }, speed: 0.75, view: "sheet", title: "With the beat", text: "75% of full speed." },
        ],
      },
      {
        id: "low-g", title: "Down to low G", about: "Two more on the left", minutes: 5,
        steps: [
          { do: "notes", pool: "B2 C3 A3", key: "bass", count: 5, once: true, title: "First, three you know", text: "B, C, and A." },
          { do: "say", title: "Low G is on the lowest line", text: "One octave below the G you know. An octave is the way from one letter to the same letter again.", sheet: { left: "G3h G2" }, names: true, light: ["G2", "G3"] },
          { do: "say", title: "Low A is in the lowest space", text: "One step above low G.", sheet: { left: "G2h A2" }, names: true, light: ["A2"] },
          { do: "play", music: { left: "C3q/1 B2/2 A2/3 G2/4|G2/4 A2/3 B2/2 C3/1" }, help: "lit", names: true, view: "sheet", title: "Walk down and up", text: "Now the thumb is on C." },
          { do: "notes", pool: "G2 A2", key: "bass", count: 8, times: 4, title: "G or A?", text: "The lowest line, or the space above it?" },
          { do: "notes", pool: "G2 A2 B2 C3", key: "bass", count: 12, times: 3, title: "The low four", text: "G is on the lowest line. C is in the second space." },
        ],
      },
      {
        id: "four-chords", title: "Four chords, many songs", about: "Now with the left hand", minutes: 27, song: "four-chords",
        steps: [
          { do: "say", title: "Low F, just below the lines", text: "It hangs under the lowest line of the bass clef. One step below low G.", sheet: { left: "G2h F2" }, names: true, light: ["F2"] },
          { do: "notes", pool: "F2 G2", key: "bass", count: 8, times: 4, title: "F or G?", text: "G is on the lowest line. F hangs under it." },
          { do: "press", keys: "C3/1 G2/4 A2/3 F2/5", hand: "l", title: "One low note for each chord", text: "It is the letter of the chord. C, G, A, F." },
          { do: "play", music: { right: "E4+G4+C5w/125|D4+G4+B4/135|E4+A4+C5/135|F4+A4+C5/135", left: "C3w/1|G2/4|A2/3|F2/5", chords: "C|G|Am|F" }, view: "sheet", title: "Both hands, long notes", text: "First without the pedal." },
          { do: "pedal", hand: "r", chords: ["E4/1 G4/2 C5/5", "D4/1 G4/3 B4/5", "E4/1 A4/3 C5/5", "F4/1 A4/3 C5/5", "E4/1 G4/2 C5/5"], title: "Now the pedal again", text: "Right hand only. Hold the new chord while you change the pedal. Listen: no gap, and no mud." },
          { do: "pedal", split: 1, chords: ["C3/1 E4/1 G4/2 C5/5", "G2/4 D4/1 G4/3 B4/5", "A2/3 E4/1 A4/3 C5/5", "F2/5 F4/1 A4/3 C5/5", "C3/1 E4/1 G4/2 C5/5"], title: "Both hands and the pedal", text: "Left hand C, G, A, F, with fingers 1, 4, 3, 5. Right hand as before. Hold the new keys until the pedal is down again." },
          { do: "learn", music: song("four-chords"), parts: [[1, 4], [5, 9]], speeds: [0.6, 0.9], intro: "The left hand plays the root, the note that names the chord. The right hand repeats the chord. Once that is easy, change the pedal with each chord." },
          { do: "say", title: "Now with your favorite song", text: "Search for its name and the word chords. You get letters above the words. Left hand: the letter. Right hand: the chord. Start with a song that has few chords. If a letter has extra numbers, play the plain chord first." },
        ],
      },
      earlyNotes(song),
      {
        id: "lead-sheet", title: "Play from chord letters", about: "How a songbook for adults works", minutes: 7, song: "aunt-rhody-lead",
        steps: [
          { do: "say", title: "This is a lead sheet", text: "It has a tune and letters, and no left hand. You choose how to play the chords.", sheet: { right: "E4h E4q D4|C4h C4|D4h D4q F4|E4q D4 C4h", chords: "C|C|G|C" } },
          { do: "chords", pool: "C G", count: 6, title: "The two letters", text: "With your left hand." },
          { do: "play", music: song("aunt-rhody-lead"), hands: "r", view: "sheet", title: "First the tune", text: "Say each chord letter when you pass it." },
          { do: "play", music: song("aunt-rhody-lead"), lead: true, view: "sheet", title: "Tune and letters", text: "Play the chord when its letter comes. Any order of its keys is right, anywhere below the tune." },
          { do: "press", keys: "C3/5 E3/3 A3/1", hand: "l", together: true, title: "A minor on the left", text: "Start from the C chord. Only the thumb moves, from G up to A." },
          { do: "play", music: { right: "E4q/3 G4/5 E4h/3|F4q/4 G4/5 F4h/4|D4q/2 G4/5 D4h/2|E4w/3|C4q/1 E4/3 C4h/1|F4q/4 E4/3 F4h/4|D4q/2 E4/3 D4h/2|C4w/1", left: "C3+E3+G3w/531|C3+F3+A3/521|B2+D3+G3/531|C3+E3+G3/531|C3+E3+A3/531|C3+F3+A3/521|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|G|C|Am|F|G|C" }, lead: true, view: "sheet", title: "Now with four letters", text: "C, F, G, and Am. Look for the next letter while you hold a chord." },
          { do: "say", title: "Try another way", text: "Play it again on your own. Break each chord into single notes, or play only its lowest note." },
        ],
      },
      {
        id: "home-away", title: "Home and away", about: "Why chords want to move", minutes: 3,
        steps: [
          { do: "say", title: "Chords have numbers", text: "When C is home, count up from C. C is 1, F is 4, and G is 5. People write I, IV, V.", play: { right: "C4+E4+G4w|C4+F4+A4|B3+D4+G4|C4+E4+G4" } },
          { do: "ask", title: "Does it sound finished?", text: "Listen, then choose.", answers: ["Yes, home", "No, it hangs"], right: 1, why: "It stopped on G, chord V. That one wants to go home.", play: { right: "C4+E4+G4h C4+F4+A4|B3+D4+G4w" } },
          { do: "ask", title: "And now?", text: "Listen, then choose.", answers: ["Yes, home", "No, it hangs"], right: 0, why: "It came back to C, chord I.", play: { right: "C4+F4+A4h B3+D4+G4|C4+E4+G4w" } },
          { do: "play", music: { right: "E4h/3 G4/5|F4/3 A4/5|D4/2 F4/4|E4w/3", left: "C3+E3+G3w/531|C3+F3+A3/521|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|G|C" }, view: "sheet", title: "Home, away, tension, home", text: "I, IV, V, I. You will hear this path in very many songs." },
          { do: "say", title: "Am is number 6", text: "Count up from C. A is the sixth letter, so Am is vi. Small letters mean minor. Your four chords C, G, Am, and F are I, V, vi, and IV.", play: { right: "C4+E4+G4w|B3+D4+G4|C4+E4+A4|C4+F4+A4|C4+E4+G4" } },
        ],
      },
      {
        id: "your-tune", title: "Your tune over three chords", about: "Make something up", minutes: 6,
        steps: [
          { do: "press", keys: "B2/5 F3/2 G3/1", hand: "l", together: true, title: "G7", text: "Leave D out of the G chord and add F. It pulls you home even more. You will see it written as G7." },
          { do: "jam", keys: "C4 D4 E4 F4 G4 A4", music: { left: "C3+E3+G3w|C3+F3+A3|B2+D3+G3|C3+E3+G3|C3+E3+G3|C3+F3+A3|B2+F3+G3|C3+E3+G3", chords: "C|F|G|C|C|F|G7|C", bpm: 84 }, title: "Your tune over these chords", text: "OddKeys plays home, away, and home. You play what you like, and end on C." },
          { do: "ask", title: "When G is home, which chord is V?", text: "Count up from G: G, A, B, C ...", answers: ["C", "D", "E"], right: 1, why: "D is the fifth letter. In G, home is G, and D leads back to it." },
        ],
      },
      chordsByEar,
    ],
  },
  {
    id: "moving", title: "Leave the five keys", about: "Scales, keys, and songs that travel.",
    lessons: [
      {
        id: "c-scale", title: "The thumb goes under", about: "The C major scale, right hand", minutes: 11,
        steps: [
          { do: "press", keys: "E4/3 F4/1 E4/3 F4/1", hand: "r", title: "3, then under", heed: "Finger 3 on E, thumb on F.", text: "While finger 3 is down, the thumb slides under it to F. The arm carries the hand, so the wrist never twists." },
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/1", hand: "r", title: "1, 2, 3, and under", heed: "After finger 3, the thumb moves on to F.", text: "Bring the thumb along early, already while finger 2 plays." },
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/1 G4/2 A4/3 B4/4 C5/5", hand: "r", title: "8 keys with 5 fingers", text: "That is the C major scale: all white keys from C to C. OddKeys can't see your fingers. So check that the thumb plays F." },
          { do: "press", keys: "F4/1 E4/3 F4/1 E4/3", hand: "r", title: "3 climbs over", text: "On the way back, finger 3 climbs over the thumb." },
          { do: "press", keys: "C5/5 B4/4 A4/3 G4/2 F4/1 E4/3 D4/2 C4/1", hand: "r", title: "And back", text: "After the thumb on F, finger 3 climbs over it to E." },
          { do: "beat", music: { right: "C4q/1 D4/2 E4/3 F4/1|G4/2 A4/3 B4/4 C5/5|C5/5 B4/4 A4/3 G4/2|F4/1 E4/3 D4/2 C4/1", bpm: 100 }, speed: 0.55, title: "With the beat", text: "Evenly. The thumb is not allowed to bump." },
          { do: "play", music: noel, view: "sheet", title: "A carol made of the scale", text: "The First Noel. Count 1, 2, and come in on 3. The thumb goes under to F, as in the scale." },
          { do: "beat", music: noel, speed: 0.6, view: "sheet", title: "The carol with the beat", text: "60% of full speed. Nobody should hear where the thumb goes under." },
        ],
      },
      {
        id: "whole-bass", title: "The whole bass staff", about: "From low G to just above middle C", minutes: 6,
        steps: [
          { do: "notes", pool: "G2 C3 F3", key: "bass", count: 6, times: 2, title: "Three to hold on to", text: "Low G is on the lowest line. F is between the dots." },
          { do: "say", title: "B, C, and D at the top", text: "B sits above the top line. Middle C has its short line here, too, but above the staff. D sits right on top of that line.", sheet: { left: "A3q B3 C4 D4" }, names: true, light: ["B3", "C4", "D4"] },
          { do: "notes", pool: "A3 B3 C4 D4", key: "bass", count: 12, times: 3, title: "The top four", text: "Top line, right above it, on the short line, or on top of that." },
          { do: "notes", pool: "G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4 D4", key: "bass", count: 18, times: 2, title: "All of them", text: "Find the nearest one you know, then a step or a skip." },
        ],
      },
      {
        id: "c-scale-left", title: "The same on the left", about: "The C major scale, left hand", minutes: 11,
        steps: [
          { do: "press", keys: "G3/1 A3/3 G3/1 A3/3", hand: "l", title: "3 climbs over", heed: "Thumb on G, finger 3 on A.", text: "Going up, the left hand runs out of fingers at the thumb. So finger 3 climbs over it to A." },
          { do: "press", keys: "C3/5 D3/4 E3/3 F3/2 G3/1 A3/3 B3/2 C4/1", hand: "l", title: "All the way up", text: "It starts with 5. After the thumb on G, finger 3 climbs over to A." },
          { do: "press", keys: "C4/1 B3/2 A3/3 G3/1 F3/2 E3/3 D3/4 C3/5", hand: "l", title: "And back down", text: "1, 2, 3, then the thumb goes under." },
          { do: "beat", music: { left: "C3q/5 D3/4 E3/3 F3/2|G3/1 A3/3 B3/2 C4/1|C4/1 B3/2 A3/3 G3/1|F3/2 E3/3 D3/4 C3/5", bpm: 100 }, speed: 0.55, title: "Left hand with the beat", text: "Slowly. The wrist stays loose." },
          { do: "play", music: noelLeft, view: "sheet", title: "The carol, on the left", text: "The First Noel again, one octave lower. Finger 3 climbs over the thumb to A." },
          { do: "beat", music: noelLeft, speed: 0.55, view: "sheet", title: "Left hand with the beat", text: "55% of full speed. Let it sing, as the right hand did." },
        ],
      },
      {
        id: "g-major", title: "G major, and why it has a sharp", about: "The recipe for a major scale", minutes: 6,
        steps: [
          { do: "say", title: "Hear it first", text: "From G to G, first with only white keys. Then again with one black key near the end. The second one comes home.", play: { right: "G4e A4 B4 C5 D5 E5 F5 G5|R|G4 A4 B4 C5 D5 E5 F#5 G5", bpm: 76 } },
          { do: "say", title: "Whole and half", text: "A whole is 2 keys further, a half is 1. Count the black keys, too. C to D is a whole. E to F is a half.", light: ["C4", "D4", "E4", "F4"] },
          { do: "say", title: "Every major scale has one recipe", text: "Whole, whole, half, whole, whole, whole, half. From C you hit only white keys. From G you need F sharp.", light: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"], play: { right: "C4q D4 E4 F4|G4 A4 B4 C5" } },
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/1 D5/2 E5/3 F#5/4 G5/5", hand: "r", title: "G major", text: "The same fingers as in C." },
          { do: "press", keys: "G2/5 A2/4 B2/3 C3/2 D3/1 E3/3 F#3/2 G3/1", hand: "l", ask: "G major with the left hand, one octave up from low G.", title: "Left hand", text: "Also the same as in C." },
          { do: "say", title: "The key signature", text: "The sharp stands once at the start of the line. From then on every F is an F sharp, without another sign. Music made from the G major scale is in the key of G.", sheet: { right: "D4q E4 F#4 G4|A4 G4 F#4 r", key: "G" } },
          { do: "play", music: { right: "D4h/1 G4/3|B4q/5 A4/4 G4h/3|D4h/1 F#4/3|G4w/4", key: "G" }, view: "sheet", title: "Four bars in G", text: "Which note is sharp? Find it before you start." },
          { do: "beat", music: { right: "D4h/1 G4/3|B4q/5 A4/4 G4h/3|D4h/1 F#4/3|G4w/4", key: "G", bpm: 80 }, speed: 0.7, view: "sheet", title: "With the beat", text: "70% of full speed." },
        ],
      },
      {
        id: "upbeat", title: "Before the 1, and over the line", about: "Upbeats and ties", minutes: 5,
        steps: [
          { do: "say", title: "Some songs start before the 1", text: "The first note is an upbeat. It leans into the first full bar. Here you count 1, 2, and come in on 3.", sheet: { right: "rh G4q|G4h.", time: [3, 4] } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "rh C4q|C4h C4q|C4h C4q|C4h.", time: [3, 4], bpm: 75 }, view: "sheet", title: "Come in on 3", text: "Any one key. Lean on every 1." },
          { do: "say", title: "A curve between two equal notes", text: "That is a tie. You press the key once and hold it as long as both notes together.", sheet: { right: "G4h.~|G4h.", time: [3, 4] } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4|C4h.~|C4h.|C4q C4 C4|C4h.~|C4h.", time: [3, 4], bpm: 80 }, view: "sheet", title: "Hold over the line", text: "Any one key. The long note is 6 beats." },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4h C4e C4|C4q. C4e C4 C4|C4h C4e C4|C4h.", time: [3, 4], bpm: 75 }, view: "sheet", title: "The rhythm of Amazing Grace", text: "Two short notes on beat 3. In bar 2, a quarter with a dot comes first." },
        ],
      },
      {
        id: "amazing-grace", title: "Amazing Grace", about: "In G, with three chords", minutes: 20, song: "amazing-grace",
        steps: [
          { do: "press", keys: "B2/5 D3/3 G3/1", hand: "l", together: true, title: "G", text: "You know this one." },
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, title: "C", text: "The thumb stays on G." },
          { do: "press", keys: "A2/5 D3/2 F#3/1", hand: "l", together: true, title: "D", text: "New: the little finger goes down to A, finger 2 is on D, and the thumb goes down to F sharp." },
          { do: "press", keys: "D4/1 G4/2 B4/4 G4/2 B4/5 A4/4 G4/3 E4/2 D4/1", hand: "r", title: "The right hand moves down", text: "The second long B gets finger 5. That moves your hand down, so the thumb reaches D." },
          { do: "learn", music: song("amazing-grace"), speeds: [0.6, 0.8], intro: "Amazing Grace, in G. The first note comes before the first full bar, on beat 3. The pedal can wait until later. The last left chord is G, D, and G. If it is too wide, play the low G first. Let it go, then play D and G." },
        ],
      },
      {
        id: "f-major", title: "F major", about: "One flat, and a birthday", minutes: 18, song: "happy-birthday",
        steps: [
          { do: "press", keys: "F4/1 G4/2 A4/3 Bb4/4 C5/1 D5/2 E5/3 F5/4", hand: "r", title: "F major", heed: "The thumb goes under after finger 4.", text: "Its flat is B flat. Here the thumb goes under after finger 4." },
          { do: "chords", pool: "F Bb C", count: 6, help: true, title: "Its three chords", text: "F, B flat, and C. The B flat chord has B flat, D, and F." },
          { do: "press", keys: "D3/5 F3/3 Bb3/1", hand: "l", together: true, title: "B flat, close by", text: "B flat, D, and F again, now with D at the bottom." },
          { do: "press", keys: "C4/1 C5/5 C4/1 C5/5", hand: "r", title: "One octave", heed: "From C up to the next C.", text: "The third line of the song jumps this far. Open the hand before you go, and let the arm help." },
          { do: "learn", music: song("happy-birthday"), parts: [[1, 5], [6, 9]], speeds: [0.6, 0.8], intro: "Happy Birthday. You will need it several times a year. The flat at the start of the line makes every B a B flat. In the third line, finger 2 climbs over the thumb to E." },
        ],
      },
      {
        id: "rolling-waltz", title: "A rolling left hand", about: "A waltz you know, with more motion", minutes: 12, song: "rolling-waltz",
        steps: [
          { do: "press", keys: "C3/5 G3/1 E3/3 B2/5 G3/1 D3/3", hand: "l", title: "Low, high, middle", heed: "Low, high, middle. Let the hand move along.", text: "Two chords in pieces. Don't hold the hand stretched. Let it move toward each key." },
          { do: "learn", music: song("rolling-waltz"), speeds: [0.55, 0.75], intro: "You know the tune. Only the left hand is new." },
        ],
      },
      {
        id: "sight-3", title: "Third sight", about: "Sharps, flats, and bigger jumps", minutes: 4,
        steps: [
          { do: "say", title: "A fifth", text: "Count both notes. C, D, E, F, G is five letters, so C to G is a fifth. That is from the thumb to the little finger.", sheet: { right: "C4h G4" }, names: true },
          { do: "say", title: "A fourth and an octave", text: "C to F is four letters, a fourth. C to the next C is eight, an octave.", sheet: { right: "C4h F4|C4h C5" }, names: true },
          { do: "ask", title: "What is this?", answers: ["A skip", "A fifth", "An octave"], right: 1, why: "Two lines up, five letters.", sheet: { right: "E4h B4" } },
          { do: "ask", title: "And this?", answers: ["A skip", "A fourth", "A fifth"], right: 1, why: "From a space to a line. Four letters: D, E, F, G.", sheet: { right: "D4h G4" } },
          { do: "beat", music: { right: "G4q B4 D5 B4|C5e B4 A4 G4 A4h|B4q D5 C5 A4|G4w", left: "G2w|C3h D3|G2h D3|G2w", key: "G", bpm: 50 }, speed: 1, view: "sheet", once: true, title: "In G", text: "Right thumb on G, left little finger on low G. The sharp at the start is for F." },
          { do: "beat", music: { right: "F4q A4 C5 A4|Bb4h G4|A4q G4 F4 G4|F4w", left: "F2w|C3|F2h C3|F2w", key: "F", bpm: 50 }, speed: 1, view: "sheet", once: true, title: "In F", text: "Right thumb on F, left little finger on low F. Every B is flat." },
        ],
      },
      {
        id: "sing-out", title: "Let the tune sing", about: "One hand louder than the other", minutes: 6,
        steps: [
          { do: "play", music: { right: "E4h/3 G4/5|F4q/4 E4/3 D4h/2|E4q/3 F4/4 G4/5 E4/3|C4w/1" }, view: "sheet", title: "The tune, full and warm", text: "Press a little faster, with a loose arm. Once it sounds, stop pushing." },
          { do: "play", music: { left: "C3q/5 G3/1 E3/3 G3/1|B2/5 G3/1 D3/3 G3/1|C3/5 G3/1 E3/3 G3/1|C3w/5" }, view: "sheet", title: "The left hand, whispering", text: "Stay close to the keys. It should almost disappear." },
          { do: "play", music: { right: "E4h/3 G4/5|F4q/4 E4/3 D4h/2|E4q/3 F4/4 G4/5 E4/3|C4w/1", left: "C3q/5 G3/1 E3/3 G3/1|B2/5 G3/1 D3/3 G3/1|C3/5 G3/1 E3/3 G3/1|C3w/5" }, view: "sheet", balance: true, title: "Both", text: "Right hand a little louder, left hand very soft. Can you still hear the tune?" },
          { do: "beat", music: { right: "E4h/3 G4/5|F4q/4 E4/3 D4h/2|E4q/3 F4/4 G4/5 E4/3|C4w/1", left: "C3q/5 G3/1 E3/3 G3/1|B2/5 G3/1 D3/3 G3/1|C3/5 G3/1 E3/3 G3/1|C3w/5", bpm: 76 }, speed: 0.75, balance: true, view: "sheet", title: "With the beat", text: "Still soft on the left." },
        ],
      },
      {
        id: "whole-staff", title: "The top of the treble staff", about: "E, F, and high G", minutes: 6,
        steps: [
          { do: "say", title: "Four notes to hold on to", text: "Learn these Cs and Gs by heart, and every other note is only a step or two away.", sheet: { right: "C4q G4 C5 G5" }, names: true },
          { do: "notes", pool: "C4 G4 C5 G5", count: 8, times: 3, title: "Only these four", text: "High C is in the third space. High G sits right above the top line." },
          { do: "say", title: "E and F at the top", text: "E is in the top space. F is on the top line.", sheet: { right: "E5h F5" }, names: true, light: ["E5", "F5"] },
          { do: "notes", pool: "E5 F5 G5", count: 9, times: 3, title: "The top three", text: "Top space, top line, or above it." },
          { do: "notes", pool: "A4 B4 C5 D5 E5 F5 G5", count: 14, times: 2, title: "The upper half", text: "From the nearest C or G, then a step or a skip." },
        ],
      },
      {
        id: "silent-night", title: "Silent Night", about: "The hand travels, and the left hand rolls", minutes: 25, song: "silent-night",
        steps: [
          { do: "press", keys: "C3/5 G3/1 E3/3 C3/5 G3/1 E3/3", hand: "l", title: "A rolling left hand", text: "The chord in pieces: low, high, middle. Don't hold the hand stretched. Let it move toward each key." },
          { do: "press", keys: "G2/5 D3/1 B2/3 C3/5 G3/1 E3/3", hand: "l", title: "From G to C", text: "The same roll, starting on low G." },
          { do: "press", keys: "F2/5 C3/1 A2/3 C3/5 G3/1 E3/3", hand: "l", title: "From F to C", text: "Low, high, middle. Three chords, one move." },
          { do: "learn", music: song("silent-night"), parts: [[1, 8], [9, 16]], speeds: [0.6, 0.7], intro: "The finger numbers tell you when the hand moves. First without the pedal. Later, change it on beat 1 of every bar." },
        ],
      },
      {
        id: "silent-night-2", title: "Silent Night, to the end", about: "The high part, and then all of it", minutes: 10, song: "silent-night",
        steps: [
          { do: "learn", music: song("silent-night"), parts: [[17, 24]], speeds: [0.6], intro: "The tune climbs to high F. Look at the finger numbers before you start." },
          { do: "play", music: song("silent-night"), hands: "l", bars: [5, 12], view: "sheet", title: "The pedal, left hand first", text: "As each low note sounds, let the pedal up and press it again. Listen. Nothing from the bar before should still ring." },
          { do: "beat", music: song("silent-night"), speed: 0.6, balance: true, view: "sheet", title: "The whole song", text: "Softly, and without a hurry. The left hand stays behind the tune." },
        ],
      },
      yourFingers,
      {
        id: "below-bass", title: "Below the bass lines", about: "Four low notes", minutes: 5,
        steps: [
          { do: "say", title: "Down from low G", text: "F hangs under the lowest line. E is on the first short line. D is under it, and C is on the second one.", sheet: { left: "F2q E2 D2 C2" }, names: true, light: ["C2", "D2", "E2", "F2"] },
          { do: "notes", pool: "E2 F2 G2", key: "bass", count: 9, times: 3, title: "G, F, and E", text: "Count down from low G." },
          { do: "notes", pool: "C2 D2 E2", key: "bass", count: 9, times: 3, title: "E, D, and C", text: "One short line is E. Two short lines are C." },
          { do: "notes", pool: "C2 D2 E2 F2 G2", key: "bass", count: 10, times: 2, title: "All five", text: "Mixed." },
        ],
      },
    ],
  },
  {
    id: "expression", title: "New colors", about: "Jumps, minor keys, and longer songs.",
    lessons: [
      {
        id: "chord-patterns", title: "Three ways to play a chord", about: "Whole, broken, and as a waltz", minutes: 4,
        steps: [
          { do: "play", music: { left: "C3+E3+G3h./531|C3q/5 E3/3 G3/1|C3/5 E3+G3/31 E3+G3|C3h./5", time: [3, 4] }, view: "sheet", title: "One chord, three ways", text: "All at once, one by one, then low and high. It is C all the time." },
          { do: "play", music: { right: "E4h./3|D4/2|F4/4|E4/3", left: "C3q/5 E3+G3/31 E3+G3|B2/5 D3+G3/31 D3+G3|B2/5 D3+G3/31 D3+G3|C3h./5", time: [3, 4] }, hands: "l", view: "sheet", title: "The left hand alone", text: "Low note, chord, chord. For G, the little finger plays B, and fingers 3 and 1 play D and G." },
          { do: "beat", music: { right: "E4h./3|D4/2|F4/4|E4/3", left: "C3q/5 E3+G3/31 E3+G3|B2/5 D3+G3/31 D3+G3|B2/5 D3+G3/31 D3+G3|C3h./5", time: [3, 4], bpm: 100 }, speed: 0.6, view: "sheet", title: "A waltz with chords", text: "Heavy, light, light." },
          { do: "press", keys: "C3/5 E3/3 G3/1 C2/5", hand: "l", ask: "C, E, G, and then the C one octave below the first one.", title: "One octave down", heed: "The arm carries the little finger down.", text: "The same letter, one octave lower. Look at the key before you go there." },
          { do: "play", music: { left: "C2q/5 C3+E3h/21|C2q/5 C3+E3h/21|G2q/5 G3+B3h/21|C2q/5 C3+E3h/21", time: [3, 4] }, view: "sheet", title: "Now a real jump", text: "Look at the chord first, then move the whole arm. Move in a low arc, close to the keys." },
          { do: "beat", music: { left: "C2q/5 C3+E3h/21|C2q/5 C3+E3h/21|G2q/5 G3+B3h/21|C2q/5 C3+E3h/21", time: [3, 4], bpm: 60 }, speed: 0.8, view: "sheet", title: "Jump in time", text: "Leave the low note early. Be above the chord before it sounds." },
        ],
      },
      {
        id: "clementine", title: "Clementine", about: "Low note, then chord", minutes: 15, song: "clementine",
        steps: [
          { do: "press", keys: "F2/5 F3/2 A3/1", hand: "l", title: "The jump", heed: "Look before you leave.", text: "From low F up to the chord. Look before you leave." },
          { do: "press", keys: "C3/5 E3/3 Bb3/1", hand: "l", title: "C7", text: "Leave G out of the C chord, and add B flat. It pulls you back to F." },
          { do: "learn", music: song("clementine"), parts: [[1, 5], [6, 9]], speeds: [0.5, 0.7], intro: "An old song in F. The left hand has 1 beat to reach each chord. Then it holds the chord for 2 beats. Once the notes are safe, change the pedal on beat 1 of every bar. It holds the low note while you jump." },
        ],
      },
      {
        id: "minor", title: "In a minor key", about: "Greensleeves", minutes: 24, song: "greensleeves",
        steps: [
          { do: "press", keys: "A3/1 B3/2 C4/3 D4/1 E4/2 F4/3 G4/4 A4/5", hand: "r", title: "A minor", text: "This is the A minor scale. All white keys again, but from A to A. It sounds quite different." },
          { do: "press", keys: "A2/5 E3/2 A3/1", hand: "l", title: "An open left hand", text: "Bottom, middle, top. Neither major nor minor, that is up to the tune." },
          { do: "press", keys: "A4/3 G#4/2 A4/3", hand: "r", title: "One black key", text: "Tunes in A minor often raise G to G sharp. It pulls you back to A. This tune raises F to F sharp in a few bars, too." },
          { do: "press", keys: "C5/4 B4/3 A4/1 G#4/3 F#4/2 G#4/3 A4/4", hand: "r", title: "Over the thumb", text: "Near the end, finger 3 climbs over the thumb to G sharp." },
          { do: "learn", music: song("greensleeves"), parts: [[1, 9], [10, 17]], speeds: [0.5, 0.7], intro: "About 450 years old, and still around. Once the notes are easy, change the pedal on beat 1 of every bar." },
        ],
      },
      {
        id: "minor-2", title: "Greensleeves, to the end", about: "The high part, and then all of it", minutes: 30, song: "greensleeves",
        steps: [
          { do: "learn", music: song("greensleeves"), parts: [[18, 25], [26, 33]], speeds: [0.5], intro: "Here the tune starts high. The end is the one you know." },
          { do: "beat", music: song("greensleeves"), speed: 0.5, view: "sheet", title: "The whole song", text: "Start softly. The high part comes twice, first loud and then soft. The left hand plays on every beat." },
        ],
      },
      {
        id: "joy-to-the-world", title: "D major, as a carol", about: "Joy to the World is a scale", minutes: 35, song: "joy-to-the-world",
        steps: [
          { do: "press", keys: "D4/1 E4/2 F#4/3 G4/1 A4/2 B4/3 C#5/4 D5/5", hand: "r", title: "D major", text: "Two sharps: F sharp and C sharp. The fingers are the same as in C." },
          { do: "press", keys: "D5/5 C#5/4 B4/3 A4/2 G4/1 F#4/3 E4/2 D4/1", hand: "r", title: "Now down", text: "This is how the song starts. After the thumb on G, finger 3 climbs over to F sharp." },
          { do: "learn", music: song("joy-to-the-world"), parts: [[1, 8], [9, 14], [15, 20]], speeds: [0.5, 0.7], intro: "The tune starts by walking down the whole scale." },
        ],
      },
      {
        id: "canon", title: "Canon in D", about: "8 chords, again and again", minutes: 38, song: "canon",
        steps: [
          { do: "press", keys: "D3/1 A2/2 B2/1 F#2/4 G2/3 D2/5 G2/3 A2/2", hand: "l", title: "The left hand never changes", text: "These 8 notes repeat until the end. Once they are in your hand, half of the piece is done." },
          { do: "press", keys: "F#4/3 D4/2 E4/1 C#5/4 D5/1 F#5/3 A5/5 A4/1", hand: "r", title: "The hard spot, bars 13 and 14", heed: "The thumb goes under finger 2, and later under finger 4.", text: "The thumb goes under finger 2 to E. Then finger 4 reaches C sharp, and the thumb goes under to D." },
          { do: "learn", music: song("canon"), speeds: [0.6, 0.7], intro: "D major has 2 sharps: F sharp and C sharp. The highest note is A, on a small line above the staff. Change the pedal with every left hand note." },
        ],
      },
    ],
  },
  signsOnPage,
  { ...technique, id: "scales", title: "First scales and arpeggios", about: "C, G, and D, evenly, the first broken chords, and every key in a row.", lessons: technique.lessons.slice(0, 7).flatMap((one) => (one.id === "scales-d" ? [one, frereRound] : [one])) },
  { ...more, lessons: more.lessons.flatMap((one) => (one.id === "seventh-chords" ? [one, chordSigns, gymnopedie] : one.id === "calm" ? [one, sixteenths] : one.id === "another-key" ? [one, { ...chordsInKeys, steps: [...chordsInKeys.steps.slice(0, -1), tuneFirst, fromLetters, ...chordsInKeys.steps.slice(-1)] }] : [one])) },
  {
    id: "pieces", title: "Real pieces", about: "What you wanted a piano for. Go from top to bottom. Most people need many weeks here, and that is normal.",
    lessons: [
      {
        id: "prelude-1", title: "Prelude in C, bars 1 to 11", about: "Bach. One pattern, all the way through", minutes: 20, song: "prelude",
        steps: [
          { do: "say", title: "Short rests", text: "One flag is an eighth rest. Two flags are a sixteenth rest. Don't count them. Wait for the other hand.", sheet: { right: "re G4s C5 E5 G4 C5 E5 rh", left: ["C4h/3 rh", "rs E4e.~/1 E4q rh"] } },
          { do: "say", title: "Hold both keys", text: "The left hand plays C, then E. Keep both down while the right hand plays its six notes. On the page, stems down and stems up are its two layers.", light: ["C4", "E4"] },
          { do: "notes", pool: "C4 D4 E4 A3 B3", key: "bass", count: 10, times: 2, title: "Above the bass staff", text: "The left hand goes past middle C here. D sits just above the first short line. E is on the second one." },
          { do: "press", keys: "C4/3 E4/1", hand: "l", title: "The left hand has two", text: "Fingers 3 and 1." },
          { do: "press", keys: "G4/1 C5/2 E5/4", hand: "r", title: "The right hand has three", text: "Fingers 1, 2, and 4." },
          { do: "press", keys: "C4/3 E4/1 G4/1 C5/2 E5/4", split: 2, title: "Five keys make a bar", text: "Two with the left hand, three with the right." },
          { do: "play", music: { left: "C4+E4w/31|C4+D4/21|B3+D4/31|C4+E4/31", right: "G4+C5+E5w/124|A4+D5+F5/124|G4+D5+F5/124|G4+C5+E5/124" }, view: "sheet", title: "First as chords", text: "All five at once. That way your hands learn where to go." },
          { do: "listen", music: song("prelude"), bars: [1, 11], title: "Prelude in C", text: "Each bar has one chord. You play its pattern twice, then the next one comes." },
          { do: "play", music: song("prelude"), once: true, bars: [1, 4], title: "Bars 1 to 4", text: "Left, left, then the three notes on the right twice. Then all of it again. Change the pedal at the start of every bar." },
          { do: "play", music: preludeChords(5, 8), view: "sheet", title: "The next four chords", text: "All five notes at once." },
          { do: "play", music: song("prelude"), once: true, bars: [5, 8], title: "Bars 5 to 8", text: "The same pattern. Is your thumb loose? Look at the next chord while you repeat this one." },
          { do: "play", music: preludeChords(9, 11), view: "sheet", title: "And three more", text: "Again as chords first." },
          { do: "play", music: song("prelude"), once: true, bars: [9, 11], title: "Bars 9 to 11", text: "It arrives on G." },
          { do: "beat", music: song("prelude"), bars: [1, 11], speed: 0.5, title: "With the beat", text: "50% of full speed, evenly, like a clock." },
        ],
      },
      {
        id: "minuet", title: "Minuet in G", about: "The first half, without the quick extra notes. About 300 years old", minutes: 35, song: "minuet",
        steps: [
          { do: "play", music: { left: "G3h/5 A3q/4|B3h./3|C4/2|B3/3|A3/4|G3/5", time: [3, 4] }, view: "sheet", title: "A tune on the left", text: "The left hand sings here, too. Play it alone first." },
          { do: "press", keys: "D4/1 B3/2 G3/4", hand: "l", title: "Up to D", text: "This one sits above middle C, still for the left hand." },
          { do: "play", music: { right: "B4q/3 C5/4 D5/5|C5/4 B4/3 A4/2|B4/3 A4/2 G4/1|G4h./1", left: "G3h/5 B3q/3|A3h/4 C4q/2|D4q/1 C4/2 B3/3|G3h./5", time: [3, 4], bpm: 90 }, view: "sheet", title: "Two lines that both move", text: "First both hands climb. Then they come closer, and then they walk down together. Each hand alone first, if you like." },
          { do: "beat", music: { right: "B4q/3 C5/4 D5/5|C5/4 B4/3 A4/2|B4/3 A4/2 G4/1|G4h./1", left: "G3h/5 B3q/3|A3h/4 C4q/2|D4q/1 C4/2 B3/3|G3h./5", time: [3, 4], bpm: 90 }, speed: 0.6, view: "sheet", title: "Both lines with the beat", text: "60% of full speed. Hold the long left hand notes." },
          { do: "learn", music: song("minuet"), parts: [[1, 4], [5, 8], [9, 12], [13, 16]], speeds: [0.5, 0.7], intro: "It was in the notebook of Anna Magdalena Bach. For a long time people thought her husband wrote it. It was Christian Petzold. Join the eighths. The dots, added here, make the repeated Gs short and light, because this is a dance." },
        ],
      },
      {
        id: "fur-elise", title: "Für Elise", about: "The beginning", minutes: 35, song: "fur-elise",
        steps: [
          { do: "say", title: "3/8", text: "Now an eighth is one beat, and a bar has three. Two sixteenths fill one beat.", sheet: { right: "E5e C5 A4|E5s D5 C5 B4 A4e", time: [3, 8] } },
          { do: "press", keys: "E5/5 D#5/4 E5/5 D#5/4 E5/5 B4/2 D5/4 C5/3 A4/1", hand: "r", title: "The nine notes everyone knows", text: "Back and forth between E and D sharp, then down." },
          { do: "press", keys: "A2/5 E3/2 A3/1 C4/1 E4/2 A4/4", split: 3, title: "The answer rolls up", text: "Three notes left, three notes right. Don't hold the left hand stretched. Let it move to each key." },
          { do: "play", music: { right: "E5s/5 D#5/4 E5/5 B4/2 D5/4 C5/3|A4e/1 rs C4/1 E4/2 A4/4|B4e/5 rs E4/1 G#4/2 B4/4|C5q/5 re", left: "R|A2s/5 E3/2 A3/1 r re|E2s/5 E3/1 G#3/2 r re|A2s/5 E3/2 A3/1 r re", time: [3, 8], key: "Am" }, view: "sheet", title: "From hand to hand", text: "Now join the two. The left hand starts the wave, and the right hand ends it. For G sharp, finger 2 crosses over the thumb." },
          { do: "learn", music: song("fur-elise"), parts: [[1, 5], [6, 9], [10, 17]], speeds: [0.5, 0.7], intro: "Beethoven, 1810. In 3/8 you count three eighths in a bar. Press the pedal with each low left hand note. Lift it when the left hand rests." },
        ],
      },
      {
        id: "prelude-2", title: "Prelude in C, bars 12 to 24", about: "The middle, with the strange chords", minutes: 25, song: "prelude",
        steps: [
          { do: "play", music: preludeChords(12, 15), view: "sheet", title: "First as chords", text: "All five notes at once. Your hands learn where to go." },
          { do: "play", music: preludeChords(16, 19), view: "sheet", title: "The next four chords", text: "Down to the C below middle C. That is one octave lower than the start." },
          { do: "press", keys: "F2/5 F3/1", hand: "l", together: true, title: "An octave on the left", text: "Little finger and thumb. Open the hand first, then relax. Too wide? Then play the low key first, and let it go." },
          { do: "play", music: preludeChords(20, 24), view: "sheet", title: "And the strange ones", text: "Look at one hand, then at the other." },
          { do: "play", music: song("prelude"), once: true, bars: [12, 15], title: "Bars 12 to 15", text: "The left hand moves down step by step." },
          { do: "play", music: song("prelude"), once: true, bars: [16, 19], title: "Bars 16 to 19", text: "It arrives at home, one octave lower." },
          { do: "play", music: song("prelude"), once: true, bars: [20, 24], title: "Bars 20 to 24", text: "The chords get stranger. That is the best part." },
          { do: "beat", music: song("prelude"), bars: [12, 24], speed: 0.45, title: "With the beat", text: "45% of full speed." },
          { do: "beat", music: song("prelude"), bars: [1, 24], speed: 0.5, title: "From the start to here", text: "Two thirds of the piece." },
        ],
      },
      {
        id: "prelude-3", title: "Prelude in C, to the end", about: "And then the whole piece", minutes: 27, song: "prelude",
        steps: [
          { do: "play", music: preludeChords(25, 32), view: "sheet", title: "First as chords", text: "All five notes at once, bars 25 to 32." },
          { do: "play", music: song("prelude"), once: true, bars: [25, 28], title: "Bars 25 to 28", text: "The left little finger stays on low G for a long time." },
          { do: "play", music: song("prelude"), once: true, bars: [29, 32], title: "Bars 29 to 32", text: "Nearly home." },
          { do: "say", title: "Low notes for the right hand", text: "F is on the third short line. E hangs under it. D is on the fourth.", sheet: { right: "F3q E3 D3 r" }, names: true, light: ["F3", "E3", "D3"] },
          { do: "play", music: song("prelude"), hands: "r", once: true, bars: [33, 34], view: "sheet", title: "The new pattern, right hand", text: "Up the chord, then back down in small turns. Watch where the thumb lands." },
          { do: "play", music: song("prelude"), once: true, bars: [33, 35], title: "The last three bars", text: "Here the pattern breaks. Go slowly." },
          { do: "beat", music: song("prelude"), bars: [25, 35], speed: 0.45, title: "With the beat", text: "45% of full speed." },
          { do: "beat", music: song("prelude"), speed: 0.55, title: "All 35 bars", text: "Breathe out at every line. If your arm gets tired, stop and rest. You are playing Bach." },
        ],
      },
    ],
  },
  { ...harder, lessons: [...prepared,
    {
      id: "on-your-own", title: "On your own", about: "How to learn any piece from here", minutes: 9,
      steps: [
        { do: "say", title: "You know how it works", text: "Listen. Take four bars. One hand, the other hand, both. Then the next four. Speed comes last." },
        { do: "press", keys: "G2/5 D3/2 B3/1 D3/2 A2/5 E3/2 C4/1 E3/2", hand: "l", title: "A left hand wider than an octave", heed: "Left hand. Let go of the low key, and let the arm carry the thumb up.", text: "Fingers 5, 2, 1, 2. Don't hold the hand stretched. Let go of the low key, and let the arm carry the thumb up." },
        { do: "say", title: "Signs you may still meet", text: "A tiny note is played quickly, just before the next one. The letters tr mean a trill: two neighbors in quick turns. A wavy line beside a chord means to roll it, from the lowest key up." },
        { do: "say", title: "A clef can change", text: "Sometimes a new clef stands in the middle of a line. From there on, the notes count from the new one." },
        { do: "say", title: "One last page, without help", text: "OddKeys doesn't play this one for you, and shows no fingers. Find the key and the rhythm first.", sheet: { ...alone, right: alone.right!.split("|").slice(0, 4).join("|"), left: alone.left!.split("|").slice(0, 4).join("|"), chords: "G|G|Am D7|G" } },
        { do: "say", title: "The second line", text: "Now find the places where the hand moves.", sheet: { ...alone, right: alone.right!.split("|").slice(4).join("|"), left: alone.left!.split("|").slice(4).join("|"), chords: "G|G C|D D7|G" } },
        { do: "play", once: true, help: "lost", music: alone, view: "sheet", title: "Learn it your way", text: "One hand first, or both. Go back as often as you like, from the menu." },
        { do: "beat", music: alone, speed: 0.6, help: "lost", view: "sheet", title: "And now as a piece", text: "60% of full speed. Loud and soft are up to you." },
        { do: "say", title: "Any song you like", text: "Under Songs you can open music files from the internet. Their names end in .mid, .musicxml, or .mxl. OddKeys splits it into parts and waits for you, as it did here." },
        { do: "say", title: "You are all set", text: "The lessons after this one are the other scales. Take one when a song needs it. And come back for the warm-up now and then." },
      ],
    },
  ] },
  { ...technique, title: "The other keys", about: "One now and then, whenever a song needs it. If no song needs one, go from top to bottom.", lessons: technique.lessons.slice(7).filter((one) => !prepared.includes(one)) },
];

export const lessons: Lesson[] = units.flatMap((unit) => unit.lessons);
export const lessonOf = (id: string) => lessons.find((lesson) => lesson.id === id);
export const unitOf = (id: string) => units.find((unit) => unit.lessons.some((lesson) => lesson.id === id))!;
