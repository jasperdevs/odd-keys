/** Hears which keys of a piano were pressed, from the sound alone. It runs in the browser, and no sound leaves the computer.
    It waits for something new to begin, takes away what was already sounding, and explains the rest with the overtones of 88 strings.
    It is told which keys are expected. Those need less proof than a key that nobody asked for. */

export interface Heard { midi: number; /** Seconds since the start, when the key went down. */ at: number; velocity: number }
export interface Found { at: number; notes: { midi: number; share: number }[]; level: number; /** How loud it usually is. */ usual: number }

const LOW = 21, KEYS = 88, SIZE = 8192, PARTIALS = 14;
/** Strings are a little stiff, so their overtones are higher than those of an ideal one (Rigaud, David, and Daudet, 2013). */
const stiff = (midi: number) => Math.exp(0.0926 * midi - 13.64) + Math.exp(-0.0847 * midi - 5.82);
export const partial = (midi: number, k: number, cents = 0) => {
  const b = stiff(midi);
  return k * 440 * 2 ** ((midi - 69 + cents / 100) / 12) * Math.sqrt((1 + b * k * k) / (1 + b));
};
/** How strong an overtone usually is. Low strings hardly sound their lowest one. */
const strength = (midi: number, k: number) => {
  const fall = midi < 48 ? 0.12 : midi < 72 ? 0.12 + (midi - 48) * 0.02 : 0.6 + (midi - 72) * 0.04;
  const weak = midi < 45 ? Math.min(1, (k / (1 + (45 - midi) / 8)) ** 1.2) : 1;
  return Math.exp(-fall * (k - 1)) * weak;
};

/** A fast Fourier transform. What comes back is how strong each frequency is. */
function spectrum(real: Float64Array, imag: Float64Array, cos: Float64Array, sin: Float64Array) {
  const n = real.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const a = real[i]; real[i] = real[j]; real[j] = a; }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1, step = n / size;
    for (let from = 0; from < n; from += size) for (let k = 0; k < half; k++) {
      const a = from + k, b = a + half, c = cos[k * step], s = sin[k * step];
      const x = real[b] * c + imag[b] * s, y = imag[b] * c - real[b] * s;
      real[b] = real[a] - x; imag[b] = imag[a] - y; real[a] += x; imag[a] += y;
    }
  }
}
const waves = (n: number) => ({ cos: Float64Array.from({ length: n / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / n)), sin: Float64Array.from({ length: n / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / n)) });

export class Ear {
  readonly rate: number;
  private ring = new Float32Array(1 << 16);
  private written = 0;
  private hop: number;
  private long: number;
  private bins: number;
  private big = waves(SIZE);
  private small = waves(1024);
  private strings: Float64Array[] = [];
  private before = new Float64Array(200);
  private earlier = new Float64Array(200);
  private flux: number[] = [];
  private lastFlux = 0;
  private done = 0;
  private first = 0;
  private last = 0;
  /** How loud the piano was lately, in decibels. */
  private usual = -99;
  private middle = NaN;
  private latest = new Float64Array(0);
  private fresh = new Float64Array(0);
  constructor(rate: number, cents = 0) {
    this.rate = rate;
    this.hop = Math.round(rate / 100);
    this.long = Math.round(rate * 0.09);
    this.bins = Math.ceil((5000 / rate) * SIZE);
    this.tune(cents);
  }
  /** The microphone itself starts with a jump, so the first moment doesn't count. */
  get awake() { return this.written > this.rate * 0.4; }
  /** Not every piano is at the usual pitch. */
  tune(cents: number) {
    const wide = (SIZE / this.long) * 2;
    this.strings = Array.from({ length: KEYS }, (_, i) => {
      const one = new Float64Array(this.bins);
      for (let k = 1; k <= PARTIALS; k++) {
        const bin = (partial(LOW + i, k, cents) / this.rate) * SIZE;
        if (bin > this.bins - 1) break;
        for (let b = Math.max(0, Math.ceil(bin - wide)); b <= Math.min(this.bins - 1, bin + wide); b++) one[b] += strength(LOW + i, k) * (0.5 + 0.5 * Math.cos((Math.PI * (b - bin)) / wide));
      }
      const sum = one.reduce((a, b) => a + b, 0) || 1;
      return one.map((x) => x / sum);
    });
  }
  private at(i: number) { return this.ring[i & (this.ring.length - 1)]; }

