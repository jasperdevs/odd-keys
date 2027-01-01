/** The sounds to choose from. All are recordings of real instruments. What is calculated here only stands in when a file doesn't arrive. */
export type SoundName = "grand" | "warm" | "electric" | "organ" | "harp" | "box";
interface Kind { title: string; /** How long a note goes on after the key comes up, in seconds. */ release: number; /** Not the grand piano: it has files of its own in assets/sounds. */ own?: boolean; /** Recorded a second time, played hard. */ loud?: boolean; loops?: boolean; /** The darkest and quietest recordings, below this frequency. */ dark?: number }
export const kinds: Record<SoundName, Kind> = {
  grand: { title: "Classical grand piano", release: 0.22 },
  warm: { title: "Soft, warm piano", release: 0.3, dark: 1500 },
  electric: { title: "Electric piano", release: 0.2, own: true, loud: true },
  organ: { title: "Church organ", release: 0.2, own: true, loops: true },
  harp: { title: "Harp", release: 1, own: true },
  box: { title: "Music box", release: 1.2, own: true },
};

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
  const [left, right] = channels;
  const even = Math.sqrt(power[0] / power[1]);
  // In some recordings one ear gets the opposite of the other. That sounds hollow, as if the piano was behind you. So one of them is turned around.
  let same = 0;
  for (let i = 0, end = Math.min(left.length, rate); i < end; i++) same += left[i] * right[i];
  const turned = same < 0 ? -even : even;
  let middle = 1e-9, sides = 1e-9;
  for (let i = 0, end = Math.min(left.length, rate); i < end; i++) { const r = right[i] * turned; middle += (left[i] + r) ** 2; sides += (left[i] - r) ** 2; }
  // Then each key is equally wide. Without this a tune changes from narrow to wide and back.
  const wide = Math.min(2, Math.sqrt((middle / sides) * 10 ** -0.5));
  const gain = [Math.sqrt((2 * wish) / (1 + wish)), Math.sqrt(2 / (1 + wish))];
  for (let k = 0; k < left.length; k++) {
    const r = right[k] * turned, m = (left[k] + r) / 2, s = ((left[k] - r) / 2) * wide;
    left[k] = (m + s) * gain[0];
    right[k] = (m - s) * gain[1];
  }
}
