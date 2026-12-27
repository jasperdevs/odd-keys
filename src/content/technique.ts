/** Scales and arpeggios, and more kinds of music. The notes and fingers of the scales come from one table, so a wrong finger can only be wrong in one place. */
import { midiOf } from "../app/score.ts";
import type { Music, Step } from "../app/steps.ts";
import type { Lesson, Unit } from "./course.ts";

type Side = "r" | "l";
type Text = Exclude<Music, { notes: unknown }>;

// ---------------------------------------------------------------- Scales

const major = [0, 2, 4, 5, 7, 9, 11], harmonic = [0, 2, 3, 5, 7, 8, 11];
/** One finger for each of the 7 notes, going up. The first and the last note of a run can have another one, because nothing comes before or after them. */
interface Row { row: number[]; first?: number; last?: number }
const rows = (row: string, first?: number, last?: number): Row => ({ row: [...row].map(Number), first, last });
const usual: Record<Side, Row> = { r: rows("1231234", 1, 5), l: rows("1432132", 5) };
/** Every scale that has other fingers than C. A small m means minor. */
const special: Record<string, Partial<Record<Side, Row>>> = {
  F: { r: rows("1234123", 1, 4) }, B: { l: rows("1321432", 4) },
  Bb: { r: rows("4123123", 2, 4), l: rows("3214321") }, Eb: { r: rows("3123412"), l: rows("3214321") },
  Ab: { r: rows("3412312"), l: rows("3214321") }, Db: { r: rows("2312341"), l: rows("3214321") }, Gb: { r: rows("2341231"), l: rows("4321321") },
  Fm: { r: rows("1234123", 1, 4) }, Bm: { l: rows("1321432", 4) },
  "F#m": { r: rows("3412312"), l: rows("4321321") }, "C#m": { r: rows("3412312"), l: rows("3214321") },
  Bbm: { r: rows("4123123", 2, 4), l: rows("2132143") }, Ebm: { r: rows("3123412"), l: rows("2143213") }, Abm: { r: rows("3412312"), l: rows("3214321") },
};
const rootOf = (key: string) => key.replace("m", "");

/** The name of a degree: 1 is the root, 8 the root one octave higher, 0 the note below it. */
function nameAt(key: string, octave: number, degree: number): string {
  const root = rootOf(key), steps = key.endsWith("m") ? harmonic : major;
  const at = "CDEFGAB".indexOf(root[0]) + degree - 1;
  const letter = "CDEFGAB"[((at % 7) + 7) % 7], place = octave + Math.floor(at / 7);
  const midi = midiOf(`${root}${octave}`) + steps[(((degree - 1) % 7) + 7) % 7] + 12 * Math.floor((degree - 1) / 7);
  const sign = midi - midiOf(`${letter}${place}`);
  if (Math.abs(sign) > 1) throw new Error(`${key} has no short name for degree ${degree}`);
  return `${letter}${["b", "", "#"][sign + 1]}${place}`;
}
/** The keys of a scale going up, with their fingers: "C4/1". */
export function scale(key: string, hand: Side, octave: number, octaves = 1): string[] {
  const { row, first, last } = special[key]?.[hand] ?? usual[hand];
  return Array.from({ length: octaves * 7 + 1 }, (_, i) => `${nameAt(key, octave, i + 1)}/${i === 0 ? first ?? row[0] : i === octaves * 7 ? last ?? row[0] : row[i % 7]}`);
}
/** Where a hand starts. Never below low C, so that it also fits on a piano with 61 keys. */
export const startOf = (key: string, hand: Side) => (hand === "l" ? 2 : /[CDE]/.test(key[0]) ? 4 : 3);

const there = (up: string[]) => [...up, ...up.slice(0, -1).reverse()];
/** Puts keys into bars. All have the same length, only the last one fills up the rest of its bar. */
function bars(keys: string[], length: "q" | "e" | "s", last: string, perBar: number): string {
  const all = keys.map((key, i) => { const [name, finger] = key.split("/"); return `${name}${i === keys.length - 1 ? last : i === 0 ? length : ""}/${finger}`; });
  return Array.from({ length: Math.ceil(all.length / perBar) }, (_, i) => all.slice(i * perBar, (i + 1) * perBar).join(" ")).join("|");
}
/** Up and down again. Two octaves in eighths are 4 bars, one octave in quarters as well. */
const run = (key: string, hand: Side, octaves: 1 | 2) => bars(there(scale(key, hand, startOf(key, hand), octaves)), octaves === 1 ? "q" : "e", "h", octaves === 1 ? 4 : 8);
const both = (key: string, octaves: 1 | 2): Text => ({ right: run(key, "r", octaves), left: run(key, "l", octaves), key, bpm: octaves === 1 ? 100 : 80 });
const relay = (key: string): Text => ({ right: `${run(key, "r", 2)}|R|R|R|R`, left: `R|R|R|R|${run(key, "l", 2)}`, key, bpm: 80 });
const said = (key: string) => { const root = rootOf(key); return `${root[0]}${root[1] === "#" ? " sharp" : root[1] === "b" ? " flat" : ""} ${key.endsWith("m") ? "minor" : "major"}`; };

/** Where a scale starts, in words. The letters would give a check away. */
const from = (key: string, hand: Side) => {
  const root = said(key).replace(/ (major|minor)$/, "");
  return hand === "l" ? `Start on the second ${root} below middle C.` : root === "C" ? "Start on middle C." : `Start on the first ${root} ${startOf(key, hand) === 4 ? "above" : "below"} middle C.`;
};

/** The first look at a scale, one octave up. */
function first(key: string, hand: Side, text: string): Step {
  const keys = scale(key, hand, startOf(key, hand));
  const title = `${said(key)}, ${hand === "r" ? "right" : "left"} hand`;
  // Where a flat and a sharp stand side by side, only the page can show both names.
  const mixed = keys.some((one) => one.includes("#")) && keys.some((one) => /[A-G]b/.test(one));
  if (!mixed) return { do: "press", keys: keys.join(" "), hand, ask: `${title}${key.endsWith("m") ? ", with the raised note" : ""}, one octave up. ${from(key, hand)}`, title, text };
  return { do: "play", music: { [hand === "r" ? "right" : "left"]: bars(keys, "q", "q", 4), key }, help: "lit", view: "sheet", title, text };
}
const inTurn = (key: string, text = "Two octaves, right hand first. Then the left hand does the same."): Step => ({ do: "play", music: relay(key), help: "lit", once: true, view: "sheet", title: `${said(key)}, one hand after the other`, text });
const together = (key: string, text: string): Step => ({ do: "play", music: both(key, 1), help: "stuck", view: "sheet", title: `${said(key)}, both hands`, text });
const withBeat = (key: string, text = "50% of full speed. Even is better than fast."): Step => ({ do: "beat", music: both(key, 2), speed: 0.5, view: "sheet", title: `${said(key)}, two octaves with the beat`, text });

// ---------------------------------------------------------------- Short tunes in a key

/** A tune written in degrees, "1q 2 3 4|5w". It gets the fingers of its scale, so it uses what was just learned. */
function degrees(key: string, hand: Side, line: string, five = false): string {
  const octave = hand === "l" ? (/[CDEF]/.test(key[0]) ? 3 : 2) : 4;
  const keys = scale(key, hand, octave);
  return line.split("|").map((bar) => bar.trim().split(" ").map((one) => {
    const [, degree, length] = /^(\d)(\D*)$/.exec(one)!;
    const [name, finger] = keys[Number(degree) - 1].split("/");
    return `${name}${length}/${five ? degree : finger}`;
  }).join(" ")).join("|");
}
/** Chords 1, 4, and 5 for the left hand, close together: "1|4 5|1". */
function chords(key: string, line: string, time: [number, number]): { left: string; chords: string } {
  const octave = /[CDEF]/.test(key[0]) ? 3 : 2;
  const shapes: Record<string, [number[], string]> = { "1": [[1, 3, 5], "531"], "4": [[1, 4, 6], "521"], "5": [[0, 2, 5], "531"] };
  const letter = (degree: string) => nameAt(key, 4, Number(degree)).replace(/\d/, "") + (key.endsWith("m") && degree !== "5" ? "m" : "");
  const split = line.split("|").map((bar) => bar.trim().split(" "));
  return {
    left: split.map((bar) => bar.map((degree) => `${shapes[degree][0].map((one) => nameAt(key, octave, one)).join("+")}${bar.length === 2 ? "h" : time[0] === 3 ? "h." : "w"}/${shapes[degree][1]}`).join(" ")).join("|"),
    chords: split.map((bar) => bar.map(letter).join(" ")).join("|"),
  };
}
const song = (key: string, line: string, under: string, bpm = 90, time: [number, number] = [4, 4]): Text => ({ right: degrees(key, "r", line), ...chords(key, under, time), key, time, bpm });
/** A tune at the end: first without the beat, then with it. */
const ending = (music: Text, title: string, text: string, speed = 0.65): Step[] => [
  { do: "play", music, view: "sheet", title, text },
  { do: "beat", music, speed, view: "sheet", title: `${title}, with the beat`, text: `${Math.round(speed * 100)}% of full speed.` },
];

