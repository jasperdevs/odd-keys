/** OddKeys writes many small pieces, asks the model how each would go for you, and gives you the one that teaches most. */
import { chance, lookAt, mixUps, outlook, weakSpots, type Mind } from "./mind.ts";
import { read, type Score } from "./score.ts";
import { units } from "../content/course.ts";
import { progress } from "./store.ts";

export type Has = (lesson: string) => boolean;
/** Done, or skipped by somebody who had played before. */
export const has: Has = (id) => !!progress.lessons[id] || units.slice(0, progress.from).some((unit) => unit.lessons.some((one) => one.id === id));

type Chord = "I" | "IV" | "V";
interface Place { key: string; /** Five keys under five fingers. */ right: string[]; bass: Record<Chord, string>; full: Record<Chord, string>; names: Record<Chord, string>; needs: string }
/** In each place both hands stay where they are, so nobody has to reach or jump without having learned it. */
const places: Place[] = [
  { key: "C", needs: "hot-cross-buns", right: ["C4", "D4", "E4", "F4", "G4"], bass: { I: "C3/5", IV: "F3/2", V: "G3/1" }, full: { I: "C3+E3+G3/531", IV: "C3+F3+A3/521", V: "B2+D3+G3/531" }, names: { I: "C", IV: "F", V: "G" } },
  { key: "G", needs: "g-major", right: ["G4", "A4", "B4", "C5", "D5"], bass: { I: "G2/5", IV: "C3/2", V: "D3/1" }, full: { I: "G2+B2+D3/531", IV: "G2+C3+E3/521", V: "F#2+A2+D3/531" }, names: { I: "G", IV: "C", V: "D" } },
  { key: "F", needs: "f-major", right: ["F4", "G4", "A4", "Bb4", "C5"], bass: { I: "F3/5", IV: "Bb3/2", V: "C4/1" }, full: { I: "F3+A3+C4/531", IV: "F3+Bb3+D4/521", V: "E3+G3+C4/531" }, names: { I: "F", IV: "Bb", V: "C" } },
  { key: "Am", needs: "minor", right: ["A4", "B4", "C5", "D5", "E5"], bass: { I: "A2/5", IV: "D3/2", V: "E3/1" }, full: { I: "A2+C3+E3/531", IV: "A2+D3+F3/521", V: "G#2+B2+E3/531" }, names: { I: "Am", IV: "Dm", V: "E" } },
];
/** Which of the five keys belong to a chord. */
const inside: Record<Chord, number[]> = { I: [0, 2, 4], IV: [0, 3], V: [1, 4] };
const plans: Chord[][] = [
  ["I", "I", "V", "I"], ["I", "IV", "V", "I"], ["I", "V", "V", "I"], ["I", "IV", "I", "V", "I", "IV", "V", "I"], ["I", "I", "IV", "V", "I", "IV", "V", "I"], ["I", "V", "I", "V", "I", "IV", "V", "I"], ["I", "IV", "IV", "I", "V", "V", "V", "I"],
];
const size: Record<string, number> = { w: 192, "h.": 144, h: 96, "q.": 72, q: 48, e: 24 };
type Dice = () => number;
const pick = <T>(all: T[], dice: Dice): T => all[Math.floor(dice() * all.length)];

interface Taste { place: Place; three: boolean; long: boolean; left: "none" | "alone" | "bass" | "full" | "broken"; eighths: boolean; dots: boolean }
/** Only what you already learned. */
function tasteOf(can: Has, dice: Dice): Taste {
  // Somebody may start in the middle of the course, so every skill is checked and not only the latest.
  const both = can("left-five") && can("together");
  const lefts: Taste["left"][] = both && can("chord-patterns") && can("f-and-g") ? ["full", "broken", "bass"] : both && can("f-and-g") ? ["full", "bass"] : both ? ["bass", "none"] : can("left-five") ? ["alone", "none"] : ["none"];
  const open = places.filter((place) => place === places[0] || can(place.needs));
  const left = pick(lefts, dice);
  // The left hand alone was only learned from C3 to G3.
  return { place: left === "alone" ? places[0] : pick(open, dice), three: can("first-waltz") && dice() < 0.3, long: can("together") && dice() < 0.75, left, eighths: can("eighths") && dice() < 0.6, dots: can("dots") && can("eighths") && dice() < 0.4 };
}