  /** Takes the next bit of sound. Gives back what began about a tenth of a second ago, or null. */
  push(block: Float32Array, expected: number[] = []): Found[] {
    const out: Found[] = [];
    for (let i = 0; i < block.length; i++) {
      this.ring[this.written++ & (this.ring.length - 1)] = block[i];
      if (this.written % this.hop === 0 && this.written > 4096) { const one = this.step(expected); if (one) out.push(one); }
    }
    return out;
  }
  private step(expected: number[]): Found | null {
    // How much louder each part of the sound got within 20 ms.
    const real = new Float64Array(1024), imag = new Float64Array(1024);
    for (let i = 0; i < 1024; i++) real[i] = this.at(this.written - 1024 + i) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 1024));
    spectrum(real, imag, this.small.cos, this.small.sin);
    const now = new Float64Array(200);
    let sum = 0;
    for (let b = 1; b < 200; b++) { now[b] = Math.log1p(200 * Math.hypot(real[b], imag[b]) / 32); sum += Math.max(0, now[b] - this.earlier[b]); }
    this.earlier = this.before;
    this.before = now;
    const usual = [...this.flux].sort((a, b) => a - b)[this.flux.length >> 1] ?? 0;
    this.flux.push(sum);
    if (this.flux.length > 80) this.flux.shift();
    const time = this.written;
    const rises = sum > usual * 1.5 + 6 && sum >= this.lastFlux;
    this.lastFlux = sum;
    if (rises && this.awake) {
      if (!this.first && time - this.done > this.rate * 0.05) this.first = this.last = time;
      else if (this.first && time - this.first < this.rate * 0.07) this.last = time;
    }
    // The window for the new sound has to be full.
    if (!this.first || time - this.last < this.long) return null;
    const found = this.look(this.first - Math.round(this.rate * 0.02), this.last, expected);
    this.done = time - this.long + Math.round(this.rate * 0.02);
    this.first = 0;
    return found;
  }
  private strengthOf(from: number) {
    const real = new Float64Array(SIZE), imag = new Float64Array(SIZE);
    for (let i = 0; i < this.long; i++) real[i] = this.at(from + i) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / this.long));
    spectrum(real, imag, this.big.cos, this.big.sin);
    const out = new Float64Array(this.bins);
    // Below the lowest useful sound there is only rumble.
    for (let b = Math.ceil((50 / this.rate) * SIZE); b < this.bins; b++) out[b] = (Math.hypot(real[b], imag[b]) / this.long) * 4;
    return out;
  }
  private look(begin: number, last: number, expected: number[]): Found | null {
    const after = this.strengthOf(last), old = this.strengthOf(begin - this.long);
    let sum = 0;
    // The square root keeps one loud overtone from hiding the quiet strings.
    const fresh = after.map((x, b) => Math.max(0, x - old[b]));
    let level = 0;
    for (const x of fresh) level += x * x;
    // The knock of the hammer is spread out, a string is a narrow peak. What is all around is the knock.
    const step = 24, around: number[] = [];
    for (let b = 0; b < this.bins + step; b += step) around.push([...fresh.slice(Math.max(0, b - 60), b + 60)].sort((x, y) => x - y)[60] ?? 0);
    for (let b = 0; b < this.bins; b++) {
      const at = b / step, low = Math.floor(at);
      const knock = around[low] + (around[low + 1] - around[low]) * (at - low);
      sum += fresh[b] = Math.sqrt(Math.max(0, fresh[b] - knock * 1.6));
    }
    const loud = 10 * Math.log10(level + 1e-12);
    if (!sum) return null;
    const share = this.explain(fresh, expected);
    // A key that comes up, a chair, or an echo is much quieter than the notes before it. A soft note is, too, but it is one that was expected.
    const known = expected.reduce((x, midi) => x + (share[midi - LOW] ?? 0), 0);
    const clear = Math.max(...share);
    if (loud < this.usual - (known > 0.2 ? 32 : clear > 0.34 ? 24 : 15)) return null;
    this.usual = Math.max(loud, this.usual - 1.5);
    this.middle = Number.isNaN(this.middle) ? loud : this.middle * 0.92 + loud * 0.08;
    this.latest = after;
    this.fresh = fresh;
    return { at: begin / this.rate, notes: share.map((x, i) => ({ midi: LOW + i, share: x })).filter((one) => one.share > 0.01).sort((a, b) => b.share - a.share), level: loud, usual: this.middle };
  }
  /** How many cents the last sound is away from where this key usually is. */
  offset(midi: number): number {
    let best = 0, most = 0;
    for (let cents = -150; cents <= 150; cents += 2) {
      let sum = 0;
      for (let k = 1; k <= 5; k++) { const bin = (partial(midi, k, cents) / this.rate) * SIZE, low = Math.floor(bin); sum += Math.sqrt((this.latest[low] ?? 0) + ((this.latest[low + 1] ?? 0) - (this.latest[low] ?? 0)) * (bin - low)); }
      if (sum > most) { most = sum; best = cents; }
    }
    return best;
  }
  /** How much the last sound is like this key, on a piano that is this many cents away. */
  like(midi: number, cents: number): number {
    const { strings } = this;
    this.tune(cents);
    const share = this.explain(this.fresh, [])[midi - LOW];
    this.strings = strings;
    return share;
  }
  /** Finds the strings that together sound like this. */
  private explain(sound: Float64Array, expected: number[]): number[] {
    const part = Float64Array.from({ length: KEYS }, (_, i) => (expected.includes(LOW + i) ? 3 : 1));
    const guess = new Float64Array(this.bins);
    for (let round = 0; round < 40; round++) {
      guess.fill(1e-7);
      for (let i = 0; i < KEYS; i++) { const p = part[i]; if (p < 1e-7) continue; const s = this.strings[i]; for (let b = 0; b < this.bins; b++) guess[b] += p * s[b]; }
      for (let b = 0; b < this.bins; b++) guess[b] = sound[b] / guess[b];
      for (let i = 0; i < KEYS; i++) { if (part[i] < 1e-7) continue; const s = this.strings[i]; let x = 0; for (let b = 0; b < this.bins; b++) x += s[b] * guess[b]; part[i] *= x; }
    }
    const all = part.reduce((a, b) => a + b, 0) || 1;
    return [...part].map((x) => x / all);
  }
}