// ---------------------------------------------------------------- Arpeggios

/** The same idea with 3 notes for each octave. */
const wide: Record<string, Record<Side, Row>> = {};
for (const key of ["C", "G", "F", "Am", "Em", "Dm"]) wide[key] = { r: rows("123", 1, 5), l: rows("142", 5) };
for (const key of ["D", "A", "E"]) wide[key] = { r: rows("123", 1, 5), l: rows("132", 5) };
for (const key of ["Eb", "Ab", "Db"]) wide[key] = { r: rows("412", 2), l: rows("214") };
wide.Bb = { r: rows("412", 2), l: rows("321") };

export function arpeggio(key: string, hand: Side, octave: number, octaves = 2): string[] {
  const { row, first, last } = wide[key][hand];
  return Array.from({ length: octaves * 3 + 1 }, (_, i) => `${nameAt(key, octave, [1, 3, 5][i % 3] + 7 * Math.floor(i / 3))}/${i === 0 ? first ?? row[0] : i === octaves * 3 ? last ?? row[0] : row[i % 3]}`);
}
/** Two octaves up and down, 3 notes in a bar. */
const waves = (key: string, hand: Side) => bars(there(arpeggio(key, hand, startOf(key, hand))), "q", "h.", 3);
const wavesInTurn = (key: string): Text => ({ right: `${waves(key, "r")}|R|R|R|R|R`, left: `R|R|R|R|R|${waves(key, "l")}`, key, time: [3, 4], bpm: 110 });
const waveSteps = (key: string, text: string, left = "The same letters. Let the arm carry the hand along."): Step[] => [
  { do: "press", keys: arpeggio(key, "r", startOf(key, "r")).join(" "), hand: "r", ask: `${said(key)} arpeggio, right hand, two octaves up. ${from(key, "r")}`, title: `${said(key)}, right hand`, text },
  { do: "press", keys: arpeggio(key, "l", startOf(key, "l")).join(" "), hand: "l", ask: `${said(key)} arpeggio, left hand, two octaves up. ${from(key, "l")}`, title: `${said(key)}, left hand`, text: left },
];
const waveTurn = (key: string): Step => ({ do: "play", music: wavesInTurn(key), once: true, view: "sheet", title: `${said(key)}, up and down`, text: "Right hand first, then the left hand." });
const waveBeat = (key: string): Step => ({ do: "beat", music: wavesInTurn(key), speed: 0.6, view: "sheet", title: `${said(key)}, with the beat`, text: "60% of full speed. Lean a little on the first note of each bar." });
/** Chords that go from the left hand to the right one. */
function handToHand(key: string, names: string[], back = false): Text {
  const right: string[] = [], left: string[] = [];
  for (const [i, name] of names.entries()) {
    const low = nameAt(name, /[CDE]/.test(name[0]) ? 3 : 2, 1);
    const octave = Number(low.slice(-1));
    const keys = (at: number, fingers: string) => [1, 3, 5].map((degree, n) => `${nameAt(name, at, degree)}${n ? "" : "q"}/${fingers[n]}`);
    const down = (up: string[]) => [...up].reverse().map((one, n) => { const [what, finger] = one.replace("q", "").split("/"); return `${what}${n ? "" : "q"}/${finger}`; });
    left.push(keys(octave, "531").join(" "), "R");
    right.push("R", i === names.length - 1 && !back ? `${nameAt(name, octave + 1, 1)}h./1` : keys(octave + 1, "135").join(" "));
    if (back) { left.push("R", i === names.length - 1 ? `${nameAt(name, octave, 1)}h./5` : down(keys(octave, "531")).join(" ")); right.push(down(keys(octave + 1, "135")).join(" "), "R"); }
  }
  return { right: right.join("|"), left: left.join("|"), chords: names.map((name) => `${name}|${name}${back ? `|${name}|${name}` : ""}`).join("|"), key, time: [3, 4], bpm: 110 };
}

// ---------------------------------------------------------------- Evenness and speed

/** One octave up and down in pairs, long and short or the other way round. */
const pairs = (hand: Side, one: string, two: string) => { const keys = there(scale("C", hand, hand === "r" ? 4 : 3)); return Array.from({ length: 4 }, (_, bar) => (bar === 3 ? [...keys.slice(12, 14).map((key, i) => key.replace("/", `${i ? two : one}/`)), keys[14].replace("/", "h/")] : keys.slice(bar * 4, bar * 4 + 4).map((key, i) => key.replace("/", `${i % 2 ? two : one}/`))).join(" ")).join("|"); };
const longShort = (hand: Side): Text => ({ [hand === "r" ? "right" : "left"]: pairs(hand, "q.", "e"), bpm: 100 });
const shortLong = (hand: Side): Text => ({ [hand === "r" ? "right" : "left"]: pairs(hand, "e", "q."), bpm: 100 });
/** A few quick notes, then a long one to let go. */
const bursts = { right: "C4s/1 D4/2 E4/3 F4/1 G4h./2|G4s/1 A4/2 B4/3 C5/4 D5h./5|D5s/5 C5/4 B4/3 A4/2 G4h./1|G4s/2 F4/1 E4/3 D4/2 C4h./1", bpm: 60 };
const leftBursts = { left: "C3s/5 D3/4 E3/3 F3/2 G3h./1|G3s/1 A3/3 B3/2 C4/1 B3h./2|B3s/2 A3/3 G3/1 F3/2 E3h./3|G3s/1 F3/2 E3/3 D3/4 C3h./5", bpm: 60 };
const quick = (hand: Side): Text => ({ [hand === "r" ? "right" : "left"]: bars(there(scale("C", hand, startOf("C", hand), 2)), "s", "q", 16), bpm: 60 });

const scaleC = { right: "C4q/1 D4/2 E4/3 F4/1|G4/2 A4/3 B4/4 C5/5|C5/5 B4/4 A4/3 G4/2|F4/1 E4/3 D4/2 C4/1", left: "C3q/1 B2/2 A2/3 G2/1|F2/2 E2/3 D2/4 C2/5|C2/5 D2/4 E2/3 F2/2|G2/1 A2/3 B2/2 C3/1", bpm: 100 };

const leftTune: Text = { right: degrees("D", "r", "3w|5|3|2|4|3|5|3", true), left: degrees("D", "l", "1q 2 3 4|5h 1|8q 7 6 5|5w|5q 4 3 2|3h 1|2q 3 4 2|1w"), key: "D", bpm: 90 };

