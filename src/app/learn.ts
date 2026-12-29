/** How a song becomes single steps. */
import { pick, type Hand, type Hands, type Score } from "./score.ts";
import type { Step } from "./steps.ts";

export const handsOf = (score: Score): Hands => {
  const [right, left] = ["r", "l"].map((hand) => score.notes.some((note) => note.hand === hand));
  return right && left ? "b" : left ? "l" : "r";
};

/** How a song is learned: hear it, one hand, the other hand, both, and only then with the beat. */
export function learn(music: Score, { parts, speeds = [0.6, 0.8], intro }: { parts?: [number, number][]; speeds?: number[]; intro?: string } = {}): Step[] {
  const all = handsOf(music);
  const size = music.time[0] === 4 ? 4 : 8;
  const sections = parts ?? Array.from({ length: Math.ceil(music.bars.length / size) }, (_, i) => [i * size + 1, Math.min(music.bars.length, (i + 1) * size)] as [number, number]);
  // A last part of one or two bars belongs to the one before it.
  if (!parts && sections.length > 1 && sections[sections.length - 1][1] - sections[sections.length - 1][0] < 2) { const [, end] = sections.pop()!; sections[sections.length - 1][1] = end; }
  const whole: [number, number] = [sections[0][0], sections[sections.length - 1][1]];
  const plays = (hand: Hand, [from, to]: [number, number]) => pick(music, hand, from - 1, to - 1).length > 0;
  const steps: Step[] = [{ do: "listen", title: music.title, text: intro ?? "Listen first, and watch where the notes are.", music, bars: [whole[0], Math.min(whole[1], whole[0] + 15)] }];
  // Many songs repeat a part. What the hands know already isn't taught again, only put together.
  const known: Record<Hands, string[][]> = { r: [], l: [], b: [] };
  // A last bar that only stops earlier is known as well.
  const prints = (hand: Hands, [from, to]: [number, number]) => Array.from({ length: to - from + 1 }, (_, i) => pick(music, hand, from + i - 1, from + i - 1).map((note) => `${note.hand}${note.midi}.${note.start - music.bars[from + i - 1].start}`));
  const knows = (hand: Hands, bars: [number, number]) => prints(hand, bars).every((one) => known[hand].some((before) => one.every((note) => before.includes(note)) && !(before.length && !one.length)));
  for (const [i, bars] of sections.entries()) {
    const old = { r: knows("r", bars), l: knows("l", bars), b: knows("b", bars) };
    for (const hand of ["r", "l", "b"] as const) known[hand].push(...prints(hand, bars));
    const named = sections.length > 1 ? `Part ${i + 1} of ${sections.length}` : "Slowly";
    if (all === "b") {
      steps.push(
        ...(plays("r", bars) && !old.r ? [{ do: "play", once: sections.length > 1, title: `${named}: right hand`, text: "Take your time. OddKeys waits for each note.", music, hands: "r", bars, view: "sheet" } as Step] : []),
        ...(plays("l", bars) && !old.l ? [{ do: "play", once: sections.length > 1, title: `${named}: left hand`, text: plays("r", bars) ? "The same bars, now with your left hand." : "Only the left hand plays here.", music, hands: "l", bars, view: "sheet" } as Step] : []),
        ...(plays("r", bars) && plays("l", bars) ? [{ do: "play", title: `${named}: both hands`, once: old.b, text: old.b ? "You've already learned these bars." : "When notes are right above each other, press them together.", music, bars, view: "sheet" } as Step] : []),
        // The beat comes in small pieces: first one hand while OddKeys plays the other, then both.
        ...(speeds.length && !old.b && plays("r", bars) && plays("l", bars) ? [
          { do: "beat", title: `${named}: right hand with the beat`, text: "OddKeys plays the left hand for you.", music, hands: "r", bars, view: "sheet", speed: speeds[0], once: true },
          { do: "beat", title: `${named}: left hand with the beat`, text: "Now OddKeys plays the right hand.", music, hands: "l", bars, view: "sheet", speed: speeds[0], once: true },
          ...(sections.length > 1 ? [          { do: "beat", title: `${named}: both with the beat`, text: "Play only these bars.", music, bars, view: "sheet", speed: speeds[0] }] : [])] as Step[] : []),
      );
    } else steps.push({ do: "play", title: named, text: "Take your time. OddKeys waits for each note.", music, bars, view: "sheet" });
  }
  if (sections.length > 1) steps.push({ do: "play", title: "All of it", text: "Play from start to end. Take your time.", music, bars: whole, view: "sheet" });
  // The first speed only once if it goes well, the second one twice.
  for (const speed of speeds) steps.push({ do: "beat", once: speeds.length > 1 && speed === speeds[0], title: speed === speeds[0] ? "With the beat" : "With the beat again", text: `Play it at ${Math.round(speed * 100)}% of full speed. If you miss a note, keep going.`, music, bars: whole, view: "sheet", speed });
  return steps;
}
