/** Playing a piece, or a part of it: OddKeys plays it, waits for you, or keeps the beat. */
import { after, now } from "./clock.ts";
import { el } from "./dom.ts";
import { input } from "./input.ts";
import { isBlack, letterOf, moments, nameOf, pick, pretty, QUARTER, beatTicks, type Hands, type Note, type Score } from "./score.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { knew, saveSettings, settings } from "./store.ts";

/** When the keys light up: always, only when you are stuck, or only when you are lost. */
export type Help = "lit" | "stuck" | "lost";
export interface Part { score: Score; hands: Hands; from?: number; to?: number; help?: Help; view?: "sheet" | "falling" | "both"; names?: boolean; fingers?: boolean }
export interface Outcome { notes: number; right: number; wrong: number; late: number; early: number; loose: number; bars: Map<number, number>; share: number }

const listOf = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`);

/** What a wrong key was, and where the right one is. */
export function explain(played: number, wanted: number[], flat = false): string {
  const target = [...wanted].sort((a, b) => Math.abs(a - played) - Math.abs(b - played))[0];
  const [was, is] = [played, target].map((midi) => pretty(letterOf(midi, flat)));
  const away = target - played;
  if (away % 12 === 0) return `Right letter, wrong place. This ${is} is ${Math.abs(away) === 12 ? "one group" : `${Math.abs(away / 12)} groups`} further ${away > 0 ? "right" : "left"}.`;
  let whites = 0;
  for (let midi = Math.min(played, target) + 1; midi <= Math.max(played, target); midi++) if (!isBlack(midi)) whites++;
  if (away < 0 && isBlack(played) && !isBlack(target)) whites++;
  if (Math.abs(away) === 1) return `That was ${was}. ${is} is right beside it, ${away > 0 ? "to the right" : "to the left"}.`;
  if (isBlack(played) || isBlack(target)) return `That was ${was}. ${is} is further ${away > 0 ? "right" : "left"}.`;
  return `That was ${was}. ${is} is ${whites} white ${whites === 1 ? "key" : "keys"} further ${away > 0 ? "right" : "left"}.`;
}

/** Puts the piece on the screen. */
export function lay(part: Part, quiet: Note[] = []) {
  const { score, hands } = part;
  const flat = /b|^F$|^Dm$/.test(score.key);
  const from = part.from ?? 0;
  const to = part.to ?? score.bars.length - 1;
  const view = !score.written ? "falling" : part.view ?? (settings.falling ? "both" : "sheet");
  // First, because it leaves less room for the sheet.
  stage.board.classList.toggle("with-falling", view !== "sheet");
  if (view !== "falling") {
    stage.show("sheet");
    stage.sheet.draw(score, { hands, from, to, names: part.names, fingers: part.fingers });
  }
  if (view !== "sheet") stage.falling.set(pick(score, hands, from, to), quiet, score.bars.map((bar) => bar.start), score.bars[from].start, true, flat);
  stage.keyboard.names(settings.letters && part.help === "lit" ? "all" : settings.letters ? "all" : "c", flat);
  return { from, to, flat };
}

const lightsFor = (notes: Note[]) => notes.map((note) => ({ midi: note.midi, hand: note.hand, finger: note.finger }));

/** Goes on only when the right keys are down. There is no hurry. */
export async function waitMode(scope: Scope, part: Part): Promise<Outcome> {
  const { from, to, flat } = lay(part);
  const all = moments(pick(part.score, part.hands, from, to));
  const bars = new Map<number, number>();
  const outcome: Outcome = { notes: all.length, right: 0, wrong: 0, late: 0, early: 0, loose: 0, bars, share: 0 };
  const help = part.help ?? "stuck";
  let timer = 0;
  scope.atEnd(() => clearTimeout(timer));

  for (const moment of all) {
    // Sometimes both hands have the same key. Pressing it once is enough.
    const wanted = [...new Set(moment.notes.map((note) => note.midi))];
    stage.bar = moment.bar;
    stage.sheet.go(moment.start);
    stage.falling.go(moment.start, true);
    stage.wants = { kind: "keys", keys: wanted, together: true };
    const light = () => stage.light(lightsFor(moment.notes));
    if (help === "lit") light(); else stage.light([]);
    clearTimeout(timer);
    if (help !== "lit") timer = after(help === "stuck" ? 4000 : 9000, light);
    let slips = 0;
    let begun = 0;
    const struck = new Set<number>();
    const life = scope.child();
    try {
      await life.promise<void>((done) => {
        life.onDown(({ midi, velocity }) => {
          const notes = moment.notes.filter((one) => one.midi === midi);
          if (notes.length) {
            if (struck.has(midi)) return;
            begun ||= now();
            struck.add(midi);
            stage.keyboard.mark(midi, true);
            for (const note of notes) { stage.falling.finish(note); stage.sheet.mark(note.id, "good"); }
            if (struck.size === wanted.length) {
              if (now() - begun > 700) { outcome.loose++; stage.tell("Press them together, at the same moment."); }
              else if (!slips) stage.tell("");
              done();
            }
            return;
          }
          // A neighbor key that is only brushed is not a mistake.
          if (velocity < 0.1) return;
          slips++;
          outcome.wrong++;
          bars.set(moment.bar, (bars.get(moment.bar) ?? 0) + 1);
          stage.keyboard.mark(midi, false);
          const open = wanted.filter((key) => !struck.has(key));
          stage.tell(explain(midi, open, flat), "wrong");
          if (help === "stuck" || slips > 1) light();
        });
      });
    } finally { life.end(); }
    if (!slips) outcome.right++;
    if (part.score.written && help !== "lit") for (const note of moment.notes) knew(note.name, !slips);
  }
  clearTimeout(timer);
  stage.light([]);
  stage.wants = { kind: "nothing" };
  outcome.share = outcome.notes ? outcome.right / outcome.notes : 1;
  await scope.wait(450);
  return outcome;
}

const LOOK_AHEAD = 90;

interface Beats { from: number; to: number; speed: number; clicks: boolean; countIn: boolean; onFrame: (ticks: number, ms: number) => void }
/** A steady beat: counts in, moves everything along, and ends after the last bar. */
async function beats(scope: Scope, score: Score, { from, to, speed, clicks, countIn, onFrame }: Beats): Promise<void> {
  const tick = 60000 / (score.bpm * speed) / QUARTER;
  const beat = beatTicks(score);
  const full = (score.time[0] * 192) / score.time[1];
  const start = score.bars[from].start;
  const end = score.bars[to].start + score.bars[to].ticks;
  // With an upbeat the count goes on until the note that comes before the first full bar.
  const missing = from === 0 && score.pickup ? full - score.bars[0].ticks : 0;
  const lead = countIn ? full + missing : 0;
  const zero = now() + 500 + lead * tick;
  const lamps = stage.dots;
  const perBar = Math.round(full / beat);
  lamps.replaceChildren(...Array.from({ length: perBar }, () => el("i")));
  lamps.classList.add("beats");
  let next = -lead;
  let shown = "";
  const big = el("div", { class: "count-in" });
  if (countIn) stage.middle.append(big);
  await scope.promise<void>((done) => {
    scope.frames((time) => {
      const at = (time - zero) / tick;
      while (next * tick + zero - time < LOOK_AHEAD && next < end - start) {
        const inBar = Math.round(((next + missing + full * 4) % full) / beat) % perBar;
        const wait = Math.max(0, next * tick + zero - time);
        if (clicks || next < 0) sound.click(inBar === 0, wait);
        const counted = next < 0 ? String(inBar + 1) : "";
        after(wait, () => { [...lamps.children].forEach((lamp, i) => lamp.classList.toggle("now", i === inBar)); big.textContent = counted; });
        next += beat;
      }
      if (at >= -beat / 2 && shown !== "gone") { shown = "gone"; after(200, () => big.remove()); }
      onFrame(start + at, time);
      if (at > end - start) done();
    });
  }).finally(() => { lamps.classList.remove("beats"); lamps.replaceChildren(); big.remove(); });
}

/** OddKeys plays, you listen and watch. Any key ends it. */
export async function listen(scope: Scope, part: Part & { speed?: number }): Promise<void> {
  const { score } = part;
  const { from, to } = lay(part);
  const speed = part.speed ?? 1;
  const tick = 60000 / (score.bpm * speed) / QUARTER;
  const notes = [...pick(score, part.hands, from, to)].sort((a, b) => a.start - b.start);
  let next = 0;
  let lit = "";
  const on: Note[] = [];
  stage.tell("Any key skips this.");
  const life = scope.child();
  try {
    await Promise.race([
      beats(life, score, {
        from, to, speed, clicks: false, countIn: false,
        onFrame(at) {
          while (next < notes.length && (notes[next].start - at) * tick < LOOK_AHEAD) {
            const note = notes[next++];
            sound.note(note.midi, Math.max(90, note.ticks * tick * (score.pedal ? 1.15 : 0.96)), note.hand === "l" ? 0.42 : 0.6, Math.max(0, (note.start - at) * tick));
            on.push(note);
          }
          stage.sheet.go(at, false);
          stage.falling.go(at);
          const sounding = on.filter((note) => note.start <= at && note.start + note.ticks * 0.92 > at);
          const key = sounding.map((note) => note.id).join();
          if (key !== lit) { lit = key; stage.light(lightsFor(sounding)); }
        },
      }),
      stage.choose(life, [{ label: "Skip", main: true }], true),
    ]);
  } catch (error) { if (scope.ended) throw error; }
  finally { life.end(); sound.quiet(); stage.light([]); }
  await scope.wait(250);
}
/** The beat goes on, whether you hit a note or not, as in a band. */
export async function beatMode(outer: Scope, part: Part & { speed: number; anyKey?: boolean }): Promise<Outcome> {
  const { score, speed } = part;
  const scope = outer.child();
  const other = part.hands === "b" || part.anyKey ? [] : pick(score, part.hands === "r" ? "l" : "r", part.from, part.to);
  const { from, to } = lay(part, other);
  const tick = 60000 / (score.bpm * speed) / QUARTER;
  const beatMs = beatTicks(score) * tick;
  const reach = Math.min(360, Math.max(150, beatMs * 0.42));
  const close = Math.max(80, beatMs * 0.16);
  const wanted = [...pick(score, part.hands, from, to)].sort((a, b) => a.start - b.start).map((note) => ({ note, at: Infinity, state: "" as "" | "hit" | "missed" }));
  const bars = new Map<number, number>();
  const outcome: Outcome = { notes: wanted.length, right: 0, wrong: 0, late: 0, early: 0, loose: 0, bars, share: 0 };
  const trouble = (bar: number) => bars.set(bar, (bars.get(bar) ?? 0) + 1);
  const offs: number[] = [];
  const help = part.help ?? "stuck";
  let nextOther = 0;
  let begun = false;
  let shown = "";
  const start = score.bars[from].start;

  scope.onDown(({ midi, velocity, time }) => {
    if (!begun) return;
    const near = wanted.filter((one) => !one.state && (part.anyKey || one.note.midi === midi)).map((one) => ({ one, off: time - one.at - settings.late })).filter(({ off }) => Math.abs(off) <= reach);
    const best = near.sort((a, b) => Math.abs(a.off) - Math.abs(b.off))[0];
    if (!best) {
      if (velocity < 0.1 || time < wanted[0].at - reach) return;
      outcome.wrong++;
      stage.keyboard.mark(midi, false);
      const current = wanted.find((one) => !one.state);
      if (current) trouble(current.note.bar);
      return;
    }
    // Sometimes both hands have the same key at the same time. Pressing it once is enough.
    const hit = part.anyKey ? [best.one] : wanted.filter((one) => !one.state && one.at === best.one.at && one.note.midi === midi);
    for (const one of hit) one.state = "hit";
    outcome.right += hit.length;
    offs.push(best.off + settings.late);
    if (best.off > close) { outcome.late++; stage.tell("A little late"); } else if (best.off < -close) { outcome.early++; stage.tell("A little early"); } else stage.tell("");
    stage.keyboard.mark(midi, true);
    for (const { note } of hit) { stage.falling.finish(note); stage.sheet.mark(note.id, "good"); }
  });

  await beats(scope, score, {
    from, to, speed, clicks: settings.click, countIn: true,
    onFrame(at, time) {
      if (!begun) {
        begun = true;
        const zero = time - (at - start) * tick;
        for (const one of wanted) one.at = zero + (one.note.start - start) * tick;
        stage.wants = { kind: "beat", notes: wanted.map(({ note, at: when }) => ({ midi: note.midi, at: when + settings.late, until: when + note.ticks * tick * 0.9 })) };
      }
      stage.sheet.go(at, false);
      stage.falling.go(at);
      for (const one of wanted) if (!one.state && time > one.at + settings.late + reach) { one.state = "missed"; trouble(one.note.bar); stage.sheet.mark(one.note.id, "missed"); }
      while (nextOther < other.length && (other[nextOther].start - at) * tick < LOOK_AHEAD) {
        const note = other[nextOther++];
        sound.note(note.midi, note.ticks * tick * 0.95, 0.4, Math.max(0, (note.start - at) * tick));
      }
      if (help === "lit" && !part.anyKey) {
        const soon = wanted.filter(({ note, state }) => !state && note.start - at < beatTicks(score) * 0.8);
        const key = soon.map(({ note }) => note.id).join();
        if (key !== shown) { shown = key; stage.light(lightsFor(soon.map(({ note }) => note))); }
      }
    },
  });
  await scope.wait(reach);
  stage.wants = { kind: "nothing" };
  stage.light([]);
  // Bluetooth brings every note a bit late. What is always the same is the piano's delay, not yours.
  if (offs.length >= 8) {
    const middle = offs.sort((a, b) => a - b)[Math.floor(offs.length / 2)];
    settings.late = Math.round(Math.max(-20, Math.min(140, settings.late * 0.6 + middle * 0.4)));
    saveSettings();
  }
  scope.end();
  outcome.share = Math.max(0, (outcome.right - Math.max(0, outcome.wrong - 1) * 0.5) / Math.max(1, outcome.notes));
  return outcome;
}

/** One sentence about how it went, in beat mode. */
export function review(outcome: Outcome): { title: string; text: string } {
  const { right, notes, late, early, share } = outcome;
  const title = share > 0.97 ? "Every note" : share >= 0.8 ? "That works" : share >= 0.55 ? "Getting there" : "Too fast for now";
  const off = late > early * 2 && late > notes * 0.2 ? " Many came late. Look a little ahead." : early > late * 2 && early > notes * 0.2 ? " Many came early. Wait for the click." : "";
  const worst = [...outcome.bars].sort((a, b) => b[1] - a[1])[0];
  const where = share < 0.97 && worst && worst[1] > 1 ? ` Bar ${worst[0] + 1} is the hardest one.` : "";
  return { title, text: `You hit ${right} of ${notes} notes.${off || where}` };
}

export const heldLetters = () => new Set([...input.held.keys()].map((midi) => midi % 12));
export { listOf, nameOf };
