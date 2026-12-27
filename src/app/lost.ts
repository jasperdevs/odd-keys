/** "I'm lost": the same thing said another way, shown, and in a smaller size. Then the exercise comes back with more help. */
import { slowestFor } from "./adapt.ts";
import { has } from "./compose.ts";
import { progress } from "./store.ts";
import { learning } from "./taught.ts";
import { cardOf, onBass, placeOf } from "./cards.ts";
import { handsOf, learn } from "./learn.ts";
import { letterOf, midiOf, nameOf, pretty, read, type Score } from "./score.ts";
import type { Music, Step } from "./steps.ts";

const words = (text: string) => text.trim().split(/\s+/);
const musicOf = (music: Music): Score => ("bars" in music ? music : read({ id: "lesson", title: "", by: "", bpm: music.bpm ?? 80, ...music }));

/** Where a key lies, told by the black keys around it. */
const beside = ["just left of a group of two black keys", "the left one of two black keys", "between the two black keys of a group", "the right one of two black keys", "just right of a group of two black keys", "just left of a group of three black keys", "the left one of three black keys", "between the first and the second of three black keys", "the middle one of three black keys", "between the second and the third of three black keys", "the right one of three black keys", "just right of a group of three black keys"];
const area = (midi: number) => { const group = Math.floor(midi / 12) - 5; return group === 0 ? "Look near the middle of the piano." : group === -1 ? "Look a little left of the middle." : group === 1 ? "Look a little right of the middle." : group < 0 ? "Look far to the left." : "Look far to the right."; };
export const whereIs = (midi: number, flat = false) => `${pretty(letterOf(midi, flat))} is ${beside[midi % 12]}.`;

