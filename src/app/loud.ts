/** How loud a key is. The recordings were made at different loudness, so without this some keys would jump out,
    and a key that is pressed a little harder could even get quieter. */
const curve = [[21, -19.5], [42, -19.5], [60, -21.5], [78, -23.5], [84, -26.5], [96, -31.5], [108, -37]] as const;
/** The loudness that a key should have, in decibels. High strings are quieter on every piano. */
export function meant(midi: number): number {
  const at = curve.findIndex(([key]) => midi <= key);
  if (at < 1) return curve[at === 0 ? 0 : curve.length - 1][1];
  const [low, from] = curve[at - 1], [high, to] = curve[at];
  return from + ((midi - low) / (high - low)) * (to - from);
}
/** What a recording has to be multiplied with. `level` is how loud the recording is itself. */
export const gainFor = (midi: number, velocity: number, level: number) => 1.5 * 10 ** (Math.max(-8, Math.min(8, meant(midi) - level)) / 20) * (Math.max(0.06, velocity) / 0.5) ** 1.2;

/** How much of a key is above 2000 Hz when it is pressed normally, in decibels. */
const shine = [[21, -34], [45, -25], [60, -17], [72, -13.5], [84, -11.5], [90, -8]] as const;
/** How much brighter or darker a recording has to become. They differ a lot from key to key, and a tune would sound dull on one and sharp on the next.
    Harder is brighter, without steps between the three recordings. For the highest keys everything is up there, so only the force counts. */
export function shineFor(midi: number, velocity: number, bright: number): number {
  const force = (velocity - 0.5) * 18;
  if (midi > 90) return Math.max(-9, Math.min(9, force * 0.5));
  const at = Math.max(1, shine.findIndex(([key]) => midi <= key)), [low, from] = shine[at - 1], [high, to] = shine[at];
  // The filter begins at 2200 Hz, so it has to do a bit more than what is missing.
  const lacks = (from + ((midi - low) / (high - low)) * (to - from) - bright) * 1.5;
  return Math.max(-10, Math.min(10, Math.max(-8, Math.min(8, lacks)) + force));
}
/** How much of the first second is above 2000 Hz, in decibels. */
export function brightness(channel: Float32Array, rate: number): number {
  const w = (2 * Math.PI * 2000) / rate, c = Math.cos(w), end = Math.min(channel.length, rate);
  let all = 1e-12, above = 1e-12;
  // Two filters in a row, together as steep as needed.
  const [one, two] = [0.541, 1.307].map((q) => { const a = Math.sin(w) / (2 * q), n = 1 + a; return { b: (1 + c) / 2 / n, a1: (-2 * c) / n, a2: (1 - a) / n, x1: 0, x2: 0, y1: 0, y2: 0 }; });
  const pass = (f: typeof one, x: number) => { const y = f.b * (x - 2 * f.x1 + f.x2) - f.a1 * f.y1 - f.a2 * f.y2; f.x2 = f.x1; f.x1 = x; f.y2 = f.y1; f.y1 = y; return y; };
  for (let i = 0; i < end; i++) { const x = channel[i]; all += x * x; above += pass(two, pass(one, x)) ** 2; }
  return 10 * Math.log10(above / all);
}

/** Where the sound really starts, and how loud its first half second is. Every recording starts with a little silence, and you would hear it as a delay. */
export function measure(channels: Float32Array[], rate: number): { start: number; level: number } {
  let peak = 0;
  const look = Math.min(channels[0].length, rate);
  for (const channel of channels) for (let i = 0; i < look; i++) peak = Math.max(peak, Math.abs(channel[i]));
  let on = 0;
  while (on < look && channels.every((channel) => Math.abs(channel[on]) < peak * 0.03)) on++;
  let sum = 0;
  const end = Math.min(channels[0].length, on + rate / 2);
  for (const channel of channels) for (let i = on; i < end; i++) sum += channel[i] ** 2;
  return { start: Math.max(0, on - Math.round(rate / 1000)), level: 10 * Math.log10(Math.max(1e-9, sum / (channels.length * Math.max(1, end - on)))) };
}