/** Overtones of one string fall on these other strings, counted in keys. */
export const echoes = new Set([12, 19, 24, 28, 31, 34, 36]);
/** Which keys were pressed. The expected ones need little proof. For another one it has to be clear, because a false "wrong" is worse than a missed one. */
export function decide({ notes }: Found, expected: number[], { proof = 0.035, clear = 0.13 } = {}): number[] {
  const share = new Map(notes.map((one) => [one.midi, one.share]));
  const hits = expected.filter((midi) => (share.get(midi) ?? 0) >= proof);
  const there = (midi: number, x: number, least: number) => (share.get(midi) ?? 0) >= least && Math.max(share.get(midi) ?? 0, expected.includes(midi) ? 1 : 0) > x * 0.6;
  const others = notes.filter(({ midi, share: x }) => !expected.includes(midi) && x >= (midi < 30 ? clear * 2.5 : clear)
    // An overtone or an undertone of something that is really there.
    && !notes.some((one) => echoes.has(Math.abs(midi - one.midi)) && there(one.midi, x, proof) && (one.midi < midi || one.share > x))).map(({ midi }) => midi);
  // The rest of a chord hides easily. If nothing speaks against it, what is there is enough.
  if (!others.length && hits.length >= expected.length / 2 && expected.every((midi) => (share.get(midi) ?? 0) >= proof * 0.4) && hits.reduce((sum, midi) => sum + share.get(midi)!, 0) > 0.45) return expected;
  return [...hits, ...others];
}
/** Below this the strings are too close together to tell them apart this quickly. But that it was low is clear. */
export const isLow = ({ notes }: Found) => notes.reduce((sum, { midi, share }) => sum + (midi < 54 ? share : 0), 0) > 0.6;