/** One piece: a motif, its answer, and an end at home. */
export function compose(can: Has, dice: Dice = Math.random): Score {
  const { place, three, long, left, eighths, dots } = tasteOf(can, dice);
  const beats = three ? 3 : 4;
  const plan = pick(plans.filter((one) => one.length === (long ? 8 : 4)), dice);
  const quarter = () => (eighths && dice() < 0.35 ? ["e", "e"] : ["q"]);
  const motif = (): string[] => {
    const out: string[] = [];
    for (let left = beats; left > 0;) {
      if (dots && left >= 2 && dice() < 0.35) { out.push("q.", "e"); left -= 2; }
      else if (left >= 2 && dice() < 0.3) { out.push("h"); left -= 2; }
      else { out.push(...quarter()); left--; }
    }
    return out;
  };
  // Two rhythms are enough for one piece. Hearing them again is what makes it a tune.
  const rhythms = [motif(), motif()];
  const shapes = rhythms.map((rhythm) => rhythm.map(() => (dice() < 0.68 ? 1 : dice() < 0.75 ? 2 : 0) * (dice() < 0.5 ? 1 : -1)));
  let at = pick([0, 2, 4], dice);
  const bars = plan.map((chord, bar) => {
    const end = bar === plan.length - 1;
    const half = plan.length === 8 && bar === 3;
    const near = (goals: number[]) => goals.reduce((best, goal) => (Math.abs(goal - at) < Math.abs(best - at) ? goal : best));
    if (end) { at = 0; return [[at, three ? "h." : "w"]] as [number, string][]; }
    if (half) { at = near(inside[chord]); return [[at, three ? "h." : "w"]] as [number, string][]; }
    const which = bar % 2;
    let time = 0;
    return rhythms[which].map((length, i): [number, string] => {
      const strong = time % 96 === 0;
      let next = i || bar ? at + shapes[which][i] : at;
      if (next < 0 || next > 4) next = at - shapes[which][i];
      at = Math.min(4, Math.max(0, next));
      // On a strong beat the tune fits the chord. The last bar before the end leads home by a step.
      if (strong) at = near(inside[chord]);
      if (bar === plan.length - 2 && i === rhythms[which].length - 1) at = 1;
      time += size[length];
      return [at, length];
    });
  });
  const keys = left === "alone" ? ["C3/5", "D3/4", "E3/3", "F3/2", "G3/1"] : place.right.map((name, i) => `${name}/${i + 1}`);
  const tune = bars.map((bar) => bar.map(([key, length]) => { const [name, finger] = keys[key].split("/"); return `${name}${length}/${finger}`; }).join(" ")).join("|");
  const whole = three ? "h." : "w";
  const under = plan.map((chord, bar) => {
    if (left === "bass" || (left === "broken" && bar === plan.length - 1)) { const [name, finger] = place.bass[chord].split("/"); return `${name}${whole}/${finger}`; }
    const [names, fingers] = place.full[chord].split("/");
    if (left === "full") return `${names}${whole}/${fingers}`;
    const [low, middle, high] = names.split("+");
    return (three ? [0, 1, 2] : [0, 2, 1, 2]).map((i) => `${[low, middle, high][i]}q/${fingers[i]}`).join(" ");
  }).join("|");
  return read({
    id: "made", title: "Your piece", by: "Written for you by OddKeys", key: place.key, time: [beats, 4], bpm: three ? 96 : 88,
    ...(left === "alone" ? { left: tune } : { right: tune }), ...(left === "none" || left === "alone" ? {} : { left: under }),
    chords: left === "full" || left === "broken" ? plan.map((chord) => place.names[chord]).join("|") : undefined,
  });
}

/** How good a piece is for you now: hard enough to learn from, with much of what you need, and pleasant to play. */
export function worth(mind: Mind, score: Score): number {
  const all = lookAt(score.notes, { msPerTick: 60000 / (score.bpm * 0.7) / 48 });
  const spots = new Set(weakSpots(mind));
  const pairs = new Set(mixUps(mind).flat());
  const sure = outlook(mind, score.notes);
  const useful = all.filter(({ note, traits }) => pairs.has(`note:${note.name}`) || traits.some((one) => typeof one === "string" && spots.has(one)) || chance(mind, traits, `note:${note.name}`) < 0.7).length / all.length;
  const tune = score.notes.filter((note) => note.hand === (score.notes.some((one) => one.hand === "r") ? "r" : "l"));
  const same = tune.filter((note, i) => i > 1 && note.midi === tune[i - 1].midi && note.midi === tune[i - 2].midi).length / tune.length;
  const colors = new Set(tune.map((note) => note.midi)).size;
  // About 1 of 5 keys may go wrong. Less teaches little, more is no fun.
  return -2.5 * Math.abs(sure - 0.82) + 1.2 * Math.min(0.6, useful) - 2 * same + 0.12 * Math.min(4, colors);
}
export function bestOf(mind: Mind, can: Has, tries = 80, dice: Dice = Math.random): Score {
  return Array.from({ length: tries }, () => compose(can, dice)).map((score) => ({ score, worth: worth(mind, score) + dice() * 0.08 })).sort((a, b) => b.worth - a.worth)[0].score;
}
