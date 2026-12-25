/** The course: from the first key to whole pieces. Every lesson has one new thing, and ends with playing it. */
import type { Step } from "../app/steps.ts";
import { song } from "./songs.ts";

export interface Lesson { id: string; title: string; about: string; minutes: number; steps: Step[]; song?: string }
export interface Unit { id: string; title: string; about: string; lessons: Lesson[] }

const C = "C4/1 D4/2 E4/3 F4/4 G4/5";
const leftC = "C3/5 D3/4 E3/3 F3/2 G3/1";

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
          { do: "say", title: "The lowest key opens the menu", text: "While you play, the very first key on the left pauses the lesson. From there you can go back, skip, or stop. Nothing here is locked, and mistakes cost nothing." },
        ],
      },
      {
        id: "black-keys", title: "Groups of two and three", about: "The map that is printed on every piano", minutes: 3,
        steps: [
          { do: "say", title: "Look at the black keys", text: "They come in groups: two, three, two, three. That pattern tells you where you are.", light: ["C#4", "D#4", "F#4", "G#4", "A#4"] },
          { do: "find", group: 2, count: 4, title: "Find groups of two", text: "Press both black keys of a group at once. Then find another group.", help: true },
          { do: "find", group: 3, count: 4, title: "Now groups of three", text: "All three at once, in four different places.", help: true },
          { do: "find", group: 2, count: 3, title: "Two again, without the lights", text: "Three different groups of two." },
          { do: "ask", title: "How many black keys are in a group?", answers: ["Always two", "Two or three", "Always four"], right: 1, why: "Two, then three, then two again, all the way up." },
        ],
      },
      {
        id: "find-c", title: "Every C on the piano", about: "The key you will always find first", minutes: 3,
        steps: [
          { do: "say", title: "This is C", text: "C is the white key just to the left of a group of two black keys.", light: ["C4"] },
          { do: "press", keys: "C4", title: "Press this C", text: "It is called middle C, because it is near the middle of the piano." },
          { do: "find", letter: "C", count: 8, title: "Find all 8 of them", text: "Left of every group of two. They all sound alike, only lower or higher.", help: true },
          { do: "find", letter: "C", count: 5, title: "Now without help", text: "Any 5 different Cs. Look for the two black keys." },
          { do: "press", keys: "C4", dark: true, title: "Where was middle C?", text: "It is the fourth C from the left. The keys light up if you need them." },
        ],
      },
      {
        id: "cde", title: "C, D, and E", about: "The neighbors around the two black keys", minutes: 3,
        steps: [
          { do: "press", keys: "C4 D4 E4", title: "Three keys around two", text: "C is left of the two black keys, D between them, and E right of them." },
          { do: "press", keys: "E4 D4 C4 D4 E4 C4", title: "Back and forth", text: "Say the letters out loud while you play. It helps more than you think." },
          { do: "find", letter: "D", count: 4, title: "Find 4 Ds", text: "D sits between the two black keys." },
          { do: "find", letter: "E", count: 4, title: "Find 4 Es", text: "E is right of the two black keys." },
          { do: "letters", pool: "C D E", count: 9, title: "Press the letter", text: "Anywhere on the piano." },
        ],
      },
      {
        id: "fgab", title: "F, G, A, and B", about: "The neighbors around the three black keys", minutes: 4,
        steps: [
          { do: "press", keys: "F4 G4 A4 B4", title: "Four keys around three", text: "F is left of the three black keys. Then come G and A, and B is right of them." },
          { do: "press", keys: "B4 A4 G4 F4 G4 A4 B4", title: "Down and up again", text: "Say the letters. After G the alphabet starts over with A." },
          { do: "find", letter: "F", count: 4, title: "Find 4 Fs", text: "Left of the group of three." },
          { do: "find", letter: "B", count: 4, title: "Find 4 Bs", text: "Right of the group of three." },
          { do: "letters", pool: "F G A B", count: 10, title: "Press the letter", text: "Anywhere on the piano." },
        ],
      },
      {
        id: "all-letters", title: "All seven letters", about: "A to G, everywhere", minutes: 3,
        steps: [
          { do: "press", keys: "C4 D4 E4 F4 G4 A4 B4 C5", title: "Walk from C to C", text: "Seven letters, and then it starts again. From one C to the next is called an octave." },
          { do: "ask", title: "Which letter comes after G?", answers: ["H", "A", "C"], right: 1, why: "There are only seven letters: A, B, C, D, E, F, G." },
          { do: "letters", pool: "C D E F G A B", count: 14, title: "Any letter now", text: "Look for the black keys first, then the letter." },
        ],
      },
    ],
  },
  {
    id: "right-hand", title: "Your right hand", about: "Five fingers, a steady beat, and your first songs.",
    lessons: [
      {
        id: "fingers", title: "Fingers have numbers", about: "Five fingers on five keys", minutes: 3,
        steps: [
          { do: "say", title: "Your thumb is 1", text: "Then come 2, 3, 4, and the little finger is 5. Curve your hand as if you held an orange, and let your wrist hang loose.", light: [{ midi: 60, finger: 1 }, { midi: 62, finger: 2 }, { midi: 64, finger: 3 }, { midi: 65, finger: 4 }, { midi: 67, finger: 5 }] },
          { do: "press", keys: C, hand: "r", title: "Thumb on middle C", text: "One finger for each key, 1 to 5. The numbers are on the keys." },
          { do: "press", keys: "G4/5 F4/4 E4/3 D4/2 C4/1", hand: "r", title: "And back down", text: "Leave the fingers on their keys, even when they don't play." },
          { do: "press", keys: "C4/1 E4/3 D4/2 F4/4 E4/3 G4/5 F4/4 D4/2 C4/1", hand: "r", title: "A bit of zigzag", text: "Fingers 4 and 5 feel weak. Everyone's do at first." },
          { do: "press", keys: "C4/1 G4/5 D4/2 E4/3 F4/4 C4/1", hand: "r", dark: true, title: "From memory now", text: "Play C, G, D, E, F, C. The keys only light up if you wait." },
        ],
      },
      {
        id: "steps-skips", title: "Steps and skips", about: "How tunes move", minutes: 3,
        steps: [
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/4 G4/5", hand: "r", title: "These are steps", text: "From one white key to the next one." },
          { do: "press", keys: "C4/1 E4/3 G4/5 E4/3 C4/1", hand: "r", title: "These are skips", text: "One key is left out in between." },
          { do: "ask", title: "Step or skip?", text: "Listen, then choose.", answers: ["A step", "A skip"], right: 1, why: "It left one key out.", play: { right: "C4h E4h" } },
          { do: "ask", title: "And this one?", text: "Listen, then choose.", answers: ["A step", "A skip"], right: 0, why: "They are neighbors.", play: { right: "F4h G4h" } },
          { do: "echo", lit: true, phrases: ["C4 D4 E4", "E4 D4 C4", "C4 E4 G4", "G4 E4 C4"], title: "Play it back", text: "Listen first. The keys light up." },
          { do: "echo", phrases: ["C4 D4 C4", "C4 E4 C4", "C4 D4 E4 C4"], title: "Now only with your ears", text: "Each one starts on middle C." },
        ],
      },
      {
        id: "beat", title: "The beat", about: "One, two, three, four", minutes: 4,
        steps: [
          { do: "say", title: "Music has a pulse", text: "You can tap your foot to it. We count it in fours: 1, 2, 3, 4. Four beats together are one bar." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4q C4 C4 C4|C4 C4 C4 C4", bpm: 70 }, title: "One key on each beat", text: "Any key will do. First you hear 4 clicks, then you start." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4h C4|C4 C4|C4w|C4w", bpm: 70 }, title: "Longer notes", text: "A long bar is a long note. Hold two beats, later four." },
          { do: "beat", anyKey: true, view: "falling", speed: 1, music: { right: "C4q C4 C4h|C4q C4 C4h|C4w|C4q C4 C4h", bpm: 75 }, title: "Mix them", text: "Short, short, long. Keep counting to 4." },
        ],
      },
      {
        id: "hot-cross-buns", title: "Your first song", about: "Hot Cross Buns, with three keys", minutes: 4, song: "hot-cross-buns",
        steps: [
          { do: "listen", view: "falling", music: song("hot-cross-buns"), title: "Hot Cross Buns", text: "It needs three keys: E, D, and C." },
          { do: "play", music: song("hot-cross-buns"), help: "lit", view: "falling", title: "Now you", text: "The next note waits for you. Nobody is counting." },
          { do: "play", music: song("hot-cross-buns"), help: "stuck", view: "falling", title: "Once more, without the lights", text: "Watch the falling notes. If you get stuck, the key lights up." },
          { do: "beat", music: song("hot-cross-buns"), view: "falling", speed: 0.7, title: "With the beat", text: "4 clicks, then you play. If you miss one, just go on." },
          { do: "say", title: "You played a song", text: "Every other song works the same way: listen, go slowly, then add the beat." },
        ],
      },
      {
        id: "mary", title: "Mary Had a Little Lamb", about: "One more key", minutes: 4, song: "mary",
        steps: [
          { do: "listen", view: "falling", music: song("mary"), title: "Mary Had a Little Lamb", text: "You know this one. Listen for the one high G." },
          { do: "play", music: song("mary"), bars: [1, 4], help: "lit", view: "falling", title: "The first half", text: "Thumb on middle C, one finger for each key." },
          { do: "play", music: song("mary"), bars: [5, 8], help: "lit", view: "falling", title: "The second half", text: "It starts the same way." },
          { do: "play", music: song("mary"), view: "falling", title: "All of it", text: "Try not to look at your hand all the time." },
          { do: "beat", music: song("mary"), view: "falling", speed: 0.7, title: "With the beat", text: "70% of full speed." },
          { do: "beat", music: song("mary"), view: "falling", speed: 0.9, title: "A little faster", text: "90% now." },
        ],
      },
      {
        id: "ode-first", title: "Ode to Joy", about: "Beethoven, with five fingers", minutes: 5, song: "ode-first",
        steps: [
          { do: "listen", view: "falling", music: song("ode-first"), title: "Ode to Joy", text: "Beethoven wrote it for his ninth symphony. The tune is almost only steps." },
          { do: "play", music: song("ode-first"), bars: [1, 4], help: "lit", view: "falling", title: "Up and down", text: "All five fingers have work now." },
          { do: "play", music: song("ode-first"), bars: [5, 8], help: "lit", view: "falling", title: "Nearly the same again", text: "Only the end is different." },
          { do: "play", music: song("ode-first"), view: "falling", title: "All of it", text: "Slowly and evenly is better than fast." },
          { do: "beat", music: song("ode-first"), view: "falling", speed: 0.6, title: "With the beat", text: "60% of full speed." },
          { do: "beat", music: song("ode-first"), view: "falling", speed: 0.8, title: "A little faster", text: "80% now." },
        ],
      },
    ],
  },
  {
    id: "reading", title: "Read music", about: "Five lines, and what the dots on them mean.",
    lessons: [
      {
        id: "staff", title: "Five lines", about: "Higher on the page, further right on the piano", minutes: 4,
        steps: [
          { do: "say", title: "This is a staff", text: "Notes sit on five lines and in the four spaces between them. Higher on the page means further right on the piano.", sheet: { right: "C4q D4 E4 F4|G4w" }, names: true },
          { do: "say", title: "The curly sign is the treble clef", text: "It says: these notes are for the upper half of the piano, mostly for your right hand. Middle C has a small line of its own, below the five.", sheet: { right: "C4w" }, names: true, light: ["C4"] },
          { do: "play", music: { right: "C4q/1 D4/2 E4/3 D4/2|C4w/1" }, help: "lit", names: true, view: "sheet", title: "C, D, E on the page", text: "Under the lines are the letters. Follow the marker." },
          { do: "notes", pool: "C4 D4 E4", count: 10, title: "Which key is it?", text: "Look at the note, press the key. C hangs on its own line, D hangs below the lines, E sits on the lowest line." },
        ],
      },
      {
        id: "read-cg", title: "C to G on the page", about: "The five keys you already know", minutes: 4,
        steps: [
          { do: "play", music: { right: "C4q/1 D4/2 E4/3 F4/4|G4w/5" }, help: "lit", names: true, view: "sheet", title: "Line, space, line, space", text: "Every step on the piano is a step on the page: from a line to the next space, and on to the next line." },
          { do: "notes", pool: "E4 F4 G4", count: 9, title: "E, F, and G", text: "E is on the lowest line. F is in the space above it. G is on the second line." },
          { do: "notes", pool: "C4 D4 E4 F4 G4", count: 14, title: "All five", text: "Don't guess. Find the lowest line, that is E, and count from there." },
        ],
      },
      {
        id: "read-moves", title: "Read the moves, not the letters", about: "What good readers do", minutes: 4,
        steps: [
          { do: "say", title: "Look at the distance", text: "From a line to the next space is a step. From a line to the next line is a skip. You don't need the letter to play it.", sheet: { right: "E4q F4 E4 G4|E4 G4 F4 E4" } },
          { do: "ask", title: "Step or skip?", answers: ["A step", "A skip"], right: 1, why: "From line to line, one space is left out.", sheet: { right: "E4h G4h" } },
          { do: "ask", title: "And here?", answers: ["A step", "A skip"], right: 0, why: "From a space to the next line.", sheet: { right: "F4h G4h" } },
          { do: "play", music: { right: "C4q/1 D4 E4 D4|E4 F4 G4 F4|E4 D4 E4 C4|D4 C4 C4h" }, view: "sheet", title: "Only steps, and one skip", text: "No lights this time. Follow the shape of the line." },
          { do: "play", music: { right: "C4q/1 E4 G4 E4|F4 D4 E4 C4|D4 F4 E4 G4|E4 D4 C4h" }, view: "sheet", title: "Now many skips", text: "Line to line, space to space." },
        ],
      },
      {
        id: "note-lengths", title: "How long is a note?", about: "Quarter, half, and whole notes", minutes: 4,
        steps: [
          { do: "say", title: "The shape says how long", text: "Black with a stem: 1 beat, a quarter note. Hollow with a stem: 2 beats, a half note. Hollow without a stem: 4 beats, a whole note.", sheet: { right: "C4q C4 C4h|C4w" } },
          { do: "ask", title: "How many beats is this note?", answers: ["1", "2", "4"], right: 1, why: "Hollow with a stem is a half note, 2 beats.", sheet: { right: "E4h rh" } },
          { do: "say", title: "4/4", text: "The two numbers at the start say how to count. 4/4 means 4 quarter notes in every bar. The thin lines mark where a bar ends.", sheet: { right: "C4q D4 E4 F4|G4h G4|C4w" } },
          { do: "beat", music: { right: "C4q/1 C4 D4h/2|E4q/3 E4 F4h/4|G4w/5|C4w/1", bpm: 80 }, speed: 0.9, view: "sheet", title: "Read and count", text: "Count 1, 2, 3, 4 out loud while you play." },
        ],
      },
      {
        id: "clair-de-la-lune", title: "Au clair de la lune", about: "Your first song from the page", minutes: 5, song: "clair-de-la-lune",
        steps: [
          { do: "say", title: "Before you play, look", text: "Where does it start? Are there skips? Is a part repeated? Here bars 5 to 8 are the same as bars 1 to 4.", sheet: song("clair-de-la-lune") },
          { do: "play", music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", title: "Four bars", text: "Read ahead: while you play a note, look at the next one." },
          { do: "play", music: song("clair-de-la-lune"), view: "sheet", title: "All of it", text: "The second half is the first half again." },
          { do: "beat", music: song("clair-de-la-lune"), view: "sheet", speed: 0.7, title: "With the beat", text: "70% of full speed." },
        ],
      },
      {
        id: "jingle-first", title: "Jingle Bells", about: "With one hand", minutes: 5, song: "jingle-first",
        steps: [
          { do: "listen", music: song("jingle-first"), title: "Jingle Bells", text: "The part everyone sings." },
          { do: "play", music: song("jingle-first"), bars: [1, 4], view: "sheet", title: "Three Es, three Es", text: "Then a skip up to G." },
          { do: "play", music: song("jingle-first"), bars: [5, 8], view: "sheet", title: "Then the Fs", text: "Bar 8 jumps from D up to G." },
          { do: "play", music: song("jingle-first"), bars: [9, 16], view: "sheet", title: "Again, with the real ending", text: "Only the last two bars are new." },
          { do: "beat", music: song("jingle-first"), view: "sheet", speed: 0.6, title: "With the beat", text: "60% of full speed." },
          { do: "beat", music: song("jingle-first"), view: "sheet", speed: 0.8, title: "A little faster", text: "80% now." },
        ],
      },
    ],
  },
  {
    id: "left-hand", title: "Your left hand", about: "The other half of the piano, and the other clef.",
    lessons: [
      {
        id: "left-five", title: "Five fingers on the left", about: "The thumb is 1 here too", minutes: 3,
        steps: [
          { do: "say", title: "The left hand is a mirror", text: "The thumb is still 1 and the little finger 5. So now 5 is on the left.", light: [{ midi: 48, finger: 5, hand: "l" }, { midi: 50, finger: 4, hand: "l" }, { midi: 52, finger: 3, hand: "l" }, { midi: 53, finger: 2, hand: "l" }, { midi: 55, finger: 1, hand: "l" }] },
          { do: "press", keys: leftC, hand: "l", title: "Little finger on C", text: "The C just below middle C. Keys with a ring are for the left hand." },
          { do: "press", keys: "G3/1 F3/2 E3/3 D3/4 C3/5", hand: "l", title: "And back", text: "From the thumb to the little finger." },
          { do: "press", keys: "C3/5 E3/3 G3/1 F3/2 D3/4 E3/3 C3/5", hand: "l", title: "Zigzag", text: "This hand is probably slower. That is normal." },
        ],
      },
      {
        id: "bass-clef", title: "The bass clef", about: "The lines for the low half", minutes: 5,
        steps: [
          { do: "say", title: "This is the bass clef", text: "It says: these notes are for the lower half of the piano. The two dots sit around the line of F.", sheet: { left: "F3w" }, names: true, light: ["F3"] },
          { do: "play", music: { left: "C3q/5 D3/4 E3/3 F3/2|G3w/1" }, help: "lit", names: true, view: "sheet", title: "C to G, now down here", text: "C is in the second space. G is in the top space." },
          { do: "notes", pool: "C3 F3 G3", count: 9, title: "C, F, and G first", text: "F is the line between the dots. G sits right above it." },
          { do: "notes", pool: "C3 D3 E3 F3 G3", count: 14, title: "All five", text: "Start from F or C, then count the steps." },
        ],
      },
      {
        id: "aunt-rhody", title: "Go Tell Aunt Rhody", about: "A song for the left hand", minutes: 5, song: "aunt-rhody",
        steps: [
          { do: "listen", music: song("aunt-rhody"), title: "Go Tell Aunt Rhody", text: "The left hand gets the tune this time." },
          { do: "play", music: song("aunt-rhody"), bars: [1, 4], view: "sheet", title: "The first half", text: "It starts on E, with finger 3." },
          { do: "play", music: song("aunt-rhody"), bars: [5, 8], view: "sheet", title: "The second half", text: "It starts high, on G." },
          { do: "beat", music: song("aunt-rhody"), view: "sheet", speed: 0.7, title: "With the beat", text: "70% of full speed." },
        ],
      },
      {
        id: "both-clefs", title: "Both clefs", about: "Ten notes, two hands", minutes: 4,
        steps: [
          { do: "say", title: "The grand staff", text: "Piano music has both. The upper lines are for the right hand, the lower ones for the left. Middle C is between them.", sheet: { right: "C4q D4 E4 F4|G4w", left: "C3q D3 E3 F3|G3w" } },
          { do: "notes", pool: "C3 D3 E3 F3 G3 C4 D4 E4 F4 G4", count: 18, title: "Look at the clef first", text: "Then at the note." },
          { do: "play", music: { right: "C4q/1 D4 E4h|R|G4q/5 F4 E4h|R", left: "R|C3q/5 D3 E3h|R|G3q/1 F3 E3h" }, view: "sheet", title: "One hand asks, the other answers", text: "Put both hands on their five keys before you start." },
        ],
      },
    ],
  },
  {
    id: "both-hands", title: "Both hands", about: "The part that feels impossible, until it doesn't.",
    lessons: [
      {
        id: "taking-turns", title: "Taking turns", about: "Never both at once, yet", minutes: 4,
        steps: [
          { do: "play", music: { right: "C4q/1 D4 E4 F4|G4h/5 rh|R|rh C4h/1", left: "R|rh G3h/1|F3q/2 E3 D3 E3|C3h/5 rh" }, title: "Pass the tune along", text: "While one hand plays, the other one stays on its keys." },
          { do: "beat", music: { right: "C4q/1 D4 E4 F4|G4h/5 rh|R|rh C4h/1", left: "R|rh G3h/1|F3q/2 E3 D3 E3|C3h/5 rh", bpm: 90 }, speed: 0.7, title: "Without a gap", text: "Nobody should hear where the hands change." },
        ],
      },
      {
        id: "together", title: "The first time together", about: "One long note under a tune", minutes: 5,
        steps: [
          { do: "press", keys: "C3/5 C4/1", together: true, title: "Two keys, one moment", text: "Left little finger and right thumb. Drop both hands at the same time." },
          { do: "press", keys: "G3/1 G4/5", together: true, title: "And these two", text: "Left thumb, right little finger." },
          { do: "play", music: { right: "C4q/1 D4 E4 F4|G4w/5|G4q/5 F4 E4 D4|C4w/1", left: "C3w/5|G3/1|G3/1|C3/5" }, title: "The left hand holds", text: "Press the first note of each bar with both hands. Then the left one rests on its key while the right one goes on." },
          { do: "beat", music: { right: "C4q/1 D4 E4 F4|G4w/5|G4q/5 F4 E4 D4|C4w/1", left: "C3w/5|G3/1|G3/1|C3/5", bpm: 90 }, speed: 0.6, title: "With the beat", text: "Slowly. Both hands land on 1." },
        ],
      },
      {
        id: "mirror", title: "Mirror and shadow", about: "Two ways the hands move together", minutes: 5,
        steps: [
          { do: "play", music: { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "G3q/1 F3 E3 D3|C3 D3 E3 F3|G3w" }, title: "Like a mirror", text: "Both hands use the same finger. That feels natural." },
          { do: "play", music: { right: "C4q/1 D4 E4 D4|C4w", left: "C3q/5 D3 E3 D3|C3w" }, title: "Like a shadow", text: "The same letters, but different fingers. This is harder, so take it slowly." },
          { do: "play", music: { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "C3q/5 D3 E3 F3|G3 F3 E3 D3|C3w" }, title: "All five as a shadow", text: "If it falls apart, play one hand alone, then try again." },
          { do: "beat", music: { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "G3q/1 F3 E3 D3|C3 D3 E3 F3|G3w", bpm: 90 }, speed: 0.6, title: "The mirror with the beat", text: "60% of full speed." },
        ],
      },
      {
        id: "saints", title: "When the Saints Go Marching In", about: "Both hands, a whole song", minutes: 8, song: "saints",
        steps: [{ do: "learn", music: song("saints"), parts: [[1, 8], [9, 16]], speeds: [0.6, 0.75], intro: "The small flat sign in the first bar is a rest: 1 beat of silence. So you come in on 2." }],
      },
      {
        id: "first-waltz", title: "Three beats: a waltz", about: "Strong, light, light", minutes: 6, song: "first-waltz",
        steps: [
          { do: "say", title: "3/4", text: "Now each bar has 3 beats. Count 1, 2, 3, and lean on the 1. A half note with a dot is 3 beats long.", sheet: { right: "C4q E4 G4|G4h.", time: [3, 4] } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4|C4 C4 C4|C4h.|C4h.", time: [3, 4], bpm: 85 }, view: "sheet", title: "Feel it first", text: "Any key. One, two, three." },
          { do: "learn", music: song("first-waltz"), speeds: [0.7, 0.9], intro: "A small waltz." },
        ],
      },
    ],
  },
  {
    id: "rhythm", title: "Rhythm", about: "Shorter notes, silence, and the dot.",
    lessons: [
      {
        id: "eighths", title: "Eighth notes", about: "Two for every beat", minutes: 5,
        steps: [
          { do: "say", title: "Two notes in one beat", text: "Eighth notes are twice as fast as quarters. They hold hands with a beam. Count: 1 and 2 and 3 and 4 and.", sheet: { right: "C4e C4 C4 C4 C4 C4 C4 C4|C4q C4 C4h" } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4 C4|C4e C4 C4 C4 C4 C4 C4 C4|C4q C4e C4 C4q C4|C4e C4 C4q C4h", bpm: 65 }, view: "sheet", title: "On any key", text: "Quarters, then eighths, then a mix." },
          { do: "learn", music: song("frere-jacques"), speeds: [0.6, 0.8], intro: "Frère Jacques. In bars 5 and 6 the hand moves one key to the right, so finger 5 reaches A." },
        ], song: "frere-jacques",
      },
      {
        id: "rests", title: "Silence counts too", about: "Rests", minutes: 4,
        steps: [
          { do: "say", title: "Signs for silence", text: "The zigzag is 1 beat of rest. The hat that sits on the line is 2 beats, and the one that hangs from a line is a whole bar.", sheet: { right: "C4q r C4 r|C4h rh|R" } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q r C4 r|C4q C4 r C4|C4h rh|C4q r C4h", bpm: 75 }, view: "sheet", title: "Play and wait", text: "Lift your hand in every rest." },
          { do: "beat", speed: 0.8, music: { right: "C4q/1 r E4/3 r|G4q/5 G4 rh|F4q/4 r D4/2 r|C4h/1 rh", left: "rq C3/5 r C3/5|rh G3h/1|rq G3/1 r G3/1|rh C3h/5", bpm: 90 }, view: "sheet", title: "The other hand fills the gaps", text: "Right, left, right, left." },
        ],
      },
      {
        id: "dots", title: "The dot", about: "Half as long again", minutes: 5, song: "london-bridge",
        steps: [
          { do: "say", title: "A dot makes a note longer", text: "By half of what it was. A quarter with a dot is 1 and a half beats, and an eighth fills the rest. Count: 1 and 2 and. The short one comes on the last and.", sheet: { right: "C4q. C4e C4h" } },
          { do: "beat", anyKey: true, speed: 1, music: { right: "C4q. C4e C4h|C4q. C4e C4h|C4q. C4e C4q C4|C4w", bpm: 65 }, view: "sheet", title: "Long, short, long", text: "On any key." },
          { do: "learn", music: song("london-bridge"), speeds: [0.6, 0.8], intro: "London Bridge starts with exactly that." },
        ],
      },
      {
        id: "ode", title: "Ode to Joy, as it was written", about: "The whole tune, both hands", minutes: 10, song: "ode",
        steps: [{ do: "learn", music: song("ode"), speeds: [0.6, 0.8], intro: "Now with the dots, the middle part, and a left hand." }],
      },
      {
        id: "jingle", title: "Jingle Bells, both hands", about: "With the real rhythm", minutes: 10, song: "jingle",
        steps: [{ do: "learn", music: song("jingle"), speeds: [0.5, 0.7], intro: "You know the tune. New are the dots and the left hand." }],
      },
    ],
  },
  {
    id: "chords", title: "Chords", about: "Several keys at once, and most songs open up.",
    lessons: [
      {
        id: "c-chord", title: "Your first chord", about: "C, E, and G", minutes: 4,
        steps: [
          { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", title: "C, E, G", text: "Every second key, with fingers 1, 3, and 5." },
          { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", together: true, title: "All at once", text: "That is a C chord. Drop the hand and let the weight of the arm do it." },
          { do: "press", keys: "C3/5 E3/3 G3/1", hand: "l", together: true, title: "Now the left hand", text: "Fingers 5, 3, and 1." },
          { do: "say", title: "How it looks on the page", text: "Notes on top of each other are played together. This chord sits on three lines in a row, like a snowman.", sheet: { right: "C4+E4+G4w", left: "C3+E3+G3w" } },
          { do: "play", music: { right: "C4q/1 E4/3 G4/5 E4/3|C4+E4+G4w/135", left: "R|C3+E3+G3w/531" }, view: "sheet", title: "Broken, then whole", text: "One after the other, then all six keys together." },
        ],
      },
      {
        id: "f-and-g", title: "F and G, without jumping", about: "Three chords, and the hand stays put", minutes: 6,
        steps: [
          { do: "say", title: "The same chord in another order", text: "An F chord has F, A, and C. You can play the C at the bottom. It is still an F chord, and your hand hardly moves.", light: [{ midi: 48, finger: 5, hand: "l" }, { midi: 53, finger: 2, hand: "l" }, { midi: 57, finger: 1, hand: "l" }] },
          { do: "press", keys: "C3/5 F3/2 A3/1", hand: "l", together: true, title: "F", text: "The little finger stays on C." },
          { do: "press", keys: "B2/5 D3/3 G3/1", hand: "l", together: true, title: "G", text: "The thumb stays on G. The little finger goes down to B." },
          { do: "chords", pool: "C F G", count: 6, help: true, title: "Press the chord", text: "Any place and any order of the keys counts." },
          { do: "chords", pool: "C F G", count: 9, title: "Without the lights", text: "They come back if you wait." },
          { do: "play", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|C|G|C" }, help: "stuck", view: "sheet", title: "From chord to chord", text: "Let go of everything together, and land together." },
          { do: "beat", music: { left: "C3+E3+G3w/531|C3+F3+A3/521|C3+E3+G3/531|B2+D3+G3/531|C3+E3+G3/531", chords: "C|F|C|G|C", bpm: 80 }, speed: 0.8, view: "sheet", title: "With the beat", text: "You have 4 beats to get to the next one." },
        ],
      },
      {
        id: "twinkle", title: "Twinkle, Twinkle, Little Star", about: "A tune over chords", minutes: 10, song: "twinkle",
        steps: [{ do: "learn", music: song("twinkle"), speeds: [0.5, 0.7], intro: "The letters above the lines are the names of the chords." }],
      },
      {
        id: "build-chords", title: "Build any chord", about: "Major and minor, from every key", minutes: 6,
        steps: [
          { do: "say", title: "Count the keys, black ones too", text: "Take any key. Go up 4, then 3. That is a major chord. C, then 4 up is E, then 3 up is G.", light: ["C4", "E4", "G4"] },
          { do: "press", keys: "D4 F#4 A4", together: true, title: "D major", text: "From D, 4 up is F sharp. Then 3 up is A." },
          { do: "say", title: "Minor is the other way round", text: "Go up 3, then 4. Only the middle key is different, and the chord sounds darker.", light: ["A3", "C4", "E4"], play: { right: "A3+C4+E4w" } },
          { do: "press", keys: "A3 C4 E4", together: true, title: "A minor", text: "It is written Am." },
          { do: "ask", title: "Major or minor?", text: "Listen, then choose.", answers: ["Major, brighter", "Minor, darker"], right: 1, why: "The middle key is one lower.", play: { right: "D4+F4+A4w" } },
          { do: "ask", title: "And this one?", text: "Listen, then choose.", answers: ["Major, brighter", "Minor, darker"], right: 0, why: "4 up, then 3 up.", play: { right: "F4+A4+C5w" } },
          { do: "chords", pool: "D Am Dm Em C G", count: 10, title: "Build them", text: "Major is 4 and 3. Minor, with a small m, is 3 and 4." },
        ],
      },
      {
        id: "four-chords", title: "Four chords, many songs", about: "C, G, Am, and F", minutes: 8, song: "four-chords",
        steps: [
          { do: "say", title: "C, G, Am, F", text: "Many pop songs use only these four chords. Learn them and you can play along with a lot." },
          { do: "chords", pool: "C G Am F", count: 8, help: true, title: "The four", text: "In any order of their keys." },
          { do: "chords", pool: "C G Am F", count: 8, title: "From memory", text: "The letter says it all." },
          { do: "learn", music: song("four-chords"), parts: [[1, 4], [5, 9]], speeds: [0.6, 0.9], intro: "The left hand plays the root of each chord, the right hand pulses above it." },
          { do: "say", title: "Now with your favorite song", text: "Search for its name and the word chords. You get letters above the words. Left hand: the letter. Right hand: the chord. That is all it takes." },
        ],
      },
    ],
  },
  {
    id: "moving", title: "Leave the five keys", about: "Scales, sharps, flats, and songs that travel.",
    lessons: [
      {
        id: "c-scale", title: "The thumb goes under", about: "The C major scale", minutes: 6,
        steps: [
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/1", hand: "r", title: "1, 2, 3, and under", text: "After finger 3 the thumb slips below the hand to F. Keep the wrist level." },
          { do: "press", keys: "C4/1 D4/2 E4/3 F4/1 G4/2 A4/3 B4/4 C5/5", hand: "r", title: "8 keys with 5 fingers", text: "That is the C major scale: all white keys from C to C." },
          { do: "press", keys: "C5/5 B4/4 A4/3 G4/2 F4/1 E4/3 D4/2 C4/1", hand: "r", title: "And back", text: "After the thumb on F, finger 3 climbs over it to E." },
          { do: "press", keys: "C3/5 D3/4 E3/3 F3/2 G3/1 A3/3 B3/2 C4/1", hand: "l", title: "The left hand", text: "It starts with 5. After the thumb on G, finger 3 climbs over to A." },
          { do: "press", keys: "C4/1 B3/2 A3/3 G3/1 F3/2 E3/3 D3/4 C3/5", hand: "l", title: "And back down", text: "1, 2, 3, then the thumb goes under." },
          { do: "beat", music: { right: "C4q/1 D4/2 E4/3 F4/1|G4/2 A4/3 B4/4 C5/5|C5/5 B4/4 A4/3 G4/2|F4/1 E4/3 D4/2 C4/1", bpm: 100 }, speed: 0.6, title: "With the beat", text: "Evenly. The thumb is not allowed to bump." },
        ],
      },
      {
        id: "sharps-flats", title: "Names for the black keys", about: "Sharp is up, flat is down", minutes: 4,
        steps: [
          { do: "say", title: "Sharp and flat", text: "A sharp is the next key to the right, a flat is the next key to the left. So this black key has two names: F sharp and G flat.", light: ["F#4"], sheet: { right: "F#4h Gb4h" } },
          { do: "letters", pool: "F# C# G#", count: 6, title: "Three sharps", text: "Find the letter, then go one to the right." },
          { do: "letters", pool: "Bb Eb Ab", count: 6, title: "Three flats", text: "Find the letter, then go one to the left." },
          { do: "notes", pool: "F#4 G4 Bb4 A4 C#5 E4", count: 10, title: "On the page", text: "The sign stands before the note, and counts until the end of the bar." },
        ],
      },
      {
        id: "g-major", title: "G major, and why it has a sharp", about: "The recipe for a major scale", minutes: 6,
        steps: [
          { do: "say", title: "Every major scale has one recipe", text: "Whole, whole, half, whole, whole, whole, half. A whole is 2 keys further, a half is 1. From C you hit only white keys. From G you need F sharp." },
          { do: "press", keys: "G4/1 A4/2 B4/3 C5/1 D5/2 E5/3 F#5/4 G5/5", hand: "r", title: "G major", text: "The same fingers as in C." },
          { do: "press", keys: "G2/5 A2/4 B2/3 C3/2 D3/1 E3/3 F#3/2 G3/1", hand: "l", title: "Left hand", text: "Also the same as in C." },
          { do: "say", title: "The key signature", text: "The sharp stands once at the start of the line. From then on every F is an F sharp, without another sign.", sheet: { right: "G4q A4 B4 C5|D5 E5 F#5 G5", key: "G" } },
          { do: "learn", music: song("amazing-grace"), speeds: [0.6, 0.8], intro: "Amazing Grace, in G. The first note comes before the first full bar, on beat 3." },
        ], song: "amazing-grace",
      },
      {
        id: "f-major", title: "F major", about: "One flat, and a birthday", minutes: 7, song: "happy-birthday",
        steps: [
          { do: "press", keys: "F4/1 G4/2 A4/3 Bb4/4 C5/1 D5/2 E5/3 F5/4", hand: "r", title: "F major", text: "Its flat is B flat. Here the thumb goes under after finger 4." },
          { do: "chords", pool: "F Bb C", count: 6, help: true, title: "Its three chords", text: "F, B flat, and C." },
          { do: "learn", music: song("happy-birthday"), speeds: [0.6, 0.8], intro: "Happy Birthday. You will need it several times a year." },
        ],
      },
      {
        id: "whole-staff", title: "Read the whole staff", about: "Landmarks, from low to high", minutes: 6,
        steps: [
          { do: "say", title: "Five landmarks", text: "Learn five Cs and Gs by heart, and every other note is only a step or two away.", sheet: { right: "C4q G4 C5 G5|C6w", left: "R|R" }, names: true },
          { do: "notes", pool: "C4 G4 C5 G5", count: 8, title: "Treble landmarks", text: "G is on the line that the clef curls around. High C is in the third space." },
          { do: "notes", pool: "G2 C3 F3 C4", key: "bass", count: 8, title: "Bass landmarks", text: "Low G is on the lowest line. F is between the dots." },
          { do: "notes", pool: "A4 B4 C5 D5 E5 F5 G5", count: 14, title: "The upper half", text: "From the nearest landmark, then a step or a skip." },
          { do: "notes", pool: "G2 A2 B2 C3 D3 E3 F3 G3 A3 B3", count: 14, title: "The lower half", text: "The same, down there." },
        ],
      },
      {
        id: "silent-night", title: "Silent Night", about: "The hand travels, and the left hand rolls", minutes: 12, song: "silent-night",
        steps: [
          { do: "press", keys: "C3/5 G3/2 E3/3 C3/5 G3/2 E3/3", hand: "l", title: "A rolling left hand", text: "The chord in pieces: low, high, middle. The hand stays open." },
          { do: "learn", music: song("silent-night"), parts: [[1, 8], [9, 16], [17, 24]], speeds: [0.5, 0.7], intro: "Look at the finger numbers. They tell you when the hand moves." },
        ],
      },
    ],
  },
  {
    id: "expression", title: "Make it sound good", about: "Soft, loud, short, long, and the pedal.",
    lessons: [
      {
        id: "loud-soft", title: "Soft and loud", about: "That is why it is called a piano", minutes: 4,
        steps: [
          { do: "say", title: "The first keyboard that could whisper", text: "Its full name is pianoforte, Italian for soft and loud. On the page, p means soft and f means loud. What counts is how fast the key goes down." },
          { do: "force", pattern: "p p f f p f", title: "Soft, then loud", text: "The line shows how hard you pressed." },
          { do: "force", pattern: "p m f m p", title: "And in between", text: "Up and down again." },
        ],
      },
      {
        id: "touch", title: "Joined or short", about: "Legato and staccato", minutes: 4,
        steps: [
          { do: "touch", how: "joined", keys: C, title: "Joined: legato", text: "Hold each key until the next one is down. Like walking, one foot is always on the ground." },
          { do: "touch", how: "joined", keys: "G4/5 F4/4 E4/3 D4/2 C4/1", title: "Also on the way down", text: "On the page a curved line over the notes means legato." },
          { do: "touch", how: "short", keys: C, title: "Short: staccato", text: "Touch the key and leave at once. On the page a dot above or below the note means that." },
          { do: "touch", how: "short", keys: "C4/1 E4/3 G4/5 E4/3 C4/1", title: "Hop", text: "From the wrist, not from the arm." },
        ],
      },
      {
        id: "pedal", title: "The pedal", about: "Hands off, and it still sounds", minutes: 4,
        steps: [
          { do: "say", title: "The right pedal holds the sound", text: "While it is down, every note goes on ringing. Your heel stays on the floor. No pedal? Press the lowest key and choose Skip this." },
          { do: "pedal", chords: ["C4 E4 G4", "A3 C4 E4", "F3 A3 C4", "G3 B3 D4", "C4 E4 G4"], title: "Press, pedal, let go", text: "Change the pedal with every new chord, or it all turns to soup." },
        ],
      },
      {
        id: "minor", title: "In a minor key", about: "Greensleeves", minutes: 14, song: "greensleeves",
        steps: [
          { do: "press", keys: "A3/1 B3/2 C4/3 D4/1 E4/2 F4/3 G4/4 A4/5", hand: "r", title: "A minor", text: "All white keys again, but from A to A. It sounds quite different." },
          { do: "press", keys: "A2/5 E3/2 A3/1", hand: "l", title: "An open left hand", text: "Bottom, middle, top. Neither major nor minor, that is up to the tune." },
          { do: "learn", music: song("greensleeves"), parts: [[1, 9], [10, 17], [18, 25], [26, 33]], speeds: [0.5, 0.7], intro: "About 450 years old, and still around." },
        ],
      },
      {
        id: "canon", title: "Canon in D", about: "8 chords, again and again", minutes: 14, song: "canon",
        steps: [
          { do: "press", keys: "D3/1 A2/3 B2/2 F#2/5 G2/4 D2/5 G2/3 A2/2", hand: "l", title: "The left hand never changes", text: "These 8 notes repeat until the end. Once they are in your hand, half of the piece is done." },
          { do: "learn", music: song("canon"), speeds: [0.5, 0.7], intro: "D major has two sharps: F sharp and C sharp." },
        ],
      },
    ],
  },
  {
    id: "pieces", title: "Real pieces", about: "What you wanted a piano for.",
    lessons: [
      {
        id: "minuet", title: "Minuet in G", about: "As it was written about 300 years ago", minutes: 18, song: "minuet",
        steps: [{ do: "learn", music: song("minuet"), speeds: [0.5, 0.7], intro: "It was in the notebook of Anna Magdalena Bach. For a long time people thought her husband wrote it. It was Christian Petzold." }],
      },
      {
        id: "fur-elise", title: "Für Elise", about: "The beginning", minutes: 15, song: "fur-elise",
        steps: [
          { do: "press", keys: "E5/5 D#5/4 E5/5 D#5/4 E5/5 B4/2 D5/4 C5/3 A4/1", hand: "r", title: "The nine notes everyone knows", text: "Back and forth between E and D sharp, then down." },
          { do: "press", keys: "A2/5 E3/2 A3/1 C4/1 E4/2 A4/4", title: "The answer rolls up", text: "Three notes left, three notes right. It should sound like one hand." },
          { do: "learn", music: song("fur-elise"), parts: [[1, 5], [6, 9], [10, 17]], speeds: [0.5, 0.7], intro: "Beethoven, 1810. In 3/8 you count three eighths in a bar." },
        ],
      },
      {
        id: "gymnopedie", title: "Gymnopédie No. 1", about: "Slow, soft, and a hand that jumps", minutes: 15, song: "gymnopedie",
        steps: [
          { do: "press", keys: "G2/5 B3/4 D4/2 F#4/1", hand: "l", title: "Find the first jump", text: "A low note, then a chord far above it. Look at the chord before you leave the low note." },
          { do: "press", keys: "D2/5 A3/5 C#4/2 F#4/1", hand: "l", title: "And the second", text: "These two take turns through the whole beginning." },
          { do: "learn", music: song("gymnopedie"), parts: [[1, 4], [5, 12], [13, 16]], speeds: [0.6, 0.85], intro: "Erik Satie, 1888. Use the pedal, one press for each bar." },
        ],
      },
      {
        id: "prelude-1", title: "Prelude in C, bars 1 to 11", about: "Bach. One pattern, all the way through", minutes: 15, song: "prelude",
        steps: [
          { do: "press", keys: "C4/3 E4/1 G4/1 C5/2 E5/4", title: "Five notes make a bar", text: "Two with the left hand, three with the right." },
          { do: "play", music: { left: "C4+E4w/31|C4+D4/21|B3+D4/31|C4+E4/31", right: "G4+C5+E5w/124|A4+D5+F5/124|G4+D5+F5/124|G4+C5+E5/124" }, view: "sheet", title: "First as chords", text: "All five at once. That way your hands learn where to go." },
          { do: "learn", music: song("prelude"), parts: [[1, 4], [5, 8], [9, 11]], speeds: [], intro: "Two bars of pattern, then the next chord." },
          { do: "beat", music: song("prelude"), bars: [1, 11], speed: 0.5, title: "With the beat", text: "50% of full speed, evenly, like a clock." },
        ],
      },
      {
        id: "prelude-2", title: "Prelude in C, bars 12 to 24", about: "The middle, with the strange chords", minutes: 18, song: "prelude",
        steps: [
          { do: "play", music: song("prelude"), bars: [12, 15], title: "Bars 12 to 15", text: "The left hand moves down step by step." },
          { do: "play", music: song("prelude"), bars: [16, 19], title: "Bars 16 to 19", text: "It arrives at home, one octave lower." },
          { do: "play", music: song("prelude"), bars: [20, 24], title: "Bars 20 to 24", text: "The chords get stranger. That is the best part." },
          { do: "beat", music: song("prelude"), bars: [12, 24], speed: 0.45, title: "With the beat", text: "45% of full speed." },
          { do: "beat", music: song("prelude"), bars: [1, 24], speed: 0.5, title: "From the start to here", text: "Two thirds of the piece." },
        ],
      },
      {
        id: "prelude-3", title: "Prelude in C, to the end", about: "And then the whole piece", minutes: 20, song: "prelude",
        steps: [
          { do: "play", music: song("prelude"), bars: [25, 28], title: "Bars 25 to 28", text: "The left little finger stays on low G for a long time." },
          { do: "play", music: song("prelude"), bars: [29, 32], title: "Bars 29 to 32", text: "Nearly home." },
          { do: "play", music: song("prelude"), bars: [33, 35], title: "The last three bars", text: "Here the pattern breaks. Go slowly." },
          { do: "beat", music: song("prelude"), bars: [25, 35], speed: 0.45, title: "With the beat", text: "45% of full speed." },
          { do: "beat", music: song("prelude"), speed: 0.55, title: "All 35 bars", text: "Look up now and then. You are playing Bach." },
        ],
      },
      {
        id: "on-your-own", title: "On your own", about: "How to learn any piece from here", minutes: 3,
        steps: [
          { do: "say", title: "You know how it works", text: "Listen. Take four bars. One hand, the other hand, both. Then the next four. Speed comes last." },
          { do: "say", title: "Little and often", text: "15 minutes on most days stick better than one long evening. Your hands go on learning while you sleep." },
          { do: "say", title: "Any song you like", text: "Under Songs you can open a MIDI file. OddKeys splits it into parts and waits for you, as it did here." },
          { do: "say", title: "You're all set!", text: "Come back for the warm-up now and then, so that nothing gets rusty." },
        ],
      },
    ],
  },
];

export const lessons: Lesson[] = units.flatMap((unit) => unit.lessons);
export const lessonOf = (id: string) => lessons.find((lesson) => lesson.id === id);
export const unitOf = (id: string) => units.find((unit) => unit.lessons.some((lesson) => lesson.id === id))!;