const small = { once: true } as const;
/** A step slower, but never so slow that nobody can feel the beat any more. */
const slower = (score: Score, speed: number) => Math.max(slowestFor(score, speed, 50), Math.round((speed - 0.15) * 20) / 20);
/** What comes now instead of the step where you got lost. The last one is that step again, with more help if it isn't a check. "asked" is what was on the screen, "bar" where you were, counted from 0, and "speed" how fast it was. */
export function helpFor(step: Step, asked: string | null = null, bar = 0, speed = 0): Step[] {
  switch (step.do) {
    case "learn": return learn(step.music, step);
    case "say": {
      if (step.sheet) {
        const score = musicOf(step.sheet);
        return [{ do: "play", music: step.sheet, bars: [1, Math.min(2, score.bars.length)], help: "lit", names: true, view: "sheet", extra: true, title: "Play what you see", text: "The letters are there, and the keys light up. No hurry." }, step];
      }
      const keys = (step.light ?? []).map((one) => (typeof one === "string" ? midiOf(one.split("/")[0]) : typeof one === "number" ? one : one.midi)).slice(0, 5);
      const flat = (step.light ?? []).some((one) => typeof one === "string" && /^[A-G]b/.test(one));
      if (keys.length) return [{ do: "press", ...small, keys: keys.map((midi) => nameOf(midi, flat)).join(" "), title: "Touch them first", text: "Press the keys that light up, one after the other." }, step];
      return [{ do: "say", title: "Only something to read", text: "You can't get this one wrong. Read it once more in your own time, then press any key." }, step];
    }
    case "press": {
      const all = words(step.keys), flat = /[A-G]b/.test(step.keys);
      // The same key can come twice with another finger, so the finger counts, too.
      const at = Math.max(0, all.includes(asked ?? "") ? all.indexOf(asked!) : all.findIndex((one) => one.split("/")[0] === asked?.split("/")[0]));
      const [name, finger] = all[at].split("/"), midi = midiOf(name), named = !/[#b]/.test(name) || !learning() || has("by-touch") || !!progress.open["by-touch"];
      const near = all.slice(Math.max(0, at - 1), Math.max(0, at - 1) + 3).join(" ");
      return [
        { do: "say", title: named ? `Here is ${pretty(letterOf(midi, flat))}` : "Here it is", text: `${named ? whereIs(midi, flat) : `It is ${beside[midi % 12]}.`} ${area(midi)}${finger ? ` Use finger ${finger}. The thumb is 1.` : ""}`, light: [{ midi, finger: finger ? Number(finger) : undefined, hand: step.hand }] },
        { do: "press", ...small, keys: step.together ? step.keys : near, hand: step.hand, title: step.together ? "One key at a time" : "Only these", text: step.together ? "First one after the other. Leave each one down when you can." : "The keys light up. Take your time." },
        { ...step, dark: false },
      ];
    }
    case "find": {
      const midi = step.letter ? midiOf(`${step.letter}4`) : 0;
      return [{ do: "say", title: step.group ? `A group of ${step.group}` : `Here is ${step.letter}`, text: step.group ? `These ${step.group} black keys stand together. On both sides there is a wider gap.` : `${whereIs(midi)} The same picture comes back all over the piano.`, light: step.group ? (step.group === 2 ? [61, 63] : [66, 68, 70]) : [midi] }, { ...step, help: true }];
    }
    case "ends": return [{ do: "say", title: step.end === "low" ? "Go to the very left" : "Go to the very right", text: "It is the last key that your piano has on that side. If yours has fewer keys, press its last one twice." }, step];
    case "letters": {
      const letter = asked ?? words(step.pool)[0], midi = midiOf(`${letter}4`), flat = letter.includes("b");
      return [
        { do: "say", title: `Here is ${pretty(`${letter}4`)}`, text: `${whereIs(midi, flat)} Any ${pretty(`${letter}4`)} on the piano is right.`, light: [midi] },
        ...(letter.length === 1 ? [{ do: "find", ...small, letter, count: 3, help: true, title: "Find a few", text: "They light up." } as Step] : []),
        step.check ? step : { ...step, help: true },
      ];
    }
    case "notes": {
      const pool = words(step.pool), name = asked && midiOf(asked) ? asked : pool[0], midi = midiOf(name);
      const low = onBass(name, step), hand = low ? "left" : "right";
      const where = placeOf(name, step);
      const row = [...pool].sort((a, b) => midiOf(a) - midiOf(b)), at = row.indexOf(name);
      // The one beside it, if both stand on the same staff.
      const other = [row[at - 1], row[at + 1]].find((one) => one && onBass(one, step) === low);
      return [
        { do: "say", title: `This note is ${pretty(name)}`, text: `${where ? `It sits ${where}. ` : ""}${whereIs(midi, name.includes("b"))} ${area(midi)}`, sheet: { [hand]: `${name}w` }, plain: true, names: true, light: [midi] },
        ...(other ? [{ do: "play", music: { [hand]: `${name}q ${other} ${name} ${other}` }, help: "lit", names: true, view: "sheet", extra: true, title: "It and its neighbor", text: "Look at how high each one stands." } as Step] : []),
        { do: "notes", ...small, pool: other ? `${name} ${other}` : name, count: other ? 4 : 2, key: step.key, title: other ? "Only these two" : "Once more", text: "Look where it sits, then press." },
        step,
      ];
    }
    case "sort": return [...step.answers.map((title, i): Step => {
      let card = cardOf(step.kind);
      for (let tries = 0; card.right !== i && tries < 400; tries++) card = cardOf(step.kind);
      return { do: "say", title, text: card.why, sheet: card.sheet, plain: true };
    }), step];
    case "lines": {
      const pool = words(step.pool), hand = step.hand === "l" ? "left" : "right";
      return [
        { do: "say", title: "One note at a time", text: "Find only the first note. For each next one ask: up, down, or the same? From a line to the space beside it is the next key.", sheet: { [hand]: `${pool[0]}q ${pool[1]} ${pool[Math.min(2, pool.length - 1)]} ${pool[1]}` }, plain: true, names: true },
        { do: "lines", ...small, pool: step.pool, moves: "steps", hand: step.hand, count: 1, names: "first", title: "One easy line", text: "The first letter is there." },
        step,
      ];
    }
    case "chords": {
      const name = asked ?? words(step.pool)[0], shape = step.shapes?.[name];
      const keys = shape ?? rootShape(name);
      return [
        { do: "press", ...small, keys, hand: shape ? "l" : undefined, title: `${name.replace(/^([A-G])b/, "$1♭").replace("#", "♯")}, key by key`, text: "These keys belong to it. Press them one after the other." },
        { do: "press", ...small, keys, hand: shape ? "l" : undefined, together: true, title: "Now all at once", text: "Let the whole hand sink in together." },
        step.check ? step : { ...step, help: true },
      ];
    }
    case "echo": return [
      { do: "say", title: "It is a search", text: "Nobody hears it right away. Press any key and compare. If the sound you want is higher, go right. If it is lower, go left." },
      { do: "echo", ...small, phrases: [step.phrases[0]], lit: true, title: "Only one, with lights", text: "Watch the keys while it plays." },
      { ...step, lit: true },
    ];
    case "ask": return [{ do: "say", title: step.answers[step.right], text: `That is the answer. ${step.why}`, sheet: step.sheet, play: step.play }, step];
    case "listen": return [{ do: "say", title: "Just listen", text: "There is nothing to play yet. Follow the tune with your ears, and watch the keys if you like." }, step];
    case "play": case "beat": return forMusic(step, bar, speed);
    case "fix": return [{ do: "play", music: step.music, hands: step.hands, bars: step.bars, help: "lit", names: true, view: step.view, extra: true, title: "Without the beat", text: "The keys light up. It waits for you." }, { ...step, speed: slower(musicOf(step.music), step.speed) }];
    case "jam": return [{ do: "say", title: "Nothing is wrong here", text: "Press one of the marked keys and let it sound. Then try another one. Three slow notes are already a tune." }, step];
    case "force": return [{ do: "say", title: "It is about speed", text: "A key that goes down slowly sounds soft. A key that goes down quickly sounds loud. Pressing harder at the bottom changes nothing." }, { ...step, ...small, pattern: words(step.pattern).slice(0, 2).join(" "), title: "Only two" }, step];
    case "touch": return [
      { do: "say", title: step.how === "joined" ? "Like two feet" : "Like a hot plate", text: step.how === "joined" ? "Press the next key first. Only then does the old one come up. For a tiny moment both are down." : "The key goes down and comes right back up. The finger stays close to it." },
      { ...step, ...small, keys: words(step.keys).slice(0, 2).join(" "), title: "Only two keys" }, step,
    ];
    case "pedal": return [
      { do: "say", title: "First the keys, then the foot", text: "Press the keys. While they are down, press the right pedal. Now lift your hands, and it still sounds." },
      { ...step, ...small, chords: step.chords.slice(0, 1), title: "Only the first one" }, step,
    ];
  }
}
/** The plain form of a chord, from its lowest note up. */
function rootShape(name: string): string {
  const [, root, kind] = /^([A-G][#b]?)(.*)$/.exec(name)!;
  const low = midiOf(`${root}3`), flat = /b/.test(root) || /^(F|C7|Cm|Gm|Dm|Fm)/.test(name);
  return ({ "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], dim: [0, 3, 6] }[kind] ?? [0, 4, 7]).map((up) => nameOf(low + up, flat)).join(" ");
}

/** For music: hear the bar, one hand, both, and then on from there. */
function forMusic(step: Extract<Step, { do: "play" | "beat" }>, bar: number, speed: number): Step[] {
  const score = musicOf(step.music), hands = step.hands ?? handsOf(score);
  const from = step.bars?.[0] ?? 1, to = step.bars?.[1] ?? score.bars.length;
  const here = Math.min(to, Math.max(from, bar + 1));
  const has = (hand: "r" | "l", [a, b]: [number, number]) => score.notes.some((note) => note.hand === hand && note.bar >= a - 1 && note.bar <= b - 1);
  const look = { music: step.music, view: step.view, help: "lit", names: true, extra: true } as const;
  if (step.do === "beat" && step.anyKey) return [{ do: "say", title: "One key is enough", text: "Choose any key and stay on it. Press it once for each note, together with the click. Say the count out loud." }, { do: "listen", music: step.music, bars: step.bars, view: step.view, title: "Hear it first", text: "Tap along on your knee." }, step];
  const bars: [number, number] = step.do === "beat" ? [here, Math.min(to, here + 1)] : [here, here];
  const split = hands === "b" && has("r", bars) && has("l", bars);
  const out: Step[] = [
    { do: "listen", music: step.music, hands, bars, speed: 0.6, view: step.view, title: "Only this little bit", text: "Listen, and watch which keys light up." },
    ...(split ? [{ do: "play", ...look, hands: "r", bars, title: "The right hand", text: "The letters are there, and the keys light up." }, { do: "play", ...look, hands: "l", bars, title: "The left hand", text: "The same bit, now the other hand." }] as Step[] : []),
    { do: "play", ...look, hands, bars, title: split ? "Both together" : "Now you", text: split ? "Notes above each other go down together." : "The letters are there, and the keys light up." },
  ];
  if (step.do === "play") return [...out, { ...step, bars: [here, to], help: "stuck", extra: true, text: "On from here. The next note waits for you." }];
  const before = speed || (step.speed ?? 0.7), now = slower(score, before);
  return [...out, { ...step, exact: true, speed: now, text: `${now < before ? "Slower now. " : ""}If you miss a note, go on.` }];
}
