import test from "node:test";
import assert from "node:assert/strict";
import { library } from "../src/content/library.ts";
import { songs } from "../src/content/songs.ts";
import { midiOf, moments, read } from "../src/app/score.ts";

const scores = library.map((text) => read(text));
const hands = ["r", "l"] as const;
const chords = /^[A-G](#|b)?(m?7?|dim)$/;

test("the library has 23 songs of its own, from level 2 to 4", () => {
  assert.equal(library.length, 23);
  assert.equal(new Set(library.map(({ id }) => id)).size, 23);
  assert.deepEqual([2, 3, 4].map((level) => library.filter((text) => text.level === level).length), [5, 12, 6]);
  // songs.ts may take the library in one day, so only other songs with the same name count.
  for (const { id, title } of library) assert.ok(!songs.some((song) => song.id !== id && song.title === title), title);
});

test("every library song can be read, lies on the piano, and has a finger for every note", () => {
  for (const score of scores) {
    assert.ok(score.bars.length >= 8, score.id);
    for (const note of score.notes) {
      assert.ok(note.midi >= 21 && note.midi <= 108, `${score.id} ${note.name}`);
      const again = score.notes.findLast((one) => one.hand === note.hand && one.id < note.id);
      assert.ok(note.finger || again?.midi === note.midi || moments(score.notes.filter((one) => one.hand === note.hand && one.id <= note.id)).at(-2)?.notes.some(({ midi }) => midi === note.midi), `${score.id}, bar ${note.bar + 1}: ${note.name} has no finger`);
    }
  }
});

test("library: no hand reaches further than a tenth, or presses one key twice", () => {
  for (const score of scores) for (const hand of hands) for (const moment of moments(score.notes.filter((note) => note.hand === hand))) {
    const keys = moment.notes.map((note) => note.midi);
    assert.equal(new Set(keys).size, keys.length, `${score.id}, bar ${moment.bar + 1}`);
    assert.ok(Math.max(...keys) - Math.min(...keys) <= 16, `${score.id}, bar ${moment.bar + 1}`);
  }
});

test("library: the hands stay out of each other's way", () => {
  for (const { id, notes } of scores) for (const low of notes) if (low.hand === "l") for (const high of notes) {
    if (high.hand === "r" && high.start < low.start + low.ticks && low.start < high.start + high.ticks) assert.ok(low.midi < high.midi, `${id}, bar ${low.bar + 1}: ${low.name} under ${high.name}`);
  }
});

test("library: fingers don't cross within a chord, and a finger doesn't jump to a neighbor key", () => {
  const jumps: string[] = [];
  for (const score of scores) for (const hand of hands) {
    const all = moments(score.notes.filter((note) => note.hand === hand));
    for (const { notes, bar } of all) {
      const fingers = [...notes].sort((a, b) => a.midi - b.midi).map((note) => note.finger).filter((f) => f !== undefined);
      assert.deepEqual(fingers, [...fingers].sort((a, b) => (hand === "r" ? a - b : b - a)), `${score.id}, bar ${bar + 1}, ${hand}`);
      assert.equal(new Set(fingers).size, fingers.length, `${score.id}, bar ${bar + 1}, ${hand}: one finger on two keys`);
    }
    // A key that is pressed again keeps its finger without saying so.
    let last: number | undefined;
    const used = all.map(({ notes }) => (last = notes[0].finger ?? last));
    all.forEach(({ notes: [now], bar }, i) => {
      const before = all[i - 1]?.notes[0], to = used[i], from = used[i - 1];
      if (!before || all[i].notes.length > 1 || all[i - 1].notes.length > 1 || !to || !from) return;
      if (to === from && now.midi !== before.midi && before.ticks < 72 && Math.abs(now.midi - before.midi) < 5) jumps.push(`${score.id}, bar ${bar + 1}, ${hand}: finger ${to} from ${before.name} to ${now.name}`);
      const up = (now.midi - before.midi) * (hand === "r" ? 1 : -1), step = to - from;
      if (up * step < 0 && Math.min(to, from) > 1 && before.ticks < 96 && before.bar === now.bar) jumps.push(`${score.id}, bar ${bar + 1}, ${hand}: ${before.name}/${from} then ${now.name}/${to}`);
    });
  }
  assert.deepEqual(jumps, []);
});

test("library: every bar with a left hand has a chord letter, and the left hand plays that chord", () => {
  const steps: Record<string, number[]> = { "": [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], dim: [0, 3, 6] };
  for (const [i, score] of scores.entries()) {
    assert.equal(library[i].chords?.split("|").length, score.bars.length, score.id);
    for (const [at, bar] of score.bars.entries()) {
      const left = score.notes.filter((note) => note.hand === "l" && note.bar === at);
      assert.equal(bar.chords.length > 0, left.length > 0, `${score.id}, bar ${at + 1}`);
      const keys = bar.chords.flatMap((name) => {
        assert.match(name, chords);
        const [, letter, kind] = /^([A-G][#b]?)(.*)$/.exec(name)!;
        return steps[kind].map((step) => (midiOf(`${letter}4`) + step) % 12);
      });
      for (const note of left) assert.ok(keys.includes(note.midi % 12), `${score.id}, bar ${at + 1}: ${note.name} isn't in ${bar.chords.join(" ")}`);
    }
  }
});

test("library: what a song says about itself is short and plain", () => {
  for (const { id, about } of library) {
    assert.ok(about.split(/\s+/).length <= 20, id);
    assert.doesNotMatch(about, /[;!–—]|\b(seamless|easily|simply|beautiful|magic|smart|amazing|unlock|experience|platform|discover|please|failed|error|invalid|sorry)\b/i, id);
  }
});

/** The first notes of each tune, written down from the source by hand, in the key of the source.
    The number says how many keys higher (or lower) the song is in OddKeys. */
const wiki = (page: string) => `https://en.wikipedia.org/w/index.php?title=${page}&action=raw`;
const mutopia = (path: string) => `https://raw.githubusercontent.com/MutopiaProject/MutopiaProject/master/ftp/${path}`;
const abc = (path: string) => `https://abcnotation.com/tunePage?a=${path}`;
const sources: Record<string, { from: string; notes: string; moved: number }> = {
  "auld-lang-syne": { from: wiki("Auld_Lang_Syne"), moved: 0, notes: "C4 F4 F4 F4 A4 G4 F4 G4 A4 F4 F4 A4 C5 D5 D5 C5 A4 A4 F4" },
  "red-river-valley": { from: wiki("Red_River_Valley_(song)"), moved: 0, notes: "D4 G4 B4 B4 B4 B4 A4 B4 A4 G4 B4 B4 B4 G4 B4 D5 C5 B4 A4" },
  // The English horn is written a fifth higher than it sounds. These are the written notes, and each is twice as long in OddKeys.
  "new-world-largo": { from: mutopia("DvorakA/O95/Sym9/Sym9-lys/woods.notesL.ily"), moved: -8, notes: "C5 Eb5 Eb5 C5 Bb4 Ab4 Bb4 C5 Eb5 C5 Bb4 C5 Eb5 Eb5 C5 Bb4 Ab4 Bb4 C5 Bb4 Ab4 Ab4 F5 Ab5 Ab5 G5 Eb5 F5" },
  "brahms-lullaby": { from: wiki("Wiegenlied_(Brahms)"), moved: -3, notes: "G4 G4 Bb4 G4 G4 Bb4 G4 Bb4 Eb5 D5 C5 C5 Bb4 F4 G4 Ab4 F4" },
  "la-cucaracha": { from: wiki("La_Cucaracha"), moved: 0, notes: "C4 C4 C4 F4 A4 C4 C4 C4 F4 A4 F4 F4 E4 E4 D4 D4 C4" },
  "good-king-wenceslas": { from: mutopia("Anonymous/GoodKingWenceslas/GoodKingWenceslas.ly"), moved: -4, notes: "A4 A4 A4 B4 A4 A4 E4 F#4 E4 F#4 G#4 A4 A4" },
  "swing-low": { from: abc("trillian.mit.edu/~jc/music/abc/mirror/mindspring.com/~thornton.rose/SwingLowSweetChariot/0000"), moved: 3, notes: "F#4 D4 F#4 D4 D4 B3 A3 D4 D4 D4 D4 F#4 F#4 A4 A4 B4 A4 F#4 A4" },
  "first-noel": { from: mutopia("Traditional/first_noel/first_noel.ly"), moved: -2, notes: "F#4 E4 D4 E4 F#4 G4 A4 B4 C#5 D5 C#5 B4 A4 B4 C#5 D5" },
  "god-rest-ye-merry": { from: abc("pghardy.net/tunebooks/pgh_xmas_tunebook/0019"), moved: 0, notes: "E4 E4 B4 B4 A4 G4 F#4 E4 D4 E4 F#4 G4 A4 B4" },
  shenandoah: { from: abc("pghardy.net/tunebooks/pgh_session_tunebook/0574"), moved: 0, notes: "D4 G4 G4 G4 A4 B4 C5 E5 D5 G5 F#5 E5 D5 E5 D5 B4 D5 D5" },
  korobeiniki: { from: wiki("Korobeiniki"), moved: 0, notes: "E4 G#4 B4 G#4 E4 A4 C5 E5 D5 C5 B4 C5 D5 E5 C5 A4 A4 F5 G5 A5 G5 F5" },
  "can-can": { from: abc("trillian.mit.edu/~jc/music/abc/classical/Offenbach_Jacques/Galop/0000"), moved: -7, notes: "G4 A4 C5 B4 A4 D5 D5 D5 E5 B4 C5 A4 A4 A4 C5 B4 A4 G4 G5 F#5 E5 D5 C5 B4 A4" },
  "londonderry-air": { from: wiki("Londonderry_Air"), moved: -3, notes: "D4 Eb4 F4 G4 F4 G4 C5 Bb4 G4 F4 Eb4 C4 Eb4 G4 Ab4 Bb4 C5 Bb4" },
  "blue-danube": { from: mutopia("StraussJJ/O314/blue_danube/blue_danube.ly"), moved: 0, notes: "C4 C4 E4 G4 G4 G5 G5 E5 E5 C4 C4 E4 G4 G4 G5 G5 F5 F5 B3 B3 D4 A4" },
  "mountain-king": { from: wiki("In_the_Hall_of_the_Mountain_King"), moved: 10, notes: "B2 C#3 D3 E3 F#3 D3 F#3 E#3 C#3 E#3 E3 C3 E3 B2 C#3 D3 E3 F#3 D3 F#3 B3 A3 F#3 D3 F#3 A3" },
  "carol-of-the-bells": { from: wiki("Shchedryk_(song)"), moved: 2, notes: "Bb4 A4 Bb4 G4 Bb4 A4 Bb4 G4" },
  "drunken-sailor": { from: abc("pghardy.net/tunebooks/pgh_session_tunebook/0168"), moved: 0, notes: "B4 B4 B4 B4 B4 B4 B4 E4 G4 B4 A4 A4 A4 A4 A4 A4 A4 D4 F#4 A4" },
  entertainer: { from: abc("colinhume.com/ABC.txt/0436"), moved: 0, notes: "D4 D#4 E4 C5 E4 C5 E4 C5 C5 D5 D#5 E5 C5 D5 E5 B4 D5 C5" },
  "turkish-march": { from: mutopia("MozartWA/KV331/KV331_3_RondoAllaTurca/KV331_3_RondoAllaTurca-lys/KV331_3_RondoAllaTurcaNotes.ly"), moved: 0, notes: "B4 A4 G#4 A4 C5 D5 C5 B4 C5 E5 F5 E5 D#5 E5 B5 A5 G#5 A5 B5 A5 G#5 A5 C6" },
  spring: { from: mutopia("VivaldiA/O8/spring/spring-lys/spring1a.ly"), moved: -4, notes: "E5 G#5 G#5 G#5 F#5 E5 B5 B5 A5 G#5 G#5 G#5 F#5 E5 B5 B5 A5 G#5 A5 B5 A5 G#5 F#5 D#5 B4 E5" },
  // The English words need a note more at the start than the French ones: "O ho-ly night".
  "o-holy-night": { from: mutopia("AdamA/minuit_chretiens/minuit_chretiens.ly"), moved: 0, notes: "E4 E4 E4 G4 G4 A4 A4 F4 A4 C5 G4 G4 E4 D4 C4 E4 F4 G4 F4 D4 C4" },
  brindisi: { from: mutopia("VerdiG/Traviata_02/Traviata_02.ly"), moved: -3, notes: "F4 D5 F4 D5 D5 F4 D5 D5 C#5 D5 F5 Eb5 D5 C5 C5 B4 C5 D5" },
  "mozart-theme": { from: mutopia("MozartWA/KV331/KV331_1_1_tema/KV331_1_1_tema.ly"), moved: -2, notes: "C#5 D5 C#5 E5 E5 B4 C#5 B4 D5 D5 A4 A4 B4 B4 C#5 E5 D5 C#5 B4" },
};

test("the library songs begin with the notes of their sources", () => {
  assert.deepEqual(Object.keys(sources).sort(), library.map(({ id }) => id).sort());
  for (const score of scores) {
    const { from, notes, moved } = sources[score.id];
    const wanted = notes.split(" ").map((name) => midiOf(name) + moved);
    assert.ok(from.startsWith("https://") && wanted.length >= 8, score.id);
    const tune = moments(score.notes.filter((note) => note.hand === "r")).map((moment) => Math.max(...moment.notes.map(({ midi }) => midi)));
    assert.deepEqual(tune.slice(0, wanted.length), wanted, `${score.id}, from ${from}`);
  }
});

test("the Turkish March has Mozart's thirds, his inner notes, and his left hand at the end", () => {
  const { notes } = scores.find(({ id }) => id === "turkish-march")!;
  const keys = (bar: number, hand: "r" | "l") => moments(notes.filter((note) => note.bar === bar && note.hand === hand)).map((moment) => moment.notes.map(({ name }) => name).sort().join("+")).join(" ");
  assert.equal(keys(7, "r"), "B5 A5+F#5 E5+G5 D#5+F#5");
  assert.equal(keys(10, "r"), "B4+D5 G4 C5+E5 D5+F5");
  assert.equal(keys(14, "r"), "B4+G#4 E4 A4+C5 B4+D5");
  assert.equal([20, 21, 22, 23, 24].map((bar) => keys(bar, "l")).join(" | "), "F3 A3+D#4 A3+D#4 A3+D#4 | E3 A3+E4 D3 B3+F3 | C3 A3+E3 D3 B3+F3 | A3+E3 A3+E3 E3+G#3 E3+G#3 | A2+A3");
});
