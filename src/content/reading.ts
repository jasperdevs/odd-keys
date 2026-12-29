/** Reading from zero. One new thing in each lesson, and always in the same order: see it, find it with help, find it without help, use it.
    C and G come first, because the other notes are found from them. What teachers do is written down in many method books, but no study
    has settled the best order or a number of repeats, so both are our judgment. */
import type { Unit } from "./course.ts";
import { song } from "./songs.ts";

const odeLine = { right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|E4/3 D4/2 D4h", bpm: 100 };
const breaths = { right: "C4q/1 D4 E4 F4|G4h/5 E4/3|F4q/4 E4 D4 E4|C4w/1", phrases: "1-2 3-4" };

export const reading: Unit = {
  id: "reading", title: "Read music", about: "Learn to read one note at a time, then play songs from the page.",
  lessons: [
    {
      id: "lines-spaces", title: "Lines and spaces", about: "Where notes go on the page", minutes: 2,
      steps: [
        { do: "say", title: "This is a staff", text: "A staff has five lines with spaces between them. Every note sits on a line or in a space. You don't need any letters yet, and you'll learn the big sign on the left later.", sheet: { right: "E4q F4 G4 A4|B4 C5 D5 E5" } },
        { do: "say", title: "A note on a line", text: "The line goes right through the middle of the note. Some notes are filled in and some are hollow. You'll learn why later.", sheet: { right: "G4w" } },
        { do: "say", title: "A note in a space", text: "The note sits between two lines and touches both of them.", sheet: { right: "A4w" } },
        { do: "sort", kind: "line", answers: ["Line", "Space"], count: 10, title: "Line or space?", text: "Press any low key for line, or any high key for space." },
      ],
    },
    {
      id: "up-down", title: "Up, down, or the same", about: "See which way a tune goes", minutes: 3,
      steps: [
        { do: "say", title: "Notes show you which way to move", text: "When the notes go up on the page, your hand moves right. When they go down, your hand moves left. You can ignore the upright lines for now.", sheet: { right: "C4q D4 E4 F4|G4 F4 E4 D4" } },
        { do: "sort", kind: "way", answers: ["Down", "Same", "Up"], count: 10, title: "Which way does it go?", text: "Look from the first note to the second one. Press a low key for down, a middle key for the same, or a high key for up." },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 E4|E4/3 D4/2 C4/1 C4" }, help: "lit", names: true, view: "sheet", title: "Up, same, down", text: "Use your right hand. The number above the first note tells you which finger to use. Finger 1 is your thumb. The letters and lights help you find each key." },
      ],
    },
    {
      id: "step-or-stay", title: "One step", about: "When a note moves to the next key", minutes: 4,
      steps: [
        { do: "say", title: "This is a step", text: "A step goes from a line to the next space, or from a space to the next line. On the piano, you move to the next white key.", sheet: { right: "E4h F4" } },
        { do: "sort", kind: "stay", answers: ["Same", "Step"], count: 8, title: "Same or step?", text: "Is the second note in the same place, or did it move by a step?" },
        { do: "play", music: { right: "C4q/1 C4 D4/2 D4|E4/3 D4/2 C4/1 C4" }, help: "lit", names: true, view: "sheet", title: "Stay on a key, then step", text: "Two notes in the same place are the same key." },
        { do: "lines", pool: "C4 D4 E4", moves: "steps", count: 3, names: "first", title: "Only the first letter", text: "The first note shows its letter. After that, each note steps up, steps down, or stays the same." },
      ],
    },
    {
      id: "c-and-g", title: "Your first two notes", about: "How to read C and G", minutes: 4,
      steps: [
        { do: "press", keys: "C4/1 G4/5 C4/1 G4/5", hand: "r", once: true, title: "First, place your hand", heed: "Right thumb on middle C, and your little finger on G.", text: "Put your right thumb on middle C, with one finger on each key. Your little finger is then on G." },
        { do: "say", title: "This sign is a treble clef", text: "Its curl goes around the second line from the bottom. A note on that line is the G above middle C. We'll call it the G line.", sheet: { right: "G4w" }, names: true, light: ["G4"] },
        { do: "say", title: "Middle C has its own line", text: "Middle C is just below the staff, on a short line of its own. It's the only note here that has one.", sheet: { right: "C4w" }, names: true, light: ["C4"] },
        { do: "play", music: { right: "C4q/1 C4 G4/5 G4|C4/1 G4/5 C4/1 G4/5" }, help: "lit", names: true, view: "sheet", title: "C and G, with letters", text: "Put your thumb on C and your little finger on G." },
        { do: "notes", pool: "C4 G4", count: 6, times: 3, title: "C or G?", text: "C is on its own short line. G is on the G line, where the curl is." },
        { do: "play", music: { right: "G4q G4 C4 G4|C4 C4 G4 C4" }, view: "sheet", title: "Now without letters", text: "Take as much time as you need." },
      ],
    },
    {
      id: "read-d", title: "D, one step above C", about: "Your third note", minutes: 4,
      steps: [
        { do: "notes", pool: "C4 G4", count: 4, once: true, title: "First, C and G again", text: "You learned these two in the last lesson." },
        { do: "say", title: "D sits just below the staff", text: "It touches the bottom line, and it has no short line of its own. It's one step above C.", sheet: { right: "C4h D4" }, names: true, light: ["D4"] },
        { do: "play", music: { right: "C4q/1 D4/2 C4/1 D4/2|D4/2 D4 C4/1 D4/2" }, help: "lit", names: true, view: "sheet", title: "C and D, with letters", text: "From C to D is one step up. From D to C is one step down." },
        { do: "notes", pool: "C4 D4", count: 6, times: 3, title: "C or D?", text: "Look for the short line. Only C has one." },
        { do: "notes", pool: "C4 D4 G4", count: 9, times: 3, title: "C, D, and G", text: "Take your time with each note." },
        { do: "lines", pool: "C4 D4", moves: "steps", count: 3, title: "Four notes in a row", text: "There are no letters now, and each row is different." },
      ],
    },
    {
      id: "read-f", title: "F, just below the G line", about: "Your fourth note", minutes: 5,
      steps: [
        { do: "notes", pool: "C4 D4 G4", count: 5, once: true, title: "First, the ones you know", text: "These are C, D, and G." },
        { do: "press", keys: "G4/5 F4/4 G4/5 F4/4", hand: "r", title: "G and F on the keys", heed: "Right little finger on G, and finger 4 on F.", text: "Put your right little finger on G. Finger 4, right beside it, plays F." },
        { do: "say", title: "The same two on the page", text: "You just played these two notes. G is on the G line. F is in the space just below it, one step down.", sheet: { right: "G4h F4" }, names: true, light: ["F4", "G4"] },
        { do: "play", music: { right: "G4q/5 F4/4 G4/5 F4/4|F4/4 F4 G4/5 F4/4" }, help: "lit", names: true, view: "sheet", title: "G and F, with letters", text: "G is on the line. F is in the space just below it." },
        { do: "notes", pool: "G4 F4", count: 6, times: 3, title: "G or F?", text: "Is the note on the G line, or in the space just below it?" },
        { do: "play", music: { right: "G4q G4 F4 F4|G4 F4 F4 G4" }, view: "sheet", title: "Without letters", text: "There are only two notes here, G and F." },
        { do: "notes", pool: "C4 D4 F4 G4", count: 12, times: 3, title: "All four notes", text: "C and D are at the bottom. F and G are higher up, near the curl." },
      ],
    },
    {
      id: "read-e", title: "E, on the bottom line", about: "The last of the five notes", minutes: 5,
      steps: [
        { do: "notes", pool: "C4 D4 F4 G4", count: 6, once: true, title: "First, the four you know", text: "These are C, D, F, and G." },
        { do: "say", title: "E sits on the bottom line", text: "The bottom line of the staff goes through the middle of E. E is one step above D and one step below F.", sheet: { right: "D4q E4 F4 E4" }, names: true, light: ["E4"] },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 E4|G4/5 F4/4 E4/3 E4" }, help: "lit", names: true, view: "sheet", title: "Step to E from both sides", text: "E is two steps up from C. It's also two steps down from G." },
        { do: "notes", pool: "D4 E4", count: 6, times: 3, title: "D or E?", text: "D is just below the bottom line. E is on the line." },
        { do: "notes", pool: "E4 F4", count: 6, times: 3, title: "E or F?", text: "E is on the bottom line. F is in the space just above it." },
        { do: "lines", pool: "D4 E4 F4", moves: "steps", count: 3, names: "first", title: "Four notes in a row", text: "The first letter is there to help you. After that, follow the steps." },
      ],
    },
    {
      id: "read-cg", title: "All five notes", about: "C, D, E, F, and G, mixed", minutes: 5,
      steps: [
        { do: "say", title: "Where the five notes sit", text: "C has its own short line, and D is just below the staff. E is on the bottom line. F is in the space above it, and G is on the G line.", sheet: { right: "C4q D4 E4 F4|G4w" }, names: true },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 F4/4|G4/5 F4/4 E4/3 D4/2" }, help: "lit", names: true, view: "sheet", title: "Go up and down", text: "Say each letter out loud when you play it." },
        { do: "notes", pool: "C4 E4 G4", count: 9, times: 3, title: "Three notes on lines", text: "C, E, and G all sit on a line." },
        { do: "notes", pool: "D4 F4", count: 6, times: 3, title: "Two notes that aren't on lines", text: "D is just below the staff. F is in the lowest space." },
        { do: "notes", pool: "C4 D4 E4 F4 G4", count: 10, times: 2, title: "All five", text: "If you're not sure, find C or G first. Then count the steps from there." },
        { do: "play", music: { right: "E4q/3 D4/2 C4/1 D4/2|E4/3 E4 E4 E4|F4/4 F4 E4/3 E4|D4/2 D4 C4/1 C4" }, view: "sheet", title: "Now read a tune", text: "There are no letters this time. Take your time with each note." },
      ],
    },
    {
      id: "read-moves", title: "Read by steps", about: "Follow the steps instead of naming each note", minutes: 6,
      steps: [
        { do: "notes", pool: "C4 D4 E4 F4 G4", count: 6, once: true, title: "First, all five again", text: "They come in a mixed order." },
        { do: "say", title: "Find the first note, then follow", text: "Find the key for the first note. For each note after that, ask one question. Does it go up, go down, or stay the same?", sheet: { right: "E4q F4 F4 G4|F4 E4 D4 D4" } },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "steps", count: 3, names: "first", title: "With the first letter", text: "Each row has four notes." },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "steps", count: 4, title: "Without letters", text: "Find the first note, then follow the steps." },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 F4/4|G4/5 G4 F4/4 E4/3|D4/2 E4/3 F4/4 E4/3|D4/2 D4 C4/1 C4" }, view: "sheet", title: "Four bars of steps", text: "The thin upright lines show where one bar ends and the next begins. Don't stop when you reach one." },
        { do: "play", music: { right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3" }, view: "sheet", title: "Three bars you may know", text: "Read these slowly and listen. You've played this song before." },
        { do: "ask", title: "Which song was that?", answers: ["Mary Had a Little Lamb", "Ode to Joy"], right: 1, why: "You played it from falling blocks before. Now you can read it from the page." },
      ],
    },
    {
      id: "note-lengths", title: "One beat, two beats", about: "Quarter notes and half notes", minutes: 5,
      steps: [
        { do: "say", title: "The shape shows how long to hold", text: "A filled note with a stem lasts 1 beat. It's called a quarter note. The stem is the thin line. It can point up or down, and that doesn't change the note.", sheet: { right: "C4q C4 C4 C4" } },
        { do: "say", title: "Hollow notes are longer", text: "A hollow note with a stem lasts 2 beats. It's called a half note. Press the key once and hold it.", sheet: { right: "C4h C4" } },
        { do: "sort", kind: "length", answers: ["1 beat", "2 beats"], count: 8, title: "How long?", text: "Filled notes last 1 beat. Hollow notes last 2 beats." },
        { do: "beat", anyKey: true, music: { right: "C4q C4 C4 C4|C4h C4|C4q C4 C4h|C4q C4 C4h", bpm: 70 }, speed: 1, view: "sheet", title: "Only the rhythm", heed: "Only the rhythm. Use any one key, with your left hand.", text: "Rhythm is when each note starts and how long it lasts. Press any one key with your left hand, so it gets some practice, too. Count 1, 2, 3, 4." },
        { do: "play", music: odeLine, view: "sheet", title: "Ode to Joy, on the page", text: "Start without the beat. The last note is hollow, so hold it longer." },
        { do: "beat", music: odeLine, speed: 0.6, view: "sheet", title: "Notes and rhythm", text: "Play the same four bars with the beat. Hold the hollow note for 2 beats." },
      ],
    },
    {
      id: "whole-notes", title: "Four beats and bar lines", about: "Whole notes, and what 4/4 means", minutes: 6,
      steps: [
        { do: "say", title: "A hollow note without a stem", text: "This is called a whole note, and it lasts 4 beats. Press on 1, count to 4, and let go on the next 1.", sheet: { right: "G4w" } },
        { do: "say", title: "Bar lines", text: "The upright lines show where each bar ends. Every bar here has 4 beats. The small number above a line counts the bars. A thick line marks the end of the music.", sheet: { right: "C4q D4 E4 F4|G4h G4|C4w" } },
        { do: "say", title: "What 4/4 means", text: "You'll see this at the start of the music. The top 4 means each bar has 4 beats. The bottom 4 means a quarter note lasts 1 beat.", sheet: { right: "C4q D4 E4 F4|G4h G4|C4w" } },
        { do: "sort", kind: "lengths", answers: ["1 beat", "2 beats", "4 beats"], count: 9, title: "1, 2, or 4?", text: "First look for a stem. If there is one, check if the note is filled or hollow." },
        { do: "beat", anyKey: true, music: { right: "C4q C4 C4 C4|C4h C4|C4w|C4q C4 C4h", bpm: 70 }, speed: 1, view: "sheet", title: "Only the rhythm", heed: "Only the rhythm. Hold the whole note for all 4 beats.", text: "Use any one key. Hold the whole note for all 4 beats." },
        { do: "play", music: song("hot-cross-buns"), view: "sheet", title: "Hot Cross Buns, on the page", text: "This song uses all three lengths. Start without the beat." },
        { do: "beat", music: song("hot-cross-buns"), speed: 0.6, view: "sheet", title: "Notes and rhythm", text: "Now play it with the beat. Hold each whole note for all 4 beats." },
      ],
    },
    {
      id: "read-skips", title: "Skips", about: "When notes leave out one key", minutes: 6,
      steps: [
        { do: "say", title: "From line to line is a skip", text: "The note goes to the next line and leaves out the space between. On the piano, you leave out one white key.", sheet: { right: "E4h G4" }, light: ["E4", "G4"] },
        { do: "say", title: "From space to space is a skip, too", text: "From D to F, you leave out the line between them. That line is E, so you leave out E on the piano.", sheet: { right: "D4h F4" }, light: ["D4", "F4"] },
        { do: "sort", kind: "skip", answers: ["Step", "Skip"], count: 10, title: "Step or skip?", text: "A step goes between a line and a space. A skip goes from line to line, or from space to space." },
        { do: "play", music: { right: "C4q/1 E4/3 C4/1 E4/3|E4/3 G4/5 E4/3 G4/5" }, help: "lit", names: true, view: "sheet", title: "Skips on lines", text: "Play the skips between C and E, then between E and G." },
        { do: "play", music: { right: "D4q/2 F4/4 D4/2 F4/4|F4/4 D4/2 F4/4 D4/2" }, help: "lit", names: true, view: "sheet", title: "Skips in spaces", text: "Play the skips between D and F." },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "mixed", count: 3, names: "first", title: "Steps and skips", text: "The first letter is there to help you." },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "mixed", count: 4, title: "Without letters", text: "Find the first note, then follow the steps and skips." },
      ],
    },
    {
      id: "clair-de-la-lune", title: "Au clair de la lune", about: "The first song you learn from the page", minutes: 7, song: "clair-de-la-lune",
      steps: [
        { do: "listen", music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", title: "Listen and look", text: "This song uses only C, D, and E. Follow the notes with your eyes while you listen." },
        { do: "play", music: song("clair-de-la-lune"), bars: [1, 2], view: "sheet", title: "The first two bars", text: "They start with three Cs, then step up to D and E." },
        { do: "play", music: song("clair-de-la-lune"), bars: [3, 4], view: "sheet", title: "The next two bars", text: "They start with a skip from C to E." },
        { do: "play", music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", title: "All four bars", text: "While you play one note, look ahead to the next one." },
        { do: "beat", anyKey: true, music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", speed: 0.6, once: true, title: "Only the rhythm", heed: "Only the rhythm, on any one key.", text: "Use any one key, and play with the beat." },
        { do: "beat", music: song("clair-de-la-lune"), bars: [1, 4], view: "sheet", speed: 0.6, title: "Four bars with the beat", text: "Play it at 60% of full speed." },
        { do: "beat", music: song("clair-de-la-lune"), view: "sheet", speed: 0.7, title: "The whole song", text: "Bars 5 to 8 are the same as bars 1 to 4." },
      ],
    },
    {
      id: "first-rests", title: "Signs for silence", about: "How to read rests", minutes: 3,
      steps: [
        { do: "say", title: "One beat of silence", text: "The zigzag sign is a quarter rest. It means 1 beat of silence. Lift your finger and count that beat.", sheet: { right: "C4q r C4 r" } },
        { do: "beat", anyKey: true, music: { right: "C4q r C4 r|C4q C4 C4 r|C4q r C4 C4|C4w", bpm: 70 }, speed: 1, view: "sheet", title: "Play and wait", heed: "Play and wait. Any one key, with your left hand.", text: "Press any one key with your left hand. Say the word rest each time you come to one." },
        { do: "say", title: "Longer rests", text: "The small block that sits on a line is 2 beats of rest. The one that hangs from a line is a whole bar of rest.", sheet: { right: "C4h rh|R" } },
        { do: "beat", music: { right: "C4q/1 D4/2 E4/3 r|E4/3 D4/2 C4/1 r|C4h/1 rh|C4w/1", bpm: 70 }, speed: 0.85, view: "sheet", title: "Notes and rests", text: "Play C, D, and E. Lift your finger for each rest." },
      ],
    },
    {
      id: "new-tunes", title: "Tunes you've never heard", about: "Read new music on your own", minutes: 5,
      steps: [
        { do: "notes", pool: "C4 D4 E4 F4 G4", count: 6, once: true, title: "First, all five notes", text: "They come in a mixed order." },
        { do: "say", title: "Check three things before you play", text: "Where does the tune start? Where are the skips? Which notes are long?", sheet: { right: "C4q D4 E4h|F4q E4 D4h|E4q G4 F4 D4|C4w" } },
        { do: "play", music: { right: "C4q D4 E4h|F4q E4 D4h|E4q G4 F4 D4|C4w" }, once: true, view: "sheet", title: "The first new tune", text: "Find the first note yourself. Your right hand is on its five keys, C to G." },
        { do: "play", music: { right: "G4q F4 E4h|D4q E4 F4h|E4q G4 E4 D4|C4w" }, once: true, view: "sheet", title: "The second new tune", text: "This one starts on a different note. Look at it before you play." },
        { do: "beat", music: { right: "E4q E4 F4h|G4q F4 E4h|D4q F4 E4 D4|C4w", bpm: 60 }, view: "sheet", speed: 1, title: "A new tune with the beat", text: "Look at the first note before the clicks start. If you miss a note, keep going." },
      ],
    },
    {
      id: "phrases", title: "Curved lines", about: "Groups of notes, and signs for soft and loud", minutes: 6,
      steps: [
        { do: "say", title: "A curve shows which notes belong together", text: "Join the notes under it. Then lift your hand a little before the next curve. It's like taking a breath between two sentences.", sheet: breaths },
        { do: "listen", view: "sheet", music: breaths, title: "Listen to both groups", text: "The first group sounds unfinished, like a question. The second one ends on C and sounds finished, like an answer." },
        { do: "play", music: breaths, view: "sheet", title: "Play both groups", text: "Join the notes under each curve. Lift your hand a little before the next curve." },
        { do: "beat", music: breaths, view: "sheet", speed: 0.7, title: "With the beat", text: "Lift your hand a little between the curves, but keep counting steadily." },
        { do: "play", music: breaths, view: "sheet", title: "Get louder, then softer", text: "Get a little louder as you go up to G. Then get softer again until the end." },
        { do: "jam", keys: "C4 D4 E4 F4 G4", music: { left: "C3+E3+G3w|C3+E3+G3|B2+D3+G3|B2+D3+G3|C3+E3+G3|C3+E3+G3|B2+D3+G3|C3+E3+G3", bpm: 84 }, title: "Make up a question and an answer", text: "Play a short question that stops on D. Lift your hand. Then play an answer that ends on C." },
        { do: "say", title: "Soft and loud on the page", text: "The letter p stands for piano, which means soft. The letter f stands for forte, which means loud. You'll find them below the notes. This f has nothing to do with the note F.", sheet: { right: "C4q D4 E4 C4|C4 D4 E4 C4", dynamics: "f|p" } },
        { do: "play", music: { right: "C4q/1 D4 E4 C4|C4 D4 E4 C4", dynamics: "f|p" }, view: "sheet", title: "Loud, then soft", text: "Play the first bar loudly and the second bar softly." },
      ],
    },
    {
      id: "jingle-first", title: "Jingle Bells", about: "A song for your right hand", minutes: 14, song: "jingle-first",
      steps: [
        { do: "listen", music: song("jingle-first"), title: "Jingle Bells", text: "This is the part everyone sings. The timing of a few notes is simpler here, and you'll learn the real rhythm later." },
        { do: "press", keys: "E4/3 G4/5 C4/1 D4/2 E4/3", hand: "r", title: "A wide move", heed: "Finger 3 on E. After G, your thumb goes down to C.", text: "Start with finger 3 on E, then play G with your little finger. From there, go all the way down to C with your thumb." },
        { do: "play", music: song("jingle-first"), bars: [1, 4], view: "sheet", title: "The first four bars", text: "Play three Es, then three more. In the next bar, skip up to G and then go all the way down to C." },
        { do: "play", music: song("jingle-first"), bars: [5, 6], view: "sheet", title: "Bars with the note F", text: "Play F five times. It's in the lowest space. Then go one step down to E." },
        { do: "play", music: song("jingle-first"), bars: [7, 8], view: "sheet", title: "Two more bars", text: "The last move is wider than a skip. It goes from D up to G, which you play with your little finger." },
        { do: "play", music: song("jingle-first"), bars: [1, 8], view: "sheet", title: "The first half", text: "You've already practiced every bar in it." },
        { do: "play", music: song("jingle-first"), bars: [13, 16], view: "sheet", title: "The ending", text: "Bars 9 to 14 are the same as bars 1 to 6. Only the last two bars are new." },
        { do: "beat", music: song("jingle-first"), bars: [1, 8], view: "sheet", speed: 0.5, title: "The first half with the beat", text: "Play it at 50% of full speed." },
        { do: "beat", music: song("jingle-first"), view: "sheet", speed: 0.6, once: true, title: "The whole song", text: "Play it at 60% of full speed." },
        { do: "beat", music: song("jingle-first"), view: "sheet", speed: 0.75, title: "With the beat again", text: "This time it's 75% of full speed. Press the quick Es and Fs lightly." },
      ],
    },
  ],
};
