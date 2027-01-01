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
