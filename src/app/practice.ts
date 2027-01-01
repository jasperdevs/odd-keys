/** Playing a piece, or a part of it: OddKeys plays it, waits for you, or keeps the beat. */
import { slip } from "./feel.ts";
import { has } from "./compose.ts";
import { learning, readable } from "./taught.ts";
import { isSlow, notice, patience, took } from "./adapt.ts";
import { band, type Hit } from "./band.ts";
import { lookAt } from "./mind.ts";
import { after, now, real } from "./clock.ts";
import { el } from "./dom.ts";
import { input } from "./input.ts";
import { flatKey, isBlack, letterOf, moments, nameOf, namesIn, type Names, pick, pretty, QUARTER, barName, beatTicks, clockOf, shaped, strength, type Hand, type Hands, type Note, type Score } from "./score.ts";
import type { Scope } from "./scope.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { shareOf, timing } from "./timing.ts";
import { voice } from "./voice.ts";
import { knew, progress, saveSettings, settings } from "./store.ts";

/** When the keys light up: always, only when you are stuck, or only when you are lost. */
export type Help = "lit" | "stuck" | "lost";
export interface Part { /** The numbers of the beats only count in. In a song they would only distract. */ noCount?: boolean; /** Drums and a bass play along. */ band?: boolean; /** The whole song, if your part is only an addition to it. */ song?: Score; score: Score; hands: Hands; from?: number; to?: number; help?: Help; /** Read: only the page, also for somebody who likes falling notes, because reading is the exercise. */ view?: "sheet" | "falling" | "both" | "read"; names?: boolean | "first"; /** Chord letters above the notes. */ chords?: boolean; /** Only a few notes to read, without the numbers that say how to count. */ plain?: boolean; fingers?: boolean; /** Only the tune and the letters stand there. The chords count in any order of their keys. */ lead?: boolean }
export interface Outcome { notes: number; right: number; wrong: number; late: number; early: number; loose: number; bars: Map<number, number>; share: number;
  /** Notes in each bar, and how early or late each hit was: -1 to 1, on time within "close". */
  total: Map<number, number>; offs: number[]; close: number;
  /** Shares from 0 to 1: the right keys, how close to the beat, and held as long as written. The whole share is made of these. */
  hit: number; rhythm: number; /** How often the lights had to help. */ hints: number; held: number | null;
  /** Something to say about loud and soft, if the piece asks for it. */
  dynamics?: string;
  /** Nobody played, or the piano was gone. Then it says nothing about you. */
  empty?: boolean; away?: boolean;
  /** One clear reason that says more than "too fast". */
  why?: { title: string; text: string; /** Slower wouldn't help here. */ place?: boolean };
  /** How hard the keys were pressed, by hand. */
  touch: Record<Hand, number[]>;
  /** What was really played, to hear it again. */
  take?: Taken }
/** Every key that went down, in ticks of the score, and which notes it hit. */
export interface Taken { keys: { midi: number; velocity: number; from: number; to: number; ids: number[] }[]; missed: { id: number; at: number }[] }