export const technique: Unit = {
  id: "technique", title: "Scales and arpeggios", about: "Every key, a little at a time, with a tune at the end.",
  lessons: [
    {
      id: "scales-c", title: "C major with both hands", about: "Apart first, then side by side", minutes: 12,
      steps: [
        { do: "press", keys: scale("C", "r", 4).join(" "), hand: "r", once: true, title: "First, the right hand", text: "You know this one. The thumb goes under after finger 3." },
        { do: "press", keys: scale("C", "l", 3).join(" "), hand: "l", once: true, title: "And the left hand", text: "Finger 3 climbs over the thumb to A." },
        { do: "say", title: "First in opposite directions", text: "The hands start on two Cs and move apart. Both use the same finger at the same time, so this way is easier.", play: scaleC },
        { do: "play", music: scaleC, help: "lit", view: "sheet", title: "Apart, and back", text: "Both thumbs start. Then 2 and 2, 3 and 3, and both thumbs go under." },
        { do: "beat", music: scaleC, speed: 0.5, view: "sheet", title: "Apart, with the beat", text: "50% of full speed." },
        { do: "say", title: "Now in the same direction", text: "The thumbs turn at different times. Hold on to this: both hands have finger 3 on E, and again on A." },
        together("C", "Slowly. Stop on E and on A, and check that both have finger 3."),
        ...ending(song("C", "1q 2 3 4|5 6 7 8|8h 5|5w|6q 5 4 6|5 4 3 2|3h 2|1w", "1|5|1|1|4|5|1 5|1"), "A tune made of the scale", "The scale goes up, and then it finds its way home."),
      ],
    },
    {
      id: "scales-two-octaves", title: "Two octaves", about: "The scale goes on", minutes: 10,
      steps: [
        { do: "press", keys: "A4/3 B4/4 C5/1 D5/2 E5/3", hand: "r", title: "4, then under", heed: "Finger 4 on B, thumb on C.", text: "To go on, the thumb goes under finger 4. So C gets the thumb now, not finger 5." },
        { do: "press", keys: "A2/3 B2/2 C3/1 D3/4 E3/3", hand: "l", title: "4 climbs over", heed: "Thumb on C, finger 4 on D.", text: "On the left, finger 4 climbs over the thumb to D." },
        { do: "press", keys: "D5/2 C5/1 B4/4 A4/3", hand: "r", title: "The way down, right hand", heed: "Thumb on C, then finger 4 on B.", text: "On the way down, finger 4 climbs over the thumb to B." },
        { do: "press", keys: "E3/3 D3/4 C3/1 B2/2", hand: "l", title: "The way down, left hand", heed: "Finger 4 on D, then the thumb on C.", text: "On the way down, the thumb goes under finger 4 to C." },
        { do: "say", title: "Above the staff", text: "The scale climbs higher now. A is on the first short line. B sits on top of it. C is on the second.", sheet: { right: "A5q B5 C6 r" }, names: true, light: ["A5", "B5", "C6"] },
        { do: "notes", pool: "A5 B5 C6", count: 9, times: 3, title: "Three above the staff", text: "On the first line, on top of it, or on the second." },
        inTurn("C", "Two octaves, right hand first. The highest note is C, on the second short line above the staff. B sits on top of the first one."),
        { do: "say", title: "Where is finger 4?", text: "It plays only once in each octave. If you know where it goes, the other fingers follow." },
        { do: "ask", title: "Right hand, C major", text: "Which key gets finger 4 on the way up?", answers: ["F", "A", "B"], right: 2, why: "It is B, and then the thumb goes under to C." },
        { do: "play", music: both("C", 2), help: "stuck", view: "sheet", title: "Both hands, two octaves", text: "Finger 3 still meets finger 3 on every E and every A." },
        withBeat("C"),
      ],
    },
    {
      id: "scales-g-d", title: "G major with both hands", about: "One sharp, and the notes between the staffs", minutes: 13,
      steps: [
        { do: "say", title: "The fingers stay the same", text: "G major has one sharp, F sharp. It uses the fingers of C major.", sheet: { right: bars(scale("G", "r", 4), "q", "q", 4), key: "G" } },
        { do: "say", title: "Between the two staffs", text: "The right hand can go below middle C: B, A, G, and F. The left hand can go above it. D sits above the first short line. E is on the second, and G on the third.", sheet: { right: "C4q B3 A3 G3|F3w", left: "rq D4 E4 F#4|G4w" }, names: true, light: ["F3", "G3", "A3", "B3", "D4", "E4", "F#4", "G4"] },
        { do: "notes", pool: "B3 A3 G3", key: "treble", count: 9, times: 3, title: "Three below middle C", text: "For the right hand. B hangs under the first short line. A is on the second, and G hangs under it." },
        { do: "play", music: { right: "C4q/4 B3/3 A3/2 G3/1|A3/2 C4/4 B3/3 G3/1" }, view: "sheet", title: "Below middle C", text: "A sits on the second short line. G hangs under it." },
        { do: "notes", pool: "E4 F4 G4", key: "bass", count: 9, times: 3, title: "Three above the bass staff", text: "For the left hand. E is on the second short line. F sits above it. G is on the third." },
        inTurn("G"),
        together("G", "Finger 3 meets finger 3 on B and on E."),
        { do: "play", music: both("G", 2), help: "stuck", view: "sheet", title: "G major, two octaves, both hands", text: "Without the beat first. Finger 3 meets finger 3 on every B and every E." },
        withBeat("G"),
        ...ending(song("G", "1q 2 3|4 5 6|5h 8q|7h.|6q 7 8|7 6 5|4 3 2|1h.", "1|4|1|5|4|5|5|1", 110, [3, 4]), "A waltz in G", "Three beats in each bar. Every F is F sharp. For the C chord, the left little finger stays on G. For D, it goes down to F sharp."),
      ],
    },
    {
      id: "scales-d", title: "D major with both hands", about: "Two sharps, the same fingers", minutes: 12,
      steps: [
        { do: "say", title: "Two sharps", text: "D major has F sharp and C sharp. The fingers are the ones you know from C and G.", sheet: { right: bars(scale("D", "r", 4), "q", "q", 4), key: "D" } },
        first("D", "l", "Finger 3 is on F sharp, and later it climbs over the thumb to B."),
        inTurn("D", "Two octaves, right hand first. The highest note is D, above the second short line."),
        together("D", "Finger 3 meets finger 3 on F sharp and on B."),
        { do: "play", music: both("D", 2), help: "stuck", view: "sheet", title: "D major, two octaves, both hands", text: "Without the beat first. Finger 3 meets finger 3 on every F sharp and every B." },
        withBeat("D"),
        ...ending(leftTune, "A tune in D for the left hand", "This time the left hand has the tune. The right hand holds long notes, softly."),
      ],
    },
    {
      id: "scales-even", title: "Every note the same", about: "Long and short, to get them even", minutes: 10,
      steps: [
        { do: "ask", title: "Is this even?", text: "Listen, then choose.", answers: ["Even", "Uneven"], right: 1, why: "Every second note came late.", play: { right: "C4e./1 D4s/2 E4e./3 F4s/1 G4e./2 A4s/3 B4e./4 C5s/5|C5w/5", bpm: 90 } },
        { do: "ask", title: "And this?", text: "Listen, then choose.", answers: ["Even", "Uneven"], right: 0, why: "All notes were equally long.", play: { right: "C4e/1 D4/2 E4/3 F4/1 G4/2 A4/3 B4/4 C5/5|C5w/5", bpm: 90 } },
        { do: "touch", how: "joined", keys: "D4/2 E4/3 F4/1 G4/2 F4/1 E4/3 D4/2", hand: "r", title: "No gap at the thumb", text: "Most bumps happen where the thumb goes under. Hold E until F sounds." },
        { do: "say", title: "Change the rhythm on purpose", text: "Play long and short, then short and long. Each finger gets a turn at being quick, and each one gets time to rest." },
        { do: "beat", music: longShort("r"), speed: 0.6, view: "sheet", title: "Long, short", text: "Right hand. 60% of full speed." },
        { do: "beat", music: shortLong("r"), speed: 0.6, view: "sheet", title: "Short, long", text: "The same keys. Now the first of each pair is the quick one." },
        { do: "beat", music: longShort("l"), speed: 0.6, view: "sheet", title: "Left hand, long and short", text: "Keep the wrist loose." },
        { do: "beat", music: shortLong("l"), speed: 0.6, view: "sheet", title: "Left hand, short and long", text: "Rest on the long notes." },
        { do: "beat", music: both("C", 2), speed: 0.55, view: "sheet", title: "And now even again", text: "Both hands. Listen for bumps at the thumbs." },
      ],
    },
    {
      id: "arpeggios-c", title: "From chords to arpeggios", about: "C, G, and F, one note at a time", minutes: 13,
      steps: [
        { do: "say", title: "A chord that travels", text: "You know broken chords in one place. An arpeggio goes on into the next octave.", play: { right: waves("C", "r"), time: [3, 4], bpm: 130 } },
        { do: "press", keys: "C4/1 E4/2 G4/3 C5/5", hand: "r", title: "One octave first", text: "Fingers 1, 2, 3, and 5." },
        { do: "press", keys: "E4/2 G4/3 C5/1 E5/2", hand: "r", title: "The thumb travels", heed: "Finger 3 on G, thumb on C.", text: "Don't twist the wrist to reach C. The arm moves the whole hand to the right. A tiny gap is fine." },
        ...waveSteps("C", "Two octaves. After G, the thumb takes C.", "After the thumb on C, finger 4 climbs over to E. Let the arm carry the hand along."),
        { do: "press", keys: "C5/1 G4/3 E4/2 C4/1", hand: "r", title: "The way down, right hand", heed: "Thumb on C, then finger 3 on G.", text: "On the way down, finger 3 climbs over the thumb to G." },
        { do: "press", keys: "G3/2 E3/4 C3/1 G2/2", hand: "l", title: "The way down, left hand", heed: "Finger 4 on E, then the thumb on C.", text: "On the way down, the thumb goes under finger 4 to C." },
        waveTurn("C"),
        waveTurn("G"),
        waveTurn("F"),
        waveBeat("C"),
        ...ending(handToHand("C", ["C", "F", "G", "C"]), "From hand to hand", "The left hand starts each chord, and the right hand takes it further up."),
      ],
    },
    {
      id: "chromatic", title: "Every key, one after the other", about: "The chromatic scale", minutes: 9,
      steps: [
        { do: "say", title: "White, black, white, black", text: "From each key to the very next one is a half step. A scale of only half steps is called chromatic.", play: { right: "C4e C#4 D4 D#4 E4 F4 F#4 G4|G#4 A4 A#4 B4 C5h", bpm: 90 } },
        { do: "say", title: "Three rules for the fingers", text: "Finger 3 takes every black key. The thumb takes the white ones. Where two white keys touch, finger 2 helps.", light: ["E4", "F4", "B4", "C5"] },
        { do: "press", keys: "C4/1 C#4/3 D4/1 D#4/3 E4/1 F4/2 F#4/3", hand: "r", title: "Right hand, the first half", text: "E and F touch. The thumb takes E, and finger 2 takes F." },
        { do: "press", keys: "F#4/3 G4/1 G#4/3 A4/1 A#4/3 B4/1 C5/2", hand: "r", title: "Right hand, the second half", text: "B and C touch as well. Thumb, then finger 2." },
        { do: "play", music: { right: "C4q/1 C#4/3 D4/1 D#4/3|E4/1 F4/2 F#4/3 G4/1|G#4/3 A4/1 A#4/3 B4/1|C5w/2" }, view: "sheet", title: "The right hand, from C to C", text: "Keep the hand close to the black keys. The thumb makes only small moves." },
        { do: "press", keys: "C3/1 C#3/3 D3/1 D#3/3 E3/2 F3/1 F#3/3", hand: "l", title: "Left hand, the first half", text: "Here finger 2 takes E, and the thumb takes F." },
        { do: "press", keys: "F#3/3 G3/1 G#3/3 A3/1 A#3/3 B3/2 C4/1", hand: "l", title: "Left hand, the second half", text: "Finger 2 on B, thumb on C." },
        { do: "play", music: { left: "C3q/1 C#3/3 D3/1 D#3/3|E3/2 F3/1 F#3/3 G3/1|G#3/3 A3/1 A#3/3 B3/2|C4w/1" }, view: "sheet", title: "The left hand, from C to C", text: "Slowly. Every key as loud as the one before." },
        { do: "beat", music: { right: "C4q/1 C#4/3 D4/1 D#4/3|E4/1 F4/2 F#4/3 G4/1|G#4/3 A4/1 A#4/3 B4/1|C5w/2", bpm: 80 }, speed: 0.7, view: "sheet", title: "With the beat", text: "70% of full speed." },
        { do: "say", title: "Where you meet it", text: "Many pieces run through a few half steps to get somewhere. Now your fingers know the way." },
      ],
    },
    {
      id: "scales-a-e", title: "A major and E major", about: "Three sharps, four sharps", minutes: 14,
      steps: [
        { do: "say", title: "Two more with the same fingers", text: "A major has F sharp, C sharp, and G sharp. E major adds D sharp. With sharps, the last one tells the major key, one key above it.", sheet: { right: bars(scale("E", "r", 4), "q", "q", 4), key: "E" } },
        first("A", "r", "The thumb plays A and D, both white."),
        first("A", "l", "Finger 3 climbs over the thumb to F sharp."),
        inTurn("A"),
        together("A", "Finger 3 meets finger 3 on C sharp and on F sharp."),
        first("E", "r", "The thumb plays E and A."),
        first("E", "l", "The long fingers lie on the black keys. Play a little further in."),
        inTurn("E"),
        together("E", "Finger 3 meets finger 3 on G sharp and on C sharp."),
        { do: "play", music: both("E", 2), help: "stuck", view: "sheet", title: "E major, two octaves, both hands", text: "Without the beat first. Finger 3 meets finger 3 on every G sharp and every C sharp." },
        withBeat("E"),
        ...ending(song("A", "1e 2 3 4 5q 5|6e 7 8 7 6q 5|4e 5 6 4 5q 4|3e 4 3 2 1h|8e 7 6 5 8q 5|6e 5 4 3 4q 5|6e 5 4 3 2q 2|1w", "1|4|4 5|1|1|4|4 5|1", 84), "A lively tune in A", "Many small steps, like the scale. Look for the sharps before you start.", 0.55),
        ...ending(song("E", "8q 7 6|5h.|6q 5 4|3h.|4q 3 2|1 2 3|4 3 2|1h.", "1|1|4|1|5|1|5|1", 100, [3, 4]), "A calm one in E", "It starts at the top and walks down."),
      ],
    },
    {
      id: "arpeggios-minor", title: "Minor arpeggios", about: "Am, Em, and Dm", minutes: 11,
      steps: [
        { do: "press", keys: "A3/1 C4/3 E4/5", hand: "r", together: true, once: true, title: "First, the A minor chord", text: "You know this one. Right hand, fingers 1, 3, and 5." },
        ...waveSteps("Am", "The fingers are the same as in C major."),
        waveTurn("Am"),
        waveTurn("Em"),
        waveTurn("Dm"),
        waveBeat("Am"),
        ...ending(handToHand("Am", ["Am", "Dm", "Em", "Am"], true), "Up and back down", "Each chord rises through both hands and falls again. Keep the pedal up at first."),
      ],
    },
    {
      id: "scales-f-bb", title: "F major and B flat major", about: "Where the fingers change", minutes: 14,
      steps: [
        { do: "say", title: "The thumb wants a white key", text: "The thumb is short, so in scales it stays off the black keys. That is why some scales have other fingers.", light: ["Bb4"] },
        first("F", "r", "The thumb goes under after finger 4. The top F gets finger 4."),
        first("F", "l", "The left hand keeps the fingers of C major."),
        inTurn("F"),
        together("F", "On C, both thumbs play together."),
        first("Bb", "r", "Two flats: B flat and E flat. Start with finger 2. The thumb plays C and F."),
        first("Bb", "l", "3, 2, 1, then finger 4 climbs over to E flat."),
        inTurn("Bb", "Two octaves, right hand first. The left hand goes up to B flat, on the fourth short line."),
        together("Bb", "Slowly. Say where the thumbs go: C and F on the right, D and A on the left."),
        ...ending(song("F", "1q 2 3 4|5h 5|6q 7 8 6|5w|8q 7 6 5|4h 2|3q 4 3 2|1w", "1|1|4|1|1|5|1 5|1"), "A tune in F", "Every B is B flat."),
        ...ending(song("Bb", "1q 2 3 4|5 6 5h|5q 6 7 8|5w|8q 7 6 5|4 3 4h|5q 4 3 2|1w", "1|1|5|1|1|4|5|1"), "And one in B flat", "It starts with finger 2 on a black key."),
      ],
    },
    {
      id: "arpeggios-sharps", title: "D, A, and E arpeggios", about: "A black key in the middle", minutes: 10,
      steps: [
        { do: "say", title: "One finger is different", text: "The middle note of these chords is black. So the left hand uses finger 3 there, not finger 4.", light: ["D3", "F#3", "A3"] },
        ...waveSteps("D", "Fingers 1, 2, 3, and then the thumb again."),
        waveTurn("D"),
        waveTurn("A"),
        waveTurn("E"),
        waveBeat("D"),
        ...ending({ right: "C#5h./5|A4/3|A4/3|F#4/1|G#4h/2 A4q/3|B4h./4|A4/3", left: "A2q/5 C#3/3 E3/1|A2/5 C#3/3 E3/1|D3/5 F#3/3 A3/1|D3/5 F#3/3 A3/1|E3/5 G#3/3 B3/1|E3/5 G#3/3 B3/1|A2h./5", chords: "A|A|D|D|E|E|A", key: "A", time: [3, 4], bpm: 100 }, "A song in A", "Broken chords on the left, long notes on the right. Let the long notes sing."),
      ],
    },
    {
      id: "scales-eb-ab", title: "E flat major and A flat major", about: "Three flats, four flats", minutes: 14,
      steps: [
        { do: "say", title: "Flats and the left hand", text: "In B flat, E flat, A flat, and D flat, the left hand always has the same fingers: 3, 2, 1, 4, 3, 2, 1." },
        { do: "say", title: "Which key is it?", text: "With two flats or more, look at the second to last one. It names the major key. Here it is E flat.", sheet: { right: "Eb4w", key: "Eb" } },
        first("Eb", "r", "The flats are B, E, and A. Start with finger 3. The thumb plays F and C."),
        first("Eb", "l", "The thumb plays G and D."),
        inTurn("Eb"),
        together("Eb", "Start with finger 3 in both hands, and end with 3 as well."),
        first("Ab", "r", "3 and 4 on two black keys, then the thumb on C. D flat is the new flat."),
        first("Ab", "l", "The thumb plays C and G."),
        inTurn("Ab"),
        together("Ab", "The first thumbs land together, on C."),
        ...ending(song("Eb", "1q 2 3 4|5h 3|4q 5 6 7|8w|8q 7 6 5|5 4 3 2|3h 2|1w", "1|1|4 5|1|4 1|5|1 5|1"), "A tune in E flat", "Look at the finger numbers. The thumb comes right after the start."),
        ...ending(song("Ab", "1q 2 3|5h.|6q 7 8|7h.|6q 5 4|5h 3q|4 3 2|1h.", "1|1|4|5|4|1|5|1", 100, [3, 4]), "A slow waltz in A flat", "Softly. On black keys, let the fingers lie a little flatter. Keep the wrist level."),
      ],
    },
    {
      id: "scales-black", title: "D flat major", about: "Five black keys, and the hand fits", minutes: 9,
      steps: [
        { do: "say", title: "Many flats, but a good fit", text: "This scale uses all 5 black keys. The long fingers lie on them, and in the middle both thumbs meet.", light: ["Db4", "Eb4", "Gb4", "Ab4", "Bb4"] },
        first("Db", "r", "2 and 3 on two black keys, the thumb, then 2, 3, and 4 on three."),
        first("Db", "l", "3 and 2 on two black keys, the thumb, then 4, 3, and 2 on three."),
        together("Db", "Both thumbs meet on F, and again on C."),
        inTurn("Db"),
        ...ending(song("Db", "1e 2 3 4 5q 5|6 6 5h|6e 5 4 5 6q 4|5w|6q 7 8h|7q 6 5h|4q 3 2 3|1w", "1|4 1|4|1|4 1|5|5|1", 84), "A tune in D flat", "Your fingers know the way from the scale.", 0.6),
      ],
    },
    {
      id: "scales-gb-b", title: "G flat and B", about: "The last two major scales", minutes: 12,
      steps: [
        { do: "say", title: "G flat, or F sharp", text: "G flat major and F sharp major are the same keys on the piano. Here C flat is the white key you know as B.", sheet: { right: bars(scale("Gb", "r", 4), "q", "q", 4), key: "Gb" } },
        first("Gb", "r", "2, 3, and 4 on three black keys, then the thumb."),
        first("Gb", "l", "4, 3, and 2 on three black keys, then the thumb."),
        together("Gb", "Both thumbs meet on C flat, and again on F."),
        first("B", "r", "Five sharps: F, C, G, D, and A. The fingers of C major. The thumb plays B and E."),
        first("B", "l", "Start with finger 4. The thumb plays E and B."),
        together("B", "Both thumbs meet on E."),
        ...ending(song("Gb", "3q 2 1 2|3h 3|3q 4 5 6|5w|6q 7 8 7|6 5 4h|3q 4 3 2|1w", "1|1|1 4|1|4|4|1 5|1"), "A tune in G flat", "It starts with finger 4 on B flat."),
      ],
    },
    {
      id: "arpeggios-flats", title: "Arpeggios from black keys", about: "Finger 2 starts", minutes: 13,
      steps: [
        { do: "say", title: "Start with finger 2", text: "These arpeggios begin on a black key. So finger 2 starts, and the thumb takes the first white key.", light: [{ midi: midiOf("Eb4"), finger: 2, hand: "r" }, { midi: midiOf("G4"), finger: 1, hand: "r" }] },
        ...waveSteps("Eb", "The thumb plays every G."),
        waveTurn("Eb"),
        waveTurn("Ab"),
        waveTurn("Db"),
        ...waveSteps("Bb", "Start with finger 2 on the right. The thumb plays every D.", "Here the left hand starts with finger 3. The thumb plays every F."),
        waveBeat("Eb"),
        ...ending({ right: "G4h./2|Bb4/4|Ab4/3|C5h/5 Bb4q/4|Ab4h./3|F4/1|G4/2", left: "Eb3q/5 G3/3 Bb3/1|Eb3/5 G3/3 Bb3/1|Ab2/5 C3/3 Eb3/1|Ab2/5 C3/3 Eb3/1|Bb2/5 D3/3 F3/1|Bb2/5 D3/3 F3/1|Eb3h./5", chords: "Eb|Eb|Ab|Ab|Bb|Bb|Eb", key: "Eb", time: [3, 4], bpm: 100 }, "A song in E flat", "Three chords, in pieces. Use the pedal once the notes are safe, one press for each bar."),
      ],
    },
    {
      id: "minor-scales-a-e", title: "Minor scales with a raised note", about: "A minor and E minor", minutes: 13,
      steps: [
        { do: "say", title: "Harmonic minor", text: "You know that A minor tunes often raise G to G sharp. With that note, the scale is called harmonic minor.", play: { right: bars(scale("Am", "r", 3), "q", "q", 4), key: "Am" } },
        { do: "say", title: "Same signs, two keys", text: "G major and E minor both have one sharp. Look at the last low note. It usually names the key." },
        { do: "press", keys: "E4/2 F4/3 G#4/4 A4/5", hand: "r", title: "A wider step", text: "From F to G sharp is 3 keys. Open the hand a little, and close it again." },
        first("Am", "r", "The fingers of C major."),
        first("Am", "l", "Also the fingers of C major."),
        inTurn("Am", "Two octaves, right hand first. The left hand goes up to A, just above the third short line."),
        together("Am", "Finger 3 meets finger 3 on C and on F."),
        first("Em", "r", "F sharp comes with the key. D sharp is the raised note."),
        first("Em", "l", "The same letters, and the fingers you know."),
        inTurn("Em", "Two octaves, right hand first. The highest note is E, on the third short line above the staff."),
        ...ending(song("Am", "1q 2 3 4|5h 5|6q 5 4 6|5w|5q 6 7 8|8h 7|6q 5 4 2|1w", "1|1|4|5|5|1 5|4 5|1"), "A tune in A minor", "The G sharp pulls up to A. The E chord has G sharp at the bottom. The Dm chord has A at the bottom."),
        ...ending(song("Em", "8q 7 8|5h.|6q 5 4|3h.|4q 5 6|5h 6q|7h 7q|8h.", "1|1|4|1|4|1|5|1", 110, [3, 4]), "And one in E minor", "It ends on the high E. The B chord has D sharp at the bottom here."),
      ],
    },
    {
      id: "minor-scales-d-g-c", title: "D, G, and C minor", about: "Flats in the key, and a raised note", minutes: 13,
      steps: [
        { do: "say", title: "Two kinds of signs", text: "D minor has B flat at the start of the line. The raised C sharp gets its own sign, once in every bar where it comes.", sheet: { right: bars(scale("Dm", "r", 4), "q", "q", 4), key: "Dm" } },
        first("Dm", "r", "B flat, then the wide step to C sharp."),
        first("Dm", "l", "The fingers of C major again."),
        inTurn("Dm"),
        first("Gm", "r", "B flat and E flat belong to the key. F sharp is raised."),
        first("Gm", "l", "The wide step goes from E flat to F sharp."),
        first("Cm", "r", "The key has B flat, E flat, and A flat. A natural sign raises B again."),
        first("Cm", "l", "Finger 3 is on E flat, and later on A flat."),
        together("Cm", "Finger 3 meets finger 3 on E flat and on A flat."),
        ...ending(song("Dm", "1h 2|3 4|5 6|5w|8h 7|6 5|4q 3 2h|1w", "1 5|1 4|1 4|5|1 5|4 1|5|1", 80), "A slow tune in D minor", "Long notes. Listen to each one until the next one comes."),
        ...ending(song("Cm", "1e 2 3 2 1q 1|3e 4 5 4 3q 4|5e 6 5 4 3q 2|1w", "1|1|1 5|1", 84), "A short one in C minor", "Four bars. Your scale fingers fit.", 0.55),
      ],
    },
    {
      id: "scales-speed", title: "Faster, without getting tight", about: "Short bursts and long rests", minutes: 11,
      steps: [
        { do: "say", title: "Stop when it hurts", text: "Speed comes from loose hands. If your arm gets tight, stop and shake it out. Pain or numbness means enough for today." },
        { do: "say", title: "If it comes back", text: "Pain that comes back is a reason to see a doctor. Playing through it doesn't make you stronger." },
        { do: "beat", music: bursts, speed: 0.75, view: "sheet", title: "Four quick notes, then rest", text: "Right hand. Let go of all tension on every long note." },
        { do: "beat", music: leftBursts, speed: 0.75, view: "sheet", title: "The left hand, too", text: "The long note is where you check your arm." },
        { do: "beat", music: quick("r"), speed: 0.5, view: "sheet", title: "Now the whole scale, slowly", text: "Four notes on every beat. 50% of full speed." },
        { do: "beat", music: quick("r"), speed: 0.6, view: "sheet", title: "A bit faster", text: "60%. Only a little more each time. If it gets uneven, go back." },
        { do: "beat", music: quick("l"), speed: 0.5, view: "sheet", title: "The left hand, slowly", text: "It is often slower than the right hand. That is normal." },
        { do: "beat", music: both("C", 2), speed: 0.75, view: "sheet", title: "Both hands", text: "Two notes on every beat. 75% of full speed." },
        { do: "say", title: "A few minutes are enough", text: "Take one or two keys a day, not all of them. Stay with a key until it feels safe, then take the next one." },
      ],
    },
    {
      id: "minor-scales-f-b", title: "F sharp and C sharp minor", about: "Two more minor scales", minutes: 8,
      steps: [
        { do: "say", title: "E sharp and B sharp", text: "F sharp minor raises E to E sharp. That is the white key you know as F. In the same way, B sharp is C.", sheet: { right: bars(scale("F#m", "r", 4), "q", "q", 4), key: "F#m" } },
        first("F#m", "r", "3 and 4 on black keys, then the thumb on A."),
        first("F#m", "l", "4, 3, 2, then the thumb on B."),
        first("C#m", "r", "The same fingers as F sharp minor. The thumb plays E and A."),
        first("C#m", "l", "3, 2, then the thumb on E."),
        ...ending(song("F#m", "1q 2 3 4|5h 4|3q 4 3 2|1w", "1|1 4|1 5|1", 80), "Four bars in F sharp minor", "The left hand has one E sharp, in the third bar. F, C, and G are sharp, as in A major."),
      ],
    },
    {
      id: "minor-scales-fm-bm", title: "F and B minor", about: "Fingers you know from other scales", minutes: 8,
      steps: [
        first("Fm", "r", "The same fingers as in F major. The raised note is E, a white key."),
        first("Fm", "l", "The left hand has the fingers of C major."),
        first("Bm", "r", "The fingers of C major. The raised note is A sharp."),
        first("Bm", "l", "Start with finger 4. The thumb plays E and B."),
        ...ending(song("Fm", "5q 6 5 4|3h 1|2q 3 4 2|3w|5q 6 7 6|5h 4|3q 4 2h|1w", "1|1|5|1|5|1 4|1 5|1", 84), "A tune in F minor", "Quiet, and not too slow."),
      ],
    },
    {
      id: "minor-scales-flats", title: "The last three", about: "B flat, E flat, and A flat minor", minutes: 11,
      steps: [
        { do: "say", title: "Then you know every key", text: "These three are rare, so there is no hurry. After them you have played a scale from each of the 12 keys, major and minor." },
        first("Bbm", "r", "Start with finger 2. The thumb plays C and F."),
        first("Bbm", "l", "Start with 2. The thumb plays C and F here, too."),
        together("Bbm", "Both thumbs always play together."),
        first("Ebm", "r", "The thumb plays F and C flat, the white key you know as B."),
        first("Ebm", "l", "The thumb plays F and C flat here, too."),
        first("Abm", "r", "The thumb plays C flat and F flat. F flat is the white key you know as E."),
        first("Abm", "l", "The thumb plays C flat and G."),
        ...ending(song("Ebm", "5q 4 3 2|3h 3|4q 3 2h|1w", "1|1|4 5|1", 76), "Four bars in E flat minor", "Slow and dark."),
      ],
    },
  ],
};

