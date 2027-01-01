/** The room around the piano. Each one is calculated: first the sound that comes back from the walls, then the long fading. */
export type RoomName = "none" | "small" | "studio" | "hall" | "church" | "cathedral";
interface Room { title: string; /** Seconds until a note is gone. */ ring: number; /** How much longer low sounds ring, and how much shorter high ones. */ low: number; high: number; /** Seconds until the first wall answers, and until the sound is everywhere. */ first: number; grow: number; /** How loud it is beside the piano. */ loud: number }
export const rooms: Record<RoomName, Room> = {
  none: { title: "No room", ring: 0, low: 1, high: 1, first: 0, grow: 0, loud: 0 },
  small: { title: "Small room", ring: 0.45, low: 0.9, high: 0.6, first: 0.004, grow: 0.004, loud: 0.2 },
  studio: { title: "Music room", ring: 1.1, low: 1.05, high: 0.55, first: 0.01, grow: 0.012, loud: 0.27 },
  hall: { title: "Concert hall", ring: 2.2, low: 1.15, high: 0.45, first: 0.02, grow: 0.03, loud: 0.36 },
  church: { title: "Church", ring: 3.8, low: 1.1, high: 0.38, first: 0.028, grow: 0.05, loud: 0.42 },
  cathedral: { title: "Cathedral", ring: 6.5, low: 1.1, high: 0.28, first: 0.038, grow: 0.09, loud: 0.5 },
};

/** How loud the room is. The slider is in the middle when it is as meant. */
export const wetness = (name: RoomName, amount: number) => rooms[name].loud * (amount * 2) ** 1.5;

/** The answer of a room to one short clap, for the left and the right ear. It is the same each time. */
export function echoOf(name: RoomName, rate: number): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const { ring, low, high, first, grow } = rooms[name];
  const length = Math.max(1, Math.round(rate * (first + ring * 1.05)));
  const side = (seed: number) => {
    let state = seed;
    const dice = () => { state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const out = new Float32Array(length), begin = Math.round(first * rate);
    // 60 dB less after the time that it rings. Low, middle, and high sounds fade on their own.
    const less = [low, 1, high].map((times) => 10 ** (-3 / (ring * times * rate)));
    const under = (hertz: number) => 1 - Math.exp((-2 * Math.PI * hertz) / rate);
    const [a, b, c] = [under(300), under(3200), under(90)];
    const loud = [1, 1, 0.6], up = Math.exp(-1 / (grow * rate));
    let x = 0, y = 0, rumble = 0, still = 1, energy = 0;
    for (let i = begin; i < length; i++) {
      const noise = dice() * 2 - 1;
      x += (noise - x) * a; y += (noise - y) * b;
      still *= up;
      const now = (x * loud[0] + (y - x) * loud[1] + (noise - y) * loud[2]) * (1 - still);
      // What is very low would only boom.
      rumble += (now - rumble) * c;
      out[i] = now - rumble;
      energy += (loud[1] * (1 - still)) ** 2 / 3;
      for (let k = 0; k < 3; k++) loud[k] *= less[k];
    }
    // A few walls answer on their own before all of it becomes one.
    const walls = 9, far = 0.012 + grow * 1.6;
    for (let k = 0; k < walls; k++) {
      const at = begin + Math.round(far * rate * ((k + dice()) / walls) ** 1.3), one = Math.sqrt(energy * 0.5 / walls) * (1.3 - (0.6 * k) / walls) * (dice() < 0.5 ? -1 : 1);
      // A wall is softer than glass.
      for (let i = 0; i < 12 && at + i < length; i++) out[at + i] += (one * (1 - Math.cos((2 * Math.PI * (i + 1)) / 13))) / 13;
    }
    const even = 1 / Math.sqrt(energy * 1.5 || 1), end = Math.round(rate * Math.min(0.2, ring * 0.2));
    for (let i = 0; i < length; i++) out[i] *= even * Math.min(1, (length - i) / end);
    return out;
  };
  return [side(11), side(4711)];
}