const listOf = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`);

/** What a wrong key was, and where the right one is. */
export function explain(played: number, wanted: number[], flat: Names = false): string {
  const target = [...wanted].sort((a, b) => Math.abs(a - played) - Math.abs(b - played))[0];
  // The names of the black keys come in a lesson of their own.
  const named = past("by-touch");
  const [was, is] = [played, target].map((midi) => (isBlack(midi) && !named ? "a black key" : pretty(letterOf(midi, flat))));
  const away = target - played;
  if (isBlack(target) && !named) return `That was ${was}. You need a black key further ${away > 0 ? "right" : "left"}.`;
  if (away % 12 === 0) return `Right letter, wrong place. You need ${Math.abs(away) === 12 ? `the next ${is}` : `a ${is} further away,`} to the ${away > 0 ? "right" : "left"}.`;
  let whites = 0;
  for (let midi = Math.min(played, target) + 1; midi <= Math.max(played, target); midi++) if (!isBlack(midi)) whites++;
  if (away < 0 && isBlack(played) && !isBlack(target)) whites++;
  if (Math.abs(away) === 1) return `That was ${was}. ${is} is right beside it, ${away > 0 ? "to the right" : "to the left"}.`;
  if (isBlack(played) || isBlack(target)) return `That was ${was}. ${is} is further ${away > 0 ? "right" : "left"}.`;
  return `That was ${was}. ${is} is ${whites} white ${whites === 1 ? "key" : "keys"} further ${away > 0 ? "right" : "left"}.`;
}

/** The same for the ear: short, because the hands go on. The first time only the direction, so that you find it yourself. */
export function brief(played: number, wanted: number[], known: boolean, flat: Names = false): string {
  const target = [...wanted].sort((a, b) => Math.abs(a - played) - Math.abs(b - played))[0];
  const way = target > played ? "Higher" : "Lower";
  if (!known) return `${way}.`;
  if (isBlack(target) && !past("by-touch")) return `${way}.`;
  return (target - played) % 12 === 0 ? `${way} ${pretty(letterOf(target, flat))}.` : `${pretty(letterOf(target, flat))}.`;
}


/** Whether you are past a lesson, or inside of it. Somebody without any lessons only came to play, and sees everything. */
const past = (...ids: string[]) => !learning() || ids.some((id) => has(id) || progress.open[id]);
/** Signs that nobody has explained yet only confuse, so they stay away until their lesson. */
export const explained = () => ({ chords: past("c-chord"), time: past("whole-notes", "clair-de-la-lune"), bars: past("whole-notes", "clair-de-la-lune") });

/** A song that you chose yourself falls until you can read it. */
const viewOf = ({ score, view, anyKey }: Part & { anyKey?: boolean }) => (!score.written ? "falling" : view === "read" ? "sheet" : view === "sheet" && settings.falling && !anyKey ? "both" : view ?? (learning() && progress.from < 3 && !readable(score) ? "falling" : settings.falling ? "both" : "sheet"));

/** Puts the piece on the screen. */
export function lay(part: Part, quiet: Note[] = []) {
  const { score, hands } = part;
  const flat = flatKey(score.key);
  const from = part.from ?? 0;
  const to = part.to ?? score.bars.length - 1;
  const view = viewOf(part);
  // First, because it leaves less room for the sheet.
  stage.board.classList.toggle("with-falling", view !== "sheet");
  if (view !== "falling") {
    stage.show("sheet");
    stage.sheet.draw(score, { hands: part.lead ? "r" : hands, from, to, names: part.names, fingers: part.fingers, ...explained(), ...(part.lead ? { chords: true } : {}), ...(part.plain ? { time: false } : {}) });
  }
  const wide = view === "falling" && score.written && stage.fall(pick(score, hands, from, to).map((note) => note.midi), flat);
  if (wide) stage.board.classList.remove("with-falling");
  if (view !== "sheet") stage.falling.set(pick(score, hands, from, to), quiet, score.bars.map((bar) => bar.start), score.bars[from].start, part.help === "lit" || !score.written, flat);
  // Letters on every key would make reading unnecessary.
  stage.keyboard.names(settings.letters && (part.help === "lit" || !score.written) ? "all" : "c", flat);
  return { from, to, flat };
}

const lightsFor = (notes: Note[]) => notes.map((note) => ({ midi: note.midi, hand: note.hand, finger: note.finger }));

/** A small piano doesn't have every key, and nobody has to wait for one that isn't there. */
// With the microphone the range is what it can tell apart, not what the piano has.
const onPiano = ({ midi }: Note) => input.listening || (midi >= settings.low && midi <= settings.high);

/** Goes on only when the right keys are down. There is no hurry. */
export async function waitMode(scope: Scope, part: Part): Promise<Outcome> {
  const { from, to, flat } = lay(part), written = namesIn(part.score.notes, flat);
  const every = pick(part.score, part.hands, from, to), there = every.filter(onPiano);
  const all = moments(there);
  if (there.length < every.length) stage.tell("Your piano doesn't have all of these keys. Leave those notes out.");
  // A long note may be held to its end before anybody is stuck.
  // And a new line has to be looked at first.
  let held = 1500;
  const traits = new Map(lookAt(pick(part.score, part.hands, from, to)).map(({ note, traits: found }) => [note.id, found]));
  const bars = new Map<number, number>();
  const outcome: Outcome = { notes: all.length, right: 0, wrong: 0, late: 0, early: 0, loose: 0, bars, share: 0, total: new Map(), offs: [], close: 0, touch: { r: [], l: [] }, hit: 0, rhythm: 0, hints: 0, held: null };
  const help = part.help ?? "stuck";
  // Playing a falling note doesn't show that you can read it.
  const onPage = viewOf(part) !== "falling";
  let timer = 0;
  scope.atEnd(() => clearTimeout(timer));

  // Old keys that stay down are a habit that is hard to lose later, so it is said early, but only once.
  let older: Note[] = [], last: Note[] = [];
  let stuck = 0;
  let ended = -Infinity;
  for (const moment of all) {
    const chord = part.lead ? moment.notes.filter((note) => note.hand === "l") : [];
    const tune = Math.min(...moment.notes.filter((note) => note.hand === "r").map((note) => note.midi), 128);
    // The key that this one stands for. In a lead sheet each key of a chord may be any with its letter.
    const means = (midi: number) => (chord.length && midi < tune ? chord.find((note) => note.midi % 12 === midi % 12 && !struck.has(note.midi))?.midi ?? chord.find((note) => note.midi % 12 === midi % 12)?.midi ?? midi : midi);
    // Sometimes both hands have the same key. Pressing it once is enough.
    const wanted = [...new Set(moment.notes.map((note) => note.midi))];
    stage.bar = moment.bar;
    stage.sheet.go(moment.start);
    stage.falling.go(moment.start, true);
    stage.wants = { kind: "keys", keys: wanted, together: true };
    stage.menuKey(!wanted.includes(settings.low) && !chord.some((note) => note.midi % 12 === settings.low % 12));
    const light = () => stage.light(lightsFor(moment.notes));
    if (help === "lit") light(); else stage.light([]);
    clearTimeout(timer);
    const names = namesIn(moment.notes, written);
    const letters = () => listOf(wanted.filter((key) => !struck.has(key)).map((key) => pretty(letterOf(key, names))));
    // Whoever is stuck and looks at the keys hears the letter, too.
    if (help !== "lit") timer = after((help === "stuck" ? patience() : 9000) + (voice.talking ? 2500 : 0) + held, () => { outcome.hints++; light(); voice.next(letters()); });
    const shown = now() + held;
    held = Math.min(4000, Math.max(...moment.notes.map((note) => note.ticks)) * (60000 / part.score.bpm / QUARTER));
    let slips = 0, again = 0, slipAt = -Infinity;
    const played = all.filter((one) => one.bar === moment.bar && one.start < moment.start);
    let instead: number | null = null;
    const hintsBefore = outcome.hints;
    let begun = 0;
    const struck = new Set<number>();
    const life = scope.child();
    try {
      await life.promise<void>((done) => {
        life.onDown(({ midi: key, velocity, time }) => {
          // A finger that brushes the neighbor in the same moment didn't mean the next note.
          if (time - ended < 50) return;
          // Two keys can arrive in one message. The second one is no answer to what is already done.
          if (struck.size === wanted.length) return;
          const midi = means(key);
          const notes = moment.notes.filter((one) => one.midi === midi);
          if (notes.length) {
            if (struck.has(midi)) return;
            // The same when the neighbor comes a moment before the right key.
            if (slips === 1 && time - slipAt < 50 && Math.abs(midi - instead!) <= 2) { slips = 0; instead = null; outcome.wrong--; bars.set(moment.bar, bars.get(moment.bar)! - 1); stage.tell(""); }
            begun ||= now();
            struck.add(midi);
            outcome.touch[notes[0].hand].push(velocity);
            const lasts = Math.max(...notes.map((note) => note.ticks));
            stage.mark(key, true, lasts * (60000 / part.score.bpm / QUARTER), lasts >= 2 * QUARTER);
            for (const note of notes) { stage.falling.finish(note); stage.sheet.mark(note.id, "good"); }
            const stays = wanted.filter((key) => !struck.has(key) && input.held.has(key));
            if (stays.length && struck.size + stays.length === wanted.length) stage.tell(`Let go of ${letters()}, then press it again.`, "wrong");
            if (struck.size === wanted.length) {
              voice.quiet();
              ended = time;
              if (!input.listening && older.some((note) => note.start + note.ticks < moment.start && input.held.has(note.midi) && ![...last, ...moment.notes].some((one) => one.midi === note.midi)) && ++stuck === 3) stage.tell("Let go of each key when you press the next one.", "wrong", "Let go of the old key.");
              older = last; last = moment.notes;
              if (now() - begun > 700) {
                outcome.loose++;
                // Small hands roll what they can't reach, and that is right.
                const wide = (["l", "r"] as const).some((hand) => { const keys = moment.notes.filter((note) => note.hand === hand).map((note) => note.midi); return Math.max(...keys) - Math.min(...keys) > 10; });
                if (!wide) stage.tell("Press them together, at the same moment.");
              }
              else if (!slips) stage.tell("");
              done();
            }
            return;
          }
          // A neighbor key that is only brushed is not a mistake.
          if (velocity < 0.1) return;
          // After a slip many people start the bar again. That is no mistake.
          if (slips && played[again]?.notes.some((one) => one.midi === midi)) { light(); stage.tell("No need to start the bar again. Go on from the lit key.", again++ ? "" : "wrong", "Go on from the lit key."); return; }
          slips++;
          slipAt = time;
          instead ??= midi;
          outcome.wrong++;
          bars.set(moment.bar, (bars.get(moment.bar) ?? 0) + 1);
          stage.mark(key, false);
          const open = wanted.filter((key) => !struck.has(key));
          stage.tell(explain(midi, open, names), "wrong", slips === 2 || !settings.sounds ? brief(midi, open, true, names) : "");
          if (slips > (help === "stuck" ? 1 : 2)) light();
        });
      });
    } finally { life.end(); }
    if (!slips) outcome.right++;
    // With the lights on, a right key says nothing about what you know.
    // After half a minute somebody was away, and not thinking.
    if (help !== "lit" && !part.lead && now() - shown < 30_000) {
      const well = !slips;
      // Needing the light without a wrong key is slow, not wrong.
      const slow = isSlow(now() - shown) || outcome.hints > hintsBefore;
      for (const note of moment.notes) {
        // In a chord only the keys near the wrong one are to blame.
        const mine = well || moment.notes.length === 1 || instead === null || Math.abs(note.midi - instead) <= 4;
        if (mine) notice(traits.get(note.id) ?? [], well, onPage ? { item: `note:${note.name}`, instead: instead === null || moment.notes.length > 1 ? undefined : `note:${nameOf(instead)}`, slow } : { slow });
      }
    }
    if (!slips && help !== "lit" && part.score.written) took(now() - shown);
    if (onPage && help !== "lit") for (const note of moment.notes) if (!part.lead || note.hand === "r") knew(note.name, !slips);
  }
  clearTimeout(timer);
  stage.light([]);
  stage.wants = { kind: "nothing" };
  outcome.share = outcome.notes ? outcome.right / outcome.notes : 1;
  await scope.wait(450);
  return outcome;
}

const LOOK_AHEAD = 90;
/** A microphone would hear the band instead of you. */
const bandFor = (part: Part, from: number, to: number) => {
  if (!part.band || input.listening) return undefined;
  void sound.loadBand();
  return band(part.song ?? part.score, from, to);
};

interface Beats { noCount?: boolean; from: number; to: number; speed: number; clicks: boolean; countIn: boolean; /** Plays instead of the clicks. */ band?: Hit[]; onFrame: (ticks: number, ms: number) => void; yours?: boolean }
/** A steady beat: counts in, moves everything along, and ends after the last bar.
    While another tab is in front, or the computer sleeps, no pictures are drawn. Everything missed would then sound at once.
    So a run that you play ends with "away", and one that only sounds goes on where it was. */
async function beats(scope: Scope, score: Score, { from, to, speed, clicks, countIn, band: hits, onFrame, yours = false, noCount = false }: Beats): Promise<void | "away"> {
  const beat = beatTicks(score);
  const full = (score.time[0] * 192) / score.time[1];
  const start = score.bars[from].start, clock = clockOf(score, speed, start);
  /** How long after the first note that is. */
  const passed = (ticks: number) => clock.ms(start + ticks);
  const end = score.bars[to].start + score.bars[to].ticks;
  // With an upbeat the count goes on until the note that comes before the first full bar.
  const missing = from === 0 && score.pickup ? full - score.bars[0].ticks : 0;
  // Two beats are over before the hands are ready. Then two bars count as one, up to 4.
  const bars = Math.round(full / beat) < 3 ? Math.ceil(4 / Math.round(full / beat)) : 1, round = full * bars;
  const lead = countIn ? round + missing : 0;
  let zero = now() + 500 - passed(-lead);
  let drawn = performance.now();
  const lamps = stage.dots;
  const perRound = Math.round(round / beat), perBar = Math.round(full / beat);
  lamps.replaceChildren(...Array.from({ length: perRound }, (_, i) => el("i", {}, i + 1)));
  lamps.classList.add("beats");
  let next = -lead;
  let played = 0;
  let shown = "";
  const big = el("div", { class: "count-in" });
  if (countIn) stage.middle.append(big);
  return scope.promise<void | "away">((done) => {
    scope.frames((time) => {
      const gap = performance.now() - drawn;
      drawn += gap;
      if (gap > 1500) { if (yours) { done("away"); return; } zero += gap / real(1); }
      const at = clock.tick(time - zero) - start;
      while (passed(next) + zero - time < LOOK_AHEAD && next < end - start) {
        const inRound = Math.round(((next + missing + round * 4) % round) / beat) % perRound, inBar = inRound % perBar;
        const wait = Math.max(0, passed(next) + zero - time);
        if ((clicks && !hits) || next < 0) sound.click(inBar === 0, wait);
        const counted = next < 0 ? String(inRound + 1) : "";
        after(wait, () => { [...lamps.children].forEach((lamp, i) => lamp.classList.toggle("now", i === inRound)); big.textContent = counted; });
        next += beat;
      }
      while (hits && played < hits.length && clock.ms(hits[played].start) + zero - time < LOOK_AHEAD) { const one = hits[played++]; sound.hit(one, one.what === "bass" ? clock.lasts(one) : 0, Math.max(0, clock.ms(one.start) + zero - time) + ("late" in one ? one.late ?? 0 : 0)); }
      if (at >= -beat / 2 && shown !== "gone") { shown = "gone"; after(200, () => { big.remove(); if (noCount) lamps.classList.add("over"); }); }
      onFrame(start + at, time);
      if (at > end - start) done();
    });
  }).finally(() => { lamps.classList.remove("beats", "over"); lamps.replaceChildren(); big.remove(); });
}

/** OddKeys accompanies, you play what you like. Nothing is right or wrong. Returns whether you played. */
export async function jam(outer: Scope, score: Score, keys: number[]): Promise<boolean> {
  const scope = outer.child();
  const notes = [...score.notes].sort((a, b) => a.start - b.start);
  const tick = 60000 / score.bpm / QUARTER;
  const beat = beatTicks(score);
  let next = 0;
  let played = 0;
  let begun = false;
  let chord = "";
  stage.menuKey(true);
  stage.light(keys);
  scope.onDown(({ midi }) => { if (begun) { played++; stage.mark(midi, true); } });
  try {
    await scope.until(Promise.all([voice.ready(), sound.ready(notes.map((note) => note.midi))]));
    await beats(scope, score, {
      from: 0, to: score.bars.length - 1, speed: 1, clicks: false, countIn: true,
      onFrame(at, time) {
        if (!begun) {
          begun = true;
          const last = score.bars[score.bars.length - 1];
          const all = Math.floor((last.start + last.ticks) / beat / 2);
          stage.wants = { kind: "beat", notes: Array.from({ length: all }, (_, i) => ({ midi: keys[(i * 2) % keys.length], at: time + (i * 2 * beat - at) * tick, until: time + ((i * 2 + 1) * beat - at) * tick })) };
        }
        const name = at < 0 ? "" : score.bars.findLast((bar) => bar.start <= at)?.chords[0] ?? "";
        if (name !== chord) { chord = name; stage.tell(`Chord: ${name}`); }
        while (next < notes.length && (notes[next].start - at) * tick < LOOK_AHEAD) { const note = notes[next++]; sound.note(note.midi, note.ticks * tick * 0.96, 0.38, Math.max(0, (note.start - at) * tick)); }
      },
    });
  } finally { scope.end(); stage.wants = { kind: "nothing" }; stage.light([]); }
  return played > 0;
}

/** OddKeys plays, you listen and watch. Any key ends it. */
export async function listen(scope: Scope, part: Part & { speed?: number }): Promise<void> {
  const { score } = part;
  const { from, to } = lay(part);
  const speed = part.speed ?? 1;
  const clock = clockOf(score, speed, score.bars[from].start);
  const notes = [...pick(score, part.hands, from, to)].sort((a, b) => a.start - b.start);
  let next = 0;
  let lit = "";
  const on: Note[] = [];
  stage.tell("Press any key to skip this.");
  const life = scope.child();
  try {
    await Promise.race([
      Promise.all([voice.ready(), sound.ready(notes.map((note) => note.midi))]).then(() => beats(life, score, {
        from, to, speed, noCount: part.noCount, clicks: false, countIn: false, band: bandFor(part, from, to),
        onFrame(at) {
          while (next < notes.length && clock.ms(notes[next].start) - clock.ms(at) < LOOK_AHEAD) {
            const note = notes[next++];
            sound.note(note.midi, Math.max(90, clock.lasts(note) * (score.pedal ? 1.15 : 0.96)), shaped(score, note, notes), Math.max(0, clock.ms(note.start) - clock.ms(at)));
            on.push(note);
          }
          stage.sheet.go(at, false);
          stage.falling.go(at);
          const sounding = on.filter((note) => note.start <= at && note.start + note.ticks * 0.92 > at);
          const key = sounding.map((note) => note.id).join();
          if (key !== lit) { lit = key; stage.light(lightsFor(sounding)); }
        },
      })),
      stage.choose(life, [{ label: "Skip", main: true }], { hidden: true }),
    ]);
  } catch (error) { if (scope.ended) throw error; }
  finally { life.end(); sound.quiet(); stage.light([]); }
  await scope.wait(250);
}
/** Plays back what you just played, with the clicks, so that you hear what was early or late. Any key ends it. */
export async function replay(scope: Scope, part: Part & { speed: number }, { keys, missed }: Taken): Promise<void> {
  const { score, speed } = part;
  const { from, to } = lay(part);
  const clock = clockOf(score, speed, score.bars[from].start);
  const notes = [...keys].sort((a, b) => a.from - b.from), gone = [...missed].sort((a, b) => a.at - b.at);
  let next = 0, lost = 0, lit = "";
  stage.tell("Press any key to skip this.");
  const life = scope.child();
  try {
    await Promise.race([
      Promise.all([voice.ready(), sound.ready(notes.map((note) => note.midi))]).then(() => beats(life, score, {
        from, to, speed, noCount: part.noCount, clicks: true, countIn: false,
        onFrame(at) {
          for (; next < notes.length && clock.ms(notes[next].from) - clock.ms(at) < LOOK_AHEAD; next++) {
            const note = notes[next];
            sound.note(note.midi, Math.max(90, clock.ms(note.to) - clock.ms(note.from)), note.velocity, Math.max(0, clock.ms(note.from) - clock.ms(at)));
            for (const id of note.ids) stage.sheet.mark(id, "good");
          }
          for (; lost < gone.length && gone[lost].at < at; lost++) stage.sheet.mark(gone[lost].id, "missed");
          stage.sheet.go(at, false);
          stage.falling.go(at);
          const now = notes.filter((note) => note.from <= at && note.to > at).map((note) => note.midi);
          if (now.join() !== lit) { lit = now.join(); stage.light(now); }
        },
      })),
      stage.choose(life, [{ label: "Skip", main: true }], { hidden: true }),
    ]);
  } catch (error) { if (scope.ended) throw error; }
  finally { life.end(); sound.quiet(); stage.light([]); }
  await scope.wait(350);
}
/** First yours, then how it is written, at the same speed. */
export async function hearBoth(scope: Scope, part: Part & { speed: number }, take: Taken): Promise<void> {
  stage.clear();
  stage.say("This was you", "Listen for notes that were early or late.", "This was you.");
  await replay(scope, part, take);
  stage.clear();
  stage.say("And this is how it is written", "It's the same speed. What sounds different?", "And this is how it goes.");
  await listen(scope, part);
}
/** The beat goes on, whether you hit a note or not, as in a band. */
export async function beatMode(outer: Scope, part: Part & { speed: number; anyKey?: boolean; talk?: boolean }): Promise<Outcome> {
  const { score, speed } = part;
  const scope = outer.child();
  const other = part.song ? pick(part.song, "b", part.from, part.to) : part.hands === "b" || part.anyKey ? [] : pick(score, part.hands === "r" ? "l" : "r", part.from, part.to);
  const { from, to } = lay(part, part.song ? [] : other);
  const tick = 60000 / (score.bpm * speed) / QUARTER, clock = clockOf(score, speed, score.bars[from].start);
  const beatMs = beatTicks(score) * tick;
  // Another piano has another delay.
  const { device } = input;
  if (device && device !== settings.device) {
    if (settings.device) { settings.delays[settings.device] = settings.late; settings.late = settings.delays[device] ?? 0; }
    settings.device = device;
    saveSettings();
  }
  // The microphone needs a moment to know which key it was.
  const slow = input.listening ? 200 : 0;
  const reach = Math.min(360, Math.max(150, beatMs * 0.42));
  // This near to the beat it sounds in time. Twice as far away it clearly doesn't.
  const close = Math.min(110, Math.max(70, beatMs * 0.14));
  const wanted = pick(score, part.hands, from, to).filter((note) => part.anyKey || onPiano(note)).sort((a, b) => a.start - b.start).map((note) => ({ note, at: Infinity, off: 0, state: "" as "" | "hit" | "missed" }));
  const bars = new Map<number, number>();
  const outcome: Outcome = { notes: wanted.length, right: 0, wrong: 0, late: 0, early: 0, loose: 0, bars, share: 0, total: new Map(), offs: [], close: 0, touch: { r: [], l: [] }, hit: 0, rhythm: 0, hints: 0, held: null };
  const trouble = (bar: number) => bars.set(bar, (bars.get(bar) ?? 0) + 1);
  const offs: number[] = [];
  for (const { note } of wanted) outcome.total.set(note.bar, (outcome.total.get(note.bar) ?? 0) + 1);
  outcome.close = close / reach;
  const help = part.help ?? "stuck";
  let nextOther = 0;
  let begun = false;
  let shown = "";
  const start = score.bars[from].start;

  const forces: Record<"f" | "p", number[]> = { f: [], p: [] };
  const down = new Map<number, { time: number; length: number }>();
  const lengths: boolean[] = [];
  scope.onUp(({ midi, time }) => {
    const one = down.get(midi);
    // Under the pedal the sound goes on, so the hand may leave.
    if (one) { if (!input.pedalDown) lengths.push(time - one.time >= one.length * 0.6); down.delete(midi); }
  });
  let played = 0;
  /** For hearing it again. */
  const taken: { midi: number; velocity: number; from: number; to: number; ids: number[] }[] = [];
  const sounding = new Map<number, (typeof taken)[number]>();
  /** Keys that came up while the pedal still held their sound. */
  const ringing = new Set<(typeof taken)[number]>();
  scope.onUp(({ midi, time }) => { const one = sounding.get(midi); sounding.delete(midi); if (one) { one.to = time; if (input.pedalDown) ringing.add(one); } });
  scope.onPedal((pressed) => { if (!pressed) { for (const one of ringing) one.to = now(); ringing.clear(); } });
  let zero = 0;
  const keys: { midi: number; time: number }[] = [];
  scope.onDown(({ midi, velocity, time }) => {
    if (!begun) return;
    played++;
    const one = { midi, velocity, from: time, to: 0, ids: [] as number[] };
    taken.push(one);
    sounding.set(midi, one);
    const near = wanted.filter((one) => !one.state && (part.anyKey || one.note.midi === midi)).map((one) => ({ one, off: time - one.at - settings.late })).filter(({ off }) => Math.abs(off) <= reach);
    const best = near.sort((a, b) => Math.abs(a.off) - Math.abs(b.off))[0];
    if (!best) {
      if (velocity < 0.1 || !wanted.length || time < wanted[0].at - reach) return;
      keys.push({ midi, time });
      outcome.wrong++;
      stage.mark(midi, false);
      const current = wanted.find((one) => !one.state);
      if (current) trouble(current.note.bar);
      return;
    }
    // Sometimes both hands have the same key at the same time. Pressing it once is enough.
    const hit = part.anyKey ? [best.one] : wanted.filter((one) => !one.state && one.at === best.one.at && one.note.midi === midi);
    for (const one of hit) { one.state = "hit"; one.off = best.off; }
    outcome.right += hit.length;
    outcome.touch[best.one.note.hand].push(velocity);
    const loud = score.bars[best.one.note.bar].loud;
    if (loud && !loud.startsWith("m")) forces[loud.includes("f") ? "f" : "p"].push(velocity);
    // How long a short note is, or one that comes again right away, can't be heard well enough to count it.
    const { ticks, start: begins, hand: side } = best.one.note;
    // Nobody can hold a low note while the same hand jumps more than an octave away.
    const leaves = wanted.some(({ note }) => note.hand === side && note.start > begins && note.start < begins + ticks && Math.abs(note.midi - midi) > 12);
    if (ticks >= QUARTER && !leaves && !input.pedalDown && !input.listening && (ticks >= 2 * QUARTER || !wanted.some(({ note }) => note.start === begins + ticks && (part.anyKey || note.midi === best.one.note.midi)))) down.set(midi, { time, length: clock.lasts(best.one.note) });
    offs.push(best.off + settings.late);
    outcome.offs.push(best.off / reach);
    if (best.off > close) { outcome.late++; if (part.talk) stage.tell("A little late"); } else if (best.off < -close) { outcome.early++; if (part.talk) stage.tell("A little early"); } else stage.tell("");
    stage.mark(midi, true, clock.lasts(best.one.note), ticks >= 2 * QUARTER);
    one.ids = hit.map(({ note }) => note.id);
    for (const { note } of hit) { stage.falling.finish(note); stage.sheet.mark(note.id, "good"); }
  });

  stage.menuKey(!wanted.some(({ note }) => note.midi === settings.low));
  await scope.until(voice.ready());
  const lost = scope.promise<"lost">((done) => { if (input.waiting) done("lost"); scope.atEnd(input.on("change", () => { if (input.waiting || (device && !input.piano)) done("lost"); })); });
  const ended = await Promise.race([lost, beats(scope, score, {
    from, to, speed, noCount: part.noCount, clicks: settings.click, countIn: true, band: bandFor(part, from, to), yours: true,
    onFrame(at, time) {
      if (!begun) {
        begun = true;
        zero = time - clock.ms(at);
        for (const one of wanted) one.at = zero + clock.ms(one.note.start);
        stage.wants = { kind: "beat", notes: wanted.map(({ note, at: when }) => ({ midi: note.midi, at: when + settings.late, until: when + clock.lasts(note) * 0.9 })) };
      }
      stage.bar = Math.max(from, score.bars.findLastIndex((bar) => bar.start <= at));
      stage.sheet.go(at, false);
      stage.falling.go(at);
      for (const one of wanted) if (!one.state && time > one.at + settings.late + reach + slow) { one.state = "missed"; slip(); trouble(one.note.bar); stage.sheet.mark(one.note.id, "missed"); }
      while (nextOther < other.length && clock.ms(other[nextOther].start) - clock.ms(at) < LOOK_AHEAD) {
        const note = other[nextOther++];
        sound.note(note.midi, clock.lasts(note) * 0.95, strength(part.song ?? score, note) * 0.75, Math.max(0, clock.ms(note.start) - clock.ms(at)));
      }
      if (help === "lit" && !part.anyKey) {
        const soon = wanted.filter(({ note, state }) => !state && note.start - at < beatTicks(score) * 0.8);
        const key = soon.map(({ note }) => note.id).join();
        if (key !== shown) { shown = key; stage.light(lightsFor(soon.map(({ note }) => note))); }
      }
    },
  })]);
  if (ended === "lost" || ended === "away" || !played) {
    stage.wants = { kind: "nothing" };
    stage.light([]);
    scope.end();
    outcome.empty = true;
    outcome.away = ended === "away";
    return outcome;
  }
  await scope.wait(reach + slow);
  stage.wants = { kind: "nothing" };
  stage.light([]);
  // Bluetooth brings every note a bit late. What is always the same is the piano's delay, not yours.
  // Only the exercises on one key tell it: in a piece it would forgive somebody who always drags.
  // Except for somebody who skipped those: if every note is late by the same bit, it is the piano as well.
  offs.sort((a, b) => a - b);
  const even = !settings.late && offs.length >= 12 && offs[Math.floor(offs.length * 0.8)] - offs[Math.floor(offs.length * 0.2)] < 50 && offs[Math.floor(offs.length / 2)] > 25;
  if (even || (part.anyKey && offs.length >= 6)) {
    const middle = offs[Math.floor(offs.length / 2)];
    settings.late = Math.round(Math.max(-20, Math.min(140, even ? middle : settings.late * 0.6 + middle * 0.4)));
    saveSettings();
  }
  if (!part.anyKey && help !== "lit") {
    const traits = new Map(lookAt(wanted.map(({ note }) => note), { msPerTick: tick }).map(({ note, traits: found }) => [note.id, found]));
    // Whoever stops playing in the middle didn't get the rest wrong.
    for (const { note, state, off, at } of wanted.slice(0, wanted.findLastIndex((one) => one.state === "hit") + 1)) {
      const hit = state === "hit";
      // The right key at the wrong time is a question of rhythm. It says nothing against knowing the note.
      const knows = hit || !keys.some((key) => key.midi === note.midi && Math.abs(key.time - at) < beatMs * 2);
      notice(traits.get(note.id) ?? [], hit && Math.abs(off) < close * 2, viewOf(part) !== "falling" && knows && (hit ? Math.abs(off) < close * 2 : true) ? { item: `note:${note.name}` } : {});
    }
  }
  const ticks = (time: number) => clock.tick(time - settings.late - zero);
  outcome.take = {
    keys: taken.map((one) => ({ ...one, from: ticks(one.from), to: ticks(one.to || (input.listening ? one.from + 400 : now())) })).filter((one) => one.from > start - QUARTER),
    missed: wanted.filter((one) => one.state !== "hit").map(({ note }) => ({ id: note.id, at: note.start })),
  };
  scope.end();
  outcome.hit = Math.max(0, (outcome.right - Math.max(0, outcome.wrong - 1) * 0.5) / Math.max(1, outcome.notes));
  Object.assign(outcome, timing(outcome.offs, outcome.close, 60 / reach));
  outcome.held = lengths.length >= 3 ? lengths.filter(Boolean).length / lengths.length : null;
  const hits = wanted.filter((one) => one.state === "hit"), last = wanted.findLastIndex((one) => one.state === "hit");
  const moved = keys.flatMap((key) => wanted.filter((one) => one.state !== "hit" && Math.abs(key.time - one.at - settings.late) <= reach && Math.abs(key.midi - one.note.midi) === 12).map((one) => one.note.midi - key.midi));
  const idle = (["r", "l"] as const).find((hand) => wanted.some(({ note }) => note.hand === hand) && !hits.some(({ note }) => note.hand === hand));
  const rolled = hits.filter((one) => hits.some((other) => other.at === one.at && other.note.hand === one.note.hand && Math.abs(other.off - one.off) > 90)).length;
  if (moved.length >= Math.max(3, wanted.length / 2)) outcome.why = { title: "Right letters, wrong place", text: `Move your hand 7 white keys to the ${moved[0] > 0 ? "right" : "left"}.`, place: true };
  else if (part.hands === "b" && idle && hits.length > 3) outcome.why = { title: "Only one hand played", text: `The ${idle === "l" ? "left" : "right"} hand didn't play. Go slower, and try to add it.` };
  else if (last > 1 && wanted.length - last > 4 && hits.length > last * 0.8) outcome.why = { title: "You stopped, but the beat went on", text: `You kept up until bar ${barName(score, wanted[last].note.bar)}. If you stop, join in again on the next 1.` };
  else if (rolled > hits.length / 2) outcome.why = { title: "Right keys, not together", text: "Press all the keys of a chord at the same moment." };
  // The right keys alone are not music yet. Whoever hits few of them doesn't get points for hitting those in time.
  outcome.share = shareOf(outcome.hit, outcome.rhythm, outcome.held);
  if (forces.f.length > 2 && forces.p.length > 2 && new Set([...forces.f, ...forces.p]).size > 2) {
    const middle = (all: number[]) => [...all].sort((a, b) => a - b)[Math.floor(all.length / 2)];
    const more = middle(forces.f) / middle(forces.p);
    outcome.dynamics = more >= 1.25 ? "I could clearly hear loud and soft." : more >= 1.08 ? "Loud and soft were almost the same. Play the soft bars softer." : "Loud and soft sounded the same. Press the keys more slowly in the soft bars.";
  }
  return outcome;
}