// ---------------------------------------------------------------- More kinds of music

/** Two swung eighths: the first one is two thirds of the beat, the second one a third. */
const swung = (line: string) => line.split("|").map((bar) => bar.trim().split(" ").map((one) => {
  if (!one.includes("&")) return one;
  const [long, short] = one.split("&"), name = long.split("/")[0];
  return `${name}t~${long.includes("/") ? `/${long.split("/")[1]}` : ""} ${name}t ${short}`;
}).join(" ")).join("|");

const twelve = ["C7", "C7", "C7", "C7", "F7", "F7", "C7", "C7", "G7", "F7", "C7", "C7"];
const rocking: Record<string, [string, string]> = { C7: ["C3+G3", "C3+A3"], F7: ["F2+C3", "F2+D3"], G7: ["G2+D3", "G2+E3"] };
const rock = (name: string) => { const [one, two] = rocking[name]; return `${one}q/52 ${two}/51 ${one}/52 ${two}/51`; };
const rockSwung = (name: string) => { const [one, two] = rocking[name]; return swung([one, two, one, two].map((keys) => `${keys}&${keys}`).join(" ")); };
const blues = { left: twelve.map(rock).join("|"), chords: twelve.join("|"), bpm: 100 };
const riff = "C4q/1 Eb4e/2 F4/3 G4q/5 r|r Eb4e/2 F4/3 Eb4q/2 C4/1";
const bluesTune: Text = { right: `${riff}|${riff}|${riff}|${riff}|G4q/5 F4e/3 Eb4/2 F4q/3 r|F4q/3 Eb4e/2 C4/1 Eb4q/2 r|C4q/1 Eb4e/2 F4/3 Eb4q/2 C4/1|C4w/1`, left: blues.left, chords: blues.chords, bpm: 90 };
const swingRiff = "C4q/1 Eb4/2&F4/3 G4q/5 r|r Eb4/2&F4/3 Eb4q/2 C4/1";
const bluesSwung: Text = { ...bluesTune, right: swung(`${swingRiff}|${swingRiff}|${swingRiff}|${swingRiff}|G4q/5 F4/3&Eb4/2 F4q/3 r|F4q/3 Eb4/2&C4/1 Eb4q/2 r|C4q/1 Eb4/2&F4/3 Eb4q/2 C4/1|C4w/1`) };

