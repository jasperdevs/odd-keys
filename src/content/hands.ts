/** The left hand, its clef, and then both hands. As on the right: two notes to hold on to first, then one new note at a time. */
import type { Unit } from "./course.ts";
import { song } from "./songs.ts";

const rhodyShaped = { left: "E3h/3 E3q D3/4|C3h/5 C3|D3h/4 D3q F3/2|E3q/3 D3/4 C3h/5|G3h/1 G3q F3/2|E3h/3 E3q E3|D3q/4 C3/5 D3/4 E3/3|C3w/5", bpm: 110, dynamics: "p|p|p|p|f|f|p|p" };
const holds = { right: "C4q/1 D4 E4 F4|G4w/5|G4q/5 F4 E4 D4|C4w/1", left: "C3w/5|G3/1|G3/1|C3/5" };
const mirror = { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "G3q/1 F3 E3 D3|C3 D3 E3 F3|G3w" };
const gaps = { right: "C4q/1 r E4/3 r|G4q/5 G4 rh|F4q/4 r D4/2 r|C4h/1 rh", left: "rq C3/5 r C3/5|rh G3h/1|rq G3/1 r G3/1|rh C3h/5" };
const turns = { right: "C4q/1 D4 E4 F4|G4h/5 rh|R|rh C4h/1", left: "R|rh G3h/1|F3q/2 E3 D3 E3|C3h/5 rh" };

