/** The left hand, its clef, and then both hands. As on the right: two notes to hold on to first, then one new note at a time. */
import type { Unit } from "./course.ts";
import { song } from "./songs.ts";

const rhodyShaped = { left: "E3h/3 E3q D3/4|C3h/5 C3|D3h/4 D3q F3/2|E3q/3 D3/4 C3h/5|G3h/1 G3q F3/2|E3h/3 E3q E3|D3q/4 C3/5 D3/4 E3/3|C3w/5", bpm: 110, dynamics: "p|p|p|p|f|f|p|p" };
const holds = { right: "C4q/1 D4 E4 F4|G4w/5|G4q/5 F4 E4 D4|C4w/1", left: "C3w/5|G3/1|G3/1|C3/5" };
const mirror = { right: "C4q/1 D4 E4 F4|G4 F4 E4 D4|C4w", left: "G3q/1 F3 E3 D3|C3 D3 E3 F3|G3w" };
const gaps = { right: "C4q/1 r E4/3 r|G4q/5 G4 rh|F4q/4 r D4/2 r|C4h/1 rh", left: "rq C3/5 r C3/5|rh G3h/1|rq G3/1 r G3/1|rh C3h/5" };
const turns = { right: "C4q/1 D4 E4 F4|G4h/5 rh|R|rh C4h/1", left: "R|rh G3h/1|F3q/2 E3 D3 E3|C3h/5 rh" };

