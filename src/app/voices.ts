/** The sounds to choose from. All are recordings of real instruments. What is calculated here only stands in when a file doesn't arrive. */
export type SoundName = "grand" | "warm" | "close" | "electric" | "organ" | "harp" | "box";
interface Kind { title: string; /** How long a note goes on after the key comes up, in seconds. */ release: number; /** It has files of its own, which come when it is chosen. */ own?: boolean; loops?: boolean; /** Darker, above this frequency. */ dark?: number }
export const kinds: Record<SoundName, Kind> = {
  grand: { title: "Grand piano", release: 0.3 },
  warm: { title: "Soft, warm piano", release: 0.36, dark: 1100 },
  close: { title: "Bright grand piano, up close", release: 0.22, own: true },
  electric: { title: "Electric piano", release: 0.2, own: true },
  organ: { title: "Church organ", release: 0.2, own: true, loops: true },
  harp: { title: "Harp", release: 1, own: true },
  box: { title: "Music box", release: 1.2, own: true },
};

const every = (step: number, from: number, to: number) => Array.from({ length: 30 }, (_, i) => 21 + i * 3).filter((midi) => midi >= from && midi <= to && (midi - 21) % step === (step === 6 ? 3 : 0));
/** The recordings of one instrument, from soft to hard. A key that is played harder doesn't only get louder, it also sounds different. */
interface Bank { /** Which keys were recorded at each strength. */ levels: number[][]; /** Up to how hard each strength is used, and where its middle is. */ edges: number[]; centers: number[]; /** How much brighter a key gets between them, so that there are no steps. */ shine: number; file: (level: number, midi: number) => string; seconds: number[]; /** What usually sounds, and comes first. */ first: number; /** Needs to be put in the middle. */ uneven?: boolean }
const one = (name: string): Bank => ({ levels: [every(3, 21, 108)], edges: [], centers: [0.5], shine: 14, file: (_, midi) => `sounds/${name}/${midi}.mp3`, seconds: [9], first: 0, uneven: true });
export const banks: Record<Exclude<SoundName, "warm">, Bank> = {
  // Bengt Nilsson's Headroom Piano, CC BY 4.0. The microphones stood where somebody would listen.
  grand: { levels: [every(6, 21, 108), every(3, 21, 108), every(3, 21, 108), every(3, 21, 108), every(6, 21, 108)], edges: [0.22, 0.46, 0.66, 0.84], centers: [0.15, 0.36, 0.56, 0.75, 0.92], shine: 22, file: (level, midi) => `grand/${level + 1}/${midi}.mp3`, seconds: [9, 9, 9, 9, 9], first: 2 },
  // Alexander Holm's Salamander Grand Piano, CC BY 3.0. The microphones were 12 cm above the strings.
  close: { levels: [every(3, 33, 96), every(3, 21, 108), every(3, 33, 96)], edges: [0.4, 0.64], centers: [0.3, 0.52, 0.78], shine: 14, file: (level, midi) => `piano/${["soft/", "", "loud/"][level]}${midi}.mp3`, seconds: [6, 9, 6], first: 1, uneven: true },
  electric: { ...one("electric"), levels: [every(3, 21, 108), every(3, 21, 108)], edges: [0.64], centers: [0.45, 0.78], file: (level, midi) => `sounds/electric/${level ? "loud/" : ""}${midi}.mp3`, seconds: [9, 9] },
  organ: one("organ"), harp: one("harp"), box: one("box"),
};
/** Which recording a key needs, and how much brighter it has to become. */
export function touchOf(bank: Bank, velocity: number): { level: number; shine: number } {
  const at = bank.edges.findIndex((edge) => velocity < edge), level = at < 0 ? bank.edges.length : at;
  return { level, shine: Math.max(-7, Math.min(7, (velocity - bank.centers[level]) * bank.shine)) };
}
/** The recordings that can stand in, the best one first: another strength is better than a key from far away, which sounds like a toy. */
export function nearest(bank: Bank, level: number, midi: number): { level: number; midi: number }[] {
  const order = bank.levels.map((_, i) => i).sort((a, b) => Math.abs(a - level) - Math.abs(b - level) || Math.abs(a - bank.first) - Math.abs(b - bank.first));
  return order.flatMap((level) => bank.levels[level].filter((key) => Math.abs(key - midi) <= 3).sort((a, b) => Math.abs(a - midi) - Math.abs(b - midi)).slice(0, 2).map((midi) => ({ level, midi })));
}