/** The bar with the most trouble, but only if it clearly stands out. When everything went wrong, no single bar is to blame. */
export function hardest(outcome: Pick<Outcome, "bars" | "total">): number | null {
  const [[bar, slips] = [0, 0], [, next] = [0, 0]] = [...outcome.bars].sort((a, b) => b[1] - a[1]);
  if (slips < 2 || slips <= next || outcome.total.size < 2) return null;
  const sum = (all: Iterable<number>) => [...all].reduce((one, other) => one + other, 0);
  const share = slips / Math.max(1, outcome.total.get(bar) ?? slips), usual = sum(outcome.bars.values()) / Math.max(1, sum(outcome.total.values()));
  return share > usual * 1.3 ? bar : null;
}

/** One sentence about how it went, in beat mode. */
export function review(outcome: Outcome, score: Score): { title: string; text: string } {
  const { right, notes, late, early, share, hit, rhythm, held } = outcome;
  if (outcome.why) return outcome.why;
  if (hit >= 0.9 && rhythm < 0.7 && late > notes * 0.8) return { title: "Right keys, a bit late", text: "Press together with the click, not after it." };
  if (hit >= 0.9 && rhythm < 0.7) return { title: "Right keys, uneven beat", text: `Count out loud and try again.${late > early * 2 ? " You were mostly late." : early > late * 2 ? " You were mostly early." : ""}` };
  if (hit >= 0.9 && held !== null && held < 0.6) return { title: "In time, but cut short", text: "Hold each key until the next note comes." };
  const off = late > early * 2 && late > notes * 0.2 ? " Many were late. Find the next key a little earlier." : early > late * 2 && early > notes * 0.2 ? " Many were early. Wait for the click." : "";
  const title = share > 0.97 ? (off || early || late ? "Every note, nearly in time" : "Every note, in time") : share >= 0.8 ? "That works" : share >= 0.55 ? "Getting there" : "Too fast for now";
  const worst = hardest(outcome);
  const where = share < 0.97 && worst !== null ? ` Bar ${barName(score, worst)} is the hardest one.` : "";
  return { title, text: `You played ${right} of ${notes} notes.${off || where}` };
}

export const heldLetters = () => new Set([...input.held.keys()].map((midi) => midi % 12));
export { listOf, nameOf };