export const leftHand: Unit = {
  id: "left-hand", title: "Read for the left hand", about: "The other clef, and songs for the left hand.",
  lessons: [
    {
      id: "bass-fg", title: "The bass clef", about: "Its own two notes to hold on to", minutes: 5,
      steps: [
        { do: "say", title: "Another clef, another place", text: "This is the bass clef. It is for the lower half of the piano, mostly for your left hand. The lines look the same, but the notes on them have other names.", sheet: { left: "F3w" }, plain: true },
        { do: "press", keys: "C3/5 F3/2 G3/1", hand: "l", title: "Place your left hand", heed: "Left hand. Little finger on the next C to the left of middle C.", text: "Little finger on the next C to the left of middle C. Finger 2 is on F, and the thumb is on G." },
        { do: "say", title: "The two dots point at F", text: "A note on the line between the dots is F. Finger 2 plays it.", sheet: { left: "F3w" }, names: true, light: ["F3"] },
        { do: "say", title: "G is right above it", text: "In the space above the F line. Your thumb is on it.", sheet: { left: "F3h G3" }, names: true, light: ["F3", "G3"] },
        { do: "play", music: { left: "F3q/2 F3 G3/1 G3|F3/2 G3/1 F3/2 G3/1" }, help: "lit", names: true, view: "sheet", title: "F and G, with letters", text: "On the line, then in the space." },
        { do: "notes", pool: "F3 G3", key: "bass", count: 6, times: 3, title: "F or G?", text: "Between the dots, or right above?" },
        { do: "play", music: { left: "G3q/1 G3 F3/2 F3|G3/1 F3/2 F3 G3/1" }, view: "sheet", title: "Without letters", text: "Only these two." },
      ],
    },
    {
      id: "bass-c", title: "C, in the second space", about: "Your little finger's note", minutes: 4,
      steps: [
        { do: "notes", pool: "F3 G3", key: "bass", count: 4, once: true, title: "First, F and G again", text: "Look for the dots." },
        { do: "say", title: "Count two spaces from the bottom", text: "C sits in the second space. Your little finger is on it.", sheet: { left: "C3w" }, names: true, light: ["C3"] },
        { do: "play", music: { left: "C3q/5 C3 F3/2 F3|C3/5 G3/1 C3/5 F3/2" }, help: "lit", names: true, view: "sheet", title: "C, F, and G, with letters", text: "C is low, F and G are high." },
        { do: "notes", pool: "C3 F3", key: "bass", count: 6, times: 3, title: "C or F?", text: "Second space, or between the dots?" },
        { do: "notes", pool: "C3 F3 G3", key: "bass", count: 9, times: 3, title: "All three", text: "Slowly." },
      ],
    },
    {
      id: "bass-clef", title: "D and E, between them", about: "All five on the left", minutes: 6,
      steps: [
        { do: "notes", pool: "C3 F3 G3", key: "bass", count: 5, once: true, title: "First, the three you know", text: "C, F, and G." },
        { do: "say", title: "D is on the middle line", text: "One step above C. There are two lines above it and two below.", sheet: { left: "C3h D3" }, names: true, light: ["D3"] },
        { do: "notes", pool: "C3 D3", key: "bass", count: 6, times: 3, title: "C or D?", text: "The middle line is D." },
        { do: "say", title: "E is right under the F line", text: "In the space above the middle line. One step below F.", sheet: { left: "F3h E3" }, names: true, light: ["E3"] },
        { do: "notes", pool: "E3 F3", key: "bass", count: 6, times: 3, title: "E or F?", text: "Between the dots is F. Right under it is E." },
        { do: "play", music: { left: "C3q/5 D3/4 E3/3 F3/2|G3/1 F3/2 E3/3 D3/4" }, help: "lit", names: true, view: "sheet", title: "Walk up and down", text: "Say each letter when you press it." },
        { do: "notes", pool: "C3 D3 E3 F3 G3", key: "bass", count: 10, times: 2, title: "All five", text: "Not sure? Find F or C first, then count the steps." },
        { do: "play", music: { left: "G3q/1 F3/2 E3/3 D3/4|C3/5 C3 C3 C3|D3/4 E3/3 F3/2 E3/3|D3/4 D3 C3/5 C3" }, view: "sheet", title: "All five, as a tune", text: "No letters now. Take your time with each note." },
      ],
    },
    {
      id: "bass-lines", title: "Steps and skips on the left", about: "Read the moves", minutes: 8,
      steps: [
        { do: "notes", pool: "C3 D3 E3 F3 G3", key: "bass", count: 6, once: true, title: "First, all five again", text: "Mixed." },
        { do: "echo", lit: true, phrases: ["C3 D3 E3", "G3 E3 C3"], title: "By ear, with the left hand", text: "Little finger on C, thumb on G. First steps, then skips. Listen, then play the same." },
        { do: "lines", hand: "l", pool: "C3 D3 E3 F3 G3", moves: "steps", count: 3, names: "first", title: "Steps, with the first letter", text: "Up still means right." },
        { do: "lines", hand: "l", pool: "C3 D3 E3 F3 G3", moves: "steps", count: 3, title: "Steps, with no letters", text: "Find the first note, then follow." },
        { do: "play", music: { left: "C3q/5 E3/3 G3/1 E3/3|D3/4 F3/2 D3/4 F3/2" }, help: "lit", names: true, view: "sheet", title: "Skips", text: "Space to space, then line to line." },
        { do: "lines", hand: "l", pool: "C3 D3 E3 F3 G3", moves: "mixed", count: 4, title: "Steps and skips", text: "Four notes each time." },
        { do: "play", music: { left: "C3q/5 C3 C3 D3/4|E3h/3 D3/4|C3q/5 E3/3 D3/4 D3|C3w/5" }, view: "sheet", title: "A song you have read before", text: "Au clair de la lune, now for the left hand. Your ear tells you if it is right." },
      ],
    },
    {
      id: "aunt-rhody", title: "Go Tell Aunt Rhody", about: "A song for the left hand", minutes: 10, song: "aunt-rhody",
      steps: [
        { do: "listen", music: song("aunt-rhody"), title: "Go Tell Aunt Rhody", text: "The left hand gets the tune this time." },
        { do: "play", music: song("aunt-rhody"), bars: [1, 4], view: "sheet", title: "The first half", text: "It starts on E, with finger 3." },
        { do: "beat", music: song("aunt-rhody"), bars: [1, 4], view: "sheet", speed: 0.6, once: true, title: "These bars with the beat", text: "60% of full speed." },
        { do: "play", music: song("aunt-rhody"), bars: [5, 8], view: "sheet", title: "The second half", text: "It starts high, on G." },
        { do: "beat", music: song("aunt-rhody"), bars: [5, 8], view: "sheet", speed: 0.6, once: true, title: "And these with the beat", text: "60% of full speed." },
        { do: "beat", music: song("aunt-rhody"), view: "sheet", speed: 0.7, title: "All of it", text: "70% of full speed." },
        { do: "listen", music: rhodyShaped, view: "sheet", title: "Now hear it with shape", text: "Soft at first. Louder at the high G. Soft again at the end." },
        { do: "beat", music: rhodyShaped, speed: 0.7, once: true, view: "sheet", title: "Tell the story", text: "Follow the p and the f. Loud is a faster key, not a tight hand." },
      ],
    },
    {
      id: "both-clefs", title: "Both clefs", about: "Which hand is it?", minutes: 6,
      steps: [
        { do: "say", title: "The grand staff", text: "Piano music has both. The upper staff is for higher notes, mostly the right hand. The lower staff is for lower notes, mostly the left. Middle C is between them.", sheet: { right: "C4q D4 E4 F4|G4w", left: "C3q D3 E3 F3|G3w" } },
        { do: "notes", pool: "C4 G4 F3 C3", count: 12, times: 3, title: "Four to hold on to", text: "First look at the clef. The curl is for the right hand, the dots are for the left." },
        { do: "notes", pool: "C3 D3 E3 F3 G3 C4 D4 E4 F4 G4", count: 10, once: true, title: "All ten", text: "The clef first, then the note." },
        { do: "play", music: { right: "C4q/1 D4 E4h|R|G4q/5 F4 E4h|R", left: "R|C3q/5 D3 E3h|R|G3q/1 F3 E3h" }, view: "sheet", title: "One hand asks, the other answers", text: "Put both hands on their five keys before you start." },
      ],
    },
    {
      id: "sight-1", title: "First sight", about: "Bars you have never seen", minutes: 6,
      steps: [
        { do: "say", title: "Look before you play", text: "Find the first note and every skip. Then play slowly and don't stop for mistakes.", sheet: { right: "E4q D4 E4 F4|G4h E4|F4q E4 D4 F4|E4h C4" } },
        { do: "lines", pool: "C4 D4 E4 F4 G4", moves: "mixed", count: 2, title: "Right hand, to warm up", text: "Two short lines." },
        { do: "beat", music: { right: "E4q D4 E4 F4|G4h E4|F4q E4 D4 F4|E4h C4", bpm: 54 }, speed: 1, once: true, view: "sheet", title: "Right hand", text: "Find the first note yourself. Eyes on the page." },
        { do: "lines", hand: "l", pool: "C3 D3 E3 F3 G3", moves: "mixed", count: 2, title: "Left hand, to warm up", text: "Two short lines." },
        { do: "beat", music: { left: "C3q E3 D3 F3|E3h G3|F3q D3 E3 D3|C3w", bpm: 54 }, speed: 1, once: true, view: "sheet", title: "Left hand", text: "Find the first note yourself." },
        { do: "beat", music: { right: "G4q E4 F4 D4|E4h C4|R|R", left: "R|R|G3q F3 E3 D3|C3w", bpm: 54 }, speed: 1, once: true, view: "sheet", title: "One after the other", text: "Look ahead to the left hand while the right one ends." },
      ],
    },
  ],
};

