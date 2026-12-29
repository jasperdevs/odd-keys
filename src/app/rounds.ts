/** Doing something once is not learning it. So most exercises come back right away, with less help each time,
    until they went well more than once. The numbers are a teacher's judgment: research supports getting it right several times
    without help, and again on later days, but it doesn't name a number. */
import { effort } from "./effort.ts";
import { onBass } from "./cards.ts";
import { midiOf, pretty } from "./score.ts";
import type { Step } from "./steps.ts";

/** Which time this is, and how often in a row it went well. */
export interface Round { at: number; clean: number; /** It was from memory from the start. */ dark?: boolean }

const same = (a: Step, b: Step | undefined): boolean => {
  if (!b || a.do !== b.do) return false;
  if (a.do === "find" && b.do === "find") return a.letter === b.letter && a.group === b.group;
  if (a.do === "play" && b.do === "play") return a.music === b.music && a.hands === b.hands && String(a.bars) === String(b.bars);
  return false;
};
export const barsOf = (step: Extract<Step, { do: "play" | "beat" }>) => (step.bars ? step.bars[1] - step.bars[0] + 1 : "bars" in step.music ? step.music.bars.length : [step.music.right ?? step.music.left ?? ""].flat()[0].split("|").length);

/** The same exercise once more, or null if it is time for the next one. "after" is what the lesson brings next: often that is already the round with less help. */
export function nextRound(step: Step, clean: boolean, after?: Step, chance = 0.7): Step | null {
  const before: Round = "round" in step && step.round ? step.round : { at: 0, clean: 0 };
  const round: Round = { at: before.at + 1, clean: clean ? before.clean + 1 : 0, dark: before.at ? before.dark : step.do === "press" && !!step.dark };
  const until = (times: number, well: number, most: number) => (round.at >= times && round.clean >= well) || round.at >= most;
  // What you clearly can do doesn't need as many rounds, and what is hard for you gets one more.
  const sure = clean && chance > 0.92;
  const hard = chance < 0.55 ? 1 : 0;
  // Whoever wants to learn it thoroughly gets one round more of everything, and whoever has little time one less.
  const { more } = effort();
  // What comes after a check is decided at the end of the lesson.
  if ("check" in step && step.check) return null;
  if ("once" in step && step.once) return clean || round.at >= 2 ? null : { ...step, round, text: "Do it one more time." } as Step;
  switch (step.do) {
    case "press": {
      if (round.dark ? until(2 + Math.max(0, more), 1 + Math.max(0, more), 3 + Math.max(0, more)) : until(Math.max(2, (sure ? 2 : 3) + more), Math.max(1, (sure ? 1 : 2) + more), 5 + hard + more)) return null;
      const keys = step.keys.trim().split(/\s+/).map((key) => key.split("/"));
      // Where another finger takes over the same key, that is the exercise. So the fingers stay written there.
      const takes = keys.map(([name, finger], i) => [keys[i - 1], keys[i + 1]].some((one) => one && one[0] === name && one[1] !== finger));
      const letters = keys.map(([name, finger], i) => `${pretty(name)}${takes[i] && finger ? ` ${finger}` : ""}`);
      const hint = takes.includes(true) && step.heed ? `${step.heed} ` : "";
      const left = step.hand === "l" && !/left hand/i.test(step.ask ?? "") ? "Left hand. " : "";
      const what = step.ask ? `${left}${step.ask} ` : letters.length > 1 ? `${left}${letters.join(", ")}. ` : left;
      return { ...step, round, dark: true, text: `${what}${hint}${round.at === 1 ? (round.dark ? "Play it again." : "Play it again. This time the lights wait a little.") : "One more time, from memory."}` };
    }
    case "find":
      if (same(step, after) && clean) return null;
      if (step.help) return { ...step, round, help: false, count: Math.min(step.count, 4), title: step.count > 4 ? step.title.replace(/\ball \d+ of them/i, "any 4 of them").replace(/\b\d+\b/, "4") : step.title, text: "Now find them without the lights." };
      return until(1, 1, 3) ? null : { ...step, round, text: "Try it one more time." };
    case "echo":
      // The lights only go when it went well with them.
      if (step.lit && !clean && round.at < 3) return { ...step, round, text: "Play the same notes again, and watch the lights." };
      return until(2, 1, 4) ? null : { ...step, round, lit: false, text: "Play the same notes again, this time only by ear." };
    case "play": {
      if (step.extra || (same(step, after) && clean)) return null;
      if (barsOf(step) > 8 ? until(1 + Math.max(0, more), 1 + Math.max(0, more), 2 + Math.max(0, more)) : sure && step.help !== "lit" ? until(1, 1, 4) : until(Math.max(step.help === "lit" ? 2 : 1, 2 + more), 2 + more, 4 + hard + more)) return null;
      const less = step.help === "lit" ? "stuck" : "lost";
      return { ...step, round, help: clean ? less : step.help === "lit" ? "lit" : "stuck", text: clean ? "Good. Play it again, with less help." : "Play it again. Look at the next note before you move." };
    }
    case "touch": case "force": return until(2, 1, 3) ? null : { ...step, round, text: "Do it one more time." };
    case "pedal": return until(2, 1, 2) ? null : { ...step, round, text: "Play it one more time, all the way through." };
    default: return null;
  }
}

