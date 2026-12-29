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
  id: "sixteenths", title: "Sixteenth notes", about: "Four notes in one beat", minutes: 6,
  steps: [
    { do: "say", title: "Sixteenth notes have two beams", text: "Four of these notes fit in one beat. Count 1 e and a, 2 e and a. Say it like this: one, ee, and, uh.", sheet: { right: "C4q C4e C4 C4s C4 C4 C4 C4q" } },
    { do: "beat", anyKey: true, music: { right: "C4q C4e C4 C4s C4 C4 C4 C4q|C4s C4 C4 C4 C4e C4 C4s C4 C4 C4 C4q", bpm: 46 }, speed: 1, view: "sheet", title: "One, two, or four notes in a beat", text: "Use any one key. The beat stays the same." },
    { do: "play", music: { right: "C4s/1 D4/2 E4/3 F4/4 G4q/5 G4s/5 F4/4 E4/3 D4/2 C4q/1|C4s/1 D4/2 E4/3 D4/2 C4e/1 E4/3 G4s/5 F4/4 E4/3 D4/2 C4q/1" }, view: "sheet", title: "On five keys", text: "Keep your fingers close to the keys, and play lightly. If your arm gets tight, stop, drop your shoulders, and go slower." },
    { do: "beat", music: { right: "C4s/1 D4/2 E4/3 F4/4 G4q/5 G4s/5 F4/4 E4/3 D4/2 C4q/1|C4s/1 D4/2 E4/3 D4/2 C4e/1 E4/3 G4s/5 F4/4 E4/3 D4/2 C4q/1", bpm: 50 }, speed: 0.8, view: "sheet", title: "With the beat", text: "Make all four sixteenths in a beat the same length." },
    { do: "play", music: { right: "E4s/3 F4/4 E4/3 D4/2 C4q/1 G4s/5 F4/4 E4/3 F4/4 G4q/5|G4s/5 F4/4 E4/3 D4/2 E4q/3 D4e/2 E4/3 D4q/2|E4s/3 F4/4 E4/3 D4/2 C4q/1 G4s/5 F4/4 E4/3 F4/4 G4q/5|G4s/5 F4/4 E4/3 D4/2 E4e/3 D4/2 C4h/1", left: "C3+E3+G3w/531|C3+E3+G3h/531 B2+D3+G3/531|C3+E3+G3w/531|B2+D3+G3h/531 C3+E3+G3/531", bpm: 50 }, view: "sheet", title: "A tune over chords", text: "The left hand holds long chords while the right hand plays the quick notes." },
    { do: "beat", music: { right: "E4s/3 F4/4 E4/3 D4/2 C4q/1 G4s/5 F4/4 E4/3 F4/4 G4q/5|G4s/5 F4/4 E4/3 D4/2 E4q/3 D4e/2 E4/3 D4q/2|E4s/3 F4/4 E4/3 D4/2 C4q/1 G4s/5 F4/4 E4/3 F4/4 G4q/5|G4s/5 F4/4 E4/3 D4/2 E4e/3 D4/2 C4h/1", left: "C3+E3+G3w/531|C3+E3+G3h/531 B2+D3+G3/531|C3+E3+G3w/531|B2+D3+G3h/531 C3+E3+G3/531", bpm: 50 }, speed: 0.7, view: "sheet", title: "The tune with the beat", text: "Play it at 70% of full speed. Watch for the eighth notes. They're twice as long as the sixteenths." },
  ],
};
const frereRound: Lesson = {
  id: "frere-round", title: "Frère Jacques, as a round", about: "Both hands play the tune, two bars apart", minutes: 25, song: "frere-round",
  steps: [
    { do: "play", music: song("frere-round"), hands: "l", bars: [3, 10], view: "sheet", title: "The tune in the left hand", text: "You know this tune. Now your left hand plays it, one octave lower." },
    { do: "learn", music: song("frere-round"), parts: [[1, 4], [5, 10]], speeds: [0.5, 0.65], intro: "In a round, one part starts later with the same tune. Here the left hand comes in two bars after the right hand. Near the end, the tune usually goes from C down to G. Here your right hand goes up to G instead, so your hands don't bump into each other." },
  ],
};
const gymnopedie: Lesson = {
  id: "gymnopedie", title: "Gymnopédie No. 1", about: "A slow, soft piece with a left hand that jumps", minutes: 30, song: "gymnopedie",
  steps: [
    { do: "press", keys: "G2/5 B3/4 D4/2 F#4/1", hand: "l", title: "Find the first jump", heed: "Left hand. Look at the chord before you leave the low note.", text: "Play the low G, then the notes of the chord far above it. Look at the chord before your hand leaves the low note." },
    { do: "press", keys: "D2/5 A3/5 C#4/2 F#4/1", hand: "l", title: "Find the second jump", text: "Play low D, then A, C sharp, and F sharp. The left hand goes back and forth between these two jumps all through the beginning." },
    { do: "say", title: "Far above the bass staff", text: "The left hand plays notes this high, too. F sharp sits on top of the second short line above the staff.", sheet: { left: "D4q E4 F#4 r" }, names: true, light: ["F#4"] },
    { do: "say", title: "Two parts in one hand", text: "The note with its stem down is the low note. It lasts 3 beats. The notes with the stem up are the chord. It starts on beat 2 and lasts 2 beats.", sheet: { left: ["D2h.", "rq A3+C#4+F#4h"], time: [3, 4], key: "D" } },
    { do: "pedal", hand: "l", chords: ["B3/4 D4/2 F#4/1", "A3/5 C#4/2 F#4/1", "B3/4 D4/2 F#4/1", "A3/5 C#4/2 F#4/1"], title: "Change the pedal in every bar", text: "Use only your left hand. Play the new chord and hold it. Let the pedal up, then press it again." },
    { do: "say", title: "Both hands need the same key", text: "In bars 9 to 12 both hands need the same F sharp. Play it with the right hand, then lift that finger. The pedal keeps the note sounding, and the key is free for the left hand." },
    { do: "learn", music: song("gymnopedie"), parts: [[1, 4], [5, 12], [13, 16]], speeds: [0.6, 0.85], intro: "Erik Satie wrote this in 1888. Press the pedal once in each bar. It keeps the low note sounding while your hand moves up to the chord. The chord comes on beat 2." },
    { do: "beat", music: song("gymnopedie"), speed: 0.7, once: true, balance: true, view: "sheet", title: "Bring out the tune", text: "Get a little louder toward the high notes, then softer again. Keep the chords much softer than the tune." },
  ],
};
const tuneFirst: Step = { do: "play", music: song("red-river-valley"), hands: "r", view: "sheet", title: "First the tune", text: "This is Red River Valley, in G. Use only your right hand. The tune starts before the 1. Say each chord letter when you get to it." };
const fromLetters: Step = { do: "play", music: song("red-river-valley"), lead: true, view: "sheet", title: "Add the chords", text: "Now add the left hand. Play each chord when you get to its letter. For D, use A, D, and F sharp, as in Amazing Grace." };
/** Written for the last lesson, so that nobody has heard it before. */
const alone = { right: "B4q. A4e G4q B4|D5h B4|C5q. B4e A4q C5|B4h. rq|B4q. A4e G4q B4|D5h G5|F#5q E5 D5 A4|G4w", left: "G2e D3 B3 D3 G2 D3 B3 D3|G2 D3 B3 D3 G2 D3 B3 D3|A2 E3 C4 E3 D3 F#3 C4 F#3|G2 D3 B3 D3 G2h|G2e D3 B3 D3 G2 D3 B3 D3|B2 D3 G3 D3 C3 E3 G3 E3|D3 F#3 A3 F#3 D3 F#3 C4 F#3|G2w", chords: "G|G|Am D7|G|G|G C|D D7|G", key: "G", bpm: 84 };

/** The first line of The First Noel. It walks the C scale, with the fingers of the scale. */
const noel: Music = { right: "rh E4e/3 D4/2|C4q./1 D4e/2 E4/3 F4/1|G4h/2 A4e/3 B4/4|C5q/5 B4/4 A4/3|G4h/2 A4e/3 B4/4|C5q/5 B4/4 A4/3|G4/2 A4/3 B4/4|C5/5 G4/2 F4/1|E4h./3", time: [3, 4], bpm: 90 };
const noelLeft: Music = { left: "rh E3e/3 D3/4|C3q./5 D3e/4 E3/3 F3/2|G3h/1 A3e/3 B3/2|C4q/1 B3/2 A3/3|G3h/1 A3e/3 B3/2|C4q/1 B3/2 A3/3|G3/1 A3/3 B3/2|C4/1 G3/2 F3/3|E3h./4", time: [3, 4], bpm: 90 };
const leftBuns = "E3h/3 D3/4|C3w/5|E3h/3 D3/4|C3w/5|C3q/5 C3 C3 C3|D3/4 D3 D3 D3|E3h/3 D3/4|C3w/5";

