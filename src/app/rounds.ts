/** Doing something once is not learning it. So most exercises come back right away, with less help each time,
    until they went well more than once. The numbers are a teacher's judgment: research supports getting it right several times
    without help, and again on later days, but it doesn't name a number. */
import { letterOf, midiOf, pretty } from "./score.ts";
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
  if ("once" in step && step.once) return clean || round.at >= 2 ? null : { ...step, round, text: "Once more." } as Step;
  switch (step.do) {
    case "press": {
      if (round.dark ? until(2, 1, 3) : until(sure ? 2 : 3, sure ? 1 : 2, 5 + hard)) return null;
      const flat = /[A-G]b/.test(step.keys);
      const letters = step.keys.trim().split(/\s+/).map((key) => pretty(letterOf(midiOf(key.split("/")[0]), flat)));
      const what = letters.length > 1 ? `${letters.join(", ")}. ` : "";
      return { ...step, round, dark: true, text: `${what}${round.at === 1 ? "Again, and the lights wait a little." : "Once more, from memory."}` };
    }
    case "find":
      if (same(step, after) && clean) return null;
      if (step.help) return { ...step, round, help: false, count: Math.min(step.count, 4), text: "Now without the lights." };
      return until(1, 1, 3) ? null : { ...step, round, text: "Once more, without a wrong key." };
    case "echo":
      // The lights only go when it went well with them.
      if (step.lit && !clean && round.at < 3) return { ...step, round, text: "The same ones again. Watch the lights." };
      return until(2, 1, 4) ? null : { ...step, round, lit: false, text: "The same ones again, only by ear." };
    case "play": {
      if (step.extra || (same(step, after) && clean)) return null;
      if (barsOf(step) > 8 ? until(1, 1, 2) : sure && step.help !== "lit" ? until(1, 1, 4) : until(2, 2, 4 + hard)) return null;
      const less = step.help === "lit" ? "stuck" : "lost";
      return { ...step, round, help: clean ? less : step.help === "lit" ? "lit" : "stuck", text: clean ? "Good. Once more, with less help." : "Once more, a little slower." };
    }
    case "touch": case "force": return until(2, 1, 3) ? null : { ...step, round, text: "Once more." };
    case "pedal": return until(2, 1, 2) ? null : { ...step, round, text: "Once more, all the way through." };
    default: return null;
  }
}

/** What has to go well with the beat: twice in a row, long pieces once. */
export const runsNeeded = (step: Extract<Step, { do: "beat" }>) => (barsOf(step) > 16 ? 1 : 2);

/** The end of a lesson: what was new, once more and without help. */
export function recap(steps: Step[], known: string[]): Step[] {
  if (steps.length < 3) return [];
  const out: Step[] = [];
  const last = <K extends Step["do"]>(...kinds: K[]) => [...steps].reverse().find((step): step is Extract<Step, { do: K }> => (kinds as string[]).includes(step.do));
  const keys = [...steps].reverse().find((step): step is Extract<Step, { do: "press" }> => step.do === "press" && !step.together && step.keys.trim().split(/\s+/).length >= 3);
  if (keys) out.push({ ...keys, dark: true, once: true, title: "Before you go", text: `${keys.keys.trim().split(/\s+/).map((key) => pretty(letterOf(midiOf(key.split("/")[0]), /[A-G]b/.test(keys.keys)))).join(", ")}. From memory.` });
  const cards = last("notes", "letters", "chords");
  if (cards) {
    const pool = cards.pool.trim().split(/\s+/);
    // Something from earlier comes along, so that it isn't always the same row.
    const old = cards.do === "notes" ? known.filter((name) => !pool.includes(name)).slice(0, 2) : [];
    out.push({ ...cards, pool: [...pool, ...old].join(" "), count: Math.min(6, pool.length + old.length), once: true, help: false, title: "Before you go", text: "All mixed, once more." } as Step);
  }
  return out;
}
