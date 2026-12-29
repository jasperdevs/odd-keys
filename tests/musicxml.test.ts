/** Sheet music from other programs: what is read, what is written, and what falls as notes instead. */
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { test } from "node:test";
import { scoreOf } from "../src/app/midifile.ts";
import { named } from "../src/app/score.ts";
import { fromXml, openSheet } from "../src/app/musicxml.ts";

const pitch = (name: string) => { const [, step, sign, octave] = /^([A-G])(#|b)?(\d)$/.exec(name)!; return `<pitch><step>${step}</step>${sign ? `<alter>${sign === "#" ? 1 : -1}</alter>` : ""}<octave>${octave}</octave></pitch>`; };
/** A note for the file. The division is 12 for a quarter. */
const note = (name: string, duration: number, more: { chord?: boolean; staff?: number; voice?: number; tie?: string; finger?: number; extra?: string } = {}) =>
  `<note>${more.chord ? "<chord/>" : ""}${name === "r" ? "<rest/>" : pitch(name)}<duration>${duration}</duration>${more.tie ? `<tie type="${more.tie}"/>` : ""}<voice>${more.voice ?? 1}</voice><staff>${more.staff ?? 1}</staff>${more.finger ? `<notations><technical><fingering>${more.finger}</fingering></technical></notations>` : ""}${more.extra ?? ""}</note>`;
const first = (time = [4, 4], fifths = 0) => `<attributes><divisions>12</divisions><key><fifths>${fifths}</fifths></key><time><beats>${time[0]}</beats><beat-type>${time[1]}</beat-type></time><staves>2</staves></attributes>`;
const file = (...bars: string[]) => `<?xml version="1.0"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0"><work><work-title>Tom &amp; Ann</work-title></work><identification><creator type="composer">Somebody</creator></identification><part-list/><part id="P1">${bars.map((bar, i) => `<measure number="${i + 1}">${bar}</measure>`).join("")}</part></score-partwise>`;
const back = (duration: number) => `<backup><duration>${duration}</duration></backup>`;

test("both hands, fingers, a key signature, and chord letters come from the file", () => {
  const saved = fromXml(file(
    first([4, 4], 1) + '<direction><sound tempo="92"/></direction><harmony><root><root-step>G</root-step></root><kind>major</kind></harmony>'
    + note("G4", 12, { finger: 1 }) + note("A4", 6) + note("B4", 6) + note("D5", 24, { finger: 5 }) + back(48) + note("G3", 48, { staff: 2, voice: 5, finger: 5 }) + note("B3", 48, { staff: 2, voice: 5, chord: true, finger: 3 }),
    note("F#4", 36) + note("r", 12) + back(48) + note("D3", 48, { staff: 2, voice: 5 }),
  ), "x");
  assert.equal(saved.title, "Tom & Ann");
  assert.equal(saved.page?.right, "G4q/1 A4e B4e D5h/5|F#4h. rq");
  assert.equal(saved.page?.left, "G3+B3w/53|D3w");
  const score = scoreOf(saved);
  assert.deepEqual([score.written, score.key, score.bpm, score.by, score.bars[0].chords[0]], [true, "G", 92, "Somebody", "G"]);
  assert.deepEqual(score.notes.map(({ midi, start, ticks }) => [start, ticks, midi]).sort((a, b) => a[0] - b[0] || a[2] - b[2]), saved.notes.map(([start, ticks, midi]) => [start, ticks, midi]));
});
test("repeats and their endings are played, and a tie makes one long note", () => {
  const line = (inside: string) => `<barline>${inside}</barline>`;
  const saved = fromXml(file(
    first() + note("C4", 48),
    line('<ending number="1" type="start"/>') + note("D4", 48) + line('<ending number="1" type="stop"/><repeat direction="backward"/>'),
    line('<ending number="2" type="start"/>') + note("E4", 48, { tie: "start" }) + line('<ending number="2" type="discontinue"/>'),
    note("E4", 24, { tie: "stop" }) + note("F4", 24),
  ), "x");
  assert.equal(saved.page?.order, "1 2 1 3 4");
  const score = scoreOf(saved);
  assert.deepEqual(score.notes.map(({ name, ticks }) => `${name} ${ticks}`), ["C4 192", "D4 192", "C4 192", "E4 288", "F4 96"]);
  assert.deepEqual(saved.notes.map(([, ticks]) => ticks), [192, 192, 192, 288, 96]);
});
test("in a chord, only one key can be tied, and an upbeat stays short", () => {
  const saved = fromXml(file(
    first([3, 4]) + note("G4", 12),
    note("C4", 36, { tie: "start" }) + note("E4", 36, { chord: true }),
    note("C4", 36, { tie: "stop" }) + note("E4", 36, { chord: true }),
  ), "x");
  assert.equal(saved.page?.right, "G4q|C4~+E4h.|C4+E4h.");
  const score = scoreOf(saved);
  assert.equal(score.pickup, true);
  assert.deepEqual(score.notes.map(({ name, ticks }) => `${name} ${ticks}`), ["G4 48", "C4 288", "E4 144", "E4 144"]);
});
test("two voices, triplets, and a rhythm that can't be written", () => {
  const two = fromXml(file(first() + note("E5", 48) + back(48) + note("C5", 24, { voice: 2 }) + note("D5", 24, { voice: 2 }), note("C5", 4) + note("D5", 4) + note("E5", 4) + note("C5", 36)), "x");
  assert.deepEqual(two.page?.right, ["E5w|C5t D5t E5t C5h.", "C5h D5h|R"]);
  const fast = fromXml(file(first() + note("C5", 1) + note("D5", 47)), "x");
  assert.equal(fast.page, undefined);
  assert.equal(scoreOf(fast).written, false);
  assert.equal(fast.notes.length, 2);
});
test("a packed file opens, and other files say what is wrong", async () => {
  const pack = (files: Record<string, string>) => {
    const parts: Buffer[] = [], list: Buffer[] = [];
    let at = 0;
    for (const [name, text] of Object.entries(files)) {
      const data = deflateRawSync(text), head = Buffer.alloc(30), entry = Buffer.alloc(46);
      head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(8, 8); head.writeUInt32LE(data.length, 18); head.writeUInt16LE(name.length, 26);
      entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt16LE(name.length, 28); entry.writeUInt32LE(at, 42);
      parts.push(head, Buffer.from(name), data); list.push(entry, Buffer.from(name));
      at += 30 + name.length + data.length;
    }
    const end = Buffer.alloc(22), middle = Buffer.concat(list);
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(middle.length, 12); end.writeUInt32LE(at, 16);
    const whole = Buffer.concat([...parts, middle, end]);
    return whole.buffer.slice(whole.byteOffset, whole.byteOffset + whole.length) as ArrayBuffer;
  };
  const saved = await openSheet(pack({ "META-INF/container.xml": '<container><rootfiles><rootfile full-path="a.xml"/></rootfiles></container>', "a.xml": file(first() + note("C4", 48)) }), "x");
  assert.equal(saved.page?.right, "C4w");
  const text = (words: string) => new TextEncoder().encode(words).buffer as ArrayBuffer;
  await assert.rejects(openSheet(text("Hello"), "x"), /not a sheet music file/);
  await assert.rejects(openSheet(text("<score-partwise><part>"), "x"), /ends too early/);
  await assert.rejects(openSheet(pack({ "b.txt": "Hello" }), "x"), /no sheet music/);
});

test("sheet music that changes its speed does so here, also after a repeat", () => {
  const speed = (bpm: number) => `<direction><sound tempo="${bpm}"/></direction>`, whole = note("C4", 48);
  const again = '<barline><repeat direction="backward"/></barline>';
  const saved = fromXml(file(first() + speed(100) + whole + again, note("D4", 24) + speed(50) + note("E4", 24)), "x");
  assert.deepEqual([saved.bpm, saved.pace, scoreOf(saved).pace], [100, [[0, 100], [480, 50]], [[0, 100], [480, 50]]]);
  const twice = fromXml(file(first() + speed(100) + whole, speed(50) + whole + again), "x");
  assert.deepEqual(twice.pace, [[0, 100], [192, 50], [384, 100], [576, 50]]);
});

test("the name of played bars has the lowest and the highest number on the page", () => {
  const again = '<barline><repeat direction="backward"/></barline>', whole = note("C4", 48);
  const score = scoreOf(fromXml(file(first() + whole, whole, whole + again, whole), "x"));
  assert.deepEqual(score.bars.length, 7);
  assert.deepEqual([named(score, 0, 3), named(score, 2, 3), named(score, 3, 3), named(score, 0, 6)], ["Bars 1 to 3", "Bars 1 to 3", "Bar 1", "Bars 1 to 4"]);
});