const sevens = { C7: "C3/5 E3/3 G3/2 Bb3/1", F7: "F2/5 A2/3 C3/2 Eb3/1", G7: "G2/5 B2/3 D3/2 F3/1" };
const boat: Text = { right: "C4q./1 C4|C4q/1 D4e/2 E4q./3|E4q/3 D4e/2 E4q/3 F4e/4|G4h./5|C5e/5 C5 C5 G4/3 G4 G4|E4/2 E4 E4 C4/1 C4 C4|G4q/5 F4e/4 E4q/3 D4e/2|C4h./1", left: "C3h./5|C3|C3|C3|C3|C3|G3/1|C3/5", chords: "C|C|C|C|C|C|G|C", time: [6, 8], bpm: 120 };
const flowing: Text = { right: "A3t/1 C4/2 E4/4 A3/1 C4/2 E4/4 A3/1 C4/2 E4/4 A3/1 C4/2 E4/4|A3/1 C4/2 F4/5 A3/1 C4/2 F4/5 A3/1 C4/2 F4/5 A3/1 C4/2 F4/5|B3/1 D4/2 G4/5 B3/1 D4/2 G4/5 B3/1 D4/2 G4/5 B3/1 D4/2 G4/5|A3+C4+E4w/124", left: "A2w/2|F2/4|G2/3|A2/2", chords: "Am|F|G|Am", bpm: 72 };
const swingTune: Text = { right: swung("E4/3&G4/5 E4/3&D4/2 C4q/1 E4/3|D4/2&F4/4 D4/2&C4/1 D4h/2|E4/3&G4/5 E4/3&D4/2 C4q/1 E4/3|D4/2&E4/3 D4/2&C4/1 C4h/1"), bpm: 100 };
const straight: Text = { right: "E4e/3 G4/5 E4/3 D4/2 C4q/1 E4/3|D4e/2 F4/4 D4/2 C4/1 D4h/2|E4e/3 G4/5 E4/3 D4/2 C4q/1 E4/3|D4e/2 E4/3 D4/2 C4/1 C4h/1", bpm: 100 };
const growing: Text = { right: "C4q/1 D4/2 C4h/1|D4q/2 E4/3 D4h/2|E4q/3 F4/4 E4/3 F4/4|G4w/5|G4q/5 F4/4 E4h/3|F4q/4 E4/3 D4h/2|E4q/3 D4/2 C4/1 D4/2|C4w/1", dynamics: "p|<|<|f|f|>|>|p", bpm: 90 };
/** The same tune with its chords in any key. All of it lies under five fingers. */
const travel = (key: string): Text => ({ right: degrees(key, "r", "5q 5 3 1|4 4 2h|5q 3 4 2|1w", true), ...chords(key, "1|5|1 5|1", [4, 4]), key, bpm: 84 });
const inverted: Text = { right: "C4+E4+G4h/135 E4+G4+C5/125|G4+C5+E5/135 C5+E5+G5/135|G4+C5+E5/135 E4+G4+C5/125|C4+E4+G4w/135", chords: "C|C|C|C", bpm: 80 };
const near: Text = { right: "G4+C5+E5w/135|A4+C5+F5/125|G4+B4+D5/135|G4+C5+E5/135", left: "C3w/5|F3/2|G3/1|C3/5", chords: "C|F|G|C", bpm: 84 };
const leading: Text = { right: "E4h/3 C4/1|G4/5 E4/3|F4/4 A4/5|A4/5 F4/4|D4/2 F4/4|F4/4 D4/2|C4w/1", left: "C3+E3+G3w/531|C3+E3+G3+Bb3/5321|F2+A2+C3/531|F2+A2+C3+Eb3/5321|G2+B2+D3/531|G2+B2+D3+F3/5321|C3+E3+G3/531", chords: "C|C7|F|F7|G|G7|C", bpm: 80 };
const recital: Text = { right: "E4q/3 F4/4 G4h/5|F4q/4 E4/3 D4h/2|E4q/3 D4/2 C4/1 E4/3|D4w/2|E4q/3 F4/4 G4h/5|F4q/4 E4/3 D4h/2|C4q/1 E4/3 D4/2 D4|C4w/1", left: "C3+E3+G3w/531|B2+D3+G3/531|C3+E3+G3/531|B2+D3+G3/531|C3+E3+G3/531|C3+F3+A3h/521 B2+D3+G3/531|C3+E3+G3h/531 B2+D3+G3/531|C3+E3+G3w/531", chords: "C|G|C|G|C|F G|C G|C", bpm: 84 };

