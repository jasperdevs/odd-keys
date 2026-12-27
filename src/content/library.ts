/** Well-known tunes for after the lessons. All of them are old enough to be free for everyone.
    The tunes were read from public LilyPond and ABC texts (tests/library.test.ts names each one). Left hands, chord letters, and fingers were written for OddKeys. */
import type { SongText } from "../app/score.ts";

type Text = SongText & { level: 1 | 2 | 3 | 4; about: string };

export const library: Text[] = [
  {
    id: "auld-lang-syne", title: "Auld Lang Syne", by: "Traditional, Scotland", level: 2, about: "Many people sing it at midnight on New Year's Eve. The left hand plays long low notes", bpm: 100, key: "F", pickup: true,
    chords: "|F|C|F|Bb|F|C|Bb C|F|F|C|F|Bb|F|C|Bb C|F",
    right: "C4q/1|F4q./2 F4e F4q A4/4|G4q./3 F4e/2 G4q/3 A4/4|F4q./1 F4e A4q/2 C5/3|D5h./4 D5q|C5q./3 A4e/1 A4q/5 F4/3|G4q./4 F4e/3 G4q/4 A4/5|F4q./3 D4e/2 D4q C4/1|F4h./2 D5q/5|C5q./4 A4e/3 A4q F4/1"
      + "|G4q./2 F4e/1 G4q/2 D5/5|C5q./4 A4e/2 A4q C5/3|D5h./4 D5q|C5q./3 A4e/1 A4q/5 F4/3|G4q./4 F4e/3 G4q/4 A4/5|F4q./3 D4e/2 D4q C4/1|F4h./3",
    left: "rq|F3w/1|C3/2|F3/1|Bb2/3|F3/1|C3/2|Bb2h/3 C3/2|F3w/1|F3|C3/2|F3/1|Bb2/3|F3/1|C3/2|Bb2h/3 C3/2|F3h./1",
  },
  {
    id: "red-river-valley", title: "Red River Valley", by: "Traditional, North America", level: 3, about: "A slow cowboy song with three chords", bpm: 90, key: "G", pickup: true,
    chords: "|G|G|G|D|G|C|D|G",
    right: "D4e/1 G4/2|B4q/3 B4e B4 B4q A4e/2 B4/3|A4q/2 G4h/1 B4e/3 B4|B4q G4e/1 B4/3 D5q/5 C5e/4 B4/3|A4h./2 D5e/5 C5/4|B4q/3 B4e A4/2 G4q/1 A4e/2 B4/3|D5q/5 C5h/4 E4e/2 E4"
      + "|D4q/1 F#4e/2 G4/3 A4q/4 B4e/5 A4/4|G4h./3",
    left: "rq|B2+D3+G3w/531|B2+D3+G3|B2+D3+G3|A2+D3+F#3/521|B2+D3+G3/531|C3+E3+G3/531|A2+D3+F#3/521|B2+D3+G3h./531",
  },
  {
    id: "new-world-largo", title: "Largo from the New World Symphony", by: "Antonín Dvořák", level: 2, about: "The slow tune of the second movement, here in C and in longer notes", bpm: 92, pedal: true,
    chords: "C|C|G|G|C|C|G|C|Am|Em Am|Am Em|Am|Am|Em Am|Am Em|Am|C|C|G|G|C|C|G|C",
    right: "E4q./3 G4e/5 G4h|E4q./3 D4e/2 C4h/1|D4q./2 E4e/3 G4q./5 E4e/3|D4w/2|E4q./3 G4e/5 G4h|E4q./3 D4e/2 C4h/1|D4q/2 E4/3 D4q./2 C4e/1|C4w|A4q./4 C5e/5 C5h|B4q/4 G4/2 A4h/3|A4q C5/5 B4/4 G4/2|A4w/3"
      + "|A4q. C5e/5 C5h|B4q/4 G4/2 A4h/3|A4q C5/5 B4/4 G4/2|A4w/3|E4q./3 G4e/5 G4h|E4q/3 D4/2 C4h/1|D4q./2 E4e/3 G4q./5 E4e/3|D4w/2|E4q./3 G4e/5 G4h/1|C5q./2 D5e/3 E5h/4|D5q./3 C5e/2 D5q/3 A4/1"
      + "|C5w/2",
    left: "C3+G3w/51|C3+G3|G2+D3/51|G2+D3|C3+G3/51|C3+G3|G2+D3/51|C3+G3/51|A2+E3/51|E2+B2h/51 A2+E3/51|A2+E3 E2+B2/51|A2+E3w/51|A2+E3|E2+B2h/51 A2+E3/51|A2+E3 E2+B2/51|A2+E3w/51|C3+G3/51|C3+G3|G2+D3/51"
      + "|G2+D3|C3+G3/51|C3+G3|G2+D3/51|C3+G3/51",
  },
  {
    id: "brahms-lullaby", title: "Brahms' Lullaby", by: "Johannes Brahms", level: 2, about: "A song to put a child to sleep. Here in C, without the tiny extra notes", bpm: 84, time: [3, 4], pickup: true, pedal: true,
    chords: "|C|C|C|G|G|G|G|C|F|C|G|C|F|C|G|C",
    right: "E4e/1 E4|G4q./2 E4e/1 E4q|G4/2 r E4e/1 G4/2|C5q/5 B4q./4 A4e/3|A4q G4/2 D4e/1 E4/2|F4q/3 D4/1 D4e E4/2|F4q/3 r D4e/1 F4/3|B4/5 A4/3 G4q/2 B4/4|C5/5 r C4e/1 C4|C5h/5 A4e/4 F4/2"
      + "|G4h/3 E4e/2 C4/1|F4q/3 G4/4 A4/5|G4h/4 C4e/1 C4|C5h/5 A4e/4 F4/2|G4h/3 E4e/2 C4/1|F4q/4 E4/3 D4/2|C4h/1",
    left: "rq|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|C3/5 G3/1 E3/3|B2/5 G3/1 D3/3|B2/5 G3/1 D3/3|B2/5 G3/1 D3/3|B2/5 G3/1 D3/3|C3/5 G3/1 E3/3|C3/5 A3/1 F3/2|C3/5 G3/1 E3/3|B2/5 G3/1 D3/3|C3/5 G3/1 E3/3"
      + "|C3/5 A3/1 F3/2|C3/5 G3/1 E3/3|B2/5 G3/1 D3/3|C3+G3h/51",
  },
  {
    id: "la-cucaracha", title: "La Cucaracha", by: "Traditional, Mexico and Spain", level: 3, about: "A song about a cockroach. It has only two chords", bpm: 120, time: [3, 4], key: "F", pickup: true,
    chords: "|F|F|F|C|C|C|C|F|F|F|C|C|C|C|C|F",
    right: "C4e/1 C4 C4|F4q/3 A4e/5 C4/1 C4 C4|F4q/3 A4h/5|F4e/4 F4 E4/3 E4 D4/2 D4|C4q./1 C4e C4 C4|E4q/3 G4e/5 C4/1 C4 C4|E4q/3 G4h/5|C5e/4 D5/5 C5/4 Bb4/3 A4/2 G4/1|F4h./2"
      + "|C4e/1 C4 F4/2 F4 A4/3 A4|C5q/5 A4h/3|C5e/4 D5/5 C5/4 Bb4/3 A4/2 C5/4|Bb4q/3 G4h/2|C4e/1 C4 E4/2 E4 G4/3 G4|Bb4q/5 G4h/3|C5e/4 D5/5 C5/4 Bb4/3 A4/2 G4/1|A4q/2 F4h/1",
    left: "rq.|C3+F3+A3h./521|C3+F3+A3|C3+F3+A3|C3+E3+G3/531|C3+E3+G3|C3+E3+G3|C3+E3+G3|C3+F3+A3/521|C3+F3+A3|C3+F3+A3|C3+E3+G3/531|C3+E3+G3|C3+E3+G3|C3+E3+G3|C3+E3+G3|C3+F3+A3/521",
  },
  {
    id: "good-king-wenceslas", title: "Good King Wenceslas", by: "Traditional, printed in 1582", level: 2, about: "An old spring song that became a Christmas carol", bpm: 120, key: "F",
    chords: "F|F C|Bb C|F|F|F C|Bb C|F|F C|F|Bb C|F|C|F C|F C|F Bb|F",
    right: "F4q/3 F4 F4 G4/4|F4/3 F4 C4h/1|D4q/2 C4/1 D4/2 E4/3|F4h/4 F4|F4q F4 F4 G4/5|F4/4 F4 C4h/1|D4q/2 C4/1 D4/2 E4/3|F4h/1 F4|C5q/4 Bb4/3 A4/2 G4/1|A4/2 G4/1 F4h/3|D4q/2 C4/1 D4/2 E4/3|F4h/4 F4"
      + "|C4q/1 C4 D4/2 E4/3|F4/1 F4 G4h/2|C5q/5 Bb4/4 A4/3 G4/2|F4h/1 Bb4/3|F4w/1",
    left: "F3w/1|F3h C3/2|Bb2/3 C3/2|F3w/1|F3|F3h C3/2|Bb2/3 C3/2|F3w/1|F3h C3/2|F3w/1|Bb2h/3 C3/2|F3w/1|C3/2|F3h/1 C3/2|F3/1 C3/2|F3/1 Bb2/3|F3w/1",
  },
  {
    id: "swing-low", title: "Swing Low, Sweet Chariot", by: "Traditional spiritual, United States", level: 2, about: "Some short notes come before long ones. The left hand keeps one shape", bpm: 76, key: "F",
    chords: "F|Bb F|F|C|F|Bb F|F C|F|F|Bb C|F|C|F|Bb F|F C|F",
    right: "A4q/5 F4h/3 A4q/5|F4q./3 F4e D4/2 C4q./1|F4e/3 F4 F4 F4 A4/5 A4/1 C5q/3|C5w|D5e/4 C5/3 A4h/2 C5q/3|F4q./1 F4e/4 D4/2 C4q./1|F4e/3 F4 F4 F4 A4/5 A4 G4q/3|F4h./2 A4q/4"
      + "|C5/5 F4e/2 C4/1 F4q/3 F4e F4|F4 F4 F4q D4e/2 C4q./1|F4e/3 F4 F4 F4 A4/5 A4/1 C5q/2|C5h. C5q|D5e/3 C5/2 A4q/1 A4/5 F4/3|F4e F4 F4 F4 D4/2 C4q./1|F4e/3 F4 F4 F4 A4/5 A4 G4q/4|F4w/3",
    left: "F2+C3w/51|Bb2+F3h/51 F2+C3/51|F2+C3w|C3+G3/51|F2+C3/51|Bb2+F3h/51 F2+C3/51|F2+C3 C3+G3/51|F2+C3w/51|F2+C3|Bb2+F3h/51 C3+G3/51|F2+C3w/51|C3+G3/51|F2+C3/51|Bb2+F3h/51 F2+C3/51|F2+C3 C3+G3/51"
      + "|F2+C3w/51",
  },
  {
    id: "first-noel", title: "The First Noel", by: "Traditional, England", level: 3, about: "A carol that goes up and down the C major scale", bpm: 100, time: [3, 4], pickup: true, pedal: true,
    chords: "|C|C|F|C|F|G|F|C|C|C|F|C|F|G|F|C|C|C|F|C|F|G|F|C",
    right: "E4e/3 D4/2|C4q./1 D4e/2 E4/3 F4/4|G4h/1 A4e/2 B4/3|C5q/4 B4/3 A4/2|G4h/1 A4e/2 B4/3|C5q/4 B4/3 A4/2|G4/1 A4/2 B4/3|C5/4 G4/2 F4/1|E4h/3 E4e D4/2|C4q./1 D4e/2 E4/3 F4/4|G4h/1 A4e/2 B4/3"
      + "|C5q/4 B4/3 A4/2|G4h/1 A4e/2 B4/3|C5q/4 B4/3 A4/2|G4/1 A4/2 B4/3|C5/4 G4/2 F4/1|E4h/3 E4e D4/2|C4q./1 D4e/2 E4/3 F4/1|G4h/2 C5e/5 B4/4|A4h/3 A4q|G4h/2 G4q|C5/5 B4/4 A4/3|G4/2 A4/3 B4/4"
      + "|C5/5 G4/3 F4/2|E4h/1",
    left: "rq|C3/5 E3/3 G3/1|C3/5 E3/3 G3/1|C3/5 F3/2 A3/1|C3/5 E3/3 G3/1|C3/5 F3/2 A3/1|B2/5 D3/3 G3/1|C3/5 F3/2 A3/1|C3/5 E3/3 G3/1|C3/5 E3/3 G3/1|C3/5 E3/3 G3/1|C3/5 F3/2 A3/1|C3/5 E3/3 G3/1"
      + "|C3/5 F3/2 A3/1|B2/5 D3/3 G3/1|C3/5 F3/2 A3/1|C3/5 E3/3 G3/1|C3/5 E3/3 G3/1|C3/5 E3/3 G3/1|C3/5 F3/2 A3/1|C3/5 E3/3 G3/1|C3/5 F3/2 A3/1|B2/5 D3/3 G3/1|C3/5 F3/2 A3/1|C3+G3h/51",
  },
  {
    id: "god-rest-ye-merry", title: "God Rest Ye Merry, Gentlemen", by: "Traditional, England", level: 3, about: "An old carol in E minor. The left hand plays on every beat", bpm: 140, key: "Em", pickup: true,
    chords: "|Em|Em|C|B|Em|Em|C|B|Am|G|Em|D|G|B|Em|D|G|B|Em",
    right: "E4q/1|E4 B4/3 B4 A4/2|G4/1 F#4/3 E4/2 D4/1|E4/2 F#4/3 G4/1 A4/2|B4h./3 E4q/1|E4 B4/3 B4 A4/2|G4/1 F#4/3 E4/2 D4/1|E4/2 F#4/3 G4/1 A4/2|B4h/3 rq B4/2|C5/3 A4/1 B4/2 C5/3|D5/4 E5/5 B4/2 A4/1"
      + "|G4/3 E4/1 F#4/2 G4/1|A4h/2 G4q/1 A4/2|B4h/3 C5q/4 B4/3|B4/5 A4/4 G4/3 F#4/2|E4h/1 G4e/3 F#4/2 E4q/1|A4h/3 G4q/2 A4/3|B4/1 C5/2 D5/3 E5/4|B4/2 A4/1 G4/3 F#4/2|E4h./1",
    left: "rq|E3/5 G3+B3/31 E3/5 G3+B3/31|E3/5 G3+B3/31 E3/5 G3+B3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|B2/5 D#3+F#3/31 B2/5 D#3+F#3/31|E3/5 G3+B3/31 E3/5 G3+B3/31|E3/5 G3+B3/31 E3/5 G3+B3/31"
      + "|C3/5 E3+G3/31 C3/5 E3+G3/31|B2/5 D#3+F#3/31 B2/5 D#3+F#3/31|A2/5 C3+E3/31 A2/5 C3+E3/31|G2/5 B2+D3/31 G2/5 B2+D3/31|E3/5 G3+B3/31 E3/5 G3+B3/31|D3/5 F#3+A3/31 D3/5 F#3+A3/31"
      + "|G2/5 B2+D3/31 G2/5 B2+D3/31|B2/5 D#3+F#3/31 B2/5 D#3+F#3/31|E3/5 G3+B3/31 E3/5 G3+B3/31|D3/5 F#3+A3/31 D3/5 F#3+A3/31|G2/5 B2+D3/31 G2/5 B2+D3/31|B2/5 D#3+F#3/31 B2/5 D#3+F#3/31"
      + "|E3+G3+B3h./531",
  },
  {
    id: "shenandoah", title: "Shenandoah", by: "Traditional, United States", level: 3, about: "A song about a river, with broken chords in the left hand", bpm: 76, key: "G", pickup: true, pedal: true,
    chords: "|G|C G|C|G|Em|C|G|G Em|D G G",
    right: "D4q/1|G4e/2 G4 G4q. A4e/3 B4/1 C5/2|E5h/4 D5q/3 G5e/5 F#5/4|E5h~/3 E5e D5/2 E5/3 D5/2|B4s/1 D5~/2 D5h rq D5e|E5/3 E5 E5q. B4e/1 D5/2 B4/1|A4q/3 G4q./1 re G4 A4/2|B4h~/3 B4e G4/1 B4/3 E5/5"
      + "|D5q/4 G4e/1 A4/2 B4q./3 G4e/1|A4q/2 G4h/1",
    left: "rq|G2/5 D3/2 G3/1 D3/2|C3/5 G3/2 G2/5 D3/2|C3/5 G3/2 C4/1 G3/2|G2/5 D3/2 G3/1 D3/2|E2/5 B2/2 E3/1 B2/2|C3/5 G3/2 C4/1 G3/2|G2/5 D3/2 G3/1 D3/2|G2/5 D3/2 E2/5 B2/2|D3/1 G2h/5",
  },
  {
    id: "korobeiniki", title: "Korobeiniki", by: "Traditional, Russia", level: 3, about: "A Russian folk song. Many people know it from Tetris", bpm: 132, key: "Am", dynamics: "f||||||||p",
    chords: "E|Am|E|Am|Dm|Am|E|Am|Dm|Am|E|Am",
    right: "E4q./1 G#4e/3 B4q/5 G#4e/3 E4/1|A4q./2 C5e/3 E5q/5 D5e/4 C5/3|B4q./2 C5e/3 D5q/4 E5/5|C5/3 A4/1 A4h|F5q./3 G5e/4 A5q/5 G5e/4 F5/3|E5q./2 F5e/3 E5q/2 D5e/1 C5/3|B4q./2 C5e/3 D5q/4 E5/5"
      + "|C5/3 A4/1 A4h|F5q./3 G5e/4 A5q/5 G5e/4 F5/3|E5q./2 F5e/3 E5q/2 D5e/1 C5/3|B4q./2 C5e/3 D5q/4 E5/5|C5/3 A4/1 A4h",
    left: "E3q/5 G#3+B3/31 E3/5 G#3+B3/31|A2/5 C3+E3/31 A2/5 C3+E3/31|E3/5 G#3+B3/31 E3/5 G#3+B3/31|A2/5 C3+E3/31 A2/5 C3+E3/31|D3/5 F3+A3/31 D3/5 F3+A3/31|A2/5 C3+E3/31 A2/5 C3+E3/31"
      + "|E3/5 G#3+B3/31 E3/5 G#3+B3/31|A2/5 C3+E3/31 A2/5 C3+E3/31|D3/5 F3+A3/31 D3/5 F3+A3/31|A2/5 C3+E3/31 A2/5 C3+E3/31|E3/5 G#3+B3/31 E3/5 G#3+B3/31|A2/5 C3+E3/31 A2/5 C3+E3/31",
  },
  {
    id: "can-can", title: "Can-Can", by: "Jacques Offenbach", level: 3, about: "The famous dance from Orpheus in the Underworld, soft and then loud. Made shorter and in C", bpm: 126, dynamics: "p||||||||f",
    chords: "C G|C|G|C G|C G|C|G|C G C C|C G|C|G|C G|C G|C|G|C G C C",
    right: "C4h/1 D4e/2 F4/4 E4/3 D4/2|G4q/4 G4 G4e A4/5 E4/3 F4/4|D4q/2 D4 D4e F4/4 E4/3 D4/2|C4/1 C5/5 B4/4 A4/3 G4/2 F4/1 E4/3 D4/2|C4h/1 D4e/2 F4/4 E4/3 D4/2|G4q/4 G4 G4e A4/5 E4/3 F4/4"
      + "|D4q/2 D4 D4e F4/4 E4/3 D4/2|C4/1 G4/5 D4/2 E4/3 C4h/1|C4 D4e/2 F4/4 E4/3 D4/2|G4q/4 G4 G4e A4/5 E4/3 F4/4|D4q/2 D4 D4e F4/4 E4/3 D4/2|C4/1 C5/5 B4/4 A4/3 G4/2 F4/1 E4/3 D4/2"
      + "|C4h/1 D4e/2 F4/4 E4/3 D4/2|G4q/4 G4 G4e A4/5 E4/3 F4/4|D4q/2 D4 D4e F4/4 E4/3 D4/2|C4/1 G4/5 D4/2 E4/3 C4h/1",
    left: "C3h/1 G2/4|C3w/1|G2/4|C3h/1 G2/4|C3/1 G2/4|C3w/1|G2/4|C3q/1 G2/4 C3h/1|C3q/5 E3+G3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|G2/5 B2+D3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 G2/5 B2+D3/31"
      + "|C3/5 E3+G3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|G2/5 B2+D3/31 G2/5 B2+D3/31|C3q/1 G2/5 C3h/1",
  },
  {
    id: "londonderry-air", title: "Danny Boy (Londonderry Air)", by: "Traditional, Ireland", level: 3, about: "The Irish tune as it was printed in 1855, but here in C", bpm: 72, pickup: true, pedal: true,
    chords: "|C|F|C|G|C|F|C G|C|Am C|C|Am C|G|C F|C|C G|C",
    right: "B3e/2 C4/3 D4/1|E4q./2 D4e/1 E4/2 A4/5 G4/4 E4/3|D4/2 C4/1 A3q/3 re C4/1 E4/2 F4/3|G4q./4 A4e/5 G4/4 E4/3 C4/1 E4/3|D4h/2 re B3/2 C4/3 D4/1|E4q./2 D4e/1 E4/2 A4/4 G4/3 E4/2"
      + "|D4/1 C4/3 A3/1 G#3/2 A3/1 B3/2 C4/1 D4/2|E4q./3 F4e/4 E4/3 D4/2 C4/1 D4/2|C4h/1 re G4/1 A4/2 B4/3|C5q./4 B4e/3 B4/5 A4/4 G4/3 E4/2|G4/3 E4/2 C4q/1 re G4/1 A4/2 B4/3"
      + "|C5q./4 B4e/3 B4/5 A4/4 G4/3 E4/2|D4h/1 re G4/2 G4 G4|E5q./5 D5e/4 D5/5 C5/4 A4/3 C5/5|G4/3 E4/2 C4q/1 re B3/2 C4/3 D4/1|E4/2 A4/5 G4/4 E4/2 D4/1 C4/3 A3/1 B3/2|C4h~/3 C4e",
    left: "rq.|C3q/5 E3/3 G3/1 E3/3|F2/5 A2/3 C3/1 A2/3|C3/5 E3/3 G3/1 E3/3|G2/5 B2/3 D3/1 B2/3|C3/5 E3/3 G3/1 E3/3|F2/5 A2/3 C3/1 A2/3|C3/5 E3/3 G2/5 B2/3|C3/5 E3/3 G3/1 E3/3|A2/5 C3/3 C3/5 E3/3"
      + "|C3/5 E3/3 G3/1 E3/3|A2/5 C3/3 C3/5 E3/3|G2/5 B2/3 D3/1 B2/3|C3/5 E3/3 F2/5 A2/3|C3/5 E3/3 G3/1 E3/3|C3/5 E3/3 G2/5 B2/3|C3+G3h~/51 C3+G3e",
  },
  {
    id: "blue-danube", title: "The Blue Danube, first waltz", by: "Johann Strauss II", level: 3, about: "The right hand plays a few low notes, then answers high above. The first part, here in C", bpm: 150, time: [3, 4], pickup: true, pedal: true,
    chords: "|C|C|C|C|C|G|G|G|G|G|G|G|G|C|C|C|C|C|C|C|C|F|F|F|Dm|Dm|G|C|C|G|G|C|C",
    right: "C4q/1|C4 E4/2 G4/3|G4h E5+G5q/35|E5+G5h C5+E5q/35|C5+E5h C4q/1|C4 E4/2 G4/3|G4h F5+G5q/35|F5+G5h B4+F5q/25|B4+F5h B3q/1|B3 D4/2 A4/5|A4h F5+A5q/35|F5+A5h B4+F5q/25|B4+F5h B3q/1|B3 D4/2 A4/5"
      + "|A4h E5+A5q/25|E5+A5h C5+E5q/35|C5+E5h C4q/1|C4 E4/2 G4/3|C5h/5 G5+C6q/25|G5+C6h E5+G5q/35|E5+G5h C4q/1|C4 E4/2 G4/3|C5h/5 A5+C6q/35|A5+C6h F5+A5q/35|F5+A5h D4q/1|D4 F4/3 A4/5|A4h.~"
      + "|A4q F#4/3 G4/1|E5h.~/5|E5q C5/3 E4/1|E4h D4q/2|A4h/5 G4q/4|C4q./1 C5e/5 C5q|C5 r",
    left: "rq|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3"
      + "|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3"
      + "|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|F2/5 F3+A3/21 F3+A3|F2/5 F3+A3/21 F3+A3|F2/5 F3+A3/21 F3+A3|D3/5 F3+A3/31 F3+A3|D3/5 F3+A3/31 F3+A3|G2/5 B2+D3/31 B2+D3"
      + "|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|C3/5 E3+G3/31 E3+G3|C3+G3h/51",
  },
  {
    id: "drunken-sailor", title: "Drunken Sailor", by: "Traditional sea song", level: 3, about: "Sailors sang it while they pulled the ropes. It has only two chords", bpm: 144, key: "Em",
    chords: "Em|Em|D|D|Em|Em|D|Em|Em|Em|D|D|Em|Em|D|Em",
    right: "B4q/3 B4e B4 B4q B4e B4|B4q E4/1 G4/2 B4/4|A4/3 A4e A4 A4q A4e A4|A4q D4/1 F#4/2 A4/3|B4/1 B4e B4 B4q B4e B4|B4q C#5/2 D5/3 E5/4|D5/3 B4/1 A4/3 F#4/2|E4h/1 E4q r|B4h/3 B4q. B4e"
      + "|B4q E4/1 G4/2 B4/4|A4h/3 A4q. A4e|A4q D4/1 F#4/2 A4/3|B4h/1 B4q. B4e|B4q C#5/2 D5/3 E5/4|D5/3 B4/1 A4/3 F#4/2|E4h/1 E4q r",
    left: "E3+B3h/51 E3+B3|E3+B3 E3+B3|D3+A3/51 D3+A3|D3+A3 D3+A3|E3+B3/51 E3+B3|E3+B3 E3+B3|D3+A3/51 D3+A3|E3+B3/51 E3+B3|E3q/5 G3+B3/31 E3/5 G3+B3/31|E3/5 G3+B3/31 E3/5 G3+B3/31"
      + "|D3/5 F#3+A3/31 D3/5 F#3+A3/31|D3/5 F#3+A3/31 D3/5 F#3+A3/31|E3/5 G3+B3/31 E3/5 G3+B3/31|E3/5 G3+B3/31 E3/5 G3+B3/31|D3/5 F#3+A3/31 D3/5 F#3+A3/31|E3/5 G3+B3/31 E3/5 G3+B3/31",
  },
  {
    id: "mountain-king", title: "In the Hall of the Mountain King", by: "Edvard Grieg", level: 3, about: "It starts low and soft, and then gets louder. Made shorter and in A minor", bpm: 112, key: "Am", dynamics: "p||||||||mp||||mf||||f",
    chords: "Am|Am|Am|C|Am|Am|Am|C|E|E|E|E|E|E|E|E|Am|Am|Am|C|Am",
    right: "A3e/1 B3/2 C4/3 D4/4 E4/5 C4/3 E4q/5|D#4e/4 B3/2 D#4q/4 D4e/3 Bb3/2 D4q/3|A3e/1 B3/2 C4/3 D4/1 E4/2 C4/1 E4/2 A4/4|G4/3 E4/2 C4/1 E4/2 G4h/4|A3e/1 B3/2 C4/3 D4/4 E4/5 C4/3 E4q/5"
      + "|D#4e/4 B3/2 D#4q/4 D4e/3 Bb3/2 D4q/3|A3e/1 B3/2 C4/3 D4/1 E4/2 C4/1 E4/2 A4/4|G4/3 E4/2 C4/1 E4/2 G4h/4|E4e/1 F#4/2 G#4/3 A4/1 B4/3 G#4/2 B4q/3|C5e/4 G#4/2 C5q/4 B4e/3 G#4/2 B4q/3"
      + "|E4e/1 F#4/2 G#4/3 A4/1 B4/3 G#4/2 B4q/3|C5e/4 G#4/2 C5q/4 B4h/3|E4e/1 F#4/2 G#4/3 A4/1 B4/3 G#4/2 B4q/3|C5e/4 G#4/2 C5q/4 B4e/3 G#4/2 B4q/3|E4e/1 F#4/2 G#4/3 A4/1 B4/3 G#4/2 B4q/3"
      + "|C5e/4 G#4/2 C5q/4 B4h/3|A3e/1 B3/2 C4/3 D4/4 E4/5 C4/3 E4q/5|D#4e/4 B3/2 D#4q/4 D4e/3 Bb3/2 D4q/3|A3e/1 B3/2 C4/3 D4/1 E4/2 C4/1 E4/2 A4/4|G4/3 E4/2 C4/1 E4/2 G4h/4|A3w/1",
    left: "A2q/5 E3/1 A2/5 E3/1|A2/5 E3/1 A2/5 E3/1|A2/5 E3/1 A2/5 E3/1|C3/5 G3/1 C3/5 G3/1|A2/5 E3/1 A2/5 E3/1|A2/5 E3/1 A2/5 E3/1|A2/5 E3/1 A2/5 E3/1|C3/5 G3/1 C3/5 G3/1|E2/5 B2/1 E2/5 B2/1"
      + "|E2/5 B2/1 E2/5 B2/1|E2/5 B2/1 E2/5 B2/1|E2/5 B2/1 E2/5 B2/1|E2/5 B2/1 E2/5 B2/1|E2/5 B2/1 E2/5 B2/1|E2/5 B2/1 E2/5 B2/1|E2/5 B2/1 E2/5 B2/1|A2/5 E3/1 A2/5 E3/1|A2/5 E3/1 A2/5 E3/1"
      + "|A2/5 E3/1 A2/5 E3/1|C3/5 G3/1 C3/5 G3/1|A2+E3w/51",
  },
  {
    id: "carol-of-the-bells", title: "Carol of the Bells (Shchedryk)", by: "Mykola Leontovych", level: 3, about: "Four notes that repeat, from an old Ukrainian New Year chant. Made shorter and in A minor", bpm: 150, time: [3, 4], key: "Am", pedal: true, dynamics: "p||||||||mf||||f||||p|<|<|<|mp||||pp",
    chords: "||||F|C|Dm|Am|F|C|Dm|Am|Dm|Am|Dm|Am|E|Am|E|Am|F|C|Dm|Am|Am",
    right: "C5q/3 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1"
      + "|E5/3 D5e/2 E5/3 C5q/1|E5/3 D5e/2 E5/3 C5q/1|E5/3 D5e/2 E5/3 C5q/1|E5/3 D5e/2 E5/3 C5q/1|A5/4 A5e A5 G5/3 F5/2|E5q/1 E5e E5 D5/4 C5/3|D5q/4 D5e D5 E5/5 D5/4|A4q/2 A4e A4 A4q"
      + "|E4e/1 F#4/2 G#4/3 A4/1 B4/2 C5/3|D5/4 E5/5 D5q/4 C5/3|E4e/1 F#4/2 G#4/3 A4/1 B4/2 C5/3|D5/4 E5/5 D5q/4 C5/3|C5 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1|C5/3 B4e/2 C5/3 A4q/1"
      + "|C5/3 B4e/2 C5/3 A4q/1|A4h.",
    left: "R|R|R|R|F2h./5|C3/2|D3/1|A2/4|F2+C3/51|C3+G3/51|D3+A3/51|A2+E3/51|D3+A3/51|A2+E3/51|D3+A3/51|A2+E3/51|E2+B2/51|A2+E3/51|E2+B2/51|A2+E3/51|F2/5|C3/2|D3/1|A2/4|A2+E3/51",
  },
  {
    id: "mozart-theme", title: "Theme from the Sonata in A", by: "Wolfgang Amadeus Mozart", level: 4, about: "The opening of K. 331, here in G, with a new left hand. The rhythm goes long, very short, short", bpm: 60, time: [6, 8], key: "G",
    chords: "G|D|Em D|G D|G|D|Em G|D G|G C|C G|G D|G D|G|D|Em G|D|G|G G D G G G",
    right: "B4e./3 C5s/4 B4e/3 D5q/5 D5e|A4e./2 B4s/3 A4e/2 C5q/4 C5e|G4q/1 G4e A4q/2 A4e|B4q/3 D5s/5 C5/4 B4q/3 A4e/2|B4e./3 C5s/4 B4e/3 D5q/5 D5e|A4e./2 B4s/3 A4e/2 C5q/4 C5e|G4q/1 A4e/2 B4q/3 C5e/4"
      + "|B4q/3 A4e/2 G4q/1 re|D5e./3 E5s/4 D5e/3 E5q/4 E5e/1|G5e./3 F#5s/2 E5e/1 E5 D5/3 D5|D5 B4/2 G4/1 D5/4 C5/3 A4/2|D5/5 B4/3 G4/1 B4q/3 A4e/2|B4e./3 C5s/4 B4e/3 D5q/5 D5e"
      + "|A4e./2 B4s/3 A4e/2 C5q/4 C5e|G4q/1 A4e/2 B4q/3 C5e/4|B4q/3 A4e/2 A4q B4e/3|B4q C5e/1 D5q/2 E5s/3 G5/5|G4q/1 B4s/3 A4/2 G4q/1 re",
    left: "G2e/5 B2/3 D3/1 G2/5 B2/3 D3/1|D3/5 F#3/3 A3/1 D3/5 F#3/3 A3/1|E3/5 G3/3 B3/1 D3/5 F#3/3 A3/1|G2/5 B2/3 D3/1 D3/5 F#3/3 A3/1|G2/5 B2/3 D3/1 G2/5 B2/3 D3/1|D3/5 F#3/3 A3/1 D3/5 F#3/3 A3/1"
      + "|E3/5 G3/3 B3/1 G2/5 B2/3 D3/1|D3/5 F#3/3 A3/1 G2/5 B2/3 D3/1|G2/5 B2/3 D3/1 C3/5 E3/3 G3/1|C3/5 E3/3 G3/1 G2/5 B2/3 D3/1|G2/5 B2/3 D3/1 D3/5 F#3/3 A3/1|G2/5 B2/3 D3/1 D3/5 F#3/3 A3/1"
      + "|G2/5 B2/3 D3/1 G2/5 B2/3 D3/1|D3/5 F#3/3 A3/1 D3/5 F#3/3 A3/1|E3/5 G3/3 B3/1 G2/5 B2/3 D3/1|D3/5 F#3/3 A3/1 D3/5 F#3/3 A3/1|G2/5 B2/3 D3/1 B2/5 D3/3 G3/1|D3/5 G3/1 F#3/2 G2/5 B2/3 D3/1",
  },
  {
    id: "o-holy-night", title: "O Holy Night", by: "Adolphe Adam", level: 4, about: "The tune climbs up to a high E. Made easier, with 2 low notes in each beat instead of 3", bpm: 66, pedal: true, dynamics: "p||||||||||mp||||f",
    chords: "C|C F|F C|C G|C|C|C F|C|Em B|Em|G|C|G|C|Am|Em|Dm|Am|C G|C F|C G|C|G|C G|C G|C",
    right: "rh E4q/1 E4e. E4s|G4q~/2 G4e. G4s A4e./3 A4s F4e./1 A4s/3|C5h/5 G4e/2 rs G4/4 E4e./3 D4s/2|C4q/1 E4e./3 F4s/4 G4q/5 F4e./4 D4s/2|C4h/1 r|r E4q/2 E4e. E4s"
      + "|G4q~/3 G4e. G4s A4e./4 A4s F4e./2 A4s/4|C5h/5 G4e/3 rs G4 F#4e./2 E4s/1|B4q/4 G4e./2 A4s/3 B4q/4 C5e./5 B4s/4|E4h/1 rq re. G4s/2|G4q A4/3 D4/1 G4/2"
      + "|A4e./3 G4s/2 C5e./5 E4s/1 A4q/3 G4e/2 rs G4|G4q A4/3 D4/1 G4/2|A4e./3 G4s/2 C5e./5 E4s/1 G4q~/2 G4e r|C5h~/4 C5q B4e./3 A4s/2|B4h~/3 B4q~ B4e. B4s|D5h~/4 D5e. A4s/1 A4e. A4s"
      + "|C5h/2 C5q re. C5s|E5h/4 D5q.~/3 D5s G4/1|C5h~/4 C5q B4e./3 A4s/2|G4h~/1 G4e. G4s A4e./2 G4s/1|G4h. re. C5s/2|D5h~/3 D5q.~ D5s G4/1|E5h~/4 E5q D5/3|C5h/2 B4q/1 C5e./2 D5s/3|C5h/2 r",
    left: "C3e/5 E3/3 G3/1 E3/3 C3/5 E3/3 G3/1 E3/3|C3/5 E3/3 G3/1 E3/3 C3/5 F3/2 A3/1 F3/2|C3/5 F3/2 A3/1 F3/2 C3/5 E3/3 G3/1 E3/3|C3/5 E3/3 G3/1 E3/3 G2/5 B2/3 D3/1 B2/3"
      + "|C3/5 E3/3 G3/1 E3/3 C3/5 E3/3 G3/1 E3/3|C3/5 E3/3 G3/1 E3/3 C3/5 E3/3 G3/1 E3/3|C3/5 E3/3 G3/1 E3/3 C3/5 F3/2 A3/1 F3/2|C3/5 E3/3 G3/1 E3/3 C3/5 E3/3 G3/1 E3/3"
      + "|E3/5 G3/3 B3/1 G3/3 B2/5 D#3/3 F#3/1 D#3/3|E3/5 G3/3 B3/1 G3/3 E3/5 G3/3 B3/1 G3/3|G2/5 B2/3 D3/1 B2/3 G2/5 B2/3 D3/1 B2/3|C3/5 E3/3 G3/1 E3/3 C3/5 E3/3 G3/1 E3/3"
      + "|G2/5 B2/3 D3/1 B2/3 G2/5 B2/3 D3/1 B2/3|C3/5 E3/3 G3/1 E3/3 C3/5 E3/3 G3/1 E3/3|A2/5 C3/3 E3/1 C3/3 A2/5 C3/3 E3/1 C3/3|E3/5 G3/3 B3/1 G3/3 E3/5 G3/3 B3/1 G3/3"
      + "|D3/5 F3/3 A3/1 F3/3 D3/5 F3/3 A3/1 F3/3|A2/5 C3/3 E3/1 C3/3 A2/5 C3/3 E3/1 C3/3|C3/5 E3/3 G3/1 E3/3 G2/5 B2/3 D3/1 B2/3|C3/5 E3/3 G3/1 E3/3 C3/5 F3/2 A3/1 F3/2"
      + "|C3/5 E3/3 G3/1 E3/3 G2/5 B2/3 D3/1 B2/3|C3/5 E3/3 G3/1 E3/3 C3/5 E3/3 G3/1 E3/3|G2/5 B2/3 D3/1 B2/3 G2/5 B2/3 D3/1 B2/3|C3/5 E3/3 G3/1 E3/3 G2/5 B2/3 D3/1 B2/3"
      + "|C3/5 E3/3 G3/1 E3/3 G2/5 B2/3 D3/1 B2/3|C3+G3w/51",
  },
  {
    id: "spring", title: "Spring, the opening", by: "Antonio Vivaldi", level: 4, about: "The beginning of The Four Seasons, here in C. Each phrase comes loud first, then soft", bpm: 92, pickup: true, dynamics: "|f|||p|||f||||p||",
    chords: "|C|C|C G|C|C|C G|C|C|C G|C|C|C|G G G G C C C",
    right: "C5e/1|E5/3 E5 E5 D5s/2 C5/1 G5q./5 G5s F5/4|E5e/3 E5 E5 D5s/2 C5/1 G5q./3 G5s F5/2|E5e/1 F5s/2 G5/3 F5e/2 E5/1 D5/3 B4/2 G4/1 C5/3|E5/5 E5 E5 D5s/3 C5/2 G5q./5 G5s F5/4"
      + "|E5e/3 E5 E5 D5s/2 C5/1 G5q./5 G5s F5/4|E5e/3 F5s/4 G5/5 F5e/4 E5/3 D5q/2 re C5/1|G5/3 F5s/2 E5/1 F5e/2 G5/3 A5/4 G5q/3 C5e/1|G5/3 F5s/2 E5/1 F5e/2 G5/3 A5/4 G5q/3 C5e/1"
      + "|A5/4 G5q/2 F5e/1 E5/3 D5s/2 C5/1 D5q/2|C5/1 re C5 G5/3 F5s/2 E5/1 F5e/2 G5/3|A5/4 G5q/3 C5e/1 G5/3 F5s/2 E5/1 F5e/2 G5/3|A5/4 G5q/3 C5e/1 A5/4 G5q/3 F5e/2|E5/1 D5s/3 C5/2 D5q/3 C5/2 re",
    left: "re|C3q/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 G2/5 B2+D3/31"
      + "|C3/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 C3/5 E3+G3/31"
      + "|G2/5 B2+D3/31 C3+G3q./51",
  },
  {
    id: "brindisi", title: "Brindisi from La Traviata", by: "Giuseppe Verdi", level: 4, about: "The drinking song from the opera, made easier and in G. E sharp is the white key F", bpm: 100, time: [3, 8], key: "G", pickup: true,
    chords: "|G|G|G|G|G|G|D|D|G|G|G|G|G|G|G|G|D|D|G|G|D|D|G|G|D|D|D|G|D|D|D|G|D|D|D|D|G|G|G|G|C|C|G|D|G",
    right: "D4e/1|B4q.~/4|B4e D4/1 B4/4|B4 D4/1 B4/4|B4 A#4/3 B4/4|D5q.~/5|D5e C5/3 B4/2|A4/1 A4s/3 G#4/2 A4/3 B4/4|A4e/3 A4s G#4/2 A4/3 B4/4|A4q/3 G4e/2|D4/1 r D4|B4q.~/4|B4e D4/1 B4/4|B4 D4/1 B4/4"
      + "|B4 A#4/3 B4/4|D5q.~/5|D5e C5/3 B4/2|A4/1 A4s/3 G#4/2 A4/3 B4/4|A4e/3 A4s G#4/2 A4/3 B4/4|G4q/1 re|r r G4|C5q/3 C5e|C5 C5s B4/2 C5/3 D5/4|C5q/3 B4e/2|B4q/5 D4e/1|A4q/3 A4e"
      + "|A4 A4s G#4/2 A4/3 B4/4|A4q./3|G4e/2 r G4|C5q/4 C5e|C5 C5s B4/3 C5/4 D5/5|C5q./4|B4q/3 D5e/5|F#4q/2 F#4e|F#4 F#4s E#4/1 F#4/2 G4/3|F#4q.~/2|F#4e A4/4 D4/1|B4q.~/5|B4e D4/1 B4/5|B4 D4/1 B4/5"
      + "|B4/3 A#4/2 B4/3|E5q.~/5|E5e D5/4 C5/3|B4/2 B4s/4 A#4/3 B4/4 C5/5|A4e/3 A4s G#4/2 A4/3 B4/4|G4q/2",
    left: "re|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3|G2/5 B2+D3/31 B2+D3"
      + "|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3"
      + "|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3"
      + "|G2/5 B2+D3/31 B2+D3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3|G2/5 B2+D3/31 B2+D3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3|D3/5 F#3+A3/31 F#3+A3"
      + "|D3/5 F#3+A3/31 F#3+A3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|G2/5 B2+D3/31 B2+D3|C3/5 E3+G3/31 E3+G3|C3/5 E3+G3/31 E3+G3|G2/5 B2+D3/31 B2+D3|D3/5 F#3+A3/31 F#3+A3"
      + "|G2+D3q/51",
  },
  {
    id: "entertainer", title: "The Entertainer, main theme", by: "Scott Joplin", level: 4, about: "Ragtime, made easier. The left hand keeps the beat, and many tune notes fall between the beats", bpm: 132, pickup: true,
    chords: "|C|F C|C G|C|C|F C|D|G|C|F C|C G|C|C|F Fm|C G|C",
    right: "D4e/2 D#4/3|E4/1 C5~/5 C5 E4/1 C5q/5 E4e/1 C5~/5|C5h~ C5e C5/2 D5/3 D#5/4|E5/5 C5/3 D5/4 E5~/5 E5 B4/3 D5q/5|C5h./4 D4e/1 D#4/2|E4/1 C5~/5 C5 E4/1 C5q/5 E4e/1 C5~/5|C5h~ C5q A4e/4 G4/3"
      + "|F#4/2 A4/1 C5/3 E5~/5 E5 D5/4 C5/3 A4/2|D5h./5 D4e/1 D#4/2|E4/1 C5~/5 C5 E4/1 C5q/5 E4e/1 C5~/5|C5h~ C5e C5/2 D5/3 D#5/4|E5/5 C5/3 D5/4 E5~/5 E5 B4/2 D5q/3|C5h./1 C5e D5/2"
      + "|E5/3 C5/1 D5/2 E5~/3 E5 C5/1 D5/2 C5/1|E5/3 C5/1 D5/2 E5~/3 E5 C5/1 D5/2 C5/1|E5/3 C5/1 D5/2 E5~/4 E5 B4/1 D5q/3|C5h./2",
    left: "rq|C3/5 E3+G3/31 C3/5 E3+G3/31|F2/5 F3+A3/21 C3/5 E3+G3/31|C3/5 E3+G3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|F2/5 F3+A3/21 C3/5 E3+G3/31"
      + "|D3/5 F#3+A3/31 D3/5 F#3+A3/31|G2/5 B2+D3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 C3/5 E3+G3/31|F2/5 F3+A3/21 C3/5 E3+G3/31|C3/5 E3+G3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 C3/5 E3+G3/31"
      + "|C3/5 E3+G3/31 C3/5 E3+G3/31|F2/5 F3+A3/21 F2/5 F3+Ab3/21|C3/5 E3+G3/31 G2/5 B2+D3/31|C3/5 E3+G3/31 C3/5",
  },
  {
    id: "turkish-march", title: "Turkish March, the beginning", by: "Wolfgang Amadeus Mozart", level: 4, about: "From the Sonata in A, K. 331. All the notes except the quick ornaments", bpm: 112, time: [2, 4], key: "Am", pickup: true,
    chords: "|Am|Am|Am|Am|Em|Em|Em B|Em|C|G|C|G|Am|E|Am|E|Am|Am|Am|F7|Am Bdim|Am Bdim|Am E|Am",
    right: [
      "B4s/4 A4/3 G#4/2 A4/1|C5e/2 r D5s/3 C5/2 B4/1 C5/2|E5e/3 r F5s/4 E5/3 D#5/2 E5/1|B5/4 A5/3 G#5/2 A5/3 B5/4 A5/3 G#5/2 A5/3|C6q/5 A5e/2 C6/4|B5/5 F#5+A5/24 E5+G5/13 F#5+A5/24|B5/5 F#5+A5/24 E5+G5/13 F#5+A5/24"
        + "|B5/5 F#5+A5/24 E5+G5/13 D#5+F#5/24|E5q/3 C5+E5e/13 D5+F5/24|E5+G5/13 E5+G5 A5s/4 G5/3 F5/2 E5/1|D5q/4 C5+E5e/13 D5+F5/24|E5+G5/13 E5+G5 A5s/4 G5/3 F5/2 E5/1|B4+D5q/24 A4+C5e/13 B4+D5/24"
        + "|C5+E5/13 C5+E5 F5s/4 E5/3 D5/2 C5/1|B4q/4 A4+C5e/13 B4+D5/24|C5+E5/13 C5+E5 F5s/4 E5/3 D5/2 C5/1|G#4+B4q/24 B4s/4 A4/3 G#4/2 A4/1|C5e/2 r D5s/3 C5/2 B4/1 C5/2|E5e/3 r F5s/4 E5/3 D#5/2 E5/1"
        + "|B5/4 A5/3 G#5/2 A5/3 B5/4 A5/3 G#5/2 A5/3|C6q/5 A5e/2 B5/3|C6/4 B5/3 A5/1 G#5/2|A5/5 E5/2 F5/3 D5/1|C5q/3 B4/2|A4/1",
      "xq|R|R|R|R|R|R|R|R|R|B4e/2 G4/1 xq|R|R|R|G#4e/2 E4/1 xq|R|R|R|R|R|R|R|R|R|xq",
    ],
    left: "rq|A3e/5 C4+E4/31 C4+E4 C4+E4|A3e/5 C4+E4/31 C4+E4 C4+E4|A3/5 C4+E4/31 A3/5 C4+E4/31|A3/5 C4+E4/31 C4+E4 C4+E4|E3/5 B3+E4/21 B3+E4 B3+E4|E3/5 B3+E4/21 B3+E4 B3+E4|E3/5 B3+E4/21 B2/5 B3/1"
      + "|E3q/3 r|C3e/5 C4/1 E3/5 E4/1|G3q/3 r|C3e/5 C4/1 E3/5 E4/1|G3q/3 r|A2e/5 A3/1 C3/5 C4/1|E3q/3 r|A2e/5 A3/1 C3/5 C4/1|E3q/3 r|A3e/5 C4+E4/31 C4+E4 C4+E4|A3e/5 C4+E4/31 C4+E4 C4+E4"
      + "|A3/5 C4+E4/31 A3/5 C4+E4/31|F3/5 A3+D#4/31 A3+D#4 A3+D#4|E3/5 A3+E4/21 D3/5 F3+B3/31|C3/5 E3+A3/21 D3/5 F3+B3/31|E3+A3/41 E3+A3 E3+G#3/42 E3+G#3|A2+A3q/51",
  },
];
