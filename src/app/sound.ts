/** The sound: a recorded grand piano, and a click for the beat. */
import { after, real } from "./clock.ts";
import { input } from "./input.ts";
import { gainFor, measure } from "./loud.ts";
import { settings } from "./store.ts";

/** Every third key was recorded, the ones between are bent a little. Alexander Holm's Salamander Grand Piano, CC BY 3.0.
    A piano that is played harder doesn't only get louder, it also sounds different. So there are three recordings of the middle keys. */
type Touch = "soft" | "middle" | "loud";
export const recorded = (["middle", "loud", "soft"] as Touch[]).flatMap((touch) => Array.from({ length: 30 }, (_, i) => 21 + i * 3)
  .filter((midi) => touch === "middle" || (midi >= 33 && midi <= 96))
  .map((midi) => ({ midi, touch, url: `${import.meta.env.BASE_URL}assets/piano/${touch === "middle" ? "" : `${touch}/`}${midi}.mp3` })));

/** The highest string was recorded a semitone too high. This brings it in line with its neighbors, in semitones. */
export const sharp = (recording: number) => (recording === 108 ? -0.6 : 0);

interface Voice { source: AudioBufferSourceNode; gain: GainNode }

class Sound {
  private context: AudioContext | null = null;
  private out!: GainNode;
  private buffers: Record<Touch, Map<number, AudioBuffer>> = { soft: new Map(), middle: new Map(), loud: new Map() };
  private playing = new Map<number, Voice>();
  private kept = new Set<number>();
  private timers = new Set<number>();
  private loading: Promise<void> | null = null;

  /** Browsers allow sound only after a click or a key. */
  wake() {
    if (!this.context) {
      this.context = new AudioContext({ latencyHint: "interactive" });
      this.out = this.context.createGain();
      void this.limit(this.context, this.out);
      this.volume();
    }
    void this.context.resume();
    this.loading ??= this.load();
  }
  private async limit(context: BaseAudioContext, out: AudioNode) {
    // What browsers bring along for this waits a few milliseconds. It is only here until our own is loaded, or if that doesn't work.
    const theirs = new DynamicsCompressorNode(context, { threshold: -6, knee: 6, ratio: 12, attack: 0.001 });
    out.connect(theirs).connect(context.destination);
    try {
      await context.audioWorklet.addModule(`${import.meta.env.BASE_URL}assets/limiter.js`);
      const ours = new AudioWorkletNode(context, "limiter", { outputChannelCount: [2] });
      ours.connect(context.destination);
      out.disconnect();
      out.connect(ours);
    } catch { /* theirs stays */ }
  }
  volume() { if (this.context) this.out.gain.value = settings.volume ** 1.6 * 1.6; }

  private async load() {
    // The middle of the piano first, that is where lessons start.
    const order = [...recorded].sort((a, b) => Number(a.touch !== "middle") - Number(b.touch !== "middle") || Math.abs(a.midi - 60) - Math.abs(b.midi - 60));
    const one = async () => {
      for (let next = order.shift(); next; next = order.shift()) {
        try {
          const data = await (await fetch(next.url)).arrayBuffer();
          this.buffers[next.touch].set(next.midi, this.shorten(await this.context!.decodeAudioData(data), next.touch === "middle" ? 9 : 6));
        } catch { /* a neighbor takes over */ }
      }
    };
    await Promise.all([one(), one(), one(), one(), one(), one()]);
    this.loaded = true;
  }
  private loaded = false;
  /** Waits for the recordings of these keys, but not forever. */
  async ready(midis: number[]) {
    for (let i = 0; i < 60 && !this.loaded && this.context?.state === "running" && midis.some((midi) => !this.nearest("middle", midi)); i++) await new Promise((done) => setTimeout(done, 100));
  }
  /** The recording that is next to this key. One from further away sounds like a toy, so then it is better to be silent. */
  private nearest(touch: Touch, midi: number) {
    for (const away of [0, -1, 1, -2, 2]) { const buffer = this.buffers[touch].get(midi + away); if (buffer) return { buffer, bend: 2 ** ((sharp(midi + away) - away) / 12) }; }
    return null;
  }

  /** Some recordings ring for half a minute. A few seconds are enough, and take a third of the memory. */
  private shorten(whole: AudioBuffer, seconds: number): AudioBuffer {
    const { start, level } = measure(Array.from({ length: whole.numberOfChannels }, (_, i) => whole.getChannelData(i)), whole.sampleRate);
    const length = Math.min(whole.length - start, whole.sampleRate * seconds);
    const short = new AudioBuffer({ numberOfChannels: whole.numberOfChannels, length, sampleRate: whole.sampleRate });
    this.levels.set(short, level);
    const fade = Math.min(length, whole.sampleRate * 2);
    for (let channel = 0; channel < whole.numberOfChannels; channel++) {
      const part = whole.getChannelData(channel).slice(start, start + length);
      if (start + length < whole.length) for (let i = 0; i < fade; i++) part[length - fade + i] *= 1 - i / fade;
      short.copyToChannel(part, channel);
    }
    return short;
  }

  private levels = new WeakMap<AudioBuffer, number>();

  /** Called when something should sound but the browser still wants a click. */
  onSilent: (() => void) | null = null;