export const units: Unit[] = [
  {
    id: "keys", title: "Find your way", about: "Learn the names of all the white keys.",
    lessons: [
      {
        id: "hello", title: "Say hello to the piano", about: "Low notes, high notes, and how to use OddKeys", minutes: 2,
        steps: [
          { do: "say", title: "Use your piano to control OddKeys", text: "You don't need a mouse here. When you see a button above the keys, press any key under it.", button: "Press any key to go on" },
          { do: "ends", end: "low", title: "Press the lowest key", text: "It's the very first key on the left. Notes on the left side sound low." },
          { do: "ends", end: "high", title: "Now the highest one", text: "It's the very last key on the right. Notes on the right side sound high." },
          { do: "ask", title: "Which way do notes get higher?", text: "Press a key on the side you mean.", answers: ["To the left", "To the right"], right: 1, why: "Notes get higher as you go right, and lower as you go left." },
          { do: "say", title: "The lowest key opens the menu", text: "The very first key on the left pauses the lesson while you play. Then you can go back, skip a step, or stop." },
          { do: "say", title: "When you are lost", text: "Open the same menu and choose I'm lost, or click it on the screen. OddKeys then explains the step in another way, with something easier to try first. Use it as often as you like." },
        ],
      },
      {
        id: "black-keys", title: "Groups of two and three", about: "How to find your place on any piano", minutes: 2,
        steps: [
          { do: "say", title: "Look at the black keys", text: "They come in groups of two and three, all the way along the piano. The groups show you where you are. The single one at the far left belongs to a group that is cut off there.", light: ["C#4", "D#4", "F#4", "G#4", "A#4"] },
          { do: "find", group: 2, count: 4, title: "Find groups of two", text: "Press both black keys of a group at the same time. Then find another group and do the same.", help: true },
          { do: "find", group: 3, count: 4, title: "Now groups of three", text: "Press all three black keys of a group at the same time. Do this in four different places.", help: true },
          { do: "find", group: 2, count: 3, title: "Two again, without the lights", text: "Find three different groups of two. Press both keys each time." },
          { do: "ask", title: "How many black keys are in a group?", answers: ["Always two", "Two or three", "Always four"], right: 1, why: "They go two, three, two, three, all the way up the piano." },
        ],
      },
      {
        id: "sit", title: "How to sit at the piano", about: "Your bench, your shoulders, and your arms", minutes: 2,
        steps: [
          { do: "say", picture: "sit", title: "Move the bench", text: "Sit in front of the middle of the keys, on the front half of the bench. Put your feet flat on the floor. Your elbows should be level with the keys, or a little higher. Sit far enough back that your arms can move freely." },
          { do: "say", title: "Relax your shoulders", text: "Lift your shoulders, hold them up for a moment, then let them drop. If your shoulders, jaw, or thumbs feel tight while you play, stop and breathe out. Then let them go loose." },
          { do: "say", title: "Stop if it hurts", text: "If anything hurts, tingles, or goes numb, stop playing for today. If it doesn't go away, or if it comes back, see a doctor." },
          { do: "press", keys: "E4/3 E4/3 E4/3", hand: "r", once: true, title: "Let your arm press the key", heed: "Right middle finger on the lit key. Let the weight of your arm press it down.", text: "Find the lit key, just right of two black keys. Rest your right middle finger on it. Let the weight of your arm press the key down, then gently lift your wrist. Do this three times." },
        ],
      },
      {
        id: "black-tune", title: "A tune on black keys", about: "Your first song, after about 10 minutes", minutes: 4, song: "buns-black",
        steps: [
          { do: "say", picture: "sit", title: "Before you play", text: "Check that you're sitting the way you just learned, with your shoulders down. Then put your right hand on the keys." },
          { do: "say", title: "Fingers have numbers", text: "Your thumb is 1, your pointer finger is 2, your middle finger is 3, and your ring finger is 4. Put fingers 2, 3, and 4 of your right hand on the three lit keys.", light: [{ midi: 66, finger: 2 }, { midi: 68, finger: 3 }, { midi: 70, finger: 4 }] },
          { do: "press", keys: "F#4/2 G#4/3 A#4/4", hand: "r", ask: "The three black keys, from left to right.", title: "Three black keys", text: "Play them from left to right with fingers 2, 3, and 4. You'll hear the name of each key, but you don't need to learn those yet." },
          { do: "press", keys: "A#3/2 G#3/3 F#3/4", hand: "l", ask: "Left hand. The three black keys, from right to left.", title: "The same with your left hand", heed: "Left hand. Finger 2 on the black key farthest to the right.", text: "Put finger 2 on the last of the three keys, farthest to the right. Play from right to left with fingers 2, 3, and 4. Keys marked with a ring are for your left hand." },
          { do: "play", music: song("buns-black"), help: "lit", view: "falling", title: "Hot Cross Buns", text: "Use your right hand again. Start with finger 4, on the key farthest to the right. Each falling block shows the next key, and it waits until you press it." },
          { do: "jam", keys: "F#4 G#4 A#4 C#5 D#5", music: { left: "F#2+C#3w|D#3+A#3|F#2+C#3w|D#3+A#3|F#2+C#3w|D#3+A#3|C#3+G#3|F#2+C#3", bpm: 76 }, title: "Now make up your own tune", text: "You'll hear 4 clicks, and then OddKeys plays along with you. Press any black keys you like, slowly or quickly. They all sound good together." },
        ],
      },
      {
        id: "find-c", title: "Find every C", about: "C is the key you'll look for first", minutes: 3,
        steps: [
          { do: "say", title: "This is C", text: "C is the white key just to the left of any group of two black keys.", light: ["C4"] },
          { do: "press", keys: "C4", once: true, title: "Press middle C", heed: "This one is called middle C.", text: "This C is called middle C, because it's near the middle of the piano." },
          { do: "find", letter: "C", count: 8, title: "Find all 8 of them", text: "There's a C just to the left of every group of two black keys. The very last key on the right is a C, too. For the far ones, move your body sideways instead of stretching your arm.", help: true },
          { do: "find", letter: "C", count: 5, title: "Now without help", text: "Press 5 different Cs, anywhere on the piano. Look for the groups of two black keys first." },
          { do: "press", keys: "C4", dark: true, title: "Find middle C again", text: "On a piano with 88 keys, it's the fourth C from the left. If you get stuck, the key lights up." },
        ],
      },
      {
        id: "cde", title: "C, D, and E", about: "The white keys around two black keys", minutes: 4,
        steps: [
          { do: "press", keys: "C4 D4 E4", title: "Three white keys", heed: "C is left of the two black keys, D is between them, and E is right.", text: "Use any finger for now. C is left of the two black keys, D is between them, and E is right of them." },
          { do: "press", keys: "E4 D4 C4 D4 E4 C4", title: "Back and forth", text: "Say each letter out loud as you play it. That helps you remember the names." },
          { do: "find", letter: "D", count: 4, title: "Find 4 Ds", text: "D is between the two black keys." },
          { do: "find", letter: "E", count: 4, title: "Find 4 Es", text: "E is just to the right of the two black keys." },
          { do: "letters", pool: "C D E", count: 9, title: "Press the letter", text: "You can press it anywhere on the piano." },
        ],
      },
      {
        id: "fgab", title: "F, G, A, and B", about: "The white keys around three black keys", minutes: 6,
        steps: [
          { do: "press", keys: "F4 G4 A4 B4", title: "Four white keys", heed: "F is left of the three black keys, and B is right of them.", text: "You can still use any finger. F is just left of the three black keys, and B is just right of them. G and A are in between." },
          { do: "press", keys: "B4 A4 G4 F4 G4 A4 B4", title: "Down and up again", text: "Say each letter out loud as you play it. After G, the letters start again from A." },
          { do: "find", letter: "F", count: 4, title: "Find 4 Fs", text: "F is just to the left of the three black keys." },
          { do: "find", letter: "B", count: 4, title: "Find 4 Bs", text: "B is just to the right of the three black keys." },
          { do: "find", letter: "G", count: 4, title: "Find 4 Gs", text: "G is between the first and second of the three black keys." },
          { do: "find", letter: "A", count: 4, title: "Find 4 As", text: "A is between the second and third of the three black keys." },
          { do: "letters", pool: "F G A B", count: 10, title: "Press the letter", text: "You can press it anywhere on the piano." },
        ],
      },
      {
        id: "all-letters", title: "All seven letters", about: "Every white key, from A to G", minutes: 5,
        steps: [
          { do: "press", keys: "C4 D4 E4 F4 G4 A4 B4 C5", title: "From C to the next C", heed: "The distance from one C to the next is called an octave.", text: "One finger is enough for now. You'll learn which finger to use in the next part. The distance from one C to the next is called an octave." },
          { do: "ask", title: "Which letter comes after G?", answers: ["H", "A", "C"], right: 1, why: "The white keys use only seven letters, A to G. After G, they start again with A." },
          { do: "letters", pool: "C D E F G A B", count: 14, title: "Now all seven letters", text: "Look for the right group of black keys first. Then find the letter next to them." },
        ],
      },
    ],
  },
  {
    id: "right-hand", title: "Your hands", about: "Use all five fingers, keep a steady beat, and play your first songs.",
    lessons: [
      {
        id: "loose-hand", title: "A loose hand", about: "How to keep your hands relaxed", minutes: 3,
        steps: [
          { do: "say", picture: "curve", title: "Let one arm hang down", text: "Let one arm hang at your side and look at your hand. Your fingers curve a little without any effort. Keep that shape when you put your hand on the keys. Keep your nails short, so your fingertips can touch the keys." },
          { do: "say", title: "Is your arm relaxed?", text: "Rest your right forearm on your left hand. Then quickly take the left hand away. If your arm drops right away, it was relaxed. If it stays up, it was tense, so try again." },
          { do: "say", title: "Make an O with your fingers", text: "Touch your thumb to each fingertip, one after the other. Keep the end of each finger rounded, so its last joint doesn't bend inward." },
          { do: "press", keys: "E4/3 E4/3 E4/3", hand: "r", once: true, title: "How lightly can you hold a key?", heed: "Right middle finger on E. Hold it down with as little force as you can.", text: "Put your right middle finger on E, two white keys to the right of middle C. Press the key and hold it down. Then relax until it almost comes back up. You don't need more force than that. Do this three times." },
          { do: "press", keys: "C4/1 D4/2 C4/1 D4/2", hand: "r", once: true, title: "Play with the side of your thumb", heed: "Right thumb on middle C. Play with its side, next to the nail.", text: "Put your right thumb on middle C and your pointer finger on D. Play them in turn, two times each. The side of your thumb, next to the nail, touches the key. Keep your thumb loose." },
        ],
      },
      {
        id: "fingers", title: "Five fingers on five keys", about: "Each finger gets its own key", minutes: 6,
        steps: [
          { do: "say", picture: "fingers", title: "Your thumb is 1", text: "The next fingers are 2, 3, and 4, and your little finger is 5. Curve your hand as if you were holding an orange. Keep your wrist loose and about level with your hand.", light: [{ midi: 60, finger: 1 }, { midi: 62, finger: 2 }, { midi: 64, finger: 3 }, { midi: 65, finger: 4 }, { midi: 67, finger: 5 }] },
          { do: "press", keys: C, hand: "r", title: "Thumb on middle C", heed: "Right thumb on middle C, and one finger on each key.", text: "Use your right hand, and rest your left hand in your lap. Put one finger on each key: C, D, E, F, and G. OddKeys can't see which finger you use, so check that yourself." },
          { do: "press", keys: "G4/5 F4/4 E4/3 D4/2 C4/1", hand: "r", title: "And back down", text: "While one finger plays, rest the others lightly on their keys. You don't need to lift them high." },
          { do: "press", keys: "C4/1 E4/3 D4/2 F4/4 E4/3 G4/5 F4/4 D4/2 C4/1", hand: "r", title: "Mix up the keys", text: "Fingers 4 and 5 often feel weak at first. Don't press harder with them. Let your hand move a little toward the finger that plays." },
          { do: "press", keys: "C4/1 G4/5 D4/2 E4/3 F4/4 C4/1", hand: "r", dark: true, title: "From memory", text: "Play C, G, D, E, F, C. The keys light up only if you wait." },
        ],
      },
      {
        id: "first-ear", title: "Use your ears", about: "Is the next note higher or lower?", minutes: 6,
        steps: [
          { do: "ask", title: "Did it go up or down?", text: "You'll hear two notes. Hum them both, then choose.", answers: ["Down", "Up"], right: 1, why: "The second note was higher, so it's farther to the right on the piano.", play: { right: "C4h C5h" }, other: { right: 0, why: "The second note was lower, so it's farther to the left on the piano.", play: { right: "C5h C4h" } } },
          { do: "ask", title: "What about these two?", text: "Listen to both notes, then choose.", answers: ["Down", "Up"], right: 0, why: "The second note was lower, so it's farther to the left on the piano.", play: { right: "G4h C4h" }, other: { right: 1, why: "The second note was higher, so it's farther to the right on the piano.", play: { right: "C4h G4h" } } },
          { do: "ask", title: "Two notes close together", text: "Listen to both notes, then choose.", answers: ["Down", "Up"], right: 1, why: "The notes were close together, but the second one was higher.", play: { right: "C4h D4h" }, other: { right: 0, why: "The notes were close together, but the second one was lower.", play: { right: "D4h C4h" } } },
          { do: "echo", lit: true, phrases: ["C4 G4", "G4 C4", "C4 C4 G4"], title: "Only C and G", text: "Put your right thumb on middle C and your little finger on G. Listen and watch the lights, then play the same notes." },
          { do: "echo", lit: true, phrases: ["C4 D4", "C4 E4", "E4 C4"], title: "Now C, D, and E", text: "Listen for how far the second note moves. It goes to the next white key, or it leaves one key out." },
          { do: "echo", lit: true, phrases: ["C4 D4 E4", "E4 D4 C4"], title: "Three notes", text: "The first three notes go up, and the next three go down. Play each group after you hear it." },
          { do: "say", title: "You'll press some wrong keys", text: "That's normal. Try a key, and listen for whether the note you want is higher or lower. With practice, you'll need fewer tries." },
        ],
      },
      {
        id: "steps-skips", title: "Steps and skips", about: "Two ways a tune can move", minutes: 7,
        steps: [
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/4 G4/5", hand: "r", title: "These are steps", heed: "These are steps. Each one goes to the next white key.", text: "A step goes from one white key to the very next one." },
          { do: "press", keys: "C4/1 E4/3 G4/5 E4/3 C4/1", hand: "r", title: "These are skips", heed: "These are skips. Each one leaves out a white key.", text: "A skip leaves out one white key." },
          { do: "ask", title: "Step or skip?", text: "Listen to both notes, then choose.", answers: ["A step", "A skip"], right: 1, why: "It went from C to E and left out D.", play: { right: "C4h E4h" } },
          { do: "ask", title: "And this one?", text: "Listen to both notes, then choose.", answers: ["A step", "A skip"], right: 0, why: "F and G are next to each other, so that's a step.", play: { right: "F4h G4h" } },
          { do: "ask", title: "Try one more", text: "Listen to both notes, then choose.", answers: ["A step", "A skip"], right: 1, why: "It went from E to G and left out F.", play: { right: "E4h G4h" } },
          { do: "press", keys: "C4/1 D4/2 E4/3 G4/5 E4/3 C4/1", hand: "r", title: "Steps and skips together", text: "Go up with two steps and a skip. Then come back down with skips." },
        ],
      },
      {
        id: "beat", title: "The beat", about: "Count to four while you play", minutes: 4,
        steps: [
          { do: "say", title: "Music has a steady beat", text: "You can tap your foot to it. We count it in fours: 1, 2, 3, 4. Here, four beats make one bar." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4q C4 C4 C4|C4 C4 C4 C4", bpm: 70 }, title: "One key on each beat", text: "You can use any key. First you'll hear 4 clicks. Then press once each time a block reaches the keys." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4q C4 rh|C4q C4 rh|C4q C4 C4 C4|C4q C4 rh", bpm: 70 }, title: "Keep counting when nothing plays", text: "Count 1, 2, 3, 4 out loud the whole time. Press a key only when a block reaches the keys." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4h C4|C4 C4|C4w|C4w", bpm: 70 }, title: "Longer notes", heed: "Longer notes. Hold each key for as long as its block.", text: "A long block means a long note, so hold the key down. For 2 beats, press on 1 and let go on 3. For 4 beats, press on 1 and let go on the next 1." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4q C4 C4h|C4q C4 C4h|C4w|C4q C4 C4h", bpm: 75 }, title: "Short and long notes", text: "Most bars here go short, short, long. Bar 3 is one note that lasts all 4 beats. Keep counting to 4." },
        ],
      },
      {
        id: "hot-cross-buns", title: "Your first song on white keys", about: "Hot Cross Buns on E, D, and C", minutes: 8, song: "hot-cross-buns",
        steps: [
          { do: "listen", view: "falling", music: song("hot-cross-buns"), title: "Hot Cross Buns", text: "You played this song on the black keys. Now you'll play it on E, D, and C." },
          { do: "play", music: song("hot-cross-buns"), help: "lit", view: "falling", title: "Play it at your own speed", text: "The song starts on E. Take as much time as you need. OddKeys waits for you to press each key." },
          { do: "play", music: song("hot-cross-buns"), help: "stuck", view: "falling", title: "Play it without the lights", text: "Watch the falling blocks to see which key comes next. If you get stuck, the key lights up." },
          { do: "beat", music: song("hot-cross-buns"), view: "falling", speed: 0.7, title: "With the beat", text: "You'll hear 4 clicks before you start. If you miss a note, keep going." },
          { do: "say", title: "How to learn a song", text: "You can learn every song this way. Listen to it first, play it slowly, then play it with the beat." },
          { do: "say", title: "How much to practice", text: "Playing for 10 to 15 minutes on most days helps more than one long session. Take a break before you get tired. You can add more time little by little." },
        ],
      },
      {
        id: "joined", title: "Join one note to the next", about: "How to play without gaps", minutes: 5,
        steps: [
          { do: "ask", title: "Which one was joined?", text: "You'll hear the same three notes two times. Which time were there no gaps between them?", answers: ["The first one", "The second one"], right: 0, why: "The first one had no gaps. Each note lasted until the next one began.", play: { right: "C4q D4 E4 r|C4e r D4 r E4 r rq", bpm: 90 }, other: { right: 1, why: "The second one had no gaps. Each note lasted until the next one began.", play: { right: "C4e r D4 r E4 r rq|C4q D4 E4 r", bpm: 90 } } },
          { do: "say", title: "Joined notes are called legato", text: "Keep one key down until the next note sounds. It's like walking, where one foot stays on the ground until the other one lands." },
          { do: "touch", how: "joined", keys: "C4/1 D4/2 C4/1 D4/2", title: "Join two keys", text: "Put your right thumb on middle C and finger 2 on D. Hold the first key until the second one is down. Then let go of the first." },
          { do: "touch", how: "joined", keys: C, title: "Join five keys", text: "Hold each key until the next one is down." },
          { do: "touch", how: "joined", keys: "G4/5 F4/4 E4/3 D4/2 C4/1", title: "Joined notes on the way down", text: "Keep each key down until the next note sounds." },
          { do: "press", keys: "C4/1 C4/1 C4/1 C4/1", hand: "r", once: true, title: "The same key again", heed: "Let the key come up, then press it again.", text: "Let the key come up, then press it again. Keep your finger touching it. You'll hear a tiny gap, because you can't join a key to itself." },
        ],
      },
      {
        id: "mary", title: "Mary Had a Little Lamb", about: "A song with four keys", minutes: 8, song: "mary",
        steps: [
          { do: "listen", view: "falling", music: song("mary"), title: "Mary Had a Little Lamb", text: "You may know this song. Listen for the high G in the middle." },
          { do: "play", music: song("mary"), bars: [1, 4], help: "lit", view: "falling", title: "The first half", text: "The lights show you each key." },
          { do: "play", music: song("mary"), bars: [5, 8], help: "lit", view: "falling", title: "The second half", text: "It starts like the first half." },
          { do: "play", music: song("mary"), view: "falling", title: "The whole song", text: "Try to feel where the next key is before you look down." },
          { do: "beat", music: song("mary"), view: "falling", speed: 0.7, title: "With the beat", text: "Play it at 70% of full speed." },
          { do: "beat", music: song("mary"), view: "falling", speed: 0.9, title: "With the beat again", text: "This time it's 90% of full speed." },
        ],
      },
      {
        id: "by-touch", title: "Find keys without looking", about: "Use the black keys to feel where you are", minutes: 5,
        steps: [
          { do: "say", title: "It's fine to look down", text: "Everyone looks at their hands sometimes. But when you can find the keys by touch, you can keep your eyes on the music." },
          { do: "say", title: "Black keys have names, too", heed: "Black keys have names, too. Sharp means the very next key to the right. The black key just right of C is C sharp. The one just right of D is D sharp.", text: "Sharp means the very next key to the right. Its sign is ♯. The black key just right of C is C sharp. The one just right of D is D sharp.", light: ["C#4", "D#4"] },
          { do: "press", keys: "C#4/2 D#4/3 D4/2", hand: "r", title: "Feel the group of two", heed: "Press the two black keys with fingers 2 and 3. Then play D with finger 2.", text: "Look at your hand for this one. Press the two black keys with fingers 2 and 3. Then move finger 2 to D, the white key between them." },
          { do: "press", keys: "D4/2 C4/1 E4/3 D4/2", hand: "r", dark: true, title: "Now look up", heed: "Finger 2 on D. Now look up at the screen and play.", text: "Put finger 2 on D. Your thumb is then on C, and finger 3 is on E. Look up at the screen and play D, C, E, D." },
          { do: "press", keys: "C4/1 G4/5 E4/3 C4/1 F4/4 D4/2", hand: "r", dark: true, title: "Keep your hand in place", heed: "Look up at the screen. Keep one finger on each key.", text: "Keep one finger on each key from C to G. Play C, G, E, C, F, D without looking down." },
          { do: "play", music: song("mary"), bars: [1, 4], view: "falling", title: "Play Mary without looking down", text: "Keep your eyes on the screen. Each finger stays on its own key for the whole tune." },
        ],
      },
      {
        id: "left-five", title: "Five fingers on the left hand", about: "Your left thumb is 1, too", minutes: 6,
        steps: [
          { do: "say", title: "Finger numbers on your left hand", text: "Your left thumb is also 1, and your little finger is 5. But now your little finger is on the left, so finger 5 plays the lowest key.", light: [{ midi: 48, finger: 5, hand: "l" }, { midi: 50, finger: 4, hand: "l" }, { midi: 52, finger: 3, hand: "l" }, { midi: 53, finger: 2, hand: "l" }, { midi: 55, finger: 1, hand: "l" }] },
          { do: "press", keys: "C3/5 D3/4 E3/3", hand: "l", title: "Little finger on C", heed: "Left hand. Little finger on the next C to the left of middle C.", text: "Rest your right hand in your lap. Find middle C, then go left to the next C. Put your left little finger on it. Keys marked with a ring are for your left hand." },
          { do: "press", keys: "C3/5 D3/4 E3/3 F3/2 G3/1", hand: "l", title: "All five fingers", text: "Play from your little finger up to your thumb." },
          { do: "press", keys: "G3/1 F3/2 E3/3 D3/4 C3/5", hand: "l", title: "And back down", text: "Play from your thumb down to your little finger." },
          { do: "press", keys: "C3/5 E3/3 G3/1 F3/2 D3/4 E3/3 C3/5", hand: "l", title: "Mix up the keys", text: "Your left hand may be slower than your right. That's normal." },
          { do: "play", music: { left: "C3q/5 D3/4 E3h/3|F3q/2 E3/3 D3h/4|E3q/3 F3/2 G3h/1|F3q/2 D3/4 C3h/5" }, help: "lit", view: "falling", title: "A small tune for the left hand", text: "This tune uses all five fingers. OddKeys waits for you to press each key." },
        ],
      },
      {
        id: "reach", title: "Which finger, and when to move", about: "How to reach A, B, and the other keys", minutes: 7,
        steps: [
          { do: "say", title: "Where your hand is now", text: "Put your right thumb on middle C, with one finger on each white key up to G. You can't reach A and B from here. To play them, you have to move your hand.", light: [{ midi: 60, finger: 1 }, { midi: 62, finger: 2 }, { midi: 64, finger: 3 }, { midi: 65, finger: 4 }, { midi: 67, finger: 5 }] },
          { do: "say", title: "Put your thumb on G", text: "G is between the first and second of the three black keys. Put your thumb there. Your other fingers go on the next white keys: A, B, C, and D.", light: [{ midi: 67, finger: 1 }, { midi: 69, finger: 2 }, { midi: 71, finger: 3 }, { midi: 72, finger: 4 }, { midi: 74, finger: 5 }] },
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/4 D5/5", hand: "r", title: "Play up from G", heed: "Right thumb on G, and one finger on each key.", text: "Put your right thumb on G, with one finger on each white key after it. Then play the five keys from left to right." },
          { do: "press", keys: "D5/5 C5/4 B4/3 A4/2 G4/1", hand: "r", title: "And back down", text: "Keep your hand where it is. Play the same five keys from right to left." },
          { do: "press", keys: "C4/1 D4/2 E4/3 G4/1 A4/2 B4/3", hand: "r", title: "Move from C to G", heed: "Thumb on C. After E, lift your hand and put your thumb on G.", text: "Play C, D, E. Then lift your whole hand, put your thumb on G, and play G, A, B. Take as long as you need, and don't stretch." },
          { do: "press", keys: "G4/1 A4/2 B4/3 C4/1 D4/2 E4/3", hand: "r", title: "Move back to C", heed: "Thumb on G. After B, move your thumb back to C.", text: "Play G, A, B. Look at C before you move, then put your thumb on it. Let your elbow move along with your hand." },
          { do: "play", music: { right: "C4q/1 D4/2 E4h/3|G4q/1 A4/2 B4h/3|C5q/4 B4/3 G4h/1|E4q/3 D4/2 C4h/1" }, help: "lit", view: "falling", title: "Move your hand during a tune", text: "After the first long note, move your thumb to G. After the long G, move it back to C. OddKeys waits while you move." },
          { do: "say", title: "Any finger can play any key", text: "It depends on where your hand is. The numbers belong to your fingers, so your thumb is always 1 and your little finger is always 5. If anything hurts, stop." },
        ],
      },
      {
        id: "left-buns", title: "Hot Cross Buns with the left hand", about: "A song you know, with your other hand", minutes: 6,
        steps: [
          { do: "press", keys: "E3/3 D3/4 C3/5", hand: "l", title: "Three keys", heed: "Left hand. Little finger on C, middle finger on E.", text: "Put your left little finger on the next C to the left of middle C. Your middle finger is then on E, where the song starts." },
          { do: "play", music: { left: leftBuns }, bars: [1, 4], view: "falling", title: "The first half", text: "Your left hand plays the tune this time." },
          { do: "play", music: { left: leftBuns }, view: "falling", title: "The whole song", text: "Take your time. OddKeys waits for you to press each key." },
          { do: "beat", music: { left: leftBuns, bpm: 100 }, view: "falling", speed: 0.7, title: "With the beat", text: "Play it at 70% of full speed." },
          { do: "beat", music: { left: leftBuns, bpm: 100 }, view: "falling", speed: 0.85, title: "With the beat again", text: "This time it's 85% of full speed." },
        ],
      },
      {
        id: "buns-on-g", title: "The same tune on other keys", about: "Hot Cross Buns, starting from G and D", minutes: 6,
        steps: [
          { do: "press", keys: "G4/1 A4/2 B4/3", hand: "r", title: "Thumb on G", heed: "Right hand again. Put your thumb on the G above middle C.", text: "Use your right hand again. The same three fingers now play G, A, and B. You'll find these keys next to the three black ones." },
          { do: "play", music: { right: "B4h/3 A4/2|G4w/1|B4h/3 A4/2|G4w/1|G4q/1 G4 G4 G4|A4/2 A4 A4 A4|B4h/3 A4/2|G4w/1" }, help: "lit", view: "falling", title: "Hot Cross Buns on G", text: "It's the same tune, but higher. You can start it on other keys if the distances between the notes stay the same." },
          { do: "press", keys: "D4/1 E4/2 F#4/3", hand: "r", title: "Thumb on D", heed: "Right thumb on D, next to middle C. Finger 3 goes on F sharp.", text: "From D, the tune needs a black key to sound the same. It's F sharp, just right of F. Slide your whole hand forward, closer to the black keys, so finger 3 doesn't have to stretch." },
          { do: "play", music: { right: "F#4h/3 E4/2|D4w/1|F#4h/3 E4/2|D4w/1" }, help: "lit", view: "falling", title: "Hot Cross Buns on D", text: "Play only the first half this time." },
          { do: "say", title: "How to move your hand", text: "Look at the key where your thumb will go. Then move your whole arm sideways, so your fingers don't have to stretch." },
        ],
      },
      {
        id: "loud-soft", title: "Soft and loud", about: "How to change how loud you play", minutes: 4,
        steps: [
          { do: "say", title: "Why it is called a piano", text: "Its full name is pianoforte, which is Italian for soft and loud. A key that goes down faster sounds louder. Pressing harder after the note has started changes nothing, so you can relax your hand." },
          { do: "force", pattern: "p p f f p f", title: "Soft, then loud", text: "You can use any key. Press it slowly for a soft note and faster for a loud one. The line on the screen shows how loud it was." },
          { do: "force", pattern: "p m f m p", title: "Soft, medium, loud", text: "Go from soft to loud, then back to soft." },
          { do: "beat", view: "falling", help: "lit", speed: 0.8, music: { right: "C4q/1 D4 E4 C4|C4 D4 E4 C4|C4q D4 E4 C4|C4 D4 E4 C4", bpm: 80, dynamics: "f|p|f|p" }, title: "Loud, then soft", heed: "Loud, then soft. Four loud, then four soft, two times.", text: "Play four notes loudly, then the same four notes softly, like an echo. Then do it all again." },
        ],
      },
      {
        id: "ode-first", title: "Ode to Joy", about: "A tune by Beethoven for five fingers", minutes: 11, song: "ode-first",
        steps: [
          { do: "listen", view: "falling", music: song("ode-first"), title: "Ode to Joy", text: "Beethoven wrote this tune for his Ninth Symphony. It moves almost only in steps. The timing of a few notes is simpler here, and you'll learn the real version later." },
          { do: "play", music: song("ode-first"), bars: [1, 4], help: "lit", view: "falling", title: "The first half", text: "Put your right thumb back on middle C. You'll use all five fingers, and finger 3 starts on E." },
          { do: "play", music: song("ode-first"), bars: [5, 8], help: "lit", view: "falling", title: "The second half", text: "It's the same as the first half until the end. Only the last notes are different." },
          { do: "play", music: song("ode-first"), view: "falling", title: "The whole tune", text: "Play slowly and evenly. You don't need to go fast yet." },
          { do: "beat", music: song("ode-first"), view: "falling", speed: 0.7, title: "With the beat", text: "Play it at 70% of full speed." },
          { do: "beat", music: song("ode-first"), view: "falling", speed: 0.85, title: "With the beat again", text: "This time it's 85% of full speed." },
        ],
      },
      {
        id: "start-anywhere", title: "Start anywhere", about: "How to practice a song", minutes: 7,
        steps: [
          { do: "say", title: "Don't always start at the beginning", text: "If you always start at bar 1, the beginning gets much more practice than the rest. Start with the bars that are hard for you." },
          { do: "play", music: song("ode-first"), bars: [3, 4], view: "falling", title: "Start in the middle", text: "Play two bars from the middle of Ode to Joy." },
          { do: "play", music: song("ode-first"), bars: [7, 8], view: "falling", title: "Now the end", text: "Play only the last two bars." },
          { do: "say", title: "Practicing and performing", text: "When you practice, stop at a mistake and play that part slowly until it's right. When you perform, keep going even if you make a mistake. Decide which one you're doing before you start." },
          { do: "beat", music: { right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|E4/3 D4/2 D4h|E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|D4/2 C4/1 C4h", bpm: 110, dynamics: "p|p|p|p|f|f|f|f" }, speed: 0.6, view: "falling", title: "Now perform it", heed: "Now perform it. The first half soft, the second half loud.", text: "Play it at 60% of full speed. Play the first half softly and the second half loudly. If you play a wrong note, keep going." },
        ],
      },
      {
        id: "touch", title: "Joined or short", about: "Two ways to play, called legato and staccato", minutes: 7,
        steps: [
          { do: "touch", how: "joined", keys: C, title: "Joined notes again", text: "Hold each key until the next one is down." },
          { do: "touch", how: "joined", keys: "G4/5 F4/4 E4/3 D4/2 C4/1", title: "Joined notes on the way down", text: "Keep each key down until the next note sounds." },
          { do: "touch", how: "joined", hand: "l", keys: "C3/5 D3/4 E3/3 F3/2 G3/1", title: "Joined notes with the left hand", text: "Put your left little finger on the next C to the left of middle C. Hold each key until the next one is down." },
          { do: "ask", title: "Which one was short?", text: "You'll hear the same three notes two times. Which time were there gaps between them?", answers: ["The first one", "The second one"], right: 1, why: "The second one was short. Each note stopped before the next one began.", play: { right: "C4q D4 E4 r|C4e r D4 r E4 r rq", bpm: 90 }, other: { right: 0, why: "The first one was short. Each note stopped before the next one began.", play: { right: "C4e r D4 r E4 r rq|C4q D4 E4 r", bpm: 90 } } },
          { do: "touch", how: "short", keys: C, title: "Short notes are called staccato", text: "Use your right hand again. Press each key, then let it come up right away." },
          { do: "touch", how: "short", keys: "C4/1 E4/3 G4/5 E4/3 C4/1", title: "Short notes with skips", text: "Play these lightly. Keep your wrist loose, and let your forearm move a little with each note." },
          { do: "play", music: { right: "E4h/3 D4/2|C4w/1|E4q/3 r D4/2 r|C4q/1 r rh" }, view: "falling", title: "One tune, two ways", text: "Play the first half joined and calm. Then play the same notes short and light. Listen to how different it sounds." },
        ],
      },
      {
        id: "by-ear", title: "Play by ear", about: "Find a tune by listening", minutes: 7,
        steps: [
          { do: "ask", title: "Up or down?", text: "You'll hear three notes.", answers: ["Down", "Up"], right: 0, why: "The notes went lower, to the left.", play: { right: "G4q E4 C4h" }, other: { right: 1, why: "The notes went higher, to the right.", play: { right: "C4q E4 G4h" } } },
          { do: "ask", title: "Same or different?", text: "You'll hear two short tunes. Listen for a note that changes.", answers: ["The same", "Different"], right: 1, why: "The last note was higher the second time.", play: { right: "C4q D4 E4 r|C4q D4 G4 r" }, other: { right: 0, why: "You heard C, D, E both times.", play: { right: "C4q D4 E4 r|C4q D4 E4 r" } } },
          { do: "echo", lit: true, phrases: ["C4 D4", "C4 G4", "E4 C4"], title: "Two notes to warm up", text: "Put your right thumb on middle C, with one finger on each key. You'll only need these five keys." },
          { do: "echo", lit: true, phrases: ["C4 D4 C4", "C4 E4 G4", "G4 E4 C4"], title: "Three notes", text: "Listen for steps and skips. The keys light up the first time." },
          { do: "echo", lit: true, phrases: ["C4 D4 E4 F4", "G4 F4 E4 C4"], title: "Four notes", text: "Most of these notes move by step to the next key." },
          { do: "say", title: "Try this after the lesson", text: "Think of a song you know and find its first few notes on the piano. You can start on any key. You'll press some wrong ones, and that's fine." },
        ],
      },
      {
        id: "your-answer", title: "Your first melody", about: "Make up an ending for a tune", minutes: 3,
        steps: [
          { do: "echo", lit: true, once: true, phrases: ["C4 D4 E4", "G4 E4 D4", "C4 D4 E4 G4 E4 D4"], title: "The question", text: "You'll hear the tune in two halves, then all of it. It ends on D, so it sounds unfinished, like a question." },
          { do: "listen", view: "falling", music: { right: "C4q/1 D4 E4 G4|E4h/3 D4/2|E4q/3 F4 E4 D4|C4w/1", bpm: 80 }, title: "One possible answer", text: "Now the tune has a second half that ends on C. That makes it sound finished, like an answer." },
          { do: "jam", keys: "C4 D4 E4 F4 G4", music: { left: "C3+E3+G3w|C3+E3+G3|B2+D3+G3|B2+D3+G3|C3+E3+G3|C3+E3+G3|B2+D3+G3|C3+E3+G3", bpm: 84 }, title: "Make up your own answer", text: "Play any keys from C to G. Leave gaps, repeat the parts you like, and end on C." },
          { do: "jam", keys: "C4 D4 E4 F4 G4", music: { left: "C3+E3+G3w|C3+E3+G3|B2+D3+G3|B2+D3+G3|C3+E3+G3|C3+E3+G3|B2+D3+G3|C3+E3+G3", bpm: 84 }, title: "Keep the part you like best", text: "Find your favorite part again and play it three times. Change one note if you like. Making up music like this is called composing." },
        ],
      },
    ],
  },
  reading,
  leftHand,
  bothHands,
  {
    id: "rhythm", title: "Rhythm", about: "Play shorter notes, notes with a dot, and a few new keys.",
    lessons: [
      {
        id: "past-five", title: "A and B", about: "Two new notes above G", minutes: 5,
        steps: [
          { do: "notes", pool: "E4 F4 G4", count: 4, once: true, title: "First, some you know", text: "These are E, F, and G." },
          { do: "press", keys: "G4/1 A4/2 B4/3", hand: "r", title: "Move the thumb to G", heed: "Right hand. Move your thumb from C up to G.", text: "Move your arm to the right, and your hand goes with it. Fingers 1, 2, and 3 play G, A, and B." },
          { do: "say", title: "A, right above the G line", text: "A sits in the second space, one step above G.", sheet: { right: "G4h A4" }, names: true, light: ["A4"] },
          { do: "notes", pool: "G4 A4", count: 8, times: 4, title: "G or A?", text: "G is on the G line. A is in the space just above it." },
          { do: "say", title: "B, on the middle line", text: "B has two lines above it and two below. It's one step above A.", sheet: { right: "A4h B4" }, names: true, light: ["B4"] },
          { do: "notes", pool: "A4 B4", count: 8, times: 4, title: "A or B?", text: "B is on the middle line. A is in the space just below it." },
          { do: "play", music: { right: "G4q/1 A4/2 B4/3 B4|B4/3 A4/2 G4/1 G4" }, help: "lit", names: true, view: "sheet", title: "G, A, and B, with letters", text: "Keep your thumb on G." },
          { do: "notes", pool: "G4 A4 B4", count: 9, times: 3, title: "All three mixed", text: "If you're not sure, count the steps from the G line or the middle line." },
        ],
      },
      {
        id: "high-c", title: "High C and D", about: "The top of your new five keys", minutes: 5,
        steps: [
          { do: "notes", pool: "G4 A4 B4", count: 5, once: true, title: "First, G, A, and B", text: "The three notes come in a mixed order." },
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/4 D5/5", hand: "r", title: "Five keys from G", heed: "Right thumb on G, and one finger on each key.", text: "Put your right thumb on G. Finger 4 plays C, and finger 5 plays D." },
          { do: "say", title: "C, in the third space", text: "This C is one step above the middle line. It's the next C up from middle C.", sheet: { right: "B4h C5" }, names: true, light: ["C5"] },
          { do: "notes", pool: "B4 C5", count: 8, times: 4, title: "B or C?", text: "B is on the middle line. C is in the space just above it." },
          { do: "say", title: "D, on the fourth line", text: "D is one step above C.", sheet: { right: "C5h D5" }, names: true, light: ["D5"] },
          { do: "notes", pool: "C5 D5", count: 8, times: 4, title: "C or D?", text: "C is in the third space. D is on the fourth line." },
          { do: "notes", pool: "G4 A4 B4 C5 D5", count: 15, times: 3, title: "All five notes", text: "Remember that G is on the G line and C is in the third space." },
          { do: "lines", pool: "G4 A4 B4 C5 D5", moves: "steps", count: 3, title: "Four notes in a row", text: "Keep your thumb on G. Each finger plays one of the five notes." },
        ],
      },
      {
        id: "lightly-row", title: "Lightly Row", about: "Your right hand in a new place", minutes: 15, song: "lightly-row",
        steps: [
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/4 D5/5", hand: "r", title: "Thumb on G", heed: "Right thumb on G, and one finger on each key.", text: "Use your right hand. Move your thumb from C up to G, and put one finger on each key." },
          { do: "lines", pool: "G4 A4 B4 C5 D5", moves: "mixed", count: 3, title: "Steps and skips from G", text: "The song uses steps and skips like these." },
          { do: "learn", music: song("lightly-row"), speeds: [0.6, 0.8], intro: "Your right thumb stays on G. The highest note is D, on the fourth line." },
        ],
      },
      {
        id: "eighths", title: "Eighth notes", about: "Two notes in every beat", minutes: 7,
        steps: [
          { do: "say", title: "Two notes in one beat", text: "An eighth note lasts half a beat, so two of them fit in one beat. The thick line that joins them is called a beam. Count 1 and 2 and 3 and 4 and.", sheet: { right: "C4e C4 C4 C4 C4 C4 C4 C4|C4q C4 C4h" }, play: { right: "C4e C4 C4 C4 C4 C4 C4 C4|C4q C4 C4h", bpm: 60 } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4 C4|C4e C4 C4 C4 C4 C4 C4 C4|C4q C4 C4 C4|C4e C4 C4 C4 C4q C4", bpm: 60 }, view: "sheet", title: "Quarters, then eighths", text: "Use any one key. The beat keeps the same speed." },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4e C4 C4q C4|C4q C4 C4e C4 C4q|C4e C4 C4q C4e C4 C4q|C4q C4e C4 C4h", bpm: 60 }, view: "sheet", title: "Quarters and eighths mixed", text: "Count the first bar like this: 1, 2 and, 3, 4. Count the other bars the same way." },
          { do: "play", music: { right: "C4q/1 D4e/2 D4 E4q/3 E4|E4e/3 D4/2 C4/1 D4/2 E4q/3 C4/1" }, view: "sheet", title: "On three keys", text: "Play it without the beat first." },
          { do: "beat", music: { right: "C4q/1 D4e/2 D4 E4q/3 E4|E4e/3 D4/2 C4/1 D4/2 E4q/3 C4/1", bpm: 80 }, speed: 0.65, view: "sheet", title: "Three keys with the beat", text: "Play it at 65% of full speed." },
          { do: "play", music: { right: "C4q/1 D4e/2 E4/3 F4q/4 D4/2|E4e/3 F4/4 G4/5 F4/4 E4q/3 C4/1|D4e/2 E4/3 F4/4 D4/2 E4q/3 G4/5|F4e/4 E4/3 D4/2 E4/3 C4h/1" }, view: "sheet", title: "On five keys", text: "Take your time. There's no beat to follow yet." },
          { do: "beat", music: { right: "C4q/1 D4e/2 E4/3 F4q/4 D4/2|E4e/3 F4/4 G4/5 F4/4 E4q/3 C4/1|D4e/2 E4/3 F4/4 D4/2 E4q/3 G4/5|F4e/4 E4/3 D4/2 E4/3 C4h/1", bpm: 80 }, speed: 0.6, view: "sheet", title: "Five keys with the beat", text: "Play it at 60% of full speed." },
        ],
      },
      {
        id: "hand-moves", title: "The hand moves", about: "New fingers on keys you know", minutes: 5,
        steps: [
          { do: "say", title: "Look at the finger numbers", text: "The bold number above a note tells you which finger to use. When a key you know gets a new finger, your hand moves. The other fingers move along with it. The small number above a line still counts the bars.", sheet: { right: "C4q/1 D4 E4 C4|E4/2 F4 G4h" }, fingers: true },
          { do: "press", keys: "E4/3 C4/1 E4/2 F4/3 G4/4", hand: "r", title: "Finger 2 takes over E", heed: "Right hand. Play E, then C, then E again with finger 2.", text: "Play E with finger 3, then C, then E again with finger 2. Your hand moves one key to the right." },
          { do: "press", keys: "G4/4 A4/5 G4/4 F4/3 E4/2 C4/1", hand: "r", title: "Now finger 5 reaches A", text: "Your little finger can play A from here. At the end, your thumb goes back to C." },
          { do: "play", music: { right: "C4q/1 D4/2 E4/3 C4/1|E4/2 F4/3 G4h/4|G4q/4 A4/5 G4/4 F4/3|E4/2 C4/1 C4h" }, view: "sheet", title: "Both moves in four bars", text: "Look for the finger numbers. They show you when your hand moves." },
        ],
      },
      {
        id: "frere-jacques", title: "Frère Jacques", about: "A song with eighth notes", minutes: 15, song: "frere-jacques",
        steps: [
          { do: "learn", music: song("frere-jacques"), speeds: [0.6, 0.8], intro: "In bar 3 your hand moves one key to the right, as you just practiced. Every bar comes twice. Once the notes feel easy, play the second one more softly." },
        ],
      },
      {
        id: "dots", title: "The dot", about: "A dot adds half of a note's length", minutes: 6,
        steps: [
          { do: "say", title: "A dot makes a note longer", text: "The dot adds half of the note's own length. A quarter note with a dot, called a dotted quarter note, lasts 1 and a half beats. The eighth note after it fills the rest of beat 2. A single eighth note has a small flag instead of a beam.", sheet: { right: "C4q. C4e C4h" }, play: { right: "C4q. C4e C4h", bpm: 60 } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4e C4 C4 C4 C4h|C4q. C4e C4h|C4e C4 C4 C4 C4h|C4q. C4e C4h", bpm: 60 }, view: "sheet", title: "Count it first", text: "Use any one key. In bar 2, press on 1 and hold through 2. Play the short note when you say the and after 2." },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q. C4e C4h|C4q. C4e C4h|C4q. C4e C4q C4|C4w", bpm: 60 }, view: "sheet", title: "Long, short, long", text: "Use any one key, and keep counting the ands." },
          { do: "play", music: { right: "E4q./3 F4e/4 G4h/5|G4q./5 F4e/4 E4h/3|D4q./2 E4e/3 F4q/4 D4/2|C4w/1" }, view: "sheet", title: "On five keys", text: "Hold each note with a dot for 1 and a half beats." },
          { do: "beat", music: { right: "E4q./3 F4e/4 G4h/5|G4q./5 F4e/4 E4h/3|D4q./2 E4e/3 F4q/4 D4/2|C4w/1", bpm: 80 }, speed: 0.65, view: "sheet", title: "With the beat", text: "Play it at 65% of full speed." },
        ],
      },
      {
        id: "london-bridge", title: "London Bridge", about: "A song that uses the dot", minutes: 20, song: "london-bridge",
        steps: [
          { do: "press", keys: "G4/4 A4/5 G4/4 F4/3 E4/2 F4/3 G4/4", hand: "r", title: "Finger 4 on G", heed: "Right hand. Finger 4 on G, finger 5 on A.", text: "Your hand is one key further to the right again, so finger 5 can reach A." },
          { do: "learn", music: song("london-bridge"), parts: [[1, 4], [5, 8]], speeds: [0.6, 0.8], intro: "London Bridge starts with a dotted quarter note and a short eighth note. In the last bar, your thumb moves from D down to C." },
        ],
      },
      {
        id: "ode", title: "Ode to Joy, the whole tune", about: "Beethoven's tune with both hands", minutes: 25, song: "ode",
        steps: [{ do: "learn", music: song("ode"), speeds: [0.6, 0.8], intro: "This time you play the dotted notes, the middle part, and a left hand. In bar 12, your left thumb plays G, the last note of the middle part." }],
      },
      {
        id: "jingle", title: "Jingle Bells, both hands", about: "With the real rhythm", minutes: 20, song: "jingle",
        steps: [{ do: "learn", music: song("jingle"), speeds: [0.5, 0.7], intro: "You know the tune. The dotted notes and the left hand are new." }],
      },
      {
        id: "sight-2", title: "Sight reading 2", about: "New bars for both hands", minutes: 4,
        steps: [
          { do: "say", title: "Tap the rhythm first", text: "Count out loud and tap the rhythm once. Then find the first note for each hand.", sheet: { right: "G4q F4e E4 D4q E4|F4 E4e D4 C4h|D4q. E4e F4q D4|E4q D4 C4h", left: "C3w|G3|G3|C3" } },
          { do: "beat", anyKey: true, music: { right: "G4q F4e E4 D4q E4|F4 E4e D4 C4h|D4q. E4e F4q D4|E4q D4 C4h", bpm: 54 }, speed: 1, view: "sheet", once: true, title: "Only the rhythm", heed: "Only the rhythm, on any one key.", text: "Use any one key." },
          { do: "beat", music: { right: "G4q F4e E4 D4q E4|F4 E4e D4 C4h|D4q. E4e F4q D4|E4q D4 C4h", left: "C3w|G3|G3|C3", bpm: 54 }, speed: 0.85, view: "sheet", once: true, title: "Both hands", text: "If you miss a note, keep going." },
          { do: "beat", anyKey: true, music: { right: "E4q G4 E4|F4h D4q|E4q. F4e G4q|C4h.", time: [3, 4], bpm: 54 }, speed: 1, view: "sheet", title: "A rhythm with 3 beats", text: "Use any one key. Bar 3 starts with a dotted quarter note." },
          { do: "beat", music: { right: "E4q G4 E4|F4h D4q|E4q. F4e G4q|C4h.", left: "C3h.|G3|C3|C3", time: [3, 4], bpm: 54 }, speed: 1, view: "sheet", once: true, title: "A new waltz", text: "This is the same rhythm, now with notes for both hands." },
        ],
      },
    ],
  },
  {
    id: "chords", title: "Chords", about: "Play several keys at once, and learn the chords that many songs use.",
    lessons: [
      {
        id: "c-chord", title: "Your first chord", about: "C, E, and G", minutes: 4,
        steps: [
          { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", title: "C, E, G", heed: "Right hand. Fingers 1, 3, and 5.", text: "Start on middle C with your right hand. Play every other white key with fingers 1, 3, and 5." },
          { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", together: true, title: "All at once", heed: "Press all three at once. Then relax your hand.", text: "Several notes played at once are a chord. This one is called C. Rest your fingers on the keys, then let the weight of your arm press them down. Once the chord sounds, relax your hand." },
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, title: "Now the left hand", text: "Use fingers 5, 3, and 1." },
          { do: "say", title: "If a chord is too wide", text: "Never force your hand to stretch. Play the notes one after the other, from low to high. You can let go of the low key to reach the high one." },
          { do: "say", title: "How it looks on the page", text: "Notes stacked on top of each other are played together. The upper chord sits on 3 lines, counting middle C's short line. The lower chord sits in 3 spaces.", sheet: { right: "C4+E4+G4w", left: "C3+E3+G3w" } },
          { do: "play", music: { right: "C4q/1 E4/3 G4/5 E4/3|C4+E4+G4w/135" }, view: "sheet", title: "One by one, then together", text: "First play the notes one by one. That is called a broken chord. Then play all three together." },
          { do: "play", music: { left: "C3q/5 E3/3 G3/1 E3/3|C3+E3+G3w/531" }, view: "sheet", title: "The same on the left", text: "Use fingers 5, 3, and 1 again." },
          { do: "play", music: { right: "C4+E4+G4w/135|C4+E4+G4", left: "C3+E3+G3w/531|C3+E3+G3" }, view: "sheet", title: "All six keys", text: "Press both chords at the same moment." },
        ],
      },
      {
        id: "past-five-left", title: "A and B on the left", about: "One new note above, one below", minutes: 6,
        steps: [
          { do: "notes", pool: "C3 F3 G3", key: "bass", count: 4, once: true, title: "First, three you know", text: "These are C, F, and G." },
          { do: "press", keys: "G3/2 A3/1 G3/2 C3/5 B2/5 C3/5", hand: "l", title: "Move a little up, then down", heed: "Left hand. Start with finger 2 on G.", text: "Put finger 2 on G and your thumb on A. Then move your hand back, so your little finger plays C. After that it moves one key left to B." },
          { do: "say", title: "A, on the top line", text: "A is one step above G.", sheet: { left: "G3h A3" }, names: true, light: ["A3"] },
          { do: "notes", pool: "G3 A3", key: "bass", count: 8, times: 4, title: "G or A?", text: "A is on the top line. G is in the space just below it." },
          { do: "say", title: "B, on the second line", text: "Count the lines from the bottom. B is on the second one, one step below C.", sheet: { left: "C3h B2" }, names: true, light: ["B2"] },
          { do: "notes", pool: "B2 C3", key: "bass", count: 8, times: 4, title: "B or C?", text: "B is on the second line. C is in the space just above it." },
          { do: "play", music: { left: "G3q/2 A3/1 G3/2 A3/1|C3/5 B2/5 C3/5 C3" }, help: "lit", names: true, view: "sheet", title: "Both new notes", text: "Move your hand right to reach A, then left to reach B." },
          { do: "notes", pool: "B2 C3 G3 A3", key: "bass", count: 12, times: 3, title: "All mixed", text: "B and C are low. G and A are high." },
        ],
      },
      {
        id: "side-by-side", title: "The same letters in both hands", about: "Each hand uses different fingers", minutes: 6,
        steps: [
          { do: "say", title: "Harder than the mirror", text: "In the mirror lesson, both hands used the same fingers. Now they play the same letters, so the fingers are different. Your right thumb starts together with your left little finger." },
          { do: "play", music: { right: "C4h/1 D4/2|E4/3 D4/2|C4w/1", left: "C3h/5 D3/4|E3/3 D3/4|C3w/5" }, view: "sheet", title: "Three letters", text: "Go slowly. Touch the next two keys before you press them." },
          { do: "play", music: { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "C3q/5 D3 E3 F3|G3 F3 E3 D3|C3w" }, view: "sheet", title: "All five letters", text: "If you get mixed up, practice one hand alone, then try both again." },
          { do: "beat", music: { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "C3q/5 D3 E3 F3|G3 F3 E3 D3|C3w", bpm: 90 }, speed: 0.65, view: "sheet", title: "With the beat", text: "Play it at 65% of full speed." },
        ],
      },
      {
        id: "f-chord", title: "From C to F, and back", about: "Two chords, and your hand hardly moves", minutes: 5,
        steps: [
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, title: "First, the C chord", text: "Use fingers 5, 3, and 1 of your left hand." },
          { do: "say", title: "The F chord, with C at the bottom", text: "An F chord has F, A, and C. It's still an F chord when C is the lowest note. Played this way, your hand hardly moves from the C chord.", light: [{ midi: 48, finger: 5, hand: "l" }, { midi: 53, finger: 2, hand: "l" }, { midi: 57, finger: 1, hand: "l" }] },
          { do: "press", keys: "C3/5 F3/2 A3/1", hand: "l", together: true, title: "F", heed: "Left hand. Little finger on C, finger 2 on F, thumb on A.", text: "Keep your little finger on C. Finger 2 plays F, and your thumb moves up to A." },
          { do: "chords", pool: "C F", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 6, help: true, title: "C and F", text: "The letter tells you which chord to play. The lights show you the keys." },
          { do: "chords", pool: "C F", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 8, title: "Without the lights", text: "The lights come back if you wait." },
          { do: "play", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|C3+F3+A3/521|C3+E3+G3/531", chords: "C|F|C|F|C" }, view: "sheet", title: "On the page", text: "The letter names the chord. Lift your hand after each one, then press all three keys of the next chord." },
          { do: "beat", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|C3+F3+A3/521|C3+E3+G3/531", chords: "C|F|C|F|C", bpm: 80 }, speed: 0.8, view: "sheet", title: "With the beat", text: "Each chord lasts 4 beats. Use that time to get ready for the next one." },
        ],
      },
      {
        id: "f-and-g", title: "Add the G chord", about: "Three chords that are close together", minutes: 7,
        steps: [
          { do: "chords", pool: "C F", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 4, once: true, title: "First, C and F", text: "Try to play these from memory." },
          { do: "say", title: "G has G, B, and D", text: "Here B is the lowest note. From the C chord, move fingers 5 and 3 down one white key. Your thumb stays on G.", light: [{ midi: 47, finger: 5, hand: "l" }, { midi: 50, finger: 3, hand: "l" }, { midi: 55, finger: 1, hand: "l" }] },
          { do: "press", keys: "B2/5 D3/3 G3/1", hand: "l", together: true, title: "G", text: "Keep your thumb on G. Your little finger plays B, and finger 3 plays D." },
          { do: "chords", pool: "C G", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 6, help: true, title: "C and G", text: "Your thumb stays on G. Only fingers 5 and 3 move." },
          { do: "chords", pool: "C F G", shapes: { C: "C3/5 E3/3 G3/1", F: "C3/5 F3/2 A3/1", G: "B2/5 D3/3 G3/1" }, count: 9, title: "All three", text: "Use the shapes you just learned. The lights come back if you wait." },
          { do: "play", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|C|G|C" }, help: "stuck", view: "sheet", title: "From chord to chord", text: "Lift all three fingers together, then press the next three keys together." },
          { do: "beat", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|C|G|C", bpm: 80 }, speed: 0.8, view: "sheet", title: "With the beat", text: "Each chord lasts 4 beats. Look ahead to the next letter while you hold." },
        ],
      },
      {
        id: "mary-chords", title: "Mary, with chords", about: "Two chords under a tune you know", minutes: 9, song: "mary-chords",
        steps: [
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, once: true, title: "C", text: "Play the C chord with your left hand. Your thumb stays on G for the whole song." },
          { do: "press", keys: "B2/5 D3/3 G3/1", hand: "l", together: true, once: true, title: "G", text: "Move fingers 5 and 3 down one white key." },
          { do: "beat", music: song("mary-chords"), hands: "l", speed: 0.6, view: "sheet", title: "Only the chords", text: "OddKeys plays the tune. Press each chord on 1." },
          { do: "play", music: song("mary-chords"), view: "sheet", title: "Both hands", text: "Press each chord together with the first note of its bar." },
          { do: "beat", music: song("mary-chords"), speed: 0.55, view: "sheet", title: "With the beat", text: "Play it at 55% of full speed." },
        ],
      },
      {
        id: "skip-to-my-lou", title: "Skip to My Lou", about: "The same two chords with a new tune", minutes: 15, song: "skip-to-my-lou",
        steps: [
          { do: "say", title: "B, just below middle C", text: "B sits just below the short line that middle C is on.", sheet: { right: "C4h B3" }, names: true, light: ["B3"] },
          { do: "notes", pool: "B3 C4", count: 8, times: 4, title: "C or B?", text: "C has the short line through it. B sits just below that line." },
          { do: "press", keys: "E4/3 C4/1 D4/3 B3/1 D4/3 F4/5", hand: "r", title: "Move one key lower", heed: "Right hand. After C, move your hand one key lower.", text: "In bars 3 and 4, your thumb moves down to B and the other fingers follow. In bar 5 your hand goes back, and it stays there to the end." },
          { do: "learn", music: song("skip-to-my-lou"), speeds: [0.55, 0.75], intro: "You play the C and G chords again. The new low note in your right hand is B, just below middle C." },
        ],
      },
      {
        id: "twinkle", title: "Twinkle, Twinkle, Little Star", about: "A tune with chords under it", minutes: 22, song: "twinkle",
        steps: [
          { do: "press", keys: "C4/1 G4/4 A4/5 G4/4", hand: "r", title: "Start with a wide hand", heed: "Right hand. Thumb on C, finger 4 on G.", text: "Your thumb plays C, and finger 4 plays G. That way finger 5 can reach A." },
          { do: "press", keys: "G4/4 F4/4 E4/3 D4/2 C4/1", hand: "r", title: "Then move down", heed: "Finger 4 goes from G to F.", text: "After G, finger 4 also plays F. Your whole hand moves one key to the left." },
          { do: "play", music: { left: "C3+F3+A3h/521 C3+E3+G3/531|C3+F3+A3/521 C3+E3+G3/531|B2+D3+G3/531 C3+E3+G3/531", chords: "F C|F C|G C" }, view: "sheet", title: "Two chords in each bar", text: "Play them without the beat first." },
          { do: "beat", music: { left: "C3+F3+A3h/521 C3+E3+G3/531|C3+F3+A3/521 C3+E3+G3/531|B2+D3+G3/531 C3+E3+G3/531", chords: "F C|F C|G C", bpm: 90 }, speed: 0.55, view: "sheet", title: "Change on 1 and 3", text: "Each bar has one chord on 1 and another on 3. Play them at 55% of full speed." },
          { do: "learn", music: song("twinkle"), speeds: [0.5, 0.7], intro: "Now put both hands together. After bar 2 your right hand moves down, and finger 4 plays F." },
        ],
      },
      {
        id: "sharps-flats", title: "Names for the black keys", about: "Sharp is to the right, flat is to the left", minutes: 3,
        steps: [
          { do: "say", title: "Sharp and flat", text: "A sharp is the very next key to the right. A flat is the very next key to the left. So this black key has two names, F sharp and G flat. The first note has the sharp sign. The second has the flat sign, which looks like a small b.", light: ["F#4"], sheet: { right: "F#4h Gb4h" } },
          { do: "say", title: "The natural sign", text: "A sharp counts until the end of the bar. The natural sign cancels it sooner, so the second note here is a plain F again. It cancels a flat, too.", sheet: { right: "F#4q F4 G4 r" } },
          { do: "letters", pool: "F# C# G#", count: 6, title: "Three sharps", text: "Find the letter, then press the very next key to the right." },
          { do: "letters", pool: "Bb Eb Ab", count: 6, title: "Three flats", text: "Find the letter, then press the very next key to the left." },
          { do: "letters", pool: "F# C# G# Bb Eb Ab", count: 12, title: "All six, mixed", text: "A sharp is one key to the right. A flat is one key to the left." },
        ],
      },
      {
        id: "black-notes", title: "Black keys on the page", about: "Read sharps and flats", minutes: 5,
        steps: [
          { do: "say", title: "The sign stands before the note", text: "The note keeps its line or space. A sharp means one key to the right, and a flat means one key to the left.", sheet: { right: "F4q F#4 E4 Eb4" }, names: true },
          { do: "notes", pool: "F4 F#4", count: 6, times: 3, title: "F or F sharp?", text: "F sharp has a sharp sign before it. A plain F has no sign." },
          { do: "notes", pool: "E4 Eb4", count: 6, times: 3, title: "E or E flat?", text: "E flat has a flat sign before it, which looks like a small b." },
          { do: "say", title: "C sharp, the same way", text: "C sharp sits on the same short line as C, with a sharp before it. Play the black key just to the right of C.", sheet: { right: "C4h C#4" }, names: true, light: ["C#4"] },
          { do: "notes", pool: "C#4 D4", count: 6, times: 3, title: "C sharp or D?", text: "These two keys are next to each other on the piano. On the page, look for the short line and the sharp." },
          { do: "say", title: "A sharp lasts for the whole bar", text: "Both notes in the first bar are F sharp, but only the first one has the sign. In the next bar it is a plain F again.", sheet: { right: "F#4h F#4|F4w" }, names: true },
          { do: "notes", pool: "F4 F#4 E4 Eb4 D4 C#4", count: 12, times: 2, title: "Mixed", text: "Read the note first, then check for a sign." },
          { do: "play", music: { right: "D4q/1 E4/2 F#4/3 G4/4|A4/5 G4/4 F#4/3 E4/2|D4w/1" }, view: "sheet", title: "A tune with F sharp", text: "Put your thumb on D. Finger 3 plays the black key, F sharp." },
        ],
      },
      {
        id: "build-chords", title: "Build a major chord", about: "Count 4 keys up, then 3 more", minutes: 5,
        steps: [
          { do: "say", title: "Count every key, black ones too", text: "C, F, and G are major chords, and you can start one on any key. The very next key is 1. Count up to 4 for the second note. From there, count 3 more for the third note.", light: ["C4", "E4", "G4"] },
          { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", title: "Count it on C", heed: "Right hand. From C, count 4 keys up, then 3 more.", text: "C sharp, D, E flat, E is 4 keys. Then F, F sharp, G is 3 more." },
          { do: "press", keys: "F4/1 A4/3 C5/5", hand: "r", together: true, title: "F major", text: "From F, count 4 keys up to A. From A, count 3 keys up to C." },
          { do: "press", keys: "D4/1 F#4/3 A4/5", hand: "r", together: true, title: "D major", text: "From D, count 4 keys up to F sharp. From there, count 3 keys up to A." },
          { do: "chords", pool: "C F G D", count: 8, title: "Build them", text: "A letter alone, like D, means a major chord. Count 4 keys up, then 3 more. Use either hand, and play the keys in any order." },
        ],
      },
      {
        id: "minor-chords", title: "Build a minor chord", about: "Count 3 keys up, then 4 more", minutes: 6,
        steps: [
          { do: "say", title: "Minor starts with 3 keys", text: "For a minor chord, count 3 keys up, then 4 more. You'll hear A major first, then A minor. Only the middle key changes, and the chord sounds darker.", light: ["A3", "C4", "E4"], play: { right: "A3+C#4+E4w|A3+C4+E4" } },
          { do: "press", keys: "A3/1 C4/3 E4/5", hand: "r", together: true, title: "A minor", heed: "Right hand. Thumb on the A just below middle C.", text: "It's written Am. Your thumb plays the A just below middle C." },
          { do: "press", keys: "D4/1 F4/3 A4/5", hand: "r", together: true, title: "D minor", text: "It's written Dm. Your thumb plays D." },
          { do: "press", keys: "E4/1 G4/3 B4/5", hand: "r", together: true, title: "E minor", text: "It's written Em. Your thumb plays E." },
          { do: "ask", title: "Major or minor?", text: "Listen, then choose.", answers: ["Major, brighter", "Minor, darker"], right: 1, why: "The middle key is one lower than in the major chord, so it sounds darker.", play: { right: "D4+F4+A4w" } },
          { do: "ask", title: "And this one?", text: "Listen, then choose.", answers: ["Major, brighter", "Minor, darker"], right: 0, why: "This chord goes 4 keys up, then 3 more. That makes it major.", play: { right: "F4+A4+C5w" } },
          { do: "chords", pool: "Am Dm Em", count: 6, help: true, title: "The three with lights", text: "The small m means minor. You can use either hand." },
          { do: "chords", pool: "Am Dm Em C G D", count: 12, title: "All mixed", text: "For major, count 4 and then 3. For minor, count 3 and then 4." },
        ],
      },
      {
        id: "pedal", title: "The pedal", about: "Keep notes sounding after you let go", minutes: 2,
        steps: [
          { do: "say", title: "The right pedal holds the sound", text: "While it is down, every note you play keeps sounding. Put the front of your foot on it and keep your heel on the floor. Move only your ankle. If you have no pedal, press the lowest key and choose Skip this." },
          { do: "pedal", hand: "r", chords: ["C4/1 E4/3 G4/5"], title: "Try it with one chord", text: "Use fingers 1, 3, and 5 of your right hand. Press the chord, then the pedal. Now lift your hand and listen." },
          { do: "pedal", hand: "r", chords: ["C4/1 E4/3 G4/5", "A3/1 C4/3 E4/5", "F3/1 A3/3 C4/5", "G3/1 B3/3 D4/5", "C4/1 E4/3 G4/5"], title: "Change the pedal", text: "Play the new chord with your right hand and keep holding it. Let the pedal up, press it again, and only then move your hand. If the pedal comes up too late, the chords blur together. If it comes up too early, you hear a gap." },
        ],
      },
      {
        id: "four-shapes", title: "Four chords, close together", about: "C, G, Am, and F", minutes: 8,
        steps: [
          { do: "say", title: "C, G, Am, F", text: "Many pop songs use only these four chords. Once you know them, you can play along with a lot of songs." },
          { do: "chords", pool: "C G Am F", count: 8, help: true, title: "The four chords", text: "Use either hand, and play the keys in any order." },
          { do: "press", keys: "E4/1 G4/2 C5/5", hand: "r", together: true, title: "C, with E at the bottom", heed: "Right hand. Fingers 1, 2, and 5.", text: "It has the same three letters as before, but now E is the lowest note." },
          { do: "press", keys: "D4/1 G4/3 B4/5", hand: "r", together: true, title: "G, close to C", text: "G stays, but now finger 3 plays it. The other two notes move down one white key." },
          { do: "press", keys: "E4/1 A4/3 C5/5", hand: "r", together: true, title: "A minor, close to G", text: "From the G chord, all three fingers move up one white key." },
          { do: "press", keys: "F4/1 A4/3 C5/5", hand: "r", together: true, title: "F, close to A minor", text: "Only your thumb moves, from E to F." },
          { do: "play", music: { right: "E4+G4+C5w/125|D4+G4+B4/135|E4+A4+C5/135|F4+A4+C5/135", chords: "C|G|Am|F" }, view: "sheet", title: "One after the other", text: "While you hold one chord, look at the next one." },
          { do: "beat", music: { right: "E4+G4+C5w/125|D4+G4+B4/135|E4+A4+C5/135|F4+A4+C5/135", chords: "C|G|Am|F", bpm: 80 }, speed: 0.75, view: "sheet", title: "With the beat", text: "Play it at 75% of full speed." },
        ],
      },
      {
        id: "low-g", title: "Down to low G", about: "Two new low notes for your left hand", minutes: 5,
        steps: [
          { do: "notes", pool: "B2 C3 A3", key: "bass", count: 5, once: true, title: "First, three you know", text: "These are B, C, and A." },
          { do: "say", title: "Low G is on the bottom line", text: "This G is one octave below the G you know. An octave is the distance from one key to the next key with the same letter.", sheet: { left: "G3h G2" }, names: true, light: ["G2", "G3"] },
          { do: "say", title: "Low A is in the lowest space", text: "A is one step above low G.", sheet: { left: "G2h A2" }, names: true, light: ["A2"] },
          { do: "play", music: { left: "C3q/1 B2/2 A2/3 G2/4|G2/4 A2/3 B2/2 C3/1" }, help: "lit", names: true, view: "sheet", title: "Walk down and up", text: "Put your thumb on C this time. Play down to low G, then back up." },
          { do: "notes", pool: "G2 A2", key: "bass", count: 8, times: 4, title: "G or A?", text: "G is on the bottom line. A is in the space just above it." },
          { do: "notes", pool: "G2 A2 B2 C3", key: "bass", count: 12, times: 3, title: "The four low notes", text: "G is on the bottom line. C is in the second space." },
        ],
      },
      {
        id: "four-chords", title: "Four chords, many songs", about: "The same chords, now with your left hand", minutes: 27, song: "four-chords",
        steps: [
          { do: "say", title: "Low F, just below the lines", text: "F sits just below the bottom line of the bass clef. It's one step below low G.", sheet: { left: "G2h F2" }, names: true, light: ["F2"] },
          { do: "notes", pool: "F2 G2", key: "bass", count: 8, times: 4, title: "F or G?", text: "G is on the bottom line. F sits just below it." },
          { do: "press", keys: "C3/1 G2/4 A2/3 F2/5", hand: "l", title: "One low note for each chord", text: "Each low note has the same letter as its chord. Play C, G, A, F with your left hand." },
          { do: "play", music: { right: "E4+G4+C5w/125|D4+G4+B4/135|E4+A4+C5/135|F4+A4+C5/135", left: "C3w/1|G2/4|A2/3|F2/5", chords: "C|G|Am|F" }, view: "sheet", title: "Both hands, long notes", text: "Play it without the pedal first." },
          { do: "pedal", hand: "r", chords: ["E4/1 G4/2 C5/5", "D4/1 G4/3 B4/5", "E4/1 A4/3 C5/5", "F4/1 A4/3 C5/5", "E4/1 G4/2 C5/5"], title: "Practice changing the pedal", text: "Use only your right hand. Hold the new chord while you let the pedal up and press it again. Listen for a clean change, with no gap and no blur." },
          { do: "pedal", split: 1, chords: ["C3/1 E4/1 G4/2 C5/5", "G2/4 D4/1 G4/3 B4/5", "A2/3 E4/1 A4/3 C5/5", "F2/5 F4/1 A4/3 C5/5", "C3/1 E4/1 G4/2 C5/5"], title: "Both hands and the pedal", text: "Your left hand plays C, G, A, F with fingers 1, 4, 3, 5. Your right hand plays the same chords as before. Hold the new keys until the pedal is down again." },
          { do: "learn", music: song("four-chords"), parts: [[1, 4], [5, 9]], speeds: [0.6, 0.9], intro: "Your left hand plays the root, which is the note that names the chord. Your right hand repeats the chord. Once that feels easy, change the pedal with each chord." },
          { do: "say", title: "Now try a song you like", text: "Search online for its name and the word chords. You'll find letters above the lyrics. Play the letter with your left hand and the chord with your right. Start with a song that has few chords. If a letter has extra numbers, play the plain chord first." },
        ],
      },
      earlyNotes(song),
      {
        id: "lead-sheet", title: "Play from chord letters", about: "Read a tune with chord letters", minutes: 7, song: "aunt-rhody-lead",
        steps: [
          { do: "say", title: "This is a lead sheet", text: "It shows a tune and chord letters, but no notes for the left hand. You choose how to play the chords.", sheet: { right: "E4h E4q D4|C4h C4|D4h D4q F4|E4q D4 C4h", chords: "C|C|G|C" } },
          { do: "chords", pool: "C G", shapes: { C: "C3/5 E3/3 G3/1", G: "B2/5 D3/3 G3/1" }, count: 6, title: "The two chords you need", text: "Play them with your left hand." },
          { do: "play", music: song("aunt-rhody-lead"), hands: "r", view: "sheet", title: "The tune first", text: "Play it with your right hand. Say each chord letter as you reach it." },
          { do: "play", music: song("aunt-rhody-lead"), lead: true, view: "sheet", title: "Add the chords", text: "Press each chord when you reach its letter. You can play its keys in any order, anywhere below the tune." },
          { do: "press", keys: "C3/5 E3/3 A3/1", hand: "l", together: true, title: "A minor on the left", text: "Start from the C chord. Only your thumb moves, from G up to A." },
          { do: "play", music: { right: "E4q/3 G4/5 E4h/3|F4q/4 G4/5 F4h/4|D4q/2 G4/5 D4h/2|E4w/3|C4q/1 E4/3 C4h/1|F4q/4 E4/3 F4h/4|D4q/2 E4/3 D4h/2|C4w/1", left: "C3+E3+G3w/531|C3+F3+A3/521|B2+D3+G3/531|C3+E3+G3/531|C3+E3+A3/531|C3+F3+A3/521|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|G|C|Am|F|G|C" }, lead: true, view: "sheet", title: "Now with four chords", text: "The chords are C, F, G, and Am. Look for the next letter while you hold a chord." },
          { do: "say", title: "Try another way", text: "Later, try it on your own. You can break each chord into single notes, or play only its lowest note." },
        ],
      },
      {
        id: "home-away", title: "Home and away", about: "Why some chords sound finished", minutes: 3,
        steps: [
          { do: "say", title: "Chords have numbers", text: "Home is the chord where the music sounds finished. Here that is C, so C is 1. Count up the letters, and F is 4 and G is 5. They are written I, IV, and V.", play: { right: "C4+E4+G4w|C4+F4+A4|B3+D4+G4|C4+E4+G4" } },
          { do: "ask", title: "Does it sound finished?", text: "Listen, then choose.", answers: ["Yes, it's finished", "No, not yet"], right: 1, why: "It stopped on G, chord V. That chord makes you expect C next.", play: { right: "C4+E4+G4h C4+F4+A4|B3+D4+G4w" } },
          { do: "ask", title: "And now?", text: "Listen, then choose.", answers: ["Yes, it's finished", "No, not yet"], right: 0, why: "It came back to C, chord I, which is home.", play: { right: "C4+F4+A4h B3+D4+G4|C4+E4+G4w" } },
          { do: "play", music: { right: "E4h/3 G4/5|F4/3 A4/5|D4/2 F4/4|E4w/3", left: "C3+E3+G3w/531|C3+F3+A3/521|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|G|C" }, view: "sheet", title: "Leave home and come back", text: "You play I, IV, V, I. Many songs use these chords in this order." },
          { do: "say", title: "Am is number 6", text: "Count up from C, and A is the sixth letter. So Am is chord 6, written vi. Small letters mean minor. Your four chords C, G, Am, and F are I, V, vi, and IV.", play: { right: "C4+E4+G4w|B3+D4+G4|C4+E4+A4|C4+F4+A4|C4+E4+G4" } },
        ],
      },
      {
        id: "your-tune", title: "Your tune over three chords", about: "Make up your own melody", minutes: 6,
        steps: [
          { do: "press", keys: "B2/5 F3/2 G3/1", hand: "l", together: true, title: "G7", text: "Play the G chord with your left hand, but leave out D. Add F with finger 2. This chord is called G7. It makes you expect the C chord even more than the G chord does." },
          { do: "jam", keys: "C4 D4 E4 F4 G4 A4", music: { left: "C3+E3+G3w|C3+F3+A3|B2+D3+G3|C3+E3+G3|C3+E3+G3|C3+F3+A3|B2+F3+G3|C3+E3+G3", chords: "C|F|G|C|C|F|G7|C", bpm: 84 }, title: "Play your own tune", text: "OddKeys plays the chords C, F, and G. Play any notes you like over them, and end on C." },
          { do: "ask", title: "When G is home, which chord is V?", text: "Count five letters up, with G as 1.", answers: ["C", "D", "E"], right: 1, why: "Count G, A, B, C, D. D is the fifth letter, so the D chord is V." },
        ],
      },
      chordsByEar,
    ],
  },
  {
    id: "moving", title: "Leave the five keys", about: "Learn scales and new keys, and play songs where your hands move around.",
    lessons: [
      {
        id: "c-scale", title: "The thumb goes under", about: "The C major scale, right hand", minutes: 11,
        steps: [
          { do: "press", keys: "E4/3 F4/1 E4/3 F4/1", hand: "r", title: "Thumb under finger 3", heed: "Hold E with finger 3, and slide the thumb under it to F.", text: "Hold E with finger 3. Slide your thumb under it, and play F with the thumb. Move your whole arm a little to the right, so your wrist doesn't twist." },
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/1", hand: "r", title: "Start from C", heed: "Fingers 1, 2, 3, then the thumb goes under to F.", text: "Play C, D, E, then F with the thumb. Start moving the thumb under your hand while finger 2 is still on D." },
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/1 G4/2 A4/3 B4/4 C5/5", hand: "r", title: "8 keys with 5 fingers", text: "This is the C major scale, all the white keys from C to C. OddKeys can't see your fingers, so check for yourself that the thumb plays F." },
          { do: "press", keys: "F4/1 E4/3 F4/1 E4/3", hand: "r", title: "Finger 3 climbs over", text: "Now you're on the way back down. While the thumb is on F, lift finger 3 over it and play E." },
          { do: "press", keys: "C5/5 B4/4 A4/3 G4/2 F4/1 E4/3 D4/2 C4/1", hand: "r", title: "The scale going down", text: "Start with finger 5 on the high C. After the thumb plays F, finger 3 climbs over it to E." },
          { do: "beat", music: { right: "C4q/1 D4/2 E4/3 F4/1|G4/2 A4/3 B4/4 C5/5|C5/5 B4/4 A4/3 G4/2|F4/1 E4/3 D4/2 C4/1", bpm: 100 }, speed: 0.55, title: "With the beat", text: "Keep every note the same length and just as loud as the others. The thumb is heavy, so press gently when it plays F." },
          { do: "play", music: noel, view: "sheet", title: "A carol made from the scale", text: "This is The First Noel. The first bar starts with a rest, so count 1, 2, and come in on 3. The thumb goes under to F, as it did in the scale." },
          { do: "beat", music: noel, speed: 0.6, view: "sheet", title: "The carol with the beat", text: "Play it at 60% of full speed. Try to keep the tune smooth when the thumb goes under." },
        ],
      },
      {
        id: "whole-bass", title: "The whole bass staff", about: "From low G to just above middle C", minutes: 6,
        steps: [
          { do: "notes", pool: "G2 C3 F3", key: "bass", count: 6, times: 2, title: "First, three you know", text: "Low G is on the bottom line. C is in the second space. F is on the line between the dots." },
          { do: "say", title: "B, C, and D at the top", text: "B sits right above the top line. Middle C is on its own short line above the staff. D sits right on top of that short line.", sheet: { left: "A3q B3 C4 D4" }, names: true, light: ["B3", "C4", "D4"] },
          { do: "notes", pool: "A3 B3 C4 D4", key: "bass", count: 12, times: 3, title: "The top four", text: "A is on the top line, and B is right above it. C is on the short line, and D sits on top of that." },
          { do: "notes", pool: "G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4 D4", key: "bass", count: 18, times: 2, title: "All of them", text: "Find the nearest note you know. Then count up or down from there." },
        ],
      },
      {
        id: "c-scale-left", title: "The scale with the left hand", about: "C major, going up and down", minutes: 11,
        steps: [
          { do: "press", keys: "G3/1 A3/3 G3/1 A3/3", hand: "l", title: "Finger 3 climbs over", heed: "Thumb on G. Then finger 3 climbs over it to A.", text: "Going up, you reach your thumb on G, and there are still 3 keys to play. So lift finger 3 over the thumb and play A." },
          { do: "press", keys: "C3/5 D3/4 E3/3 F3/2 G3/1 A3/3 B3/2 C4/1", hand: "l", title: "All the way up", text: "Start with finger 5 on C. After the thumb plays G, finger 3 climbs over it to A." },
          { do: "press", keys: "C4/1 B3/2 A3/3 G3/1 F3/2 E3/3 D3/4 C3/5", hand: "l", title: "And back down", text: "Play C, B, and A with fingers 1, 2, and 3. Then the thumb goes under finger 3 to G." },
          { do: "beat", music: { left: "C3q/5 D3/4 E3/3 F3/2|G3/1 A3/3 B3/2 C4/1|C4/1 B3/2 A3/3 G3/1|F3/2 E3/3 D3/4 C3/5", bpm: 100 }, speed: 0.55, title: "Left hand with the beat", text: "The beat is slow here. Keep your wrist loose." },
          { do: "play", music: noelLeft, view: "sheet", title: "The carol, on the left", text: "This is The First Noel again, one octave lower. Finger 3 climbs over the thumb to A." },
          { do: "beat", music: noelLeft, speed: 0.55, view: "sheet", title: "The carol with the beat", text: "Play it at 55% of full speed. Try to make it as smooth as it was in the right hand." },
        ],
      },
      {
        id: "g-major", title: "G major, and why it has a sharp", about: "The recipe for a major scale", minutes: 6,
        steps: [
          { do: "say", title: "Hear it first", text: "First you hear only the white keys from G to G. Then you hear the scale again, with F sharp in place of F. The second one sounds finished when it reaches the top G.", play: { right: "G4e A4 B4 C5 D5 E5 F5 G5|R|G4 A4 B4 C5 D5 E5 F#5 G5", bpm: 76 } },
          { do: "say", title: "Whole steps and half steps", text: "A half step goes to the very next key, black or white. E to F is a half step. A whole step is two half steps, like C to D.", light: ["C4", "D4", "E4", "F4"] },
          { do: "say", title: "The recipe for every major scale", text: "The steps are whole, whole, half, whole, whole, whole, half. If you start on C, you only need white keys. If you start on G, you need F sharp.", light: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"], play: { right: "C4q D4 E4 F4|G4 A4 B4 C5" } },
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/1 D5/2 E5/3 F#5/4 G5/5", hand: "r", title: "G major", text: "Use the same fingers as in C major. Finger 4 plays F sharp, the only black key." },
          { do: "press", keys: "G2/5 A2/4 B2/3 C3/2 D3/1 E3/3 F#3/2 G3/1", hand: "l", ask: "G major with the left hand, one octave up from low G.", heed: "Left hand. Little finger on low G.", title: "G major, left hand", text: "Start with your little finger on low G. Use the same fingers as in C major. Finger 2 plays F sharp." },
          { do: "say", title: "The key signature", text: "The sharp at the start of the line is the key signature. It turns every F into F sharp, so the notes don't need a sign of their own. Music that uses the G major scale is in the key of G.", sheet: { right: "D4q E4 F#4 G4|A4 G4 F#4 r", key: "G" } },
          { do: "play", music: { right: "D4h/1 G4/3|B4q/5 A4/4 G4h/3|D4h/1 F#4/3|G4w/4", key: "G" }, view: "sheet", title: "Four bars in G", text: "The sign at the start tells you which note is sharp. Find that note in these bars before you play." },
          { do: "beat", music: { right: "D4h/1 G4/3|B4q/5 A4/4 G4h/3|D4h/1 F#4/3|G4w/4", key: "G", bpm: 80 }, speed: 0.7, view: "sheet", title: "With the beat", text: "Play it at 70% of full speed." },
        ],
      },
      {
        id: "upbeat", title: "Before the 1, and over the bar line", about: "Upbeats and ties", minutes: 5,
        steps: [
          { do: "say", title: "Some songs start before the 1", text: "A song can start with a note before the first full bar. That note is called an upbeat, and it leads into the 1. Here you count 1, 2, and come in on 3.", sheet: { right: "rh G4q|G4h.", time: [3, 4] } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "rh C4q|C4h C4q|C4h C4q|C4h.", time: [3, 4], bpm: 75 }, view: "sheet", title: "Come in on 3", text: "Use any one key. Play every 1 a little louder." },
          { do: "say", title: "A curve between two of the same note", text: "You know this curve. It's a tie. Press the key once, and hold it for as long as both notes together.", sheet: { right: "G4h.~|G4h.", time: [3, 4] } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4|C4h.~|C4h.|C4q C4 C4|C4h.~|C4h.", time: [3, 4], bpm: 80 }, view: "sheet", title: "Hold over the bar line", text: "Use any one key. The long note goes on into the next bar and lasts 6 beats." },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4h C4e C4|C4q. C4e C4 C4|C4h C4e C4|C4h.", time: [3, 4], bpm: 75 }, view: "sheet", title: "The rhythm of Amazing Grace", text: "Use any one key. In bars 1 to 3, beat 3 has two short notes. In bar 2, the first note is a quarter with a dot. Hold it for 1 and a half beats." },
        ],
      },
      {
        id: "amazing-grace", title: "Amazing Grace", about: "In G, with three chords", minutes: 20, song: "amazing-grace",
        steps: [
          { do: "press", keys: "B2/5 D3/3 G3/1", hand: "l", together: true, once: true, title: "The G chord", text: "You know this chord. Use fingers 5, 3, and 1." },
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, once: true, title: "The C chord", text: "The thumb stays on G. Fingers 5 and 3 each go up one white key." },
          { do: "press", keys: "A2/5 D3/2 F#3/1", hand: "l", together: true, title: "The D chord", text: "This shape is new. The little finger goes down to A. Finger 2 plays D, and the thumb goes down to F sharp." },
          { do: "press", keys: "D4/1 G4/2 B4/4 G4/2 B4/5 A4/4 G4/3 E4/2 D4/1", hand: "r", title: "The right hand moves left", text: "Play the first B with finger 4 and the second B with finger 5. That moves your hand to the left, so the thumb can reach D at the end." },
          { do: "learn", music: song("amazing-grace"), speeds: [0.6, 0.8], intro: "This song is in the key of G. The first note is an upbeat, so come in on beat 3. Leave the pedal out for now. The last left hand chord is G, D, and G. If it's too wide for your hand, play the low G first. Then let go of it, and play D and G." },
        ],
      },
      {
        id: "f-major", title: "F major", about: "One flat, and Happy Birthday", minutes: 18, song: "happy-birthday",
        steps: [
          { do: "press", keys: "F4/1 G4/2 A4/3 Bb4/4 C5/1 D5/2 E5/3 F5/4", hand: "r", title: "F major", heed: "Right thumb on F. After finger 4, the thumb goes under to C.", text: "F major has one flat, B flat. Start with your right thumb on F. Finger 4 plays B flat, and then the thumb goes under it to C." },
          { do: "chords", pool: "F Bb C", count: 6, help: true, title: "The three chords in F", text: "The chords are F, B flat, and C. The B flat chord has B flat, D, and F." },
          { do: "press", keys: "D3/5 F3/3 Bb3/1", hand: "l", together: true, title: "B flat, close by", text: "This is the B flat chord again, now with D at the bottom. That way your left hand only has to move a little." },
          { do: "press", keys: "C4/1 C5/5 C4/1 C5/5", hand: "r", title: "A jump of one octave", ask: "From middle C up to the next C, two times.", heed: "Right hand. From middle C up to the next C.", text: "The third line of the words has a jump this wide. Open your hand before you play the high C, and let your arm move along." },
          { do: "learn", music: song("happy-birthday"), parts: [[1, 5], [6, 9]], speeds: [0.6, 0.8], intro: "The flat at the start of the line makes every B a B flat. In the third line of the words, finger 2 climbs over the thumb to E." },
        ],
      },
      {
        id: "rolling-waltz", title: "A rolling left hand", about: "First Waltz again, with a busier left hand", minutes: 12, song: "rolling-waltz",
        steps: [
          { do: "press", keys: "C3/5 G3/1 E3/3 B2/5 G3/1 D3/3", hand: "l", title: "Low, high, middle", heed: "Left hand. Low, high, middle. Let the hand move along.", text: "These are two chords, one note at a time. Don't keep your hand stretched out. Let it move toward each key as you play." },
          { do: "learn", music: song("rolling-waltz"), speeds: [0.55, 0.75], intro: "You know this tune from First Waltz. Only the left hand is new." },
        ],
      },
      {
        id: "sight-3", title: "Sight reading 3", about: "Sharps, flats, and bigger jumps", minutes: 4,
        steps: [
          { do: "say", title: "A fifth", text: "Count the letters from C to G, with both ends. C, D, E, F, G is five letters, so C to G is a fifth. It reaches from your thumb to your little finger.", sheet: { right: "C4h G4" }, names: true },
          { do: "say", title: "A fourth and an octave", text: "C to F is four letters, so it's a fourth. C to the next C is eight letters, so it's an octave.", sheet: { right: "C4h F4|C4h C5" }, names: true },
          { do: "ask", title: "How far is this?", answers: ["A skip", "A fifth", "An octave"], right: 1, why: "It goes up two lines. E, F, G, A, B is five letters.", sheet: { right: "E4h B4" } },
          { do: "ask", title: "And how far is this?", answers: ["A skip", "A fourth", "A fifth"], right: 1, why: "It goes from a space to a line. D, E, F, G is four letters.", sheet: { right: "D4h G4" } },
          { do: "beat", music: { right: "G4q B4 D5 B4|C5e B4 A4 G4 A4h|B4q D5 C5 A4|G4w", left: "G2w|C3h D3|G2h D3|G2w", key: "G", bpm: 50 }, speed: 1, view: "sheet", once: true, title: "In G", heed: "In G. Right thumb on G, left little finger on low G.", text: "Put your right thumb on G and your left little finger on low G. The sharp at the start makes every F an F sharp." },
          { do: "beat", music: { right: "F4q A4 C5 A4|Bb4h G4|A4q G4 F4 G4|F4w", left: "F2w|C3|F2h C3|F2w", key: "F", bpm: 50 }, speed: 1, view: "sheet", once: true, title: "In F", heed: "In F. Right thumb on F, left little finger on low F.", text: "Put your right thumb on F and your left little finger on low F. The flat at the start makes every B a B flat." },
        ],
      },
      {
        id: "sing-out", title: "Bring out the tune", about: "One hand louder than the other", minutes: 6,
        steps: [
          { do: "play", music: { right: "E4h/3 G4/5|F4q/4 E4/3 D4h/2|E4q/3 F4/4 G4/5 E4/3|C4w/1" }, view: "sheet", title: "The tune, a little louder", text: "Press the keys a little faster, and keep your arm loose. Once you hear a note, hold the key without pushing." },
          { do: "play", music: { left: "C3q/5 G3/1 E3/3 G3/1|B2/5 G3/1 D3/3 G3/1|C3/5 G3/1 E3/3 G3/1|C3w/5" }, view: "sheet", title: "The left hand, very soft", text: "Keep your fingers close to the keys and press slowly. You should barely hear these notes." },
          { do: "play", music: { right: "E4h/3 G4/5|F4q/4 E4/3 D4h/2|E4q/3 F4/4 G4/5 E4/3|C4w/1", left: "C3q/5 G3/1 E3/3 G3/1|B2/5 G3/1 D3/3 G3/1|C3/5 G3/1 E3/3 G3/1|C3w/5" }, view: "sheet", balance: true, title: "Both hands", text: "Play the right hand a little louder and the left hand very soft. Can you still hear the tune clearly?" },
          { do: "beat", music: { right: "E4h/3 G4/5|F4q/4 E4/3 D4h/2|E4q/3 F4/4 G4/5 E4/3|C4w/1", left: "C3q/5 G3/1 E3/3 G3/1|B2/5 G3/1 D3/3 G3/1|C3/5 G3/1 E3/3 G3/1|C3w/5", bpm: 76 }, speed: 0.75, balance: true, view: "sheet", title: "With the beat", text: "Keep the left hand soft while you follow the beat." },
        ],
      },
      {
        id: "whole-staff", title: "The top of the treble staff", about: "E, F, and high G", minutes: 6,
        steps: [
          { do: "say", title: "Four notes to remember", text: "Learn these two Cs and two Gs by heart. Then every other note on the staff is only a step or two away.", sheet: { right: "C4q G4 C5 G5" }, names: true },
          { do: "notes", pool: "C4 G4 C5 G5", count: 8, times: 3, title: "Only these four", text: "High C is in the third space. High G sits right above the top line. You already know the other two." },
          { do: "say", title: "E and F at the top", text: "E is in the top space, and F is on the top line.", sheet: { right: "E5h F5" }, names: true, light: ["E5", "F5"] },
          { do: "notes", pool: "E5 F5 G5", count: 9, times: 3, title: "The top three", text: "E is in the top space, F is on the top line, and G is right above it." },
          { do: "notes", pool: "A4 B4 C5 D5 E5 F5 G5", count: 14, times: 2, title: "The upper half", text: "Find the nearest C or G. Then count up or down from there." },
        ],
      },
      {
        id: "silent-night", title: "Silent Night", about: "The first part, with a left hand that plays broken chords", minutes: 25, song: "silent-night",
        steps: [
          { do: "press", keys: "C3/5 G3/1 E3/3 C3/5 G3/1 E3/3", hand: "l", title: "A rolling left hand", text: "Play the C chord low, high, middle, as in the waltz." },
          { do: "press", keys: "G2/5 D3/1 B2/3 C3/5 G3/1 E3/3", hand: "l", title: "From G to C", text: "Start on low G and play the G chord in the same order. Then play the C chord again." },
          { do: "press", keys: "F2/5 C3/1 A2/3 C3/5 G3/1 E3/3", hand: "l", title: "From F to C", text: "Now start on low F for the F chord, and go back to C. The order is still low, high, middle." },
          { do: "learn", music: song("silent-night"), parts: [[1, 8], [9, 16]], speeds: [0.6, 0.7], intro: "The finger numbers show you when your right hand moves. Leave the pedal out at first. Later, change it on beat 1 of every bar." },
        ],
      },
      {
        id: "silent-night-2", title: "Silent Night, to the end", about: "The high part, and then all of it", minutes: 10, song: "silent-night",
        steps: [
          { do: "learn", music: song("silent-night"), parts: [[17, 24]], speeds: [0.6], intro: "The tune goes up to high F here. Look at the finger numbers before you start." },
          { do: "play", music: song("silent-night"), hands: "l", bars: [5, 12], view: "sheet", title: "The pedal with the left hand", text: "Each time you play a low note, let the pedal up and press it again right away. Listen closely. You shouldn't hear any notes from the bar before." },
          { do: "beat", music: song("silent-night"), speed: 0.6, balance: true, view: "sheet", title: "The whole song", text: "Play softly and don't rush. Keep the left hand softer than the tune." },
        ],
      },
      yourFingers,
      {
        id: "below-bass", title: "Below the bass lines", about: "Four low notes", minutes: 5,
        steps: [
          { do: "say", title: "Down from low G", text: "You know F, just below the bottom line. E is on the first short line below the staff. D hangs under that short line, and C is on the second one.", sheet: { left: "F2q E2 D2 C2" }, names: true, light: ["C2", "D2", "E2", "F2"] },
          { do: "notes", pool: "E2 F2 G2", key: "bass", count: 9, times: 3, title: "G, F, and E", text: "Low G is on the bottom line. Count down from there." },
          { do: "notes", pool: "C2 D2 E2", key: "bass", count: 9, times: 3, title: "E, D, and C", text: "E is on the first short line, and D hangs under it. C is on the second short line." },
          { do: "notes", pool: "C2 D2 E2 F2 G2", key: "bass", count: 10, times: 2, title: "All five", text: "Here are all the low notes from G down to C, in mixed order." },
        ],
      },
    ],
  },
  {
    id: "expression", title: "Jumps and minor keys", about: "The left hand starts to jump, and the songs get longer.",
    lessons: [
      {
        id: "chord-patterns", title: "Three ways to play a chord", about: "All at once, one by one, and as a waltz", minutes: 4,
        steps: [
          { do: "play", music: { left: "C3+E3+G3h./531|C3q/5 E3/3 G3/1|C3/5 E3+G3/31 E3+G3|C3h./5", time: [3, 4] }, view: "sheet", title: "One chord, three ways", text: "This is the C chord in every bar. First play all three notes together, then one by one. In bar 3, play the low note first, then the other two together, twice." },
          { do: "play", music: { right: "E4h./3|D4/2|F4/4|E4/3", left: "C3q/5 E3+G3/31 E3+G3|B2/5 D3+G3/31 D3+G3|B2/5 D3+G3/31 D3+G3|C3h./5", time: [3, 4] }, hands: "l", view: "sheet", title: "The left hand alone", text: "Play the low note, then the other two together, twice. For G, the little finger plays B, and fingers 3 and 1 play D and G." },
          { do: "beat", music: { right: "E4h./3|D4/2|F4/4|E4/3", left: "C3q/5 E3+G3/31 E3+G3|B2/5 D3+G3/31 D3+G3|B2/5 D3+G3/31 D3+G3|C3h./5", time: [3, 4], bpm: 100 }, speed: 0.6, view: "sheet", title: "A waltz with chords", text: "Now your right hand joins in, with one long note in each bar. In the left hand, play the low note a little louder and the rest softer." },
          { do: "press", keys: "C3/5 E3/3 G3/1 C2/5", hand: "l", ask: "C, E, G, and then the C one octave below the first one.", title: "One octave down", heed: "After G, your arm moves left, and the little finger plays low C.", text: "After C, E, and G, play the C one octave below the first one. Look at that key before your hand moves." },
          { do: "play", music: { left: "C2q/5 C3+E3h/21|C2q/5 C3+E3h/21|G2q/5 G3+B3h/21|C2q/5 C3+E3h/21", time: [3, 4] }, view: "sheet", title: "Jump from the low note to the chord", text: "Look at the chord first. Then move your whole arm up to it in a low curve, close to the keys." },
          { do: "beat", music: { left: "C2q/5 C3+E3h/21|C2q/5 C3+E3h/21|G2q/5 G3+B3h/21|C2q/5 C3+E3h/21", time: [3, 4], bpm: 60 }, speed: 0.8, view: "sheet", title: "The jump with the beat", text: "Let go of the low note a little early, so your hand has time to move. Get your fingers over the chord before you have to play it." },
        ],
      },
      {
        id: "clementine", title: "Clementine", about: "The left hand jumps from a low note to a chord", minutes: 15, song: "clementine",
        steps: [
          { do: "press", keys: "F2/5 F3/2 A3/1", hand: "l", title: "The jump", heed: "Left hand on low F. Look at the next key before you move.", text: "Play low F, then the F and A higher up. Look at the next key before your hand leaves low F." },
          { do: "press", keys: "C3/5 E3/3 Bb3/1", hand: "l", title: "The C7 chord", text: "Leave G out of the C chord and add B flat. You'll see it written as C7. It sounds as if F should come next." },
          { do: "learn", music: song("clementine"), parts: [[1, 5], [6, 9]], speeds: [0.5, 0.7], intro: "This is an old song in F. Your left hand has 1 beat to reach each chord, then holds it for 2 beats. When you know the notes well, change the pedal on beat 1 of every bar. The pedal keeps the low note sounding while your hand moves." },
        ],
      },
      {
        id: "minor", title: "In a minor key", about: "Greensleeves", minutes: 24, song: "greensleeves",
        steps: [
          { do: "press", keys: "A3/1 B3/2 C4/3 D4/1 E4/2 F4/3 G4/4 A4/5", hand: "r", title: "The A minor scale", text: "Start with your right thumb on the A just below middle C. This scale uses only white keys, like C major. Listen to how much darker it sounds." },
          { do: "press", keys: "A2/5 E3/2 A3/1", hand: "l", title: "The left hand pattern", text: "Play A, E, and the next A. The middle note of the chord, C, is left out here. The right hand often plays it in the tune." },
          { do: "press", keys: "A4/3 G#4/2 A4/3", hand: "r", title: "One black key", text: "In A minor, G is often played as G sharp. It sounds as if A should come next. This tune also has F sharp in a few bars." },
          { do: "press", keys: "C5/4 B4/3 A4/1 G#4/3 F#4/2 G#4/3 A4/4", hand: "r", title: "Finger 3 climbs over", text: "Near the end, the thumb plays A. Then finger 3 climbs over it to G sharp." },
          { do: "learn", music: song("greensleeves"), parts: [[1, 9], [10, 17]], speeds: [0.5, 0.7], intro: "This tune is more than 400 years old. When you know the notes well, change the pedal on beat 1 of every bar." },
        ],
      },
      {
        id: "minor-2", title: "Greensleeves, to the end", about: "The high part, and then all of it", minutes: 30, song: "greensleeves",
        steps: [
          { do: "learn", music: song("greensleeves"), parts: [[18, 25], [26, 33]], speeds: [0.5], intro: "This part starts on high G. You already know the ending from the first part." },
          { do: "beat", music: song("greensleeves"), speed: 0.5, view: "sheet", title: "The whole song", text: "Start softly. The high part comes twice, first loud and then soft. Keep the left hand even, with one note on every beat." },
        ],
      },
      {
        id: "joy-to-the-world", title: "D major in a carol", about: "Joy to the World starts with a scale", minutes: 35, song: "joy-to-the-world",
        steps: [
          { do: "press", keys: "D4/1 E4/2 F#4/3 G4/1 A4/2 B4/3 C#5/4 D5/5", hand: "r", title: "D major", text: "D major has two sharps, F sharp and C sharp. Use your right hand, with the same fingers as in C major." },
          { do: "press", keys: "D5/5 C#5/4 B4/3 A4/2 G4/1 F#4/3 E4/2 D4/1", hand: "r", title: "The scale going down", text: "The song starts with these notes. After the thumb plays G, finger 3 climbs over it to F sharp." },
          { do: "learn", music: song("joy-to-the-world"), parts: [[1, 8], [9, 14], [15, 20]], speeds: [0.5, 0.7], intro: "You already know the first notes, the scale going down. The left hand plays only three different notes, D, A, and G." },
        ],
      },
      {
        id: "canon", title: "Canon in D", about: "The same 8 left hand notes, over and over", minutes: 38, song: "canon",
        steps: [
          { do: "press", keys: "D3/1 A2/2 B2/1 F#2/4 G2/3 D2/5 G2/3 A2/2", hand: "l", title: "The left hand never changes", text: "The left hand repeats these 8 notes until the last bar. Once you can play them, you know almost the whole left hand part." },
          { do: "press", keys: "F#4/3 D4/2 E4/1 C#5/4 D5/1 F#5/3 A5/5 A4/1", hand: "r", title: "The hard part, bars 13 and 14", heed: "Right hand. The thumb goes under finger 2, and later under finger 4.", text: "In your right hand, the thumb first goes under finger 2 to E. Then finger 4 plays C sharp, and the thumb goes under it to D." },
          { do: "learn", music: song("canon"), speeds: [0.6, 0.7], intro: "D major has 2 sharps, F sharp and C sharp. The highest note is A, on the first short line above the staff. Change the pedal with every left hand note." },
        ],
      },
    ],
  },
  signsOnPage,
  { ...technique, id: "scales", title: "First scales and arpeggios", about: "Scales in C, G, and D with both hands, long broken chords, and every key in a row.", lessons: technique.lessons.slice(0, 7).flatMap((one) => (one.id === "scales-d" ? [one, frereRound] : [one])) },
  { ...more, lessons: more.lessons.flatMap((one) => (one.id === "seventh-chords" ? [one, chordSigns, gymnopedie] : one.id === "calm" ? [one, sixteenths] : one.id === "another-key" ? [one, { ...chordsInKeys, steps: [...chordsInKeys.steps.slice(0, -1), tuneFirst, fromLetters, ...chordsInKeys.steps.slice(-1)] }] : [one])) },
  {
    id: "pieces", title: "Real pieces", about: "Well-known pieces by Bach, Petzold, and Beethoven. Go from top to bottom. Most people need many weeks for this part, and that's normal.",
    lessons: [
      {
        id: "prelude-1", title: "Prelude in C, bars 1 to 11", about: "Bach. The same pattern in every bar", minutes: 20, song: "prelude",
        steps: [
          { do: "say", title: "Short rests", text: "You know the eighth rest, with one hook. A rest with two hooks is a sixteenth rest. You don't have to count them here. They only show which notes come in later.", sheet: { right: "re G4s C5 E5 G4 C5 E5 rh", left: ["C4h/3 rh", "rs E4e.~/1 E4q rh"] } },
          { do: "say", title: "Hold both keys", text: "Your left hand plays C, then E. Keep both keys down while your right hand plays its six notes. On the page, C has its stem down and E has its stem up.", light: ["C4", "E4"] },
          { do: "notes", pool: "C4 D4 E4 A3 B3", key: "bass", count: 10, times: 2, title: "Above the bass staff", text: "In this piece the left hand goes above middle C. D sits on top of the first short line. E is on the second one." },
          { do: "press", keys: "C4/3 E4/1", hand: "l", title: "Two notes for the left hand", text: "Play C with finger 3, then E with your thumb." },
          { do: "press", keys: "G4/1 C5/2 E5/4", hand: "r", title: "Three notes for the right hand", text: "Play G, C, and E with fingers 1, 2, and 4." },
          { do: "press", keys: "C4/3 E4/1 G4/1 C5/2 E5/4", split: 2, title: "All five in a row", text: "Your left hand plays the first two notes, and your right hand plays the other three." },
          { do: "play", music: { left: "C4+E4w/31|C4+D4/21|B3+D4/31|C4+E4/31", right: "G4+C5+E5w/124|A4+D5+F5/124|G4+D5+F5/124|G4+C5+E5/124" }, view: "sheet", title: "First as chords", text: "Press all five keys at once. This way your hands learn where to go in each bar." },
          { do: "listen", music: song("prelude"), bars: [1, 11], title: "Prelude in C", text: "Each bar uses one chord. You hear the pattern twice, and then the next chord comes." },
          { do: "play", music: song("prelude"), once: true, bars: [1, 4], title: "Bars 1 to 4", text: "The left hand plays its two notes. Then the right hand plays its three notes twice. In each bar you do all of that two times. Change the pedal at the start of every bar." },
          { do: "play", music: preludeChords(5, 8), view: "sheet", title: "The next four chords", text: "Press all five keys at once again." },
          { do: "play", music: song("prelude"), once: true, bars: [5, 8], title: "Bars 5 to 8", text: "The pattern stays the same. Keep your thumb loose. While you repeat a chord, look ahead to the next one." },
          { do: "play", music: preludeChords(9, 11), view: "sheet", title: "Three more chords", text: "Press all five keys at once first, as before." },
          { do: "play", music: song("prelude"), once: true, bars: [9, 11], title: "Bars 9 to 11", text: "This part ends in bar 11, on a G chord." },
          { do: "beat", music: song("prelude"), bars: [1, 11], speed: 0.5, title: "With the beat", text: "Play it at 50% of full speed. Play as evenly as a clock ticks." },
        ],
      },
      {
        id: "minuet", title: "Minuet in G", about: "The first half, without the quick extra notes. It's about 300 years old", minutes: 35, song: "minuet",
        steps: [
          { do: "play", music: { left: "G3h/5 A3q/4|B3h./3|C4/2|B3/3|A3/4|G3/5", time: [3, 4] }, view: "sheet", title: "A tune for the left hand", text: "In this piece the left hand has a tune of its own. Play it alone first." },
          { do: "press", keys: "D4/1 B3/2 G3/4", hand: "l", title: "Up to D", text: "Your left thumb plays the D just above middle C. Then go down to B and G." },
          { do: "play", music: { right: "B4q/3 C5/4 D5/5|C5/4 B4/3 A4/2|B4/3 A4/2 G4/1|G4h./1", left: "G3h/5 B3q/3|A3h/4 C4q/2|D4q/1 C4/2 B3/3|G3h./5", time: [3, 4], bpm: 90 }, view: "sheet", title: "Both hands move", text: "First both hands go up. Then the right hand goes down while the left goes up. After that, both go down. You can try each hand alone first." },
          { do: "beat", music: { right: "B4q/3 C5/4 D5/5|C5/4 B4/3 A4/2|B4/3 A4/2 G4/1|G4h./1", left: "G3h/5 B3q/3|A3h/4 C4q/2|D4q/1 C4/2 B3/3|G3h./5", time: [3, 4], bpm: 90 }, speed: 0.6, view: "sheet", title: "Both hands with the beat", text: "Play it at 60% of full speed. Hold the long notes in the left hand." },
          { do: "learn", music: song("minuet"), parts: [[1, 4], [5, 8], [9, 12], [13, 16]], speeds: [0.5, 0.7], intro: "This piece comes from the notebook of Anna Magdalena Bach. For a long time people thought her husband wrote it, but it was Christian Petzold. A minuet is a dance. Join the eighths, and play the notes with dots short and light. OddKeys added those dots." },
        ],
      },
      {
        id: "fur-elise", title: "Für Elise", about: "Beethoven. The beginning of the piece", minutes: 35, song: "fur-elise",
        steps: [
          { do: "say", title: "3/8", text: "Here an eighth note is one beat, and each bar has three beats. Two sixteenths fill one beat.", sheet: { right: "E5e C5 A4|E5s D5 C5 B4 A4e", time: [3, 8] } },
          { do: "press", keys: "E5/5 D#5/4 E5/5 D#5/4 E5/5 B4/2 D5/4 C5/3 A4/1", hand: "r", title: "The nine notes everyone knows", text: "Use your right hand. Go back and forth between high E and D sharp with fingers 5 and 4. Then play B, D, C, and A." },
          { do: "press", keys: "A2/5 E3/2 A3/1 C4/1 E4/2 A4/4", split: 3, title: "Three notes in each hand", text: "Play three notes with the left hand, then three with the right. Don't keep the left hand stretched. Move it along to each key." },
          { do: "play", music: { right: "E5s/5 D#5/4 E5/5 B4/2 D5/4 C5/3|A4e/1 rs C4/1 E4/2 A4/4|B4e/5 rs E4/1 G#4/2 B4/4|C5q/5 re", left: "R|A2s/5 E3/2 A3/1 r re|E2s/5 E3/1 G#3/2 r re|A2s/5 E3/2 A3/1 r re", time: [3, 8], key: "Am" }, view: "sheet", title: "From hand to hand", text: "Now put both parts together. The left hand starts each broken chord, and the right hand finishes it. For the low G sharp, left finger 2 climbs over the thumb." },
          { do: "learn", music: song("fur-elise"), parts: [[1, 5], [6, 9], [10, 17]], speeds: [0.5, 0.7], intro: "Beethoven wrote this in 1810. Count three eighths in each bar. Press the pedal with each low note of the left hand, and let it up when the left hand rests." },
        ],
      },
      {
        id: "prelude-2", title: "Prelude in C, bars 12 to 24", about: "The middle part, with some unusual chords", minutes: 25, song: "prelude",
        steps: [
          { do: "play", music: preludeChords(12, 15), view: "sheet", title: "First as chords", text: "Press all five keys at once, so your hands learn where to go." },
          { do: "play", music: preludeChords(16, 19), view: "sheet", title: "The next four chords", text: "The left hand goes down to the C below middle C. That's one octave lower than at the start." },
          { do: "press", keys: "F2/5 F3/1", hand: "l", together: true, title: "An octave on the left", text: "Use your little finger and thumb. Open your hand first, and relax it after you press. If that's too wide, play the low key first and let it go." },
          { do: "play", music: preludeChords(20, 24), view: "sheet", title: "The unusual chords", text: "These are meant to sound a bit strange. Find the keys for one hand first, then for the other." },
          { do: "play", music: song("prelude"), once: true, bars: [12, 15], title: "Bars 12 to 15", text: "From bar to bar, the left hand moves down in small steps." },
          { do: "play", music: song("prelude"), once: true, bars: [16, 19], title: "Bars 16 to 19", text: "In bar 19 you're back on the C chord, one octave lower than at the start." },
          { do: "play", music: song("prelude"), once: true, bars: [20, 24], title: "Bars 20 to 24", text: "Now come the unusual chords. Go slowly, and listen to each one." },
          { do: "beat", music: song("prelude"), bars: [12, 24], speed: 0.45, title: "With the beat", text: "Play it at 45% of full speed." },
          { do: "beat", music: song("prelude"), bars: [1, 24], speed: 0.5, title: "From the start to here", text: "Play it at 50% of full speed. This is already two thirds of the piece." },
        ],
      },
      {
        id: "prelude-3", title: "Prelude in C, to the end", about: "The last part, and then the whole piece", minutes: 27, song: "prelude",
        steps: [
          { do: "play", music: preludeChords(25, 32), view: "sheet", title: "First as chords", text: "These are bars 25 to 32. Press all five keys at once." },
          { do: "play", music: song("prelude"), once: true, bars: [25, 28], title: "Bars 25 to 28", text: "The left little finger plays low G in every bar here." },
          { do: "play", music: song("prelude"), once: true, bars: [29, 32], title: "Bars 29 to 32", text: "The left little finger stays on low G until bar 31. In bar 32 it goes down to low C." },
          { do: "say", title: "Low notes for the right hand", text: "F is on the third short line. E hangs under it. D is on the fourth.", sheet: { right: "F3q E3 D3 r" }, names: true, light: ["F3", "E3", "D3"] },
          { do: "play", music: song("prelude"), hands: "r", once: true, bars: [33, 34], view: "sheet", title: "The new pattern, right hand", text: "The right hand goes up the chord. On the way down it turns back a few times. The finger numbers show you where the thumb goes." },
          { do: "play", music: song("prelude"), once: true, bars: [33, 35], title: "The last three bars", text: "The pattern changes here, so go slowly." },
          { do: "beat", music: song("prelude"), bars: [25, 35], speed: 0.45, title: "With the beat", text: "Play it at 45% of full speed." },
          { do: "beat", music: song("prelude"), speed: 0.55, title: "All 35 bars", text: "Play it at 55% of full speed. Remember to breathe while you play. If your arm gets tired, stop and rest." },
        ],
      },
    ],
  },
  { ...harder, lessons: [...prepared,
    {
      id: "on-your-own", title: "On your own", about: "How to learn any piece from here", minutes: 9,
      steps: [
        { do: "say", title: "You know how it works", text: "Listen to the piece first. Take four bars, and learn each hand alone, then both together. Go on with the next four. Play faster only when you know the notes." },
        { do: "press", keys: "G2/5 D3/2 B3/1 D3/2 A2/5 E3/2 C4/1 E3/2", hand: "l", title: "A left hand wider than an octave", heed: "Left hand. Let go of the low key, and let the arm carry the thumb up.", text: "Use fingers 5, 2, 1, and 2. Don't keep your hand stretched. Let go of the low key, and let your arm carry the thumb up." },
        { do: "say", title: "Signs you may see in other pieces", text: "Play a tiny note quickly, just before the next one. The letters tr mean a trill: you go back and forth quickly between two neighboring notes. If a chord has a wavy line beside it, play its notes one after the other, from the lowest up." },
        { do: "say", title: "A clef can change", text: "Sometimes there's a new clef in the middle of a line. From there on, read the notes in that clef." },
        { do: "say", title: "One last page, without help", text: "OddKeys won't play this piece for you or show you the fingers. First find out which key it's in. Then tap the rhythm.", sheet: { ...alone, right: alone.right!.split("|").slice(0, 4).join("|"), left: alone.left!.split("|").slice(0, 4).join("|"), chords: "G|G|Am D7|G" } },
        { do: "say", title: "The second line", text: "Now look for the places where your hand has to move.", sheet: { ...alone, right: alone.right!.split("|").slice(4).join("|"), left: alone.left!.split("|").slice(4).join("|"), chords: "G|G C|D D7|G" } },
        { do: "play", once: true, help: "lost", music: alone, view: "sheet", title: "Learn it your way", text: "You can start with one hand or with both. Use the menu to go back as often as you like." },
        { do: "beat", music: alone, speed: 0.6, help: "lost", view: "sheet", title: "Now play it with the beat", text: "Play it at 60% of full speed. You decide where it's loud and where it's soft." },
        { do: "say", title: "Any song you like", text: "Under Songs you can open music files from the internet. Their names end in .mid, .musicxml, or .mxl. OddKeys splits the song into parts and waits for you, as it did here." },
        { do: "say", title: "What comes next", text: "The next lessons are scales and arpeggios in the other keys. Learn one when a song needs it. Come back for the warm-up now and then." },
      ],
    },
  ] },
  { ...technique, title: "The other keys", about: "Scales and arpeggios for the rest of the keys. Learn one when a song needs it, or go from top to bottom.", lessons: technique.lessons.slice(7).filter((one) => !prepared.includes(one)) },
];

export const lessons: Lesson[] = units.flatMap((unit) => unit.lessons);
export const lessonOf = (id: string) => lessons.find((lesson) => lesson.id === id);
export const unitOf = (id: string) => units.find((unit) => unit.lessons.some((lesson) => lesson.id === id))!;
