/** The sound: a recorded grand piano, and a click for the beat. */
import { after } from "./clock.ts";
import { input } from "./input.ts";
import { settings } from "./store.ts";

/** Every third key was recorded, the ones between are bent a little. Alexander Holm's Salamander Grand Piano, CC BY 3.0. */
export const recorded = Array.from({ length: 30 }, (_, i) => 21 + i * 3).map((midi) => ({ midi, url: `${import.meta.env.BASE_URL}assets/piano/${midi}.mp3` }));

interface Voice { source: AudioBufferSourceNode; gain: GainNode }

class Sound {
  private context: AudioContext | null = null;
  private out!: GainNode;
  private buffers = new Map<number, AudioBuffer>();
  private playing = new Map<number, Voice>();
  private kept = new Set<number>();
  private timers = new Set<number>();
  private loading: Promise<void> | null = null;

  /** Browsers allow sound only after a click or a key. */
  wake() {
    if (!this.context) {
      this.context = new AudioContext({ latencyHint: "interactive" });
      const press = this.context.createDynamicsCompressor();
      press.threshold.value = -14;
      press.ratio.value = 4;
      this.out = this.context.createGain();
      this.out.connect(press).connect(this.context.destination);
      this.volume();
    }
    void this.context.resume();
    this.loading ??= this.load();
  }
  volume() { if (this.context) this.out.gain.value = settings.volume ** 1.6 * 1.6; }

  private async load() {
    // The middle of the piano first, that is where lessons start.
    const order = [...recorded].sort((a, b) => Math.abs(a.midi - 60) - Math.abs(b.midi - 60));
    const one = async () => {
      for (let next = order.shift(); next; next = order.shift()) {
        try {
          const data = await (await fetch(next.url)).arrayBuffer();
          this.buffers.set(next.midi, this.shorten(await this.context!.decodeAudioData(data)));
        } catch { /* a neighbor takes over */ }
      }
    };
    await Promise.all([one(), one(), one(), one()]);
  }

  /** Some recordings ring for half a minute. 9 seconds are enough, and take a third of the memory. */
  private shorten(whole: AudioBuffer): AudioBuffer {
    const length = Math.min(whole.length, whole.sampleRate * 9);
    const short = this.context!.createBuffer(whole.numberOfChannels, length, whole.sampleRate);
    const fade = Math.min(length, whole.sampleRate * 2);
    for (let channel = 0; channel < whole.numberOfChannels; channel++) {
      const part = whole.getChannelData(channel).slice(0, length);
      if (length < whole.length) for (let i = 0; i < fade; i++) part[length - fade + i] *= 1 - i / fade;
      short.copyToChannel(part, channel);
    }
    return short;
  }

  private start(midi: number, velocity: number, wait = 0) {
    if (!this.context) return;
    let best: number | null = null;
    for (const at of this.buffers.keys()) if (best === null || Math.abs(at - midi) < Math.abs(best - midi)) best = at;
    if (best === null) return;
    this.stop(midi, 0.05);
    const source = this.context.createBufferSource();
    source.buffer = this.buffers.get(best)!;
    source.playbackRate.value = 2 ** ((midi - best) / 12);
    const soft = this.context.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 1200 + 14000 * velocity ** 1.5;
    const gain = this.context.createGain();
    gain.gain.value = 0.12 + 0.88 * velocity ** 1.7;
    source.connect(soft).connect(gain).connect(this.out);
    source.start(this.context.currentTime + wait / 1000);
    this.playing.set(midi, { source, gain });
  }
  private stop(midi: number, seconds = 0.22) {
    const voice = this.playing.get(midi);
    if (!voice || !this.context) return;
    this.playing.delete(midi);
    // The highest strings of a piano have no dampers.
    const at = this.context.currentTime;
    voice.gain.gain.setTargetAtTime(0, at, midi > 90 ? 0.6 : seconds / 3);
    voice.source.stop(at + (midi > 90 ? 3 : seconds * 2));
  }

  /** What you play yourself, if the computer makes the sound. */
  playedDown(midi: number, velocity: number) { this.kept.delete(midi); this.start(midi, velocity); }
  playedUp(midi: number) { if (input.pedalDown) this.kept.add(midi); else this.stop(midi); }
  pedal(down: boolean) { if (!down) { for (const midi of this.kept) this.stop(midi); this.kept.clear(); } }

  /** What OddKeys plays for you: from the computer, or on the piano itself. */
  note(midi: number, ms: number, velocity = 0.55, wait = 0) {
    const onPiano = settings.examples === "piano" && !!input.piano;
    if (onPiano) this.later(wait, () => input.send([0x90, midi, Math.round(velocity * 127)]));
    else this.start(midi, velocity, wait);
    this.later(wait + ms, () => { if (onPiano) input.send([0x80, midi, 0]); else this.stop(midi); });
  }
  private later(ms: number, what: () => void) {
    const timer = after(ms, () => { this.timers.delete(timer); what(); });
    this.timers.add(timer);
  }
  /** Stops everything that OddKeys plays. */
  quiet() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    for (const midi of [...this.playing.keys()]) this.stop(midi);
    if (settings.examples === "piano" && input.piano) input.send([0xb0, 123, 0]);
  }

  click(strong: boolean, wait = 0) { this.tone(strong ? 1568 : 1047, strong ? 0.3 : 0.2, 0.05, wait / 1000); }
  /** Two soft tones up: done. */
  done() { if (settings.sounds) { this.tone(659, 0.09, 0.12); this.tone(988, 0.09, 0.16, 0.09); } }
  private tone(hertz: number, loud: number, seconds: number, wait = 0) {
    if (!this.context) return;
    const at = this.context.currentTime + wait;
    const source = this.context.createOscillator();
    const gain = this.context.createGain();
    source.type = "triangle";
    source.frequency.value = hertz;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(loud, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    source.connect(gain).connect(this.out);
    source.start(at);
    source.stop(at + seconds + 0.02);
  }
}

export const sound = new Sound();
