/** Everything else that stands on a printed page: repeats, dots and accents, words, and how to work on it. */
import { read } from "../app/score.ts";
import type { Unit } from "./course.ts";

/** A small tune with a repeat and two endings, written once and played as people do. */
const endings = { right: "E4q/3 E4 F4/4 G4/5|G4/5 F4/4 E4/3 D4/2|C4/1 C4 D4/2 E4/3|E4q./3 D4e/2 D4h|D4q./2 C4e/1 C4h", left: "C3w/5|G3/1|C3/5|G3/1|G3h/1 C3/5", marks: { 1: ["open"], 4: ["1.", "close"], 5: ["2."] }, order: "1-4 1-3 5", bpm: 100 };
const fromTheTop = { right: "C4q/1 C4 G4/4 G4|A4/5 A4 G4h/4|F4q/4 F4 E4/3 E4|D4/2 D4 C4h/1|G4q/5 G4 F4/4 F4|E4/3 E4 D4h/2|G4q/5 G4 F4/4 F4|E4/3 E4 D4h/2", left: "C3+E3+G3w/531|C3+F3+A3h/521 C3+E3+G3/531|C3+F3+A3/521 C3+E3+G3/531|B2+D3+G3/531 C3+E3+G3/531|C3+E3+G3/531 C3+F3+A3/521|C3+E3+G3/531 B2+D3+G3/531|C3+E3+G3/531 C3+F3+A3/521|C3+E3+G3/531 B2+D3+G3/531", chords: "C|F C|F C|G C|C F|C G|C F|C G", marks: { 4: ["Fine"], 8: ["D.C. al Fine"] }, order: "1-8 1-4", bpm: 100 };
const lively = { right: "C4q'/1 C4' E4'/3 E4'|G4h>/5 E4>/3|F4q'/4 F4' D4'/2 D4'|G4h>/5 G4>|C4q'/1 C4' E4'/3 E4'|G4h>/5 E4>/3|F4q'/4 D4'/2 E4'/3 D4'/2|C4w^/1", bpm: 104 };
/** One page with nearly every sign from this part. */
const page = {
  right: "E4q/3 F4/4 G4/5 E4/3|D4q'/2 D4' D4h>|C4q/1 D4/2 E4/3 C4/1|D4w/2|C4w/1|G4q/5 F4/4 E4/3 D4/2|E4q/3 F4/4 G4h/5|G4q/5 F4/4 E4/3 D4/2|C4w^/1",
  left: "C3w/5|G3/1|C3/5|G3/1|C3/5|G3/1|C3/5|G3/1|C3/5",
  marks: { 1: ["open", "Moderato"], 4: ["1.", "close"], 5: ["2."], 8: ["rit."] }, order: "1-4 1-3 5-9", dynamics: "mf|mf|mf|mf|mf|p|mp|f|f", bpm: 96,
};