export const bothHands: Unit = {
  id: "both-hands", title: "Both hands", about: "The part that feels impossible, until it doesn't.",
  lessons: [
    {
      id: "taking-turns", title: "Taking turns", about: "Never both at once, yet", minutes: 5,
      steps: [
        { do: "play", music: turns, bars: [1, 2], title: "Right, then left", text: "Both hands wait on their five keys. The left thumb answers." },
        { do: "play", music: turns, title: "Pass the tune along", text: "While one hand plays, the other one stays on its keys." },
        { do: "beat", music: { ...turns, bpm: 90 }, speed: 0.65, once: true, title: "With the beat", text: "65% of full speed." },
        { do: "beat", music: { ...turns, bpm: 90 }, speed: 0.7, title: "Without a gap", text: "Nobody should hear where the hands change." },
      ],
    },
    {
      id: "rests", title: "One waits, one plays", about: "Rests, with two hands", minutes: 5,
      steps: [
        { do: "beat", anyKey: true, speed: 1, music: { right: "C4q r C4 r|C4q C4 r C4|C4h rh|C4q r C4h", bpm: 70 }, view: "sheet", title: "Play and wait", text: "Any one key. Let the key come up in every rest, and keep your hand close to it." },
        { do: "play", music: gaps, bars: [1, 2], view: "sheet", title: "The other hand fills the gaps", text: "In bar 1 the hands take turns on each beat. In bar 2 the right hand plays twice, then the left." },
        { do: "play", music: gaps, view: "sheet", title: "All four bars", text: "Where one hand rests, the other one plays." },
        { do: "beat", speed: 0.7, music: { ...gaps, bpm: 90 }, view: "sheet", title: "With the beat", text: "70% of full speed." },
      ],
    },
    {
      id: "together", title: "The first time together", about: "Two keys at one moment", minutes: 5,
      steps: [
        { do: "press", keys: "C3/5 C4/1", together: true, title: "Two keys, one moment", text: "Left little finger and right thumb. Touch both keys first, then press them at the same moment." },
        { do: "press", keys: "G3/1 G4/5", together: true, title: "And these two", text: "Left thumb, right little finger." },
        { do: "play", music: { right: "C4w/1|G4/5|C4/1|G4/5", left: "C3w/5|G3/1|C3/5|G3/1" }, view: "sheet", title: "From one pair to the other", text: "On the page, notes right above each other are pressed together." },
        { do: "play", music: { right: "C4h/1 D4/2|C4w/1|G4h/5 F4/4|G4w/5", left: "C3w/5|C3|G3/1|G3" }, view: "sheet", title: "The right hand moves once", text: "The left key stays down while the right hand plays its second note. OddKeys doesn't check that here, so listen for it." },
      ],
    },
    {
      id: "hold-under", title: "One hand holds", about: "A long note under a tune", minutes: 6,
      steps: [
        { do: "play", music: holds, hands: "r", view: "sheet", title: "The right hand alone", text: "Up from C to G, then back down to C." },
        { do: "play", music: holds, hands: "l", view: "sheet", title: "The left hand alone", text: "C, G, G, C. Count to 4 on each one." },
        { do: "play", music: holds, bars: [1, 2], view: "sheet", title: "Both, two bars", text: "Press the first note of each bar with both hands. Then the left one keeps its key down while the right one goes on." },
        { do: "play", music: holds, view: "sheet", title: "Both, all four", text: "Slowly. Only the first note of each bar is together." },
        { do: "beat", music: { ...holds, bpm: 90 }, speed: 0.65, view: "sheet", title: "With the beat", text: "65% of full speed. Both hands land on 1." },
      ],
    },
    {
      id: "mary-both", title: "An old tune, a new left hand", about: "Mary, with both hands", minutes: 10, song: "mary-both",
      steps: [
        { do: "play", music: song("mary-both"), bars: [1, 4], hands: "r", view: "sheet", title: "Right hand, four bars", text: "You know this tune. Now read it." },
        { do: "play", music: song("mary-both"), bars: [1, 4], hands: "l", view: "sheet", title: "Left hand, four bars", text: "C, C, G, C. One long note in each bar." },
        { do: "play", music: song("mary-both"), bars: [1, 2], view: "sheet", title: "Both hands, two bars", text: "Only the first note of each bar is together." },
        { do: "play", music: song("mary-both"), bars: [1, 4], view: "sheet", title: "Both hands, four bars", text: "Listen to the left hand, too." },
        { do: "beat", music: song("mary-both"), bars: [1, 4], speed: 0.5, view: "sheet", title: "Four bars with the beat", text: "50% of full speed." },
        { do: "play", music: song("mary-both"), bars: [5, 8], view: "sheet", title: "The second half", text: "The left hand does the same again." },
        { do: "beat", music: song("mary-both"), hands: "l", speed: 0.6, once: true, view: "sheet", title: "Left hand with the beat", text: "OddKeys plays the tune for you." },
        { do: "beat", music: song("mary-both"), speed: 0.6, view: "sheet", title: "Both with the beat", text: "60% of full speed. Both hands land on 1." },
      ],
    },
    {
      id: "mirror", title: "Like a mirror", about: "Both hands move, with the same fingers", minutes: 6,
      steps: [
        { do: "press", keys: "G3/1 C4/1", together: true, title: "Both thumbs", heed: "Right thumb on middle C, left thumb on the G below it.", text: "Right thumb on middle C, left thumb on the G just below it." },
        { do: "play", music: mirror, hands: "r", view: "sheet", title: "Right hand", text: "Up to the little finger, and back." },
        { do: "play", music: mirror, hands: "l", view: "sheet", title: "Left hand", text: "Down to the little finger, and back. The same fingers in the same order." },
        { do: "play", music: mirror, bars: [1, 1], view: "sheet", title: "Both, one bar", text: "Thumbs, then 2, 3, 4. The hands move apart." },
        { do: "play", music: mirror, view: "sheet", title: "Both, all of it", text: "Apart, and back together." },
        { do: "beat", music: { ...mirror, bpm: 90 }, speed: 0.65, view: "sheet", title: "With the beat", text: "65% of full speed." },
      ],
    },
    {
      id: "three-beats", title: "Three beats", about: "3/4, and a note for 3 beats", minutes: 6,
      steps: [
        { do: "ask", title: "In threes or in fours?", text: "The low note is always 1. Count until it comes back.", answers: ["In threes", "In fours"], right: 0, why: "One, two, three, and the low note came back.", play: { right: "rq E4+G4 E4+G4|rq E4+G4 E4+G4|rq E4+G4 E4+G4", left: "C3h.|C3|C3", time: [3, 4], bpm: 110 }, other: { right: 1, why: "One, two, three, four, and the low note came back.", play: { right: "rq E4+G4 E4+G4 E4+G4|rq E4+G4 E4+G4 E4+G4|rq E4+G4 E4+G4 E4+G4", left: "C3w|C3|C3", bpm: 110 } } },
        { do: "say", title: "3/4", text: "The upper number is 3 now, so each bar has 3 beats. Count 1, 2, 3, and lean on the 1.", sheet: { right: "C4q E4 G4|C4q E4 G4", time: [3, 4] } },
        { do: "say", title: "A dot makes it 3", text: "A half note with a dot is 3 beats long. In 3/4 it fills the whole bar.", sheet: { right: "G4h.|G4h.", time: [3, 4] } },
        { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4|C4 C4 C4|C4h.|C4h.", time: [3, 4], bpm: 80 }, view: "sheet", title: "Feel it first", text: "Any one key. One, two, three." },
        { do: "play", music: { right: "C4q/1 E4 G4|G4h./5|G4q/5 E4 C4|C4h./1", left: "C3h./5|G3/1|G3|C3/5", time: [3, 4] }, view: "sheet", title: "Both hands in three", text: "One long note on the left under three on the right." },
        { do: "beat", music: { right: "C4q/1 E4 G4|G4h./5|G4q/5 E4 C4|C4h./1", left: "C3h./5|G3/1|G3|C3/5", time: [3, 4], bpm: 90 }, speed: 0.65, view: "sheet", title: "With the beat", text: "65% of full speed." },
      ],
    },
    {
      id: "first-waltz", title: "First Waltz", about: "Strong, light, light", minutes: 14, song: "first-waltz",
      steps: [{ do: "learn", music: song("first-waltz"), parts: [[1, 8]], speeds: [0.6, 0.8], intro: "A waltz is a dance in three. The left hand holds one note in each bar." }],
    },
    {
      id: "saints", title: "When the Saints Go Marching In", about: "Both hands, the first half", minutes: 14, song: "saints",
      steps: [
        { do: "say", title: "It starts after the 1", text: "The first bar begins with a rest. So count 1, and come in on 2.", sheet: { right: "rq C4 E4 F4|G4w" } },
        { do: "beat", anyKey: true, music: { right: "rq C4 C4 C4|C4w|rq C4 C4 C4|C4w", bpm: 75 }, speed: 1, view: "sheet", title: "Come in on 2", text: "Any one key. Say 1, then play 2, 3, 4." },
        { do: "learn", music: song("saints"), parts: [[1, 8]], speeds: [0.6], intro: "Both hands, and a song that many people know. Today the first half." },
      ],
    },
    {
      id: "saints-2", title: "The Saints, to the end", about: "The second half, then all of it", minutes: 14, song: "saints",
      steps: [
        { do: "learn", music: song("saints"), parts: [[9, 16]], speeds: [0.6], intro: "The second half. The left hand changes its note more often here, and finger 2 plays F." },
        { do: "beat", music: song("saints"), speed: 0.6, once: true, view: "sheet", title: "The whole song", text: "60% of full speed." },
        { do: "beat", music: song("saints"), speed: 0.75, view: "sheet", title: "And a little faster", text: "75% now." },
      ],
    },
  ],
};
