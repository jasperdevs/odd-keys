/** Exercises that nobody else gets: they are written on the spot, from what goes wrong for you. */
import { mixUps, strongSpots, weakSpots, type Mind } from "./mind.ts";
import type { Lesson } from "../content/course.ts";
import type { Step } from "./steps.ts";
import { has as known } from "./compose.ts";
import { progress } from "./store.ts";
import { asLetters, notesTaught } from "./taught.ts";

const right = ["C4/1", "D4/2", "E4/3", "F4/4", "G4/5"];
const left = ["C3/5", "D3/4", "E3/3", "F3/2", "G3/1"];
const roll = (most: number) => Math.floor(Math.random() * most);

/** A tune on five keys that moves mostly in one way. It ends at home without a leap, because it is written from its end to its start. */
export function tune(keys: string[], away: number[], rhythm: string[][], count = 4): string {
  let at = 0;
  const bars: string[] = [];
  for (let bar = count - 1; bar >= 0; bar--) {
    const lengths = bar === count - 1 ? ["w"] : rhythm[(bar + roll(rhythm.length)) % rhythm.length];
    const words = [...lengths].reverse().map((length) => {
      const [name, finger] = keys[at].split("/");
      const ways = away.flatMap((far) => [at + far, at - far]).filter((next) => next >= 0 && next < keys.length);
      const word = `${name}${length}/${finger}`;
      at = ways.length ? ways[roll(ways.length)] : at;
      return word;
    });
    bars.unshift(words.reverse().join(" "));
  }
  return bars.join("|");
}
const quarters = [["q", "q", "q", "q"], ["q", "q", "h"], ["h", "q", "q"]];
const eighths = [["e", "e", "q", "e", "e", "q"], ["q", "e", "e", "h"], ["q", "e", "e", "q", "q"]];
const dots = [["q.", "e", "h"], ["q.", "e", "q", "q"]];
const pretty = (item: string) => item.slice(item.indexOf(":") + 1).replace("#", "♯").replace(/^([A-G])b/, "$1♭").replace(/\d$/, "");

/** One exercise for one weak spot, or null if there is none for it. */
export function drillFor(spot: string, has: (lesson: string) => boolean): Step | null {
  const [kind, hand] = spot.split(":");
  const isLeft = hand === "l";
  if (isLeft && !has("left-five")) return null;
  const keys = isLeft ? left : right;
  const side = isLeft ? "left" : "right";
  const view = has("read-skips") && (!isLeft || has("bass-lines")) ? "sheet" : "falling";
  const play = (title: string, text: string, music: string): Step => ({ do: "play", music: { [side]: music }, view, title, text, once: true } as Step);
  const beat = (title: string, text: string, music: string): Step => ({ do: "beat", music: { right: music, bpm: 70 }, speed: 0.8, exact: true, view: has("read-skips") ? "sheet" : "falling", title, text, once: true });
  switch (kind) {
    case "step": return play(`For you: steps, ${side} hand`, "You only move to the next key. Keep each finger resting on its own key.", tune(keys, [1], quarters));
    case "skip": return play(`For you: skips, ${side} hand`, "You leave out one key each time. Find the next key before you press.", tune(keys, [2], quarters));
    case "jump": return play(`For you: jumps, ${side} hand`, "Look at the next key before you move your hand.", tune(keys, [3, 4], quarters));
    case "outer": return play(`For you: fingers 4 and 5, ${side} hand`, "Don't press harder. Let your hand move along with these fingers.", tune(isLeft ? ["E3/3", "D3/4", "C3/5"] : ["E4/3", "F4/4", "G4/5"], [1, 2], quarters));
    case "hand": return play(`For you: the ${side} hand alone`, "This hand has missed more notes than the other one. Take your time.", tune(keys, [1, 2], quarters));
    case "short": return has("eighths") ? beat("For you: eighth notes", "Play two notes for every beat. Count 1 and 2 and.", tune(right, [1], eighths)) : null;
    case "dot": return has("dots") ? beat("For you: the dot", "Play a long note, then a short one. Count 1 and 2 and.", tune(right, [1], dots)) : null;
    case "black": return has("sharps-flats") ? { do: "letters", pool: "F# C# G# Bb Eb", count: 8, once: true, title: "For you: black keys", text: "A sharp is the next key to the right. A flat is the next key to the left." } : null;
    case "chord": return has("f-and-g") ? { do: "chords", pool: has("minor-chords") ? "C F G Am Dm Em" : "C F G", count: 8, title: "For you: chords", text: "You can press the keys of a chord in any order." } : null;
    case "both": {
      if (!has("together")) return null;
      const low = [["C3w/5", "G3w/1"], ["C3h/5 G3h/1", "G3h/1 C3h/5"]][has("saints") ? 1 : 0];
      return { do: "play", music: { right: tune(right, [1, 2], quarters), left: `${low[0]}|${low[1]}|${low[0]}|C3w/5` }, view: has("both-clefs") ? "sheet" : "falling", title: "For you: both hands", text: "When notes are right above each other, press them at the same moment.", once: true };
    }
    default: return null;
  }
}