const lessons: Lesson[] = [
  {
    id: "six-eight", title: "Six eighths", about: "Two big beats, each with three small ones", minutes: 10,
    steps: [
      { do: "say", title: "6/8", text: "A bar has 6 eighths, in two groups of three. You feel only 2 beats: ONE two three, FOUR five six.", sheet: { right: "C4e C4 C4 C4 C4 C4|C4q. C4", time: [6, 8] }, play: { right: "C4e C4 C4 C4 C4 C4|C4q. C4", time: [6, 8], bpm: 105 } },
      { do: "beat", anyKey: true, speed: 1, music: { right: "C4q. C4|C4e C4 C4 C4 C4 C4|C4q. C4|C4e C4 C4 C4 C4 C4|C4h.", time: [6, 8], bpm: 84 }, view: "sheet", title: "Big beats and small ones", text: "On any one key. Each click is worth 3 eighths. A half note with a dot fills the whole bar." },
      { do: "say", title: "Long, short", text: "A quarter and an eighth fill one group. It rocks, like a boat or a swing.", sheet: { right: "C4q C4e C4q C4e|C4h.", time: [6, 8] }, play: { right: "C4q C4e C4q C4e|C4h.", time: [6, 8], bpm: 105 } },
      { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4e C4q C4e|C4q. C4|C4q C4e C4q C4e|C4h.", time: [6, 8], bpm: 84 }, view: "sheet", title: "It rocks", text: "On any one key." },
      { do: "play", music: boat, hands: "r", view: "sheet", title: "Row, Row, Row Your Boat", text: "Right hand. It jumps up to high C in the middle, and then walks down the chord." },
      { do: "play", music: boat, view: "sheet", title: "Both hands", text: "The left hand has one note in each bar. Press it with the first right hand note." },
      { do: "beat", music: boat, speed: 0.6, view: "sheet", title: "With both hands and the beat", text: "The left hand has only one note in each bar." },
    ],
  },
  {
    id: "triplets", title: "Triplets", about: "Three notes in one beat", minutes: 9,
    steps: [
      { do: "say", title: "A small 3", text: "Three notes share one beat, all equally long. Say trip-uh-let. The 3 on the page tells you.", sheet: { right: "C4q C4e C4 C4t C4 C4 C4q" }, play: { right: "C4q C4e C4 C4t C4 C4 C4q", bpm: 70 } },
      { do: "ask", title: "How many notes in each beat?", text: "Listen, then choose.", answers: ["Two", "Three"], right: 1, why: "Three equal notes: that is a triplet.", play: { right: "C4t C4 C4 C4 C4 C4 C4 C4 C4 C4q", bpm: 70 } },
      { do: "beat", anyKey: true, speed: 1, music: { right: "C4q C4 C4t C4 C4 C4q|C4t C4 C4 C4q C4t C4 C4 C4q|C4e C4 C4q C4t C4 C4 C4q", bpm: 60 }, view: "sheet", title: "One, two, three to a beat", text: "On any one key. The beat stays the same." },
      { do: "play", music: { right: "C4t/1 D4/2 E4/3 F4/4 E4/3 D4/2 C4h/1|E4t/3 F4/4 G4/5 F4/4 E4/3 D4/2 C4h/1" }, view: "sheet", title: "On five keys", text: "Lean a little on the first of each three." },
      { do: "play", music: flowing, help: "stuck", view: "sheet", title: "A flowing piece", text: "Broken chords in triplets, over long low notes." },
      { do: "beat", music: flowing, speed: 0.6, view: "sheet", title: "With the beat", text: "60% of full speed. Keep the right hand soft and even." },
    ],
  },
  {
    id: "getting-louder", title: "Growing and fading", about: "Louder and softer, little by little", minutes: 7,
    steps: [
      { do: "say", title: "Not all at once", text: "You know soft and loud. Music also grows from one to the other. That is a crescendo. Getting softer is a diminuendo." },
      { do: "say", title: "How it looks", text: "On the page it is a long wedge under the notes. It opens to get louder, and closes to get softer.", sheet: { right: "C4q D4 E4 F4|G4w|G4q F4 E4 D4|C4w", dynamics: "<|f|>|p" } },
      { do: "force", pattern: "p p m m f f", title: "Grow", text: "Two soft, two in between, two loud. Press a little faster each time." },
      { do: "force", pattern: "f f m m p p", title: "Fade", text: "This way is harder. Press more slowly each time, but all the way down." },
      { do: "play", music: growing, view: "sheet", title: "A tune that grows and fades", text: "Start soft. Grow until the long G, and then fade until the end." },
      { do: "beat", music: growing, speed: 0.7, view: "sheet", title: "With the beat", text: "Most people speed up when they get louder. The beat helps you notice." },
    ],
  },
  {
    id: "inversions", title: "One chord, three shapes", about: "Another note at the bottom", minutes: 11,
    steps: [
      { do: "say", title: "Inversions", text: "A chord keeps its name when another of its notes is at the bottom. These other shapes are called inversions." },
      { do: "press", keys: "C4/1 E4/3 G4/5", hand: "r", together: true, title: "C at the bottom", text: "This is the root position. The chord is named after its lowest note." },
      { do: "press", keys: "E4/1 G4/2 C5/5", hand: "r", together: true, title: "E at the bottom", text: "First inversion. C moved from the bottom to the top. Fingers 1, 2, and 5." },
      { do: "press", keys: "G4/1 C5/3 E5/5", hand: "r", together: true, title: "G at the bottom", text: "Second inversion. Fingers 1, 3, and 5 again." },
      { do: "ask", title: "Which chord is this?", text: "The lowest note is E.", answers: ["C", "E minor", "G"], right: 0, why: "E, G, and C are the notes of C, in another order.", sheet: { right: "E4+G4+C5w" } },
      { do: "ask", title: "And this one?", text: "The lowest note is A.", answers: ["A minor", "F", "C"], right: 1, why: "A, C, and F are the notes of F, in another order.", sheet: { right: "A4+C5+F5w" } },
      { do: "play", music: inverted, help: "stuck", view: "sheet", title: "Up through the shapes", text: "Always the C chord. Let go, move, and land together." },
      { do: "say", title: "Why it helps", text: "With inversions, the next chord is always close by. You did that on the left: C, then F with C at the bottom." },
      { do: "play", music: near, view: "sheet", title: "The shortest way", text: "C, F, G, and C, and the right hand hardly moves." },
      { do: "beat", music: near, speed: 0.7, view: "sheet", title: "With the beat", text: "Look at the next chord while you hold this one." },
    ],
  },
  {
    id: "seventh-chords", title: "Chords with four notes", about: "G7, C7, and F7", minutes: 11,
    steps: [
      { do: "say", title: "4, 3, and 3 again", text: "You played G7 with three keys. The full chord has four. Build a major chord, then count up 3 more.", light: ["G2", "B2", "D3", "F3"], play: { left: "G2+B2+D3+F3w" } },
      { do: "press", keys: "G2/5 B2/3 D3/2 F3/1", hand: "l", together: true, title: "G7", text: "G, B, D, and F. Fingers 5, 3, 2, and 1." },
      { do: "press", keys: sevens.C7, hand: "l", together: true, title: "C7", text: "C, E, G, and B flat. The same fingers." },
      { do: "press", keys: sevens.F7, hand: "l", together: true, title: "F7", text: "F, A, C, and E flat." },
      { do: "chords", pool: "G7 C7 F7", shapes: sevens, count: 6, help: true, title: "The three with lights", text: "If four keys feel tight, roll them from the bottom to the top." },
      { do: "chords", pool: "G7 C7 F7", shapes: sevens, count: 9, title: "Without the lights", text: "They come back if you wait." },
      { do: "ask", title: "Does it want to go on?", text: "Listen, then choose.", answers: ["Yes, it pulls", "No, it rests"], right: 0, why: "C7 pulls to F, as G7 pulls to C.", play: { left: "C3+E3+G3h C3+E3+G3+Bb3" } },
      { do: "play", music: leading, view: "sheet", title: "Each one leads on", text: "C7 leads to F. G7 leads home to C." },
      { do: "beat", music: leading, speed: 0.6, view: "sheet", title: "With the beat", text: "60% of full speed." },
    ],
  },
  {
    id: "swing", title: "Swing", about: "Long and short, and it dances", minutes: 8,
    steps: [
      { do: "listen", music: straight, view: "falling", title: "First, straight", text: "Plain eighths. Both halves of the beat are equally long." },
      { do: "listen", music: swingTune, view: "falling", title: "Now with swing", text: "The same notes. The first of each pair is longer, the second one is shorter." },
      { do: "ask", title: "Straight or swing?", text: "Listen, then choose.", answers: ["Straight", "Swing"], right: 1, why: "Long and short, long and short.", play: { right: swung("C4&D4 E4&D4 C4&D4 E4q"), bpm: 100 } },
      { do: "say", title: "Think in threes", text: "Hold the first note for two parts of a triplet, and play the second one on the last part. Many players vary it a little." },
      { do: "beat", anyKey: true, speed: 1, music: { right: swung("C4q C4&C4 C4q C4&C4|C4&C4 C4&C4 C4h|C4q C4&C4 C4q C4&C4|C4&C4 C4&C4 C4h"), bpm: 70 }, view: "falling", title: "Only the rhythm", text: "On any one key. The short note comes late and leads into the next beat." },
      { do: "play", music: straight, view: "sheet", title: "Learn the notes", text: "Swing is usually written as plain eighths, with the word swing at the start. Play the keys first." },
      { do: "beat", music: swingTune, speed: 0.65, view: "falling", title: "And now it swings", text: "Long, short, long, short." },
    ],
  },
  {
    id: "blues", title: "12 bars of blues", about: "Three chords, and a left hand that rocks", minutes: 14,
    steps: [
      { do: "say", title: "The plan", text: "Blues often goes round in 12 bars: C7 for 4, F7 for 2, C7 for 2. Then G7, F7, and C7 for 2.", play: { left: twelve.map((name) => `${sevens[name as keyof typeof sevens].split(" ").map((one) => one.split("/")[0]).join("+")}w`).join("|"), bpm: 180 } },
      { do: "press", keys: "C3/5 G3/2", hand: "l", together: true, title: "Two keys at a time", text: "C and G, with fingers 5 and 2." },
      { do: "press", keys: "C3/5 A3/1", hand: "l", together: true, title: "Then the thumb", text: "Finger 5 stays on C. The thumb takes A." },
      { do: "play", music: { left: `${rock("C7")}|${rock("C7")}`, chords: "C7|C7" }, view: "sheet", title: "It rocks", text: "G, A, G, A, over the same C. The letter still says C7. This is a simpler way to play it. Let the forearm rock a little. If the arm gets tight, stop and let it hang." },
      { do: "play", music: { left: `${rock("F7")}|${rock("G7")}`, chords: "F7|G7" }, view: "sheet", title: "The same from F and from G", text: "The shape stays. Only the arm moves." },
      { do: "beat", music: blues, speed: 0.6, view: "sheet", title: "All 12 bars", text: "60% of full speed. Look ahead to the next chord letter." },
      { do: "play", music: bluesTune, hands: "r", view: "sheet", title: "A short tune for the right hand", text: "Two bars that repeat. Then an answer." },
      { do: "play", music: bluesTune, view: "sheet", title: "Both hands, without the beat", text: "The next note waits for you. Look at which keys go down together." },
      { do: "beat", music: bluesTune, speed: 0.5, view: "sheet", title: "Both hands with the beat", text: "50% of full speed. If it falls apart, play the left hand alone for a moment." },
      { do: "beat", music: bluesSwung, speed: 0.6, view: "falling", title: "Now let it swing", text: "The same keys. The first of each pair is long, the second one short. The left hand stays steady." },
    ],
  },
  {
    id: "blues-jam", title: "Your own blues", about: "6 notes that fit", minutes: 9,
    steps: [
      { do: "press", keys: "C4/1 Eb4/2 F4/3 Gb4/4 G4/1 Bb4/2 C5/3", hand: "r", title: "The blues scale", text: "C, E flat, F, G flat, G, and B flat. These notes fit over all three chords. After finger 4 on G flat, the thumb goes under to G." },
      { do: "echo", phrases: ["C4 Eb4 F4", "G4 F4 Eb4 C4", "C5 Bb4 G4"], lit: true, title: "Three small ideas", text: "Listen, then play it back. You can use them in a moment." },
      { do: "say", title: "Say something, then wait", text: "Play a few notes, and then leave a gap. A good solo has pauses, like talking." },
      { do: "jam", keys: "C4 Eb4 F4 Gb4 G4 Bb4 C5", music: { left: twelve.map(rockSwung).join("|"), chords: twelve.join("|"), bpm: 92 }, title: "12 bars for you", text: "OddKeys swings on the left. Start with only two or three notes, and end on C." },
      { do: "say", title: "Then with your own left hand", text: "Play the left hand alone until you don't have to think about it. Then add one note, and later a second one." },
    ],
  },
  {
    id: "another-key", title: "The same song in another key", about: "Higher or lower, to fit a voice", minutes: 11,
    steps: [
      { do: "say", title: "Why move a song?", text: "If a song is too high to sing, start it lower. All steps stay the same size. This is called transposing." },
      { do: "play", music: travel("C"), view: "sheet", title: "First in C", text: "Count the notes from C. The tune starts on 5, then 3, then 1. The chords are C and G." },
      { do: "ask", title: "Now from F", text: "The tune starts on number 5. In F, which key is that?", answers: ["B flat", "C", "D"], right: 1, why: "F, G, A, B flat, C. The fifth one is C." },
      { do: "play", music: travel("F"), help: "stuck", view: "sheet", title: "In F", text: "Thumb on F. The fingers do the same as before. The chords are F and C. Left little finger on F, thumb on middle C. For the C chord, fingers 5 and 3 go down one key." },
      { do: "ask", title: "And the chords in G?", text: "In C they were 1 and 5, C and G. What are they in G?", answers: ["G and C", "G and D", "G and E"], right: 1, why: "D is the fifth letter from G." },
      { do: "play", music: travel("G"), help: "stuck", view: "sheet", title: "In G", text: "Thumb on G. The left hand plays G and D." },
      { do: "press", keys: "A4/5 A4/5 F#4/3 D4/1 G4/4 G4/4 E4/2", hand: "r", dark: true, ask: "The tune in D. Think 5, 5, 3, 1, then 4, 4, 2.", title: "In D, without the page", text: "Thumb on D. Think in numbers: 5, 5, 3, 1, then 4, 4, 2." },
      { do: "beat", music: travel("G"), speed: 0.7, view: "sheet", title: "In G, with the beat", text: "70% of full speed." },
    ],
  },
  {
    id: "from-memory", title: "Playing without the page", about: "Small parts, and more than one way to remember", minutes: 9,
    steps: [
      { do: "say", title: "More than your fingers", text: "Fingers alone forget when you are nervous. So also know the letters, the chords, and how the tune sounds." },
      { do: "listen", music: { right: "G4q/5 E4/3 E4h|F4q/4 D4/2 D4h|C4q/1 E4/3 G4/5 G4|C4w/1", bpm: 100 }, view: "falling", title: "Listen first", text: "Two parts that are nearly alike. Then up, and home." },
      { do: "press", keys: "G4/5 E4/3 E4/3 F4/4 D4/2 D4/2", hand: "r", title: "The first half", text: "G, E, E. Then the same one letter lower: F, D, D." },
      { do: "press", keys: "C4/1 E4/3 G4/5 G4/5 C4/1", hand: "r", title: "The second half", text: "Up through the C chord, and home." },
      { do: "press", keys: "G4/5 E4/3 E4/3 F4/4 D4/2 D4/2 C4/1 E4/3 G4/5 G4/5 C4/1", hand: "r", dark: true, ask: "The whole tune, without letters. It starts on G.", title: "All of it, from memory", text: "Hear the next notes before you play them." },
      { do: "say", title: "Places to start again", text: "Learn to start at every new part, not only at the beginning. Then a slip costs you one bar, not the whole piece." },
      { do: "say", title: "Test it tomorrow", text: "Play it tomorrow before you look at the page. What is gone shows you what to learn again." },
    ],
  },
  {
    id: "calm", title: "Playing for somebody", about: "A calm start, and no stopping", minutes: 8,
    steps: [
      { do: "say", title: "Nerves are normal", text: "A racing heart doesn't mean that you can't play. Choose a piece that has been safe for weeks, not your newest one." },
      { do: "say", title: "Before the first note", text: "Sit down and let your shoulders drop. Breathe out slowly. Hear the first two bars in your head, at the speed you want." },
      { do: "ask", title: "You hit a wrong key. What now?", text: "Somebody is listening.", answers: ["Go back and fix it", "Keep going"], right: 1, why: "A wrong note is over at once. A stop is what people notice." },
      { do: "play", music: recital, view: "sheet", title: "A short piece to perform", text: "Get to know it first. Chords softer than the tune." },
      { do: "beat", music: recital, speed: 0.65, view: "sheet", title: "Now don't stop", text: "The beat goes on, whatever happens. If you get lost, come back in on the next 1." },
      { do: "say", title: "Make it real, in small steps", text: "Record yourself. Then play for one person you like. Each time it gets more familiar." },
    ],
  },
];

export const more: Unit = { id: "more", title: "More kinds of music", about: "New rhythms, richer chords, blues, and playing for others.", lessons };