export const leftHand: Unit = {
  id: "left-hand", title: "Read for the left hand", about: "Learn to read the bass clef, then play songs with your left hand.",
  lessons: [
    {
      id: "bass-fg", title: "The bass clef", about: "The sign for low notes, and your first two notes", minutes: 5,
      steps: [
        { do: "say", title: "A new sign for low notes", text: "This sign is a bass clef. It's for the lower half of the piano, mostly for your left hand. The staff still has five lines, but the notes on them have different names here.", sheet: { left: "F3w" }, plain: true },
        { do: "press", keys: "C3/5 F3/2 G3/1", hand: "l", title: "Place your left hand", heed: "Left hand. Little finger on the next C to the left of middle C.", text: "Put your little finger on the next C to the left of middle C. Finger 2 goes on F, and your thumb goes on G." },
        { do: "say", title: "The two dots point at F", text: "The clef has two dots, one above a line and one below it. A note on that line is F, and finger 2 plays it.", sheet: { left: "F3w" }, names: true, light: ["F3"] },
        { do: "say", title: "G is right above it", text: "G sits in the space just above the F line. Your thumb plays it.", sheet: { left: "F3h G3" }, names: true, light: ["F3", "G3"] },
        { do: "play", music: { left: "F3q/2 F3 G3/1 G3|F3/2 G3/1 F3/2 G3/1" }, help: "lit", names: true, view: "sheet", title: "F and G, with letters", text: "F is on the line. G is in the space above it." },
        { do: "notes", pool: "F3 G3", key: "bass", count: 6, times: 3, title: "F or G?", text: "A note on the line between the dots is F. A note in the space above it is G." },
        { do: "play", music: { left: "G3q/1 G3 F3/2 F3|G3/1 F3/2 F3 G3/1" }, view: "sheet", title: "Without letters", text: "These are the same two notes, now without letters." },
      ],
    },
    {
      id: "bass-c", title: "C, in the second space", about: "Your little finger's note", minutes: 4,
      steps: [
        { do: "notes", pool: "F3 G3", key: "bass", count: 4, once: true, title: "First, F and G again", text: "Look for the two dots to find the F line." },
        { do: "say", title: "Count two spaces from the bottom", text: "C is in the second space, and your little finger plays it.", sheet: { left: "C3w" }, names: true, light: ["C3"] },
        { do: "play", music: { left: "C3q/5 C3 F3/2 F3|C3/5 G3/1 C3/5 F3/2" }, help: "lit", names: true, view: "sheet", title: "C, F, and G, with letters", text: "C is the low note. F and G are higher up." },
        { do: "notes", pool: "C3 F3", key: "bass", count: 6, times: 3, title: "C or F?", text: "C is in the second space. F is on the line between the dots." },
        { do: "notes", pool: "C3 F3 G3", key: "bass", count: 9, times: 3, title: "All three", text: "C, F, and G are mixed now. Take your time." },
      ],
    },
    {
      id: "bass-clef", title: "D and E, between them", about: "The last two of your five notes", minutes: 6,
      steps: [
        { do: "notes", pool: "C3 F3 G3", key: "bass", count: 5, once: true, title: "First, the three you know", text: "These are C, F, and G." },
        { do: "say", title: "D is on the middle line", text: "D is one step above C. The middle line has two lines above it and two below.", sheet: { left: "C3h D3" }, names: true, light: ["D3"] },
        { do: "notes", pool: "C3 D3", key: "bass", count: 6, times: 3, title: "C or D?", text: "D is on the middle line. C is in the space just below it." },
        { do: "say", title: "E is right under the F line", text: "E sits in the space between the D line and the F line. It's one step below F.", sheet: { left: "F3h E3" }, names: true, light: ["E3"] },
        { do: "notes", pool: "E3 F3", key: "bass", count: 6, times: 3, title: "E or F?", text: "F is on the line between the dots. E is in the space just below it." },
        { do: "play", music: { left: "C3q/5 D3/4 E3/3 F3/2|G3/1 F3/2 E3/3 D3/4" }, help: "lit", names: true, view: "sheet", title: "Walk up and down", text: "Say each letter when you press it." },
        { do: "notes", pool: "C3 D3 E3 F3 G3", key: "bass", count: 10, times: 2, title: "All five", text: "If you're not sure, find F or C first. Then count the steps from there." },
        { do: "play", music: { left: "G3q/1 F3/2 E3/3 D3/4|C3/5 C3 C3 C3|D3/4 E3/3 F3/2 E3/3|D3/4 D3 C3/5 C3" }, view: "sheet", title: "All five, as a tune", text: "There are no letters now. Take your time with each note." },
      ],
    },
    {
      id: "bass-lines", title: "Steps and skips on the left", about: "Read how the notes move", minutes: 8,
      steps: [
        { do: "notes", pool: "C3 D3 E3 F3 G3", key: "bass", count: 6, once: true, title: "First, all five again", text: "C, D, E, F, and G come in a mixed order." },
        { do: "echo", lit: true, phrases: ["C3 D3 E3", "G3 E3 C3"], title: "By ear, with the left hand", text: "Put your little finger on C and your thumb on G. The first tune has steps, the second has skips. Listen, then play it back." },
        { do: "lines", hand: "l", pool: "C3 D3 E3 F3 G3", moves: "steps", count: 3, names: "first", title: "Steps, with the first letter", text: "The first letter is there to help you. When the notes go up, you still move to the right." },
        { do: "lines", hand: "l", pool: "C3 D3 E3 F3 G3", moves: "steps", count: 3, title: "Steps, with no letters", text: "Find the first note, then follow the steps up or down." },
        { do: "play", music: { left: "C3q/5 E3/3 G3/1 E3/3|D3/4 F3/2 D3/4 F3/2" }, help: "lit", names: true, view: "sheet", title: "Skips", text: "In bar 1 you skip from space to space. In bar 2 you skip from line to line." },
        { do: "lines", hand: "l", pool: "C3 D3 E3 F3 G3", moves: "mixed", count: 4, title: "Steps and skips", text: "Each row has four notes. Look at how far each note moves." },
        { do: "play", music: { left: "C3q/5 C3 C3 D3/4|E3h/3 D3/4|C3q/5 E3/3 D3/4 D3|C3w/5" }, view: "sheet", title: "A song you've read before", text: "This is Au clair de la lune, now for your left hand. Listen as you play, and you'll hear if a note is wrong." },
      ],
    },
    {
      id: "aunt-rhody", title: "Go Tell Aunt Rhody", about: "A song for the left hand", minutes: 10, song: "aunt-rhody",
      steps: [
        { do: "listen", music: song("aunt-rhody"), title: "Go Tell Aunt Rhody", text: "This time your left hand plays the tune. Listen to it first." },
        { do: "play", music: song("aunt-rhody"), bars: [1, 4], view: "sheet", title: "The first half", text: "Start on E with finger 3." },
        { do: "beat", music: song("aunt-rhody"), bars: [1, 4], view: "sheet", speed: 0.6, once: true, title: "The first half with the beat", text: "Play these bars at 60% of full speed." },
        { do: "play", music: song("aunt-rhody"), bars: [5, 8], view: "sheet", title: "The second half", text: "Start on G, the highest note, with your thumb." },
        { do: "beat", music: song("aunt-rhody"), bars: [5, 8], view: "sheet", speed: 0.6, once: true, title: "The second half with the beat", text: "Play these bars at 60% of full speed." },
        { do: "beat", music: song("aunt-rhody"), view: "sheet", speed: 0.7, title: "All of it", text: "Play the whole song at 70% of full speed." },
        { do: "listen", music: rhodyShaped, view: "sheet", title: "Now hear it soft and loud", text: "It starts soft, gets louder at the high G, and ends soft." },
        { do: "beat", music: rhodyShaped, speed: 0.7, once: true, view: "sheet", title: "Play it soft and loud", text: "Play softly at the p and louder at the f. To play louder, press the keys faster, but keep your hand loose." },
      ],
    },
    {
      id: "both-clefs", title: "Both clefs", about: "Which hand is it?", minutes: 6,
      steps: [
        { do: "say", title: "The grand staff", text: "Piano music has two staffs, and together they're called the grand staff. The upper one is for higher notes, mostly for your right hand. The lower one is for lower notes, mostly for your left. Middle C is between them.", sheet: { right: "C4q D4 E4 F4|G4w", left: "C3q D3 E3 F3|G3w" } },
        { do: "notes", pool: "C4 G4 F3 C3", count: 12, times: 3, title: "Four notes to start with", text: "Look at the clef first. The curly one is for your right hand, and the one with dots is for your left." },
        { do: "notes", pool: "C3 D3 E3 F3 G3 C4 D4 E4 F4 G4", count: 10, once: true, title: "All ten", text: "Look at the clef first, then read the note." },
        { do: "play", music: { right: "C4q/1 D4 E4h|R|G4q/5 F4 E4h|R", left: "R|C3q/5 D3 E3h|R|G3q/1 F3 E3h" }, view: "sheet", title: "Right hand, then left hand", text: "Put both hands on their five keys before you start. They take turns, one bar each." },
      ],
    },
    {
      id: "sight-1", title: "Sight reading 1", about: "Read music you've never seen before", minutes: 6,
      steps: [
        { do: "say", title: "Look before you play", text: "Playing from a page you've never seen is called sight reading. Find the first note and every skip before you start. Then play slowly, and keep going if you make a mistake.", sheet: { right: "E4q D4 E4 F4|G4h E4|F4q E4 D4 F4|E4h C4" } },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "mixed", count: 2, title: "Warm up your right hand", text: "Read two short rows of notes." },
        { do: "beat", music: { right: "E4q D4 E4 F4|G4h E4|F4q E4 D4 F4|E4h C4", bpm: 54 }, speed: 1, once: true, view: "sheet", title: "Right hand", text: "Find the first note yourself. Keep your eyes on the page while you play." },
        { do: "lines", hand: "l", pool: "C3 D3 E3 F3 G3", moves: "mixed", count: 2, title: "Warm up your left hand", text: "Read two short rows for this hand, too." },
        { do: "beat", music: { left: "C3q E3 D3 F3|E3h G3|F3q D3 E3 D3|C3w", bpm: 54 }, speed: 1, once: true, view: "sheet", title: "Left hand", text: "Find the first note yourself, and keep your eyes on the page again." },
        { do: "beat", music: { right: "G4q E4 F4 D4|E4h C4|R|R", left: "R|R|G3q F3 E3 D3|C3w", bpm: 54 }, speed: 1, once: true, view: "sheet", title: "One after the other", text: "The right hand plays 2 bars, then the left hand plays 2 bars. Find the left hand's first note before the right hand finishes." },
      ],
    },
  ],
};

