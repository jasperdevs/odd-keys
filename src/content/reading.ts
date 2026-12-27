/** Reading from zero. One new thing in each lesson, and always in the same order: see it, find it with help, find it without help, use it.
    C and G come first, because the other notes are found from them. What teachers do is written down in many method books, but no study
    has settled the best order or a number of repeats, so both are our judgment. */
import type { Unit } from "./course.ts";
import { song } from "./songs.ts";

const odeLine = { right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|E4/3 D4/2 D4h", bpm: 100 };
const breaths = { right: "C4q/1 D4 E4 F4|G4h/5 E4/3|F4q/4 E4 D4 E4|C4w/1", phrases: "1-2 3-4" };

export const reading: Unit = {
  id: "reading", title: "Read music", about: "One small thing at a time, from the first line to a whole song.",
  lessons: [
    {
      id: "lines-spaces", title: "Lines and spaces", about: "Where a note can sit", minutes: 2,
      steps: [
        { do: "say", title: "This is a staff", text: "It has five lines, with spaces between them. Every note sits on a line or in a space. You don't need any letters yet, and the big sign on the left comes later.", sheet: { right: "E4q F4 G4 A4|B4 C5 D5 E5" } },
        { do: "say", title: "On a line", text: "The line goes right through the middle of the note. Filled or hollow makes no difference yet.", sheet: { right: "G4w" } },
        { do: "say", title: "In a space", text: "The note sits between two lines and touches both.", sheet: { right: "A4w" } },
        { do: "sort", kind: "line", answers: ["Line", "Space"], count: 10, title: "Line or space?", text: "Low keys mean line. High keys mean space." },
      ],
    },
    {
      id: "up-down", title: "Up, down, or the same", about: "Follow the shape", minutes: 3,
      steps: [
        { do: "say", title: "Notes are a picture", text: "When the notes climb, your hand goes right. When they fall, it goes left. The upright lines don't matter yet.", sheet: { right: "C4q D4 E4 F4|G4 F4 E4 D4" } },
        { do: "sort", kind: "way", answers: ["Down", "Same", "Up"], count: 10, title: "Where does it go?", text: "Look from the first note to the second one. Low keys mean down, the middle means the same, high keys mean up." },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 E4|E4/3 D4/2 C4/1 C4" }, help: "lit", names: true, view: "sheet", title: "Up, same, down", text: "The number above the first note is your finger. 1 is the thumb. The letters and the lights help you." },
      ],
    },
    {
      id: "step-or-stay", title: "One step", about: "The smallest move", minutes: 4,
      steps: [
        { do: "say", title: "The smallest move is a step", text: "From a line to the space beside it, or from a space to the line beside it. On the piano that is the next white key.", sheet: { right: "E4h F4" } },
        { do: "sort", kind: "stay", answers: ["Same", "Step"], count: 8, title: "Same or step?", text: "Did the second note move?" },
        { do: "play", music: { right: "C4q/1 C4 D4/2 D4|E4/3 D4/2 C4/1 C4" }, help: "lit", names: true, view: "sheet", title: "Stay and step", text: "Start on C with your thumb." },
        { do: "lines", pool: "C4 D4 E4", moves: "steps", count: 3, names: "first", title: "Only the first letter", text: "It starts where the letter says. From there, up, down, or the same key again." },
      ],
    },
    {
      id: "c-and-g", title: "Two notes to hold on to", about: "C and G", minutes: 4,
      steps: [
        { do: "press", keys: "C4/1 G4/5 C4/1 G4/5", hand: "r", once: true, title: "First, place your hand", text: "Right thumb on middle C, one finger on each key. Your little finger is on G." },
        { do: "say", title: "This sign is a treble clef", text: "Its curl goes around one line, the second from the bottom. A note on that line is always this G.", sheet: { right: "G4w" }, names: true, light: ["G4"] },
        { do: "say", title: "Middle C has its own line", text: "It hangs below the staff on a short line of its own. No other note here looks like that.", sheet: { right: "C4w" }, names: true, light: ["C4"] },
        { do: "play", music: { right: "C4q/1 C4 G4/5 G4|C4/1 G4/5 C4/1 G4/5" }, help: "lit", names: true, view: "sheet", title: "C and G, with letters", text: "Thumb on C, little finger on G." },
        { do: "notes", pool: "C4 G4", count: 6, times: 3, title: "C or G?", text: "The note with its own short line is C. The one on the curl line is G." },
        { do: "play", music: { right: "G4q G4 C4 G4|C4 C4 G4 C4" }, view: "sheet", title: "Now without letters", text: "Take all the time you need." },
      ],
    },
    {
      id: "read-d", title: "D, one step above C", about: "One new note", minutes: 4,
      steps: [
        { do: "notes", pool: "C4 G4", count: 4, once: true, title: "First, C and G again", text: "You know these two." },
        { do: "say", title: "D hangs under the lines", text: "It touches the lowest line from below, and it has no short line of its own. It is one step above C.", sheet: { right: "C4h D4" }, names: true, light: ["D4"] },
        { do: "play", music: { right: "C4q/1 D4/2 C4/1 D4/2|D4/2 D4 C4/1 D4/2" }, help: "lit", names: true, view: "sheet", title: "C and D, with letters", text: "One step up, one step down." },
        { do: "notes", pool: "C4 D4", count: 6, times: 3, title: "C or D?", text: "Look for the short line. Only C has it." },
        { do: "notes", pool: "C4 D4 G4", count: 9, times: 3, title: "All three", text: "Slowly. There is no clock." },
        { do: "lines", pool: "C4 D4", moves: "steps", count: 3, title: "Four notes in a row", text: "No letters now. Each row is new." },
      ],
    },
    {
      id: "read-f", title: "F, right under the G line", about: "One new note", minutes: 5,
      steps: [
        { do: "notes", pool: "C4 D4 G4", count: 5, once: true, title: "First, the ones you know", text: "C, D, and G." },
        { do: "press", keys: "G4/5 F4/4 G4/5 F4/4", hand: "r", title: "G and F on the keys", text: "Little finger on G. The finger beside it plays F." },
        { do: "say", title: "The same two on the page", text: "You just played these. G is on the line inside the curl. The space right under it is F, one step down.", sheet: { right: "G4h F4" }, names: true, light: ["F4", "G4"] },
        { do: "play", music: { right: "G4q/5 F4/4 G4/5 F4/4|F4/4 F4 G4/5 F4/4" }, help: "lit", names: true, view: "sheet", title: "G and F, with letters", text: "On the line is G. In the space under it is F." },
        { do: "notes", pool: "G4 F4", count: 6, times: 3, title: "G or F?", text: "On the curl line, or right under it?" },
        { do: "play", music: { right: "G4q G4 F4 F4|G4 F4 F4 G4" }, view: "sheet", title: "Without letters", text: "Only these two notes." },
        { do: "notes", pool: "C4 D4 F4 G4", count: 12, times: 3, title: "All four", text: "Is it near the bottom, or near the curl?" },
      ],
    },
    {
      id: "read-e", title: "E, on the lowest line", about: "The last of the five", minutes: 5,
      steps: [
        { do: "notes", pool: "C4 D4 F4 G4", count: 6, once: true, title: "First, the four you know", text: "C, D, F, and G." },
        { do: "say", title: "E sits on the lowest line", text: "The lowest of the five lines goes through the middle of it. It is one step above D and one step below F.", sheet: { right: "D4q E4 F4 E4" }, names: true, light: ["E4"] },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 E4|G4/5 F4/4 E4/3 E4" }, help: "lit", names: true, view: "sheet", title: "To E from both sides", text: "Two steps up from C. Two steps down from G." },
        { do: "notes", pool: "D4 E4", count: 6, times: 3, title: "D or E?", text: "Under the lowest line is D. On it is E." },
        { do: "notes", pool: "E4 F4", count: 6, times: 3, title: "E or F?", text: "On the lowest line is E. In the space above it is F." },
        { do: "lines", pool: "D4 E4 F4", moves: "steps", count: 3, names: "first", title: "Four notes in a row", text: "The first letter is there. Then follow the steps." },
      ],
    },
    {
      id: "read-cg", title: "All five notes", about: "C, D, E, F, and G, mixed", minutes: 5,
      steps: [
        { do: "say", title: "Five notes, five places", text: "C has its own short line. D is under the staff. E is on the lowest line, F in the space above, G on the curl line.", sheet: { right: "C4q D4 E4 F4|G4w" }, names: true },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 F4/4|G4/5 F4/4 E4/3 D4/2" }, help: "lit", names: true, view: "sheet", title: "Walk up and down", text: "Say each letter when you press it." },
        { do: "notes", pool: "C4 E4 G4", count: 9, times: 3, title: "Three on lines", text: "C, E, and G all sit on a line." },
        { do: "notes", pool: "D4 F4", count: 6, times: 3, title: "Two beside lines", text: "D is under the staff. F is in the first space." },
        { do: "notes", pool: "C4 D4 E4 F4 G4", count: 10, times: 2, title: "All five", text: "Not sure? Find G or C first, then count the steps." },
        { do: "play", music: { right: "E4q/3 D4/2 C4/1 D4/2|E4/3 E4 E4 E4|F4/4 F4 E4/3 E4|D4/2 D4 C4/1 C4" }, view: "sheet", title: "All five, as a tune", text: "No letters now. Take your time with each note." },
      ],
    },
    {
      id: "read-moves", title: "Read by steps", about: "Look at the move, not at each letter", minutes: 6,
      steps: [
        { do: "notes", pool: "C4 D4 E4 F4 G4", count: 6, once: true, title: "First, all five again", text: "Mixed." },
        { do: "say", title: "Read the first note, then the moves", text: "Find out where it starts. After that you only ask: up, down, or the same?", sheet: { right: "E4q F4 F4 G4|F4 E4 D4 D4" } },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "steps", count: 3, names: "first", title: "With the first letter", text: "Four notes each time." },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "steps", count: 4, title: "With no letters", text: "Find the first note, then follow the steps." },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 F4/4|G4/5 G4 F4/4 E4/3|D4/2 E4/3 F4/4 E4/3|D4/2 D4 C4/1 C4" }, view: "sheet", title: "Four bars, only steps", text: "The thin upright lines cut the music into small parts. Play straight on." },
        { do: "play", music: { right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3" }, view: "sheet", title: "Three bars you may know", text: "Read them slowly, and listen. You have played this song before." },
        { do: "ask", title: "Which song was that?", answers: ["Mary Had a Little Lamb", "Ode to Joy"], right: 1, why: "First you played it from falling notes. Now you can read it." },
      ],
    },
    {
      id: "note-lengths", title: "One beat, two beats", about: "Quarter notes and half notes", minutes: 5,
      steps: [
        { do: "say", title: "The shape says how long", text: "You know long and short notes from your first songs. On the page, a filled note is 1 beat, a quarter note. The thin line on it is its stem. It can point up or down and means the same.", sheet: { right: "C4q C4 C4 C4" } },
        { do: "say", title: "Hollow is longer", text: "A hollow note with a stem is 2 beats, a half note. Press it once and hold it.", sheet: { right: "C4h C4" } },
        { do: "sort", kind: "length", answers: ["1 beat", "2 beats"], count: 8, title: "How long?", text: "Filled is 1. Hollow is 2." },
        { do: "beat", anyKey: true, music: { right: "C4q C4 C4 C4|C4h C4|C4q C4 C4h|C4q C4 C4h", bpm: 70 }, speed: 1, view: "sheet", title: "Only the rhythm", text: "Press any one key with your left hand, so it plays again, too. Count: 1, 2, 3, 4." },
        { do: "play", music: odeLine, view: "sheet", title: "Ode to Joy, on the page", text: "First without the beat. The last note is hollow, so hold it." },
        { do: "beat", music: odeLine, speed: 0.6, view: "sheet", title: "Notes and rhythm", text: "The same four bars with the beat. Hold the hollow note for 2." },
      ],
    },
    {
      id: "whole-notes", title: "Four beats, and the bar", about: "Whole notes and 4/4", minutes: 6,
      steps: [
        { do: "say", title: "Hollow, without a stem", text: "That is a whole note. Press on 1, count to 4, and let go on the next 1.", sheet: { right: "G4w" } },
        { do: "say", title: "Bars", text: "The upright lines mark off the bars. Each bar here has 4 beats. The small number above a line counts the bars. A thick line marks the end.", sheet: { right: "C4q D4 E4 F4|G4h G4|C4w" } },
        { do: "say", title: "The sign 4/4", text: "It stands at the beginning. The upper 4 means 4 beats in each bar. The lower 4 means that a quarter note is 1 beat.", sheet: { right: "C4q D4 E4 F4|G4h G4|C4w" } },
        { do: "sort", kind: "lengths", answers: ["1 beat", "2 beats", "4 beats"], count: 9, title: "1, 2, or 4?", text: "Look for the stem. Then look if it is filled or hollow." },
        { do: "beat", anyKey: true, music: { right: "C4q C4 C4 C4|C4h C4|C4w|C4q C4 C4h", bpm: 70 }, speed: 1, view: "sheet", title: "Only the rhythm", text: "Any one key. Hold the whole note for all 4 beats." },
        { do: "play", music: song("hot-cross-buns"), view: "sheet", title: "Hot Cross Buns, on the page", text: "It has all three lengths. First without the beat." },
        { do: "beat", music: song("hot-cross-buns"), speed: 0.6, view: "sheet", title: "Notes and rhythm", text: "Now with the beat. Hold each whole note for all 4 beats." },
      ],
    },
    {
      id: "read-skips", title: "Skips", about: "Leave one key out", minutes: 6,
      steps: [
        { do: "say", title: "Line to line is a skip", text: "One space is left out. On the piano, one white key is left out.", sheet: { right: "E4h G4" }, light: ["E4", "G4"] },
        { do: "say", title: "Space to space is a skip, too", text: "D to F. The line between them is left out, so E is left out on the piano.", sheet: { right: "D4h F4" }, light: ["D4", "F4"] },
        { do: "sort", kind: "skip", answers: ["Step", "Skip"], count: 10, title: "Step or skip?", text: "Line to line or space to space is a skip." },
        { do: "play", music: { right: "C4q/1 E4/3 C4/1 E4/3|E4/3 G4/5 E4/3 G4/5" }, help: "lit", names: true, view: "sheet", title: "Line to line", text: "C to E, and E to G." },
        { do: "play", music: { right: "D4q/2 F4/4 D4/2 F4/4|F4/4 D4/2 F4/4 D4/2" }, help: "lit", names: true, view: "sheet", title: "Space to space", text: "D to F, and back." },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "mixed", count: 3, names: "first", title: "Steps and skips", text: "The first letter is there." },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "mixed", count: 4, title: "With no letters", text: "Find the first note, then follow the moves." },
      ],
    },
    {
      id: "clair-de-la-lune", title: "Au clair de la lune", about: "Your first song from the page", minutes: 7, song: "clair-de-la-lune",
      steps: [
        { do: "listen", music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", title: "Listen and look", text: "It uses only C, D, and E. Follow the notes with your eyes." },
        { do: "play", music: song("clair-de-la-lune"), bars: [1, 2], view: "sheet", title: "The first two bars", text: "It starts on C. Then it climbs by steps." },
        { do: "play", music: song("clair-de-la-lune"), bars: [3, 4], view: "sheet", title: "The next two", text: "It starts with one skip, from C to E." },
        { do: "play", music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", title: "Four bars", text: "While you play a note, look at the next one." },
        { do: "beat", anyKey: true, music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", speed: 0.6, once: true, title: "Only the rhythm", text: "Any one key, with the beat." },
        { do: "beat", music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", speed: 0.6, title: "Four bars with the beat", text: "60% of full speed." },
        { do: "beat", music: song("clair-de-la-lune"), view: "sheet", speed: 0.7, title: "All of it", text: "Bars 5 to 8 are the same as bars 1 to 4." },
      ],
    },
    {
      id: "first-rests", title: "Silence has signs, too", about: "Rests", minutes: 3,
      steps: [
        { do: "say", title: "One beat of silence", text: "The zigzag is a quarter rest. Lift your finger and count that beat.", sheet: { right: "C4q r C4 r" } },
        { do: "beat", anyKey: true, music: { right: "C4q r C4 r|C4q C4 C4 r|C4q r C4 C4|C4w", bpm: 70 }, speed: 1, view: "sheet", title: "Play and wait", text: "Any one key, with your left hand. Say the word rest in every gap." },
        { do: "say", title: "Two beats, and a whole bar", text: "The small block that sits on a line is 2 beats of rest. The one that hangs from a line is a whole bar.", sheet: { right: "C4h rh|R" } },
        { do: "beat", music: { right: "C4q/1 D4/2 E4/3 r|E4/3 D4/2 C4/1 r|C4h/1 rh|C4w/1", bpm: 70 }, speed: 0.85, view: "sheet", title: "Notes and rests", text: "Only C, D, and E." },
      ],
    },
    {
      id: "new-tunes", title: "Tunes you never heard", about: "Now you really read", minutes: 5,
      steps: [
        { do: "notes", pool: "C4 D4 E4 F4 G4", count: 6, once: true, title: "First, all five", text: "Mixed." },
        { do: "say", title: "Three looks before you play", text: "Where does it start? Where are the skips? Which notes are long?", sheet: { right: "C4q D4 E4h|F4q E4 D4h|E4q G4 F4 D4|C4w" } },
        { do: "play", music: { right: "C4q D4 E4h|F4q E4 D4h|E4q G4 F4 D4|C4w" }, once: true, view: "sheet", title: "The first new tune", text: "Find the first note yourself. Your hand is on its five keys." },
        { do: "play", music: { right: "G4q F4 E4h|D4q E4 F4h|E4q G4 E4 D4|C4w" }, once: true, view: "sheet", title: "The second one", text: "It starts somewhere else. Look first." },
        { do: "beat", music: { right: "E4q E4 F4h|G4q F4 E4h|D4q F4 E4 D4|C4w", bpm: 60 }, view: "sheet", speed: 1, title: "One with the beat", text: "Look at the first note before the clicks. If you miss one, go on." },
      ],
    },
    {
      id: "phrases", title: "Music breathes", about: "Curves, and soft and loud", minutes: 6,
      steps: [
        { do: "say", title: "A curve is one breath", text: "Join the notes under it. Lift your hand a little before the next curve.", sheet: breaths },
        { do: "listen", view: "sheet", music: breaths, title: "Hear two breaths", text: "The first one asks. The second one answers." },
        { do: "play", music: breaths, view: "sheet", title: "Now you", text: "Join the notes under each curve. Lift your hand a little before the next curve." },
        { do: "beat", music: breaths, view: "sheet", speed: 0.7, title: "With the beat", text: "Breathe between the curves, but keep the count going." },
        { do: "play", music: breaths, view: "sheet", title: "Now with shape", text: "Get a little louder toward the G, then softer again. End softly." },
        { do: "jam", keys: "C4 D4 E4 F4 G4", music: { left: "C3+E3+G3w|C3+E3+G3|B2+D3+G3|B2+D3+G3|C3+E3+G3|C3+E3+G3|B2+D3+G3|C3+E3+G3", bpm: 84 }, title: "Your own two breaths", text: "Play a short question that stops on D. Lift your hand. Then answer it, and end on C." },
        { do: "say", title: "Soft and loud on the page", text: "The letter p is short for piano, soft. The letter f is short for forte, loud. They stand under the notes. This f has nothing to do with the note F.", sheet: { right: "C4q D4 E4 C4|C4 D4 E4 C4", dynamics: "f|p" } },
        { do: "play", music: { right: "C4q/1 D4 E4 C4|C4 D4 E4 C4", dynamics: "f|p" }, view: "sheet", title: "Say it, then echo it", text: "The first bar loud, the second bar soft." },
      ],
    },
    {
      id: "jingle-first", title: "Jingle Bells", about: "With one hand", minutes: 14, song: "jingle-first",
      steps: [
        { do: "listen", music: song("jingle-first"), title: "Jingle Bells", text: "The part everyone sings. A few spots are a little simpler here, and the real rhythm comes later." },
        { do: "press", keys: "E4/3 G4/5 C4/1 D4/2 E4/3", hand: "r", title: "One wide move", heed: "From G down to C, from the little finger to the thumb.", text: "From G all the way down to C, from the little finger to the thumb." },
        { do: "play", music: song("jingle-first"), bars: [1, 4], view: "sheet", title: "Three Es, three Es", text: "Then a skip up to G, and the wide move down to C." },
        { do: "play", music: song("jingle-first"), bars: [5, 6], view: "sheet", title: "Then the note F", text: "Five times F, in the first space. Then one step down to E." },
        { do: "play", music: song("jingle-first"), bars: [7, 8], view: "sheet", title: "And two more bars", text: "The last move is wider than a skip. It goes from D up to G, for your little finger." },
        { do: "play", music: song("jingle-first"), bars: [1, 8], view: "sheet", title: "The first half", text: "You know every bar of it now." },
        { do: "play", music: song("jingle-first"), bars: [13, 16], view: "sheet", title: "The real ending", text: "Bars 9 to 14 are the same as before. Only the last two are new." },
        { do: "beat", music: song("jingle-first"), bars: [1, 8], view: "sheet", speed: 0.5, title: "The first half with the beat", text: "Half of full speed." },
        { do: "beat", music: song("jingle-first"), view: "sheet", speed: 0.6, once: true, title: "All of it", text: "60% of full speed." },
        { do: "beat", music: song("jingle-first"), view: "sheet", speed: 0.75, title: "With the beat again", text: "75% now. Touch the quick Es and Fs lightly, like small bells." },
      ],
    },
  ],
};