/** What has to go well with the beat: usually twice, and long pieces once. */
export const runsNeeded = (step: Extract<Step, { do: "beat" }>) => Math.max(1, effort().runs - (barsOf(step) > 16 ? 1 : 0));

/** The end of a lesson: do you know it now? What was new, once more and without help. The lesson only counts when this goes well. */
export function recap(steps: Step[], known: string[]): Step[] {
  if (steps.length < 3) return [];
  const out: Step[] = [];
  const look = { once: true, check: 1, title: "Do you know it?" };
  const last = <K extends Step["do"]>(...kinds: K[]) => [...steps].reverse().find((step): step is Extract<Step, { do: K }> => (kinds as string[]).includes(step.do));
  const keys = [...steps].reverse().find((step): step is Extract<Step, { do: "press" }> => step.do === "press" && !step.together && new Set(step.keys.trim().split(/\s+/)).size >= 3);
  if (keys) out.push({ ...keys, dark: true, ...look, text: keys.ask ?? `${keys.hand === "l" ? "Left hand. " : ""}${keys.keys.trim().split(/\s+/).map((key) => pretty(key.split("/")[0])).join(", ")}. From memory.` });
  const cards = last("notes", "letters", "chords");
  if (cards) {
    const pool = cards.pool.trim().split(/\s+/);
    // Something from earlier comes along, so that it isn't always the same row.
    // Only from the clef that this lesson is about, or it would turn into another exercise.
    const bass = cards.do === "notes" && (cards.key === "bass" || pool.every((name) => midiOf(name) < 60)), treble = cards.do === "notes" && !bass && pool.every((name) => midiOf(name) >= 60);
    const old = cards.do === "notes" ? known.filter((name) => !pool.includes(name) && (bass ? midiOf(name) < 60 : !treble || midiOf(name) >= 60)).slice(0, 2) : [];
    out.push({ ...cards, pool: [...pool, ...old].join(" "), count: (pool.length + old.length) * 2, help: false, ...look, text: "They're all mixed now, and you get no help." } as Step);
  }
  const lines = last("lines");
  if (lines) out.push({ ...lines, count: 3, ...look, text: lines.names ? "Play three new lines. You see the letter of the first note." : "Play three new lines, without letters." });
  const sorted = last("sort");
  if (sorted && !lines && !cards) out.push({ ...sorted, count: 6, ...look, text: "Answer a few more, all mixed." });
  return out;
}

const tries = 3;
/** After a check that didn't go well: first only what was missed, with help, and then the check again. An empty list means that more of the same won't help today. */
export function repair(step: Step, missed: string[]): Step[] {
  if (!("check" in step) || !step.check || step.check >= tries) return [];
  const again = { ...step, check: step.check + 1, text: step.do === "press" && step.ask ? step.ask : "Now try the check again." } as Step;
  const gaps = [...new Set(missed)].slice(0, 3);
  // What went well doesn't have to be shown again. What was missed comes back, mixed with two others.
  const mixed = (pool: string[]) => { const few = pool.length > 5 && gaps.length ? [...gaps, ...pool.filter((name) => !gaps.includes(name)).slice(0, 2)] : pool; return { ...again, pool: few.join(" "), count: few.length * 2 } as Step; };
  const look = { once: true, title: "First, what was hard", text: "You get help this time." };
  switch (step.do) {
    case "notes": {
      const pool = step.pool.trim().split(/\s+/).sort((a, b) => midiOf(a) - midiOf(b));
      // Each one beside its neighbor, because the difference is what helps you find it.
      const bars = gaps.map((name) => { const at = pool.indexOf(name); const other = pool[at ? at - 1 : 1] ?? name; return `${name}q ${other} ${name} ${name}`; });
      const left = onBass(gaps[0] ?? "C4", step);
      // Notes on two staffs don't fit in one line.
      const both = gaps.some((name) => onBass(name, step) !== left);
      return [...(bars.length && !both ? [{ do: "play", music: { [left ? "left" : "right"]: bars.join("|") }, help: "lit", names: true, view: "sheet", ...look, text: "You see the letters, and the keys light up." } as Step] : []), mixed(pool)];
    }
    case "letters": case "chords": return [...(gaps.length ? [{ ...step, check: undefined, pool: gaps.join(" "), count: gaps.length * 2, help: true, ...look } as Step] : []), mixed(step.pool.trim().split(/\s+/))];
    case "press": return [{ ...step, check: undefined, dark: false, ...look, text: "The keys light up this time." }, again];
    case "lines": return [{ ...step, check: undefined, names: "first", count: 2, ...look, text: "You see the letter of the first note." }, again];
    default: return [again];
  }
}