  private start(midi: number, velocity: number, wait = 0, ms = 0): Voice | null {
    if (!this.context) return null;
    // Before the first click browsers keep a page silent. Notes would pile up and all sound at once.
    if (this.context.state !== "running") { this.onSilent?.(); return null; }
    const touch: Touch = velocity < 0.4 ? "soft" : velocity > 0.64 ? "loud" : "middle";
    const found = this.nearest(touch, midi) ?? this.nearest("middle", midi);
    if (!found) return null;
    // The same string can only sound once, but until then it goes on.
    const from = this.context.currentTime + wait / 1000;
    const before = this.playing.get(midi);
    if (before) this.fade(before, 0.05, from);
    const source = this.context.createBufferSource();
    source.buffer = found.buffer;
    source.playbackRate.value = found.bend;
    const gain = this.context.createGain();
    gain.gain.value = gainFor(midi, velocity, this.levels.get(found.buffer) ?? -21);
    source.connect(gain).connect(this.out);
    source.start(from);
    const voice = { source, gain };
    this.playing.set(midi, voice);
    if (ms) {
      this.examples.add(voice);
      source.onended = () => { this.examples.delete(voice); if (this.playing.get(midi) === voice) this.playing.delete(midi); };
      this.fade(voice, midi > 90 ? 1.8 : 0.22, from + ms / 1000);
    }
    return voice;
  }
  /** What OddKeys plays, so that it can be stopped without cutting off your own notes. */
  private examples = new Set<Voice>();
  private fade({ source, gain }: Voice, seconds: number, at: number) {
    gain.gain.setTargetAtTime(0, at, seconds / 3);
    source.stop(at + seconds * 2);
  }
  private stop(midi: number) {
    const voice = this.playing.get(midi);
    if (!voice || !this.context || this.examples.has(voice)) return;
    this.playing.delete(midi);
    // The highest strings of a piano have no dampers.
    this.fade(voice, midi > 90 ? 1.8 : 0.22, this.context.currentTime);
  }

  /** What you play yourself, if the computer makes the sound. */
  playedDown(midi: number, velocity: number) { this.kept.delete(midi); this.start(midi, velocity); }
  playedUp(midi: number) { if (input.pedalDown) this.kept.add(midi); else this.stop(midi); }
  pedal(down: boolean) { if (!down) { for (const midi of this.kept) this.stop(midi); this.kept.clear(); } }

  /** What OddKeys plays for you: from the computer, or on the piano itself. */
  note(midi: number, ms: number, velocity = 0.55, wait = 0) {
    const onPiano = settings.examples === "piano" && !!input.piano;
    // Only its own sound ends with it: the same key may have been played again meanwhile.
    if (onPiano) {
      const mine = {};
      this.later(wait, () => { this.onPiano.set(midi, mine); input.send([0x90, midi, Math.round(velocity * 127)]); });
      this.later(wait + ms, () => { if (this.onPiano.get(midi) === mine) { this.onPiano.delete(midi); input.send([0x80, midi, 0]); } });
    } else {
      // The rate of the clock is only different in the test that plays the whole course.
      this.start(midi, velocity, real(wait), real(ms));
    }
  }
  private onPiano = new Map<number, object>();
  private later(ms: number, what: () => void) {
    const timer = after(ms, () => { this.timers.delete(timer); what(); });
    this.timers.add(timer);
  }
  /** Stops everything that OddKeys plays. */
  quiet() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    if (this.context) for (const voice of [...this.examples]) {
      voice.gain.gain.cancelScheduledValues(this.context.currentTime);
      this.fade(voice, 0.1, this.context.currentTime);
    }
    if (settings.examples === "piano" && input.piano) input.send([0xb0, 123, 0]);
  }

  get silent() { return !!this.context && this.context.state !== "running"; }
  /** A dry knock like that of a wooden metronome. It has no pitch, so it never clashes with the music. */
  click(strong: boolean, wait = 0) {
    if (!this.context || this.silent) return;
    const at = this.context.currentTime + wait / 1000;
    const length = Math.round(this.context.sampleRate * 0.03);
    this.knock ??= (() => { const noise = this.context!.createBuffer(1, length, this.context!.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length / 7)); return noise; })();
    const source = this.context.createBufferSource();
    source.buffer = this.knock;
    const wood = this.context.createBiquadFilter();
    wood.type = "bandpass";
    wood.frequency.value = strong ? 2300 : 1500;
    wood.Q.value = 3;
    const gain = this.context.createGain();
    gain.gain.value = strong ? 1.8 : 1.1;
    source.connect(wood).connect(gain).connect(this.out);
    source.start(at);
  }
  private knock: AudioBuffer | null = null;
  /** Signs for somebody who looks at the keys and not at the screen. They come from where the examples come from. */
  private sign(notes: [midi: number, wait: number][], loud: number, ms: number) {
    if (!settings.sounds) return;
    for (const [midi, wait] of notes) this.note(midi, ms, loud, wait);
  }
  /** This exercise is over. */
  done() { this.sign([[84, 0], [91, 110]], 0.5, 420); }
  /** Over, but it is worth another try. */
  over() { this.sign([[79, 0], [79, 160]], 0.45, 260); }
  /** The whole lesson is over. */
  lesson() { this.sign([[79, 0], [84, 110], [88, 220], [91, 330], [96, 480]], 0.55, 700); }
  /** Right, and on to the next one. Quiet, because it comes often. */
  right() { this.sign([[96, 0]], 0.28, 110); }
  wrong() { this.sign([[41, 0]], 0.4, 130); }
}

export const sound = new Sound();
