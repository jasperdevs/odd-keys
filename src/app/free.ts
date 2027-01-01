/** Free play: nothing is asked, nothing is counted. It names what you play, keeps the beat if you like, and remembers it. */
import { now } from "./clock.ts";
import { el } from "./dom.ts";
import { input } from "./input.ts";
import { letterOf, midiOf, pretty } from "./score.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { playedToday, saveSettings, settings } from "./store.ts";
import { type RoomName, rooms } from "./rooms.ts";
import { kinds, type SoundName } from "./voices.ts";

const shapes: [name: string, steps: number[]][] = [
  ["major", [0, 4, 7]], ["minor", [0, 3, 7]], ["7", [0, 4, 7, 10]], ["maj7", [0, 4, 7, 11]], ["m7", [0, 3, 7, 10]],
  ["dim", [0, 3, 6]], ["aug", [0, 4, 8]], ["sus4", [0, 5, 7]], ["sus2", [0, 2, 7]], ["m7b5", [0, 3, 6, 10]], ["dim7", [0, 3, 6, 9]],
  ["7", [0, 4, 10]], ["maj7", [0, 4, 11]], ["m7", [0, 3, 10]],
];
/** What these keys are together, or nothing if it has no short name. The lowest key decides when two names fit. */
export function chordName(keys: number[]): string {
  const low = Math.min(...keys) % 12;
  const letters = [...new Set(keys.map((midi) => midi % 12))];
  if (letters.length < 3) return "";
  for (const root of [low, ...letters.filter((one) => one !== low)]) for (const [name, steps] of shapes) {
    if (steps.length !== letters.length || !steps.every((step) => letters.includes((root + step) % 12))) continue;
    const flat = [1, 3, 8, 10].includes(root);
    return `${pretty(letterOf(root, flat))}${name.length > 4 ? " " : ""}${name.replace("m7b5", "m7♭5")}`;
  }
  return "";
}

const low = (chord: string) => chord.split(" ").map(midiOf);
/** What plays along. Each beat has its keys. */
const bands: Record<string, { title: string; bpm: number; beats: number; bars: string[][] }> = {
  none: { title: "Nothing", bpm: 80, beats: 4, bars: [] },
  click: { title: "Only a click", bpm: 80, beats: 4, bars: [] },
  calm: { title: "Four calm chords", bpm: 72, beats: 4, bars: [["C3", "G3 C4", "E4", "G3 C4"], ["G2", "D3 G3", "B3", "D3 G3"], ["A2", "E3 A3", "C4", "E3 A3"], ["F2", "C3 F3", "A3", "C3 F3"]] },
  waltz: { title: "A waltz", bpm: 108, beats: 3, bars: [["C3", "E3 G3", "E3 G3"], ["C3", "E3 G3", "E3 G3"], ["G2", "D3 F3", "D3 F3"], ["C3", "E3 G3", "E3 G3"]] },
  black: { title: "For black keys only", bpm: 76, beats: 4, bars: [["F#2", "C#3 F#3", "A#3", "C#3 F#3"], ["D#3", "F#3 A#3", "D#4", "F#3 A#3"]] },
};

interface Played { midi: number; velocity: number; at: number; until: number }