export const signsOnPage: Unit = {
  id: "page", title: "Everything on the page", about: "Repeats, dots, words, and how to work on a new piece.",
  lessons: [
    {
      id: "repeats", title: "Play it again", about: "Repeat signs and two endings", minutes: 9,
      steps: [
        { do: "say", title: "Two dots mean again", text: "The thick line with two dots sends you back to the other one. Play that part twice, then go on.", sheet: { right: "C4q D4 E4 C4|E4q F4 G4h", marks: { 1: ["open"], 2: ["close"] } } },
        { do: "say", title: "No sign to go back to?", text: "Then you go back to the very beginning.", sheet: { right: "C4q D4 E4 C4|E4q F4 G4h", marks: { 2: ["close"] } } },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 C4/1|E4q/3 F4/4 G4h/5", marks: { 1: ["open"], 2: ["close"] }, order: "1-2 1-2", bpm: 96 }, view: "sheet", title: "Twice, as it says", text: "At the dots, jump back to the start without a break." },
        { do: "say", title: "Two endings", text: "The first time you play the bar under 1. The second time you leave it out and play the bar under 2.", sheet: { right: endings.right, marks: endings.marks } },
        { do: "ask", title: "Bar 4 is done for the first time. What comes next?", answers: ["Bar 5", "Bar 1 again"], right: 1, why: "The dots send you back. Bar 5 is only for the second time.", sheet: { right: endings.right, marks: endings.marks } },
        { do: "ask", title: "The second time, after bar 3?", answers: ["Bar 4", "Bar 5"], right: 1, why: "Now you skip the first ending.", sheet: { right: endings.right, marks: endings.marks } },
        { do: "listen", music: endings, view: "sheet", title: "Follow it with your eyes", text: "You know this one. Ode to Joy stops open the first time, and comes home the second time." },
        { do: "play", music: endings, view: "sheet", title: "Both endings", text: "The next note waits for you, also after a jump." },
        { do: "beat", music: endings, view: "sheet", speed: 0.7, title: "With the beat", text: "Look back to bar 1 while you still play bar 4." },
      ],
    },
    {
      id: "from-the-top", title: "Back to the top", about: "D.C., Fine, and D.S.", minutes: 9,
      steps: [
        { do: "say", title: "D.C. al Fine", text: "D.C. sends you back to the first bar. Fine means the end. So you play from the top until the word Fine.", sheet: { right: fromTheTop.right, marks: fromTheTop.marks } },
        { do: "ask", title: "Where does this piece end?", answers: ["In bar 4", "In bar 8"], right: 0, why: "After bar 8 you go back, and you stop at Fine.", sheet: { right: fromTheTop.right, marks: fromTheTop.marks } },
        { do: "say", title: "Its relatives", text: "D.S. sends you back to a special sign, an S with a line and two dots. A Coda is an extra ending. Its sign is a circle with a cross, and you jump there where the page says so." },
        { do: "listen", music: fromTheTop, view: "sheet", title: "Follow it with your eyes", text: "Twinkle, Twinkle is built like this. Bars 1 to 8, then 1 to 4." },
        { do: "play", music: fromTheTop, view: "sheet", title: "From the top", text: "After bar 8, back to bar 1." },
        { do: "beat", music: fromTheTop, view: "sheet", speed: 0.7, title: "With the beat", text: "The jump takes no extra time." },
      ],
    },
    {
      id: "dots-accents", title: "Short, strong, and held", about: "Staccato dots, accents, and the fermata", minutes: 7,
      steps: [
        { do: "say", title: "A dot under or over the note", text: "That is staccato: short. A dot beside the note is something else. It makes the note longer.", sheet: { right: "C4q' D4' E4' F4'" }, play: { right: "C4q' D4' E4' F4'", bpm: 84 } },
        { do: "ask", title: "Is this note short, or longer?", answers: ["Short", "Longer"], right: 1, why: "The dot stands beside it, so the note lasts 3 beats.", sheet: { right: "G4h. rq" } },
        { do: "say", title: "The small arrow head", text: "That is an accent. This one note is stronger than the others.", sheet: { right: "C4q> D4 E4 D4|C4q> D4 E4 D4" }, play: { right: "C4q> D4 E4 D4|C4q> D4 E4 D4", bpm: 96 } },
        { do: "force", pattern: "f p p p f p p p", title: "One strong, three soft", text: "The first of each four has the accent." },
        { do: "say", title: "The eye", text: "A dot under a small arch is a fermata. Hold the note longer than written, as long as it feels right.", sheet: { right: "E4q D4 C4h^" } },
        { do: "play", music: lively, view: "sheet", title: "All three in one tune", text: "Short where the dots are, strong where the arrows are. Hold the last note as long as you like." },
        { do: "beat", music: lively, view: "sheet", speed: 0.75, title: "With the beat", text: "Let the short notes jump off the keys." },
        { do: "say", title: "Ped. and a star", text: "Real pages mark the pedal under the staff. Ped. means press it, and a star means let it up. A line with a small peak means change it there." },
      ],
    },
    {
      id: "tempo-words", title: "Words for speed", about: "Andante, Allegro, and rit.", minutes: 5,
      steps: [
        { do: "say", title: "The word at the start", text: "Most of them are Italian. Adagio is slow. Andante is a walk. Moderato is in the middle. Allegro is quick, and Presto is very quick.", sheet: { right: "C4q E4 G4 E4|C4w", marks: { 1: ["Andante"] } } },
        { do: "ask", title: "Which one is this?", text: "Listen, then choose.", answers: ["Adagio", "Allegro"], right: 1, why: "Quick and lively, so Allegro.", play: { right: "C4e E4 G4 E4 C4 E4 G4 E4|C4q r r r", bpm: 132 } },
        { do: "ask", title: "And this one?", answers: ["Adagio", "Allegro"], right: 0, why: "Slow and calm, so Adagio.", play: { right: "C4q E4 G4 E4|C4h r", bpm: 60 } },
        { do: "say", title: "Slower at the end", text: "rit. is short for ritardando: get slower, little by little. a tempo means back to the speed from before.", sheet: { right: "G4q F4 E4 D4|C4w", marks: { 1: ["rit."] } } },
        { do: "play", music: { right: "E4q/3 F4/4 G4/5 E4/3|G4q/5 F4/4 E4/3 D4/2|C4w/1", marks: { 1: ["Andante"], 2: ["rit."] }, bpm: 80 }, view: "sheet", title: "Slow down yourself", text: "There is no click here. Let bar 2 get slower, and settle on the last note." },
        { do: "say", title: "Between soft and loud", text: "pp is very soft, p soft, mp a little soft, mf a little loud, f loud, and ff very loud.", sheet: { right: "C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4", dynamics: "pp|p|mp|mf|f|ff" }, play: { right: "C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4", dynamics: "pp|p|mp|mf|f|ff", bpm: 132 } },
        { do: "ask", title: "Which is softer?", answers: ["mp", "mf"], right: 0, why: "The p is for piano, soft. The m only means medium." },
      ],
    },
    {
      id: "octave-sign", title: "Higher than it looks", about: "8va and 8vb", minutes: 3,
      steps: [
        { do: "say", title: "Very high notes need many lines", text: "So the page writes them lower and adds 8va above. You play them one octave higher. 8vb under low notes means one octave lower.", sheet: { right: "C5q D5 E5 C5", marks: { 1: ["8va"] } } },
        { do: "press", keys: "C5 C6", hand: "r", title: "From the page to the keys", text: "Say the page shows the first C. With 8va above it, you play the next C to the right.", once: true },
        { do: "ask", title: "8vb stands under a low note. Where do you play it?", answers: ["One octave lower", "One octave higher"], right: 0, why: "va is up, vb is down." },
        { do: "press", keys: "E6/1 G6/2 C7/5", hand: "r", once: true, ask: "Find the C two octaves above middle C. From there, play E, G, and the next C.", title: "E, G, C with 8va", text: "The page would show E, G, and C one octave lower. With 8va you play them up here." },
      ],
    },
    {
      id: "work-on-it", title: "How to work on a piece", about: "What helps, and what only feels like it", minutes: 8,
      steps: [
        { do: "say", title: "Hear it first", text: "Know how it should sound before you touch a key. Then your ear tells you what is wrong." },
        { do: "say", title: "Begin with the hard spot", text: "Find the two bars that will be hardest, and work on them first. Many people play the start again and again, and the end only twice." },
        { do: "play", music: { right: "E4q/3 G4/5 F4/4 D4/2|C4e/1 E4/3 D4/2 F4/4 E4q/3 D4/2|C4w/1", bpm: 88 }, bars: [2, 2], once: true, view: "sheet", title: "Only the hard bar", text: "This little tune is hard in bar 2. So start there." },
        { do: "play", music: { right: "E4q/3 G4/5 F4/4 D4/2|C4e/1 E4/3 D4/2 F4/4 E4q/3 D4/2|C4w/1", bpm: 88 }, view: "sheet", title: "Now with its neighbors", text: "Into the hard bar, and out of it again." },
        { do: "say", title: "Slow enough to be right", text: "If you play a mistake five times, you learn the mistake. Go so slowly that it is right, and then a little faster." },
        { do: "ask", title: "You have 30 minutes. What helps more?", answers: ["One piece for 30 minutes", "Three things for 10 minutes each"], right: 1, why: "Changing between things feels harder, but more of it stays until tomorrow." },
        { do: "say", title: "Stop while it is still good", text: "A little each day beats a long evening. Your brain goes on working on it while you sleep." },
        { do: "say", title: "OddKeys does this with you", text: "In each song, Loop a part repeats the hard bars. Hear yourself shows what your ears missed while your hands were busy." },
      ],
    },
    {
      id: "a-real-page", title: "A real page", about: "Everything from this part in one piece", minutes: 20,
      steps: [
        { do: "say", title: "Look before you play", text: "Which sharps or flats stand at the start? How many beats? Where does it jump back? Where is it loud? Take your time, nothing runs away.", sheet: { right: page.right, left: page.left, marks: page.marks, dynamics: page.dynamics } },
        { do: "ask", title: "How often do you play bar 2?", answers: ["Once", "Twice"], right: 1, why: "It lies between the repeat signs.", sheet: { right: page.right, left: page.left, marks: page.marks, dynamics: page.dynamics } },
        { do: "ask", title: "And the bar under 1?", answers: ["Once", "Twice"], right: 0, why: "The second time you go on to the bar under 2.", sheet: { right: page.right, left: page.left, marks: page.marks, dynamics: page.dynamics } },
        { do: "learn", music: read({ id: "real-page", title: "A real page", by: "Written for OddKeys", ...page }), parts: [[1, 8], [9, 12]], speeds: [0.7], intro: "Now listen and follow the page. Where does it jump?" },
      ],
    },
  ],
};
