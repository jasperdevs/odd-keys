/** How a bit of a song is moved, and how fast it is played next. */
/** After two good runs it gets 5% faster, after two weak ones 10% slower. */
export function nextSpeed(speed: number, row: number): { speed: number; row: number } {
  if (row >= 2) return { speed: Math.min(1, Math.round((speed + 0.05) * 20) / 20), row: 0 };
  if (row <= -2) return { speed: Math.max(0.4, Math.round((speed - 0.1) * 20) / 20), row: 0 };
  return { speed, row };
}
/** The first and the last bar, moved or stretched by one. More than 8 bars isn't a small bit any more. */
export function moved([from, to]: [number, number], how: "earlier" | "later" | "shorter" | "longer", last: number): [number, number] {
  if (how === "earlier") return from > 0 ? [from - 1, to - 1] : [from, to];
  if (how === "later") return to < last ? [from + 1, to + 1] : [from, to];
  if (how === "shorter") return to > from ? [from, to - 1] : [from, to];
  return to - from >= 7 ? [from, to] : to < last ? [from, to + 1] : from > 0 ? [from - 1, to] : [from, to];
}
/** The same for what you practice: earlier and later go on by as many bars as you have, and it can be as long as you like. */
export function movedFar([from, to]: [number, number], how: "earlier" | "later" | "shorter" | "longer", last: number): [number, number] {
  const long = to - from;
  if (how === "earlier") { const start = Math.max(0, from - long - 1); return [start, start + long]; }
  if (how === "later") { const end = Math.min(last, to + long + 1); return [end - long, end]; }
  if (how === "shorter") return to > from ? [from, to - 1] : [from, to];
  return to < last ? [from, to + 1] : from > 0 ? [from - 1, to] : [from, to];
}