export async function free(scope: Scope): Promise<void> {
  playedToday();
  stage.clear();
  stage.say("Free play", "Play anything you like. OddKeys doesn't check it.", "Play anything.");
  // Here the lowest key is only a key.
  stage.menuKey(false);
  let kept: Played[] = [];
  const open = new Map<number, Played>();
  let playing: Scope | null = null;
  let band = "none";
  let from = 0;
  let next = 0;
  let bpm = 80;
  let steady: HTMLElement;

  const pick = (label: string, control: HTMLElement) => el("label", { class: "pick" }, el("span", {}, label), control);
  const choose = (all: [string, string][], now: string, done: (value: string) => void) => el("select", { onchange: (event: Event) => { const from = event.target as HTMLSelectElement; done(from.value); from.blur(); } }, ...all.map(([value, title]) => el("option", { value, selected: value === now }, title)));
  const speed = el("input", { type: "range", min: 40, max: 160, step: 2, value: bpm, "aria-label": "Speed", oninput: () => { bpm = Number(speed.value); restart(); }, onchange: () => speed.blur() }) as HTMLInputElement;
  const again = el("button", { type: "button", class: "button main", disabled: true, onclick: () => { again.blur(); if (playing) playing.end(); else void replay(); } }, "Hear it back") as HTMLButtonElement;
  const restart = () => { from = now() + 250; next = 0; };
  stage.show("own", el("div", { class: "free" },
    pick("Sound", choose(Object.entries(kinds).map(([value, { title }]) => [value, title]), settings.sound, (value) => { settings.sound = value as SoundName; saveSettings(); sound.quiet(); sound.choose(); })),
    pick("Room", choose(Object.entries(rooms).map(([value, { title }]) => [value, title]), settings.room, (value) => { settings.room = value as RoomName; saveSettings(); sound.choose(); })),
    pick("Plays along", choose(Object.entries(bands).map(([value, { title }]) => [value, title]), band, (value) => { band = value; bpm = bands[value].bpm; speed.value = String(bpm); steady.hidden = value === "none"; sound.quiet(); restart(); })),
    (() => { const one = pick("Speed", speed); one.hidden = true; steady = one; return one; })(),
    again));

  const name = () => {
    const keys = [...input.held.keys()].sort((a, b) => a - b);
    if (!keys.length) return;
    const chord = chordName(keys);
    stage.title.textContent = chord || [...new Set(keys.map((midi) => pretty(letterOf(midi))))].slice(0, 6).join(" ");
    stage.tell(chord ? keys.map((midi) => pretty(letterOf(midi))).join(" ") : "");
  };
  scope.onDown(({ midi, velocity }) => {
    playing?.end();
    const one = { midi, velocity, at: now(), until: 0 };
    // After a long break something new begins. More than 10 minutes nobody wants to hear back.
    if (kept.length && one.at - Math.max(...kept.slice(-12).map((note) => note.until || note.at)) > 8000) kept = [];
    kept = kept.filter((note) => note.at > one.at - 600_000);
    kept.push(one);
    open.set(midi, one);
    again.disabled = false;
    stage.mark(midi, true);
    name();
  });
  scope.onUp(({ midi }) => { const one = open.get(midi); if (one) one.until = now(); open.delete(midi); });

  async function replay() {
    const notes = kept.map((note) => ({ ...note, until: note.until || now() })).sort((a, b) => a.at - b.at);
    if (!notes.length) return;
    sound.quiet();
    const life = playing = scope.child();
    again.textContent = "Stop";
    const start = now() + 200 - notes[0].at;
    const end = Math.max(...notes.map((note) => note.until));
    let at = 0;
    life.atEnd(() => { playing = null; again.textContent = "Hear it back"; stage.light([]); sound.quiet(); });
    try {
      await life.promise<void>((done) => life.frames((time) => {
        for (; at < notes.length && notes[at].at + start - time < 120; at++) sound.note(notes[at].midi, Math.max(90, notes[at].until - notes[at].at), notes[at].velocity, Math.max(0, notes[at].at + start - time));
        stage.light(notes.filter((note) => note.at + start <= time && note.until + start > time).map((note) => note.midi));
        if (time > end + start + 300) done();
      }));
    } catch { /* stopped */ } finally { life.end(); }
  }

  await scope.promise<never>(() => scope.frames((time) => {
    const { bars, beats } = bands[band];
    if (band === "none") return;
    const long = 60000 / bpm;
    // After another window was in front, it goes on from now and doesn't catch up.
    if (time - from - next * long > long) { from = time; next = 0; }
    for (; from + next * long - time < 120; next++) {
      const wait = Math.max(0, from + next * long - time);
      if (!bars.length) { sound.click(next % beats === 0, wait); continue; }
      const keys = low(bars[Math.floor(next / beats) % bars.length][next % beats]);
      for (const midi of keys) sound.note(midi, next % beats ? long * 0.9 : long * (beats - 0.2), next % beats ? 0.26 : 0.36, wait);
    }
  }));
}