/** The same exercise doesn't come at the end of every lesson. */
let lately: string[] = [];
/** What went wrong lately, as exercises. What you mix up comes first, because that is quickly fixed. */
export function tailored(most: number, lesson?: Lesson, mind: Mind = progress.mind, has: (id: string) => boolean = known): Step[] {
  if (mind.seen < 60) return [];
  const out: Step[] = [];
  const wanted = (step: Step) => { const title = "title" in step ? step.title : ""; return !lately.includes(title); };
  const pair = mixUps(mind).find(([one, other]) => one.split(":")[0] === other.split(":")[0] && one.slice(0, 5) !== "chord");
  if (pair) {
    const pool = pair.map((item) => item.slice(item.indexOf(":") + 1)).join(" ");
    const [one, other] = pair.map(pretty);
    const names = pool.split(" "), written = pair[0].startsWith("note:"), taught = notesTaught(has), read = written && names.every((name) => taught.has(name));
    const letters = written && !read ? asLetters(names, has) : names;
    if (read || letters) out.push(read
      ? { do: "notes", pool, count: 8, title: `For you: ${one} or ${other}?`, text: "You've mixed up these 2 lately. Look for the difference before you press." }
      : { do: "letters", pool: letters!.join(" "), count: 8, title: `For you: ${one} or ${other}?`, text: "You've mixed up these 2 lately. Look at the black keys beside them." });
  }
  for (const spot of weakSpots(mind)) {
    const drill = drillFor(spot, (id) => has(id) || id === lesson?.id);
    if (drill && wanted(drill) && !out.some((step) => step.do === drill.do && "pool" in step && "pool" in drill && step.pool === drill.pool)) out.push(drill);
  }
  const chosen = out.slice(0, most);
  if (mind === progress.mind) for (const step of chosen) if ("title" in step) lately = [step.title, ...lately].slice(0, 2);
  return chosen;
}

const names: Record<string, [weak: string, strong: string]> = {
  step: ["Steps, {}", "Steps, {}"], skip: ["Skips, {}", "Skips, {}"], jump: ["Jumps, {}", "Jumps, {}"], outer: ["Fingers 4 and 5, {}", ""], hand: ["The {}", ""], chord: ["Chords, {}", "Chords, {}"],
  both: ["Both hands at once", "Both hands at once"], black: ["Black keys", "Black keys"], short: ["Eighth notes", "Eighth notes"], dot: ["The dot", "The dot"],
};
const called = (spot: string, at: 0 | 1) => { const [kind, hand] = spot.split(":"); return (names[kind]?.[at] ?? "").replace("{}", hand === "l" ? "left hand" : "right hand"); };
/** What OddKeys found out about you, to read. */
export function noticed(mind: Mind = progress.mind, has: (id: string) => boolean = known): { weak: string[]; strong: string[] } {
  if (mind.seen < 60) return { weak: [], strong: [] };
  // Names that no lesson has shown yet would only confuse.
  const taught = notesTaught(has), clear = (pair: string[]) => { const names = pair.map((item) => item.slice(item.indexOf(":") + 1)); return !pair[0].startsWith("note:") || names.every((name) => taught.has(name)) || !!asLetters(names, has); };
  const pairs = mixUps(mind).filter(clear).slice(0, 2).map((pair) => `${pair.map(pretty).join(" and ")} get mixed up`);
  return { weak: [...pairs, ...weakSpots(mind).map((spot) => called(spot, 0))].filter(Boolean).slice(0, 3), strong: strongSpots(mind).map((spot) => called(spot, 1)).filter(Boolean).slice(0, 3) };
}