export const bothHands: Unit = {
  id: "both-hands", title: "Both hands", about: "First your hands take turns. Then they play at the same time.",
  lessons: [
    {
      id: "taking-turns", title: "Taking turns", about: "One hand plays, then the other", minutes: 5,
      steps: [
        { do: "play", music: turns, bars: [1, 2], title: "Right, then left", text: "Put both hands on their five keys. The right hand plays first, then your left thumb plays one note." },
        { do: "play", music: turns, title: "The tune changes hands", text: "While one hand plays, keep the other one on its keys." },
        { do: "beat", music: { ...turns, bpm: 90 }, speed: 0.65, once: true, title: "With the beat", text: "Play it at 65% of full speed." },
        { do: "beat", music: { ...turns, bpm: 90 }, speed: 0.7, title: "Without a gap", text: "This is 70% of full speed. Try not to leave a gap when the tune changes hands." },
      ],
    },
    {
      id: "rests", title: "One waits, one plays", about: "Rests in music for two hands", minutes: 5,
      steps: [
        { do: "beat", anyKey: true, speed: 1, music: { right: "C4q r C4 r|C4q C4 r C4|C4h rh|C4q r C4h", bpm: 70 }, view: "sheet", title: "Play and wait", text: "Use any one key. Let it come up in every rest, and keep your hand close to it." },
        { do: "play", music: gaps, bars: [1, 2], view: "sheet", title: "The other hand fills the gaps", text: "In bar 1 the hands take turns on each beat. In bar 2 the right hand plays twice, then the left." },
        { do: "play", music: gaps, view: "sheet", title: "All four bars", text: "When one hand has a rest, the other one plays." },
        { do: "beat", speed: 0.7, music: { ...gaps, bpm: 90 }, view: "sheet", title: "With the beat", text: "Play it at 70% of full speed." },
      ],
    },
    {
      id: "together", title: "Both hands at once", about: "Two keys at the same moment", minutes: 5,
      steps: [
        { do: "press", keys: "C3/5 C4/1", together: true, title: "Two keys at the same time", heed: "Left little finger on the next C to the left of middle C. Right thumb on middle C.", text: "Put your left little finger on the next C to the left of middle C. Your right thumb goes on middle C. Touch both keys first, then press them at the same moment." },
        { do: "press", keys: "G3/1 G4/5", together: true, title: "Two more keys", heed: "Left thumb and right little finger, each on a G.", text: "Now your left thumb and your right little finger each play a G." },
        { do: "play", music: { right: "C4w/1|G4/5|C4/1|G4/5", left: "C3w/5|G3/1|C3/5|G3/1" }, view: "sheet", title: "From one pair to the other", text: "When two notes are right above each other on the page, press them together." },
        { do: "play", music: { right: "C4h/1 D4/2|C4w/1|G4h/5 F4/4|G4w/5", left: "C3w/5|C3|G3/1|G3" }, view: "sheet", title: "The right hand moves once", text: "Hold the left key down while the right hand plays its second note. OddKeys doesn't check that here, so listen for it." },
      ],
    },
    {
      id: "hold-under", title: "One hand holds", about: "A long note under a tune", minutes: 6,
      steps: [
        { do: "play", music: holds, hands: "r", view: "sheet", title: "The right hand alone", text: "Play from C up to G, then back down to C." },
        { do: "play", music: holds, hands: "l", view: "sheet", title: "The left hand alone", text: "The notes are C, G, G, C. Count to 4 on each one." },
        { do: "play", music: holds, bars: [1, 2], view: "sheet", title: "Both hands, two bars", text: "Press the first note of each bar with both hands. Then keep the left key down while the right hand goes on." },
        { do: "play", music: holds, view: "sheet", title: "Both hands, all four bars", text: "Go slowly. Your hands only press together on the first note of each bar." },
        { do: "beat", music: { ...holds, bpm: 90 }, speed: 0.65, view: "sheet", title: "With the beat", text: "Play it at 65% of full speed. Both hands press on 1." },
      ],
    },
    {
      id: "mary-both", title: "Mary, with both hands", about: "A tune you know, with a new left hand", minutes: 10, song: "mary-both",
      steps: [
        { do: "play", music: song("mary-both"), bars: [1, 4], hands: "r", view: "sheet", title: "Right hand, four bars", text: "You know this tune. Play it from the page." },
        { do: "play", music: song("mary-both"), bars: [1, 4], hands: "l", view: "sheet", title: "Left hand, four bars", text: "The left hand plays C, C, G, C, with one long note in each bar." },
        { do: "play", music: song("mary-both"), bars: [1, 2], view: "sheet", title: "Both hands, two bars", text: "Your hands only press together on the first note of each bar." },
        { do: "play", music: song("mary-both"), bars: [1, 4], view: "sheet", title: "Both hands, four bars", text: "Listen to your left hand as well as the tune." },
        { do: "beat", music: song("mary-both"), bars: [1, 4], speed: 0.5, view: "sheet", title: "Four bars with the beat", text: "Play these bars at 50% of full speed." },
        { do: "play", music: song("mary-both"), bars: [5, 8], view: "sheet", title: "The second half", text: "The left hand plays the same notes as in the first half." },
        { do: "beat", music: song("mary-both"), hands: "l", speed: 0.6, once: true, view: "sheet", title: "Left hand with the beat", text: "OddKeys plays the tune while you play the left hand." },
        { do: "beat", music: song("mary-both"), speed: 0.6, view: "sheet", title: "Both hands with the beat", text: "Play it at 60% of full speed. Both hands press on 1." },
      ],
    },
    {
      id: "mirror", title: "Like a mirror", about: "Both hands use the same fingers and move apart", minutes: 6,
      steps: [
        { do: "press", keys: "G3/1 C4/1", together: true, title: "Both thumbs", heed: "Right thumb on middle C, left thumb on the G below it.", text: "Put your right thumb on middle C and your left thumb on the G just below it. Press both together." },
        { do: "play", music: mirror, hands: "r", view: "sheet", title: "Right hand", text: "Play up to your little finger, then back to your thumb." },
        { do: "play", music: mirror, hands: "l", view: "sheet", title: "Left hand", text: "Play down to your little finger, then back. The fingers come in the same order as in your right hand." },
        { do: "play", music: mirror, bars: [1, 1], view: "sheet", title: "Both hands, one bar", text: "Start with both thumbs, then use fingers 2, 3, and 4. Your hands move apart." },
        { do: "play", music: mirror, view: "sheet", title: "Both hands, all of it", text: "Your hands move apart until both little fingers play. Then they come back together." },
        { do: "beat", music: { ...mirror, bpm: 90 }, speed: 0.65, view: "sheet", title: "With the beat", text: "Play it at 65% of full speed." },
      ],
    },
    {
      id: "three-beats", title: "Three beats", about: "Count in threes, and hold a note for 3 beats", minutes: 6,
      steps: [
        { do: "ask", title: "In threes or in fours?", text: "The low note always comes on 1. Count until you hear it again.", answers: ["In threes", "In fours"], right: 0, why: "You could count 1, 2, 3 before the low note came back.", play: { right: "rq E4+G4 E4+G4|rq E4+G4 E4+G4|rq E4+G4 E4+G4", left: "C3h.|C3|C3", time: [3, 4], bpm: 110 }, other: { right: 1, why: "You could count 1, 2, 3, 4 before the low note came back.", play: { right: "rq E4+G4 E4+G4 E4+G4|rq E4+G4 E4+G4 E4+G4|rq E4+G4 E4+G4 E4+G4", left: "C3w|C3|C3", bpm: 110 } } },
        { do: "say", title: "3/4", text: "The top number is 3 now, so each bar has 3 beats. Count 1, 2, 3, and play the 1 a little louder.", sheet: { right: "C4q E4 G4|C4q E4 G4", time: [3, 4] } },
        { do: "say", title: "A dot makes it 3 beats", text: "A half note with a dot is 3 beats long. In 3/4 it fills the whole bar.", sheet: { right: "G4h.|G4h.", time: [3, 4] } },
        { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4|C4 C4 C4|C4h.|C4h.", time: [3, 4], bpm: 80 }, view: "sheet", title: "First, only the rhythm", text: "Press any one key and count 1, 2, 3. Hold the long notes for all 3 beats." },
        { do: "play", music: { right: "C4q/1 E4 G4|G4h./5|G4q/5 E4 C4|C4h./1", left: "C3h./5|G3/1|G3|C3/5", time: [3, 4] }, view: "sheet", title: "Both hands, 3 beats in a bar", text: "In bars 1 and 3, your left hand holds one long note while your right hand plays three." },
        { do: "beat", music: { right: "C4q/1 E4 G4|G4h./5|G4q/5 E4 C4|C4h./1", left: "C3h./5|G3/1|G3|C3/5", time: [3, 4], bpm: 90 }, speed: 0.65, view: "sheet", title: "With the beat", text: "Play it at 65% of full speed." },
      ],
    },
    {
      id: "first-waltz", title: "First Waltz", about: "A dance with 3 beats in each bar", minutes: 14, song: "first-waltz",
      steps: [{ do: "learn", music: song("first-waltz"), parts: [[1, 8]], speeds: [0.6, 0.8], intro: "A waltz is a dance with 3 beats in each bar. Your left hand holds one note for the whole bar." }],
    },
    {
      id: "saints", title: "When the Saints Go Marching In", about: "Both hands, the first half", minutes: 14, song: "saints",
      steps: [
        { do: "say", title: "It starts after the 1", text: "The first bar begins with a rest. Count 1, then start playing on 2.", sheet: { right: "rq C4 E4 F4|G4w" } },
        { do: "beat", anyKey: true, music: { right: "rq C4 C4 C4|C4w|rq C4 C4 C4|C4w", bpm: 75 }, speed: 1, view: "sheet", title: "Start on 2", text: "Use any one key. Say 1, then play on 2, 3, and 4. Hold the next note for a whole bar." },
        { do: "learn", music: song("saints"), parts: [[1, 8]], speeds: [0.6], intro: "Many people know this song. You play it with both hands, and today you learn the first half." },
      ],
    },
    {
      id: "saints-2", title: "The Saints, to the end", about: "The second half, then the whole song", minutes: 14, song: "saints",
      steps: [
        { do: "learn", music: song("saints"), parts: [[9, 16]], speeds: [0.6], intro: "This is the second half. The left hand changes notes more often here, and finger 2 plays F." },
        { do: "beat", music: song("saints"), speed: 0.6, once: true, view: "sheet", title: "The whole song", text: "Play it at 60% of full speed." },
        { do: "beat", music: song("saints"), speed: 0.75, view: "sheet", title: "A little faster", text: "Now play it at 75% of full speed." },
      ],
    },
  ],
};
