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
  id: "page", title: "Everything on the page", about: "What the other signs and words mean, and how to practice a new piece.",
  lessons: [
    {
      id: "repeats", title: "Play it again", about: "Repeat signs and two endings", minutes: 9,
      steps: [
        { do: "say", title: "Repeat signs", text: "A thick line with two dots is a repeat sign. When you reach the second one, go back to the first one. Play that part again, then go on.", sheet: { right: "C4q D4 E4 C4|E4q F4 G4h", marks: { 1: ["open"], 2: ["close"] } } },
        { do: "say", title: "Only one repeat sign", text: "If there's no earlier repeat sign, go back to the very beginning.", sheet: { right: "C4q D4 E4 C4|E4q F4 G4h", marks: { 2: ["close"] } } },
        { do: "play", music: { right: "C4q/1 D4/2 E4/3 C4/1|E4q/3 F4/4 G4h/5", marks: { 1: ["open"], 2: ["close"] }, order: "1-2 1-2", bpm: 96 }, view: "sheet", title: "Play it twice", text: "When you reach the dots at the end, go back to the start without a break." },
        { do: "say", title: "Two endings", text: "The first time, play the bar marked 1. The second time, skip that bar and play the one marked 2.", sheet: { right: endings.right, marks: endings.marks } },
        { do: "ask", title: "You've played bar 4 for the first time. What comes next?", answers: ["Bar 5", "Bar 1 again"], right: 1, why: "The repeat sign sends you back. Bar 5 is only for the second time.", sheet: { right: endings.right, marks: endings.marks } },
        { do: "ask", title: "The second time, what comes after bar 3?", answers: ["Bar 4", "Bar 5"], right: 1, why: "Bar 4 is only for the first time, so you skip it now.", sheet: { right: endings.right, marks: endings.marks } },
        { do: "listen", music: endings, view: "sheet", title: "Follow it with your eyes", text: "You know Ode to Joy. The first ending stops on D and sounds unfinished. The second one stops on C and sounds finished." },
        { do: "play", music: endings, view: "sheet", title: "Play both endings", text: "OddKeys waits for you, even when you have to go back to bar 1." },
        { do: "beat", music: endings, view: "sheet", speed: 0.7, title: "With the beat", text: "While you're still playing bar 4, look back at bar 1." },
      ],
    },
    {
      id: "from-the-top", title: "Back to the top", about: "D.C., Fine, and D.S.", minutes: 9,
      steps: [
        { do: "say", title: "D.C. al Fine", text: "D.C. tells you to go back to the first bar. Fine, said fee-nay, is Italian for the end. So you go back to the start and play until the word Fine.", sheet: { right: fromTheTop.right, marks: fromTheTop.marks } },
        { do: "ask", title: "Where does this piece end?", answers: ["In bar 4", "In bar 8"], right: 0, why: "After bar 8 you go back to the start. Then you stop at the word Fine, in bar 4.", sheet: { right: fromTheTop.right, marks: fromTheTop.marks } },
        { do: "say", title: "D.S. and Coda", text: "D.S. sends you back to a special sign, an S with a line through it and two dots. A Coda is an extra ending, marked with a circle and a cross. The page tells you when to jump to it." },
        { do: "listen", music: fromTheTop, view: "sheet", title: "Follow it with your eyes", text: "Twinkle, Twinkle works like this. You hear bars 1 to 8, then bars 1 to 4 again." },
        { do: "play", music: fromTheTop, view: "sheet", title: "Play it from the page", text: "After bar 8, go back to bar 1. Stop at the end of bar 4." },
        { do: "beat", music: fromTheTop, view: "sheet", speed: 0.7, title: "With the beat", text: "Go from bar 8 to bar 1 without waiting. The beat goes on." },
      ],
    },
    {
      id: "dots-accents", title: "Short, strong, and held", about: "Staccato dots, accents, and the fermata", minutes: 7,
      steps: [
        { do: "say", title: "A dot under or over the note", text: "This dot means staccato, so you play the note short. A dot beside the note means something else. It makes the note longer.", sheet: { right: "C4q' D4' E4' F4'" }, play: { right: "C4q' D4' E4' F4'", bpm: 84 } },
        { do: "ask", title: "Is this note short, or longer?", answers: ["Short", "Longer"], right: 1, why: "The dot is beside the note, so it lasts 3 beats.", sheet: { right: "G4h. rq" } },
        { do: "say", title: "The small arrow head", text: "This is an accent. Play this note louder than the notes around it.", sheet: { right: "C4q> D4 E4 D4|C4q> D4 E4 D4" }, play: { right: "C4q> D4 E4 D4|C4q> D4 E4 D4", bpm: 96 } },
        { do: "force", pattern: "f p p p f p p p", title: "One strong, three soft", text: "Play groups of four notes. Make the first one in each group loud and the other three soft." },
        { do: "say", title: "The fermata", text: "A dot under a small arch is a fermata. Hold the note longer than it's written. You decide how long.", sheet: { right: "E4q D4 C4h^" } },
        { do: "play", music: lively, view: "sheet", title: "All three in one tune", text: "Play the notes with dots short, and the notes with arrow heads louder. Hold the last note as long as you like." },
        { do: "beat", music: lively, view: "sheet", speed: 0.75, title: "With the beat", text: "Let go of each short note as soon as you hear it." },
        { do: "say", title: "Ped. and a star", text: "Printed music shows the pedal under the staff. Ped. means press it, and a star means let it up. A line with a small peak means let it up and press it again there." },
      ],
    },
    {
      id: "tempo-words", title: "Words for speed", about: "Andante, Allegro, and rit.", minutes: 5,
      steps: [
        { do: "say", title: "The word at the start", text: "The word at the start tells you the speed, and it's usually Italian. Adagio is slow. Andante is walking speed. Moderato is medium. Allegro is quick, and Presto is very quick.", sheet: { right: "C4q E4 G4 E4|C4w", marks: { 1: ["Andante"] } } },
        { do: "ask", title: "Which one is this?", text: "Listen, then choose.", answers: ["Adagio", "Allegro"], right: 1, why: "It's quick and lively, so it's Allegro.", play: { right: "C4e E4 G4 E4 C4 E4 G4 E4|C4q r r r", bpm: 132 } },
        { do: "ask", title: "And this one?", answers: ["Adagio", "Allegro"], right: 0, why: "It's slow and calm, so it's Adagio.", play: { right: "C4q E4 G4 E4|C4h r", bpm: 60 } },
        { do: "say", title: "Slower at the end", text: "The letters rit. are short for ritardando. It means get slower bit by bit. The words a tempo mean go back to the speed you had before.", sheet: { right: "G4q F4 E4 D4|C4w", marks: { 1: ["rit."] } } },
        { do: "play", music: { right: "E4q/3 F4/4 G4/5 E4/3|G4q/5 F4/4 E4/3 D4/2|C4w/1", marks: { 1: ["Andante"], 2: ["rit."] }, bpm: 80 }, view: "sheet", title: "Slow down yourself", text: "There's no click here, so you set the speed. Get slower bit by bit in bar 2, then hold the last note." },
        { do: "say", title: "Between soft and loud", text: "pp is very soft, and p is soft. mp is a little soft, and mf is a little loud. f is loud, and ff is very loud.", sheet: { right: "C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4", dynamics: "pp|p|mp|mf|f|ff" }, play: { right: "C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4|C4q D4 E4 F4", dynamics: "pp|p|mp|mf|f|ff", bpm: 132 } },
        { do: "ask", title: "Which is softer?", answers: ["mp", "mf"], right: 0, why: "The p stands for piano, which means soft. The f stands for forte, which means loud. The m in front means medium." },
      ],
    },
    {
      id: "octave-sign", title: "Higher than it looks", about: "8va and 8vb", minutes: 3,
      steps: [
        { do: "say", title: "Very high notes need many lines", text: "A very high note needs a lot of short lines. So the page often shows it one octave lower and puts 8va above it. You play it one octave higher than it's written. 8vb under a low note means play it one octave lower.", sheet: { right: "C5q D5 E5 C5", marks: { 1: ["8va"] } } },
        { do: "press", keys: "C5 C6", hand: "r", title: "From the page to the keys", text: "Press the first C. If the page shows this C with 8va above it, you play the next C to the right. Press that one, too.", once: true },
        { do: "ask", title: "8vb stands under a low note. Where do you play it?", answers: ["One octave lower", "One octave higher"], right: 0, why: "8va means one octave higher, and 8vb means one octave lower." },
        { do: "press", keys: "E6/1 G6/2 C7/5", hand: "r", once: true, ask: "Find the C two octaves above middle C. From there, play E, G, and the next C.", title: "E, G, C with 8va", text: "The page would show these notes one octave lower, with 8va above them. You play them up here." },
      ],
    },
    {
      id: "work-on-it", title: "How to work on a piece", about: "Ways to practice that really help", minutes: 8,
      steps: [
        { do: "say", title: "Hear it first", text: "Listen to the piece before you play it. When you know how it should sound, you can hear what's wrong." },
        { do: "say", title: "Begin with the hard part", text: "Find the two bars that look hardest, and work on them first. Many people play the start again and again and hardly ever practice the end." },
        { do: "play", music: { right: "E4q/3 G4/5 F4/4 D4/2|C4e/1 E4/3 D4/2 F4/4 E4q/3 D4/2|C4w/1", bpm: 88 }, bars: [2, 2], once: true, view: "sheet", title: "Only the hard bar", text: "In this short tune, bar 2 is the hard one. So start there." },
        { do: "play", music: { right: "E4q/3 G4/5 F4/4 D4/2|C4e/1 E4/3 D4/2 F4/4 E4q/3 D4/2|C4w/1", bpm: 88 }, view: "sheet", title: "Add the bars around it", text: "Now play all three bars, so you practice getting into the hard bar and out of it again." },
        { do: "say", title: "Slow enough to get it right", text: "If you play the same mistake five times, you learn the mistake. Go slowly enough to play the right notes, then speed up a little." },
        { do: "ask", title: "You have 30 minutes. What helps more?", answers: ["One piece for 30 minutes", "Three things for 10 minutes each"], right: 1, why: "Switching between things feels harder, but you remember more of it the next day." },
        { do: "say", title: "Practice a little each day", text: "A short time every day helps more than one long evening. Your brain keeps working on it while you sleep." },
        { do: "say", title: "OddKeys can help you practice", text: "In each song, Loop a part repeats the bars you choose. Hear yourself plays back what you played, so you can hear what you missed." },
      ],
    },
    {
      id: "a-real-page", title: "A real page", about: "Everything from this part in one piece", minutes: 20,
      steps: [
        { do: "say", title: "Look before you play", text: "Are there any sharps or flats at the start? How many beats are in each bar? Where do you go back? Where is it loud? Take all the time you need.", sheet: { right: page.right, left: page.left, marks: page.marks, dynamics: page.dynamics } },
        { do: "ask", title: "How often do you play bar 2?", answers: ["Once", "Twice"], right: 1, why: "It's between the repeat signs, so you play it twice.", sheet: { right: page.right, left: page.left, marks: page.marks, dynamics: page.dynamics } },
        { do: "ask", title: "How often do you play the bar marked 1?", answers: ["Once", "Twice"], right: 0, why: "The second time, you skip it and play the bar marked 2.", sheet: { right: page.right, left: page.left, marks: page.marks, dynamics: page.dynamics } },
        { do: "learn", music: read({ id: "real-page", title: "A real page", by: "Written for OddKeys", ...page }), parts: [[1, 8], [9, 12]], speeds: [0.7], intro: "Listen first, and follow the page with your eyes. Watch for the place where it goes back." },
      ],
    },
  ],
};