/** One note as numbers. */
export function calculate(name: SoundName, midi: number, rate: number): Float32Array<ArrayBuffer> {
  const pitch = 440 * 2 ** ((midi - 69) / 12);
  const turn = 2 * Math.PI;
  const out = new Float32Array(Math.round(rate * (name === "organ" ? 4 : name === "box" ? 3.5 : 6)));
  const add = (frequency: number, loud: number, fall: number) => {
    if (frequency > rate * 0.45) return;
    // One turn of a pointer for each sample is much quicker than a sine.
    const c = Math.cos((turn * frequency) / rate), s = Math.sin((turn * frequency) / rate), less = Math.exp(-fall / rate);
    let x = 0, y = loud;
    for (let i = 0; i < out.length; i++) { out[i] += x; const next = (x * c + y * s) * less; y = (y * c - x * s) * less; x = next; }
  };
  if (name === "organ") {
    // Whole turns only, so that the end fits to the beginning.
    const fit = (frequency: number) => (Math.round((frequency * out.length) / rate) * rate) / out.length;
    for (const [times, loud] of [[1, 1], [2, 0.7], [3, 0.35], [4, 0.3], [6, 0.1], [8, 0.12]]) if (pitch * times < 7000) add(fit(pitch * times), loud, 0);
  } else if (name === "box") {
    for (const [times, loud, fall] of [[1, 1, 1.6], [2.01, 0.12, 3], [5.4, 0.22, 9], [8.9, 0.05, 18]]) add(pitch * times, loud, fall * (pitch / 520) ** 0.4);
  } else {
    // A bar that is struck: one wave shakes another, and that fades quickly. The short high ring is the hammer.
    const fall = 0.7 * (pitch / 260) ** 0.45;
    const most = Math.min(1.5, 700 / pitch);
    for (let i = 0; i < out.length; i++) {
      const t = i / rate;
      out[i] = Math.exp(-fall * t) * Math.sin(turn * pitch * t + most * Math.exp(-2.2 * t) * Math.sin(turn * pitch * t)) + (pitch * 14 < rate * 0.45 ? 0.07 * Math.exp(-16 * t) * Math.sin(turn * pitch * 14 * t) : 0);
    }
  }
  // It starts within 2 ms, or it would click.
  if (name !== "organ") for (let i = 0, soft = Math.round(rate * 0.002); i < soft; i++) out[i] *= i / soft;
  let sum = 0;
  const heard = Math.min(out.length, rate / 2);
  for (let i = 0; i < heard; i++) sum += out[i] ** 2;
  const even = 0.09 / Math.sqrt(sum / heard);
  for (let i = 0; i < out.length; i++) out[i] *= even;
  if (name !== "organ") for (let i = 0, end = Math.round(rate * 0.6); i < end; i++) out[out.length - 1 - i] *= i / end;
  return out;
}

/** Takes the rumble away that is below a note, and brings it to its place between the ears: low keys a bit left, high ones a bit right.
    In the recordings some neighbors are far apart, and with headphones a tune would jump from ear to ear. */
export function clean(channels: Float32Array[], midi: number, rate: number): void {
  if (midi >= 72) {
    const w = (2 * Math.PI * 440 * 2 ** ((midi - 69) / 12) * 0.55) / rate, a = Math.sin(w) / 1.414, c = Math.cos(w), n = 1 + a;
    const b0 = (1 + c) / 2 / n, b1 = -(1 + c) / n, a1 = (-2 * c) / n, a2 = (1 - a) / n;
    for (const channel of channels) {
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < channel.length; i++) { const x = channel[i], y = b0 * (x + x2) + b1 * x1 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; channel[i] = y; }
    }
  }
  if (channels.length < 2) return;
  const power = channels.map((channel) => { let sum = 1e-9; for (let i = 0, end = Math.min(channel.length, rate); i < end; i++) sum += channel[i] ** 2; return sum; });
  const wish = 10 ** ((2 - ((midi - 21) / 87) * 4) / 10);
  const all = power[0] + power[1];
  const gain = [Math.sqrt((all * wish) / (1 + wish) / power[0]), Math.sqrt(all / (1 + wish) / power[1])];
  // In some recordings one ear gets the opposite of the other, and that sounds hollow. So one of them is turned around.
  let same = 0;
  for (let i = 0, end = Math.min(channels[0].length, rate); i < end; i++) same += channels[0][i] * channels[1][i];
  if (same < 0) gain[1] = -gain[1];
  channels.forEach((channel, i) => { for (let k = 0; k < channel.length; k++) channel[k] *= gain[i]; });
}
