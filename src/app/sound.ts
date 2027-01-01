/** The sound: a recorded grand piano in a recorded room, other instruments, and a click for the beat. */
import type { Hit } from "./band.ts";
import { after, real } from "./clock.ts";
import { input } from "./input.ts";
import { loops } from "./loops.ts";
import { gainFor, measure } from "./loud.ts";
import { type RoomName, rooms, wetness } from "./rooms.ts";
import { settings } from "./store.ts";
import { banks, calculate, clean, kinds, nearest, type SoundName, touchOf } from "./voices.ts";

type BankName = keyof typeof banks;
const bankOf = (name: SoundName): BankName => (name === "warm" ? "grand" : name);
const address = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;
/** Every recording of an instrument. What usually sounds comes first, and the middle of the keys, because that is where lessons start. */
const filesOf = (name: BankName) => banks[name].levels.flatMap((keys, level) => keys.map((midi) => ({ level, midi, url: address(banks[name].file(level, midi)) })))
  .sort((a, b) => Math.abs(a.level - banks[name].first) - Math.abs(b.level - banks[name].first) || Math.abs(a.midi - 60) - Math.abs(b.midi - 60));
/** The piano and its room, which also have to be there without the internet. */
export const recorded = () => [...filesOf("grand").map(({ url }) => url), ...Object.keys(rooms).filter((name) => name !== "none").map((name) => address(`rooms/${name}.mp3`))];

/** The highest string of the close piano was recorded a semitone too high. This brings it in line with its neighbors, in semitones. */
export const sharp = (recording: number) => (recording === 108 ? -0.6 : 0);

/** How many recordings there are of each stroke, and how loud each kind is beside the piano. */
const strokes: Record<string, number> = { kick: 4, snare: 4, stick: 4, hat: 8, "bass-36": 2, "bass-39": 2, "bass-42": 2, "bass-45": 2 };
const levels = { kick: 0.42, snare: 0.34, stick: 0.4, hat: 0.13, bass: 0.7 };

/** What the end of an exercise sounds like, a little higher each time. All of them fit together. */
const climb = [[79, 84], [81, 86], [84, 88], [86, 91], [88, 93], [91, 96], [93, 98], [96, 100]];

interface Voice { source: AudioScheduledSourceNode; gain: GainNode }

class Sound {
  private context: AudioContext | null = null;
  private out!: GainNode;
  /** Every note goes through here first: tone, then the room. */
  private notes!: BiquadFilterNode;
  private around: { name: RoomName; echo: ConvolverNode; wet: GainNode } | null = null;
  private halls = new Map<RoomName, Promise<AudioBuffer | null>>();
  /** What was recorded: for each instrument and each strength, the keys that are here already. */
  private own = new Map<BankName, Map<number, AudioBuffer>[]>();
  private repeats = new WeakMap<AudioBuffer, [from: number, length: number]>();
  private playing = new Map<number, Voice>();
  private kept = new Set<number>();
  private timers = new Set<number>();

  /** Browsers allow sound only after a click or a key. */
  wake() {
    if (!this.context) {
      this.context = new AudioContext({ latencyHint: "interactive" });
      this.out = this.context.createGain();
      void this.limit(this.context, this.out);
      this.notes = new BiquadFilterNode(this.context, { type: "highshelf", frequency: 1800 });
      this.notes.connect(this.out);
      this.volume();
      this.choose();
    }
    void this.context.resume();
    void this.fetchOwn("grand");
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
  /** Takes over the sound and the tone from the settings. */
  choose() {
    if (!this.context) return;
    const kind = kinds[settings.sound];
    this.notes.gain.value = settings.tone * 9;
    this.enter();
    // Every sound takes a lot of memory. Only the grand piano and the one you chose stay.
    for (const name of this.own.keys()) if (name !== "grand" && name !== settings.sound) this.own.delete(name);
    if (kind.own) void this.fetchOwn(bankOf(settings.sound));
  }
  /** Puts the piano in the room from the settings. */
  private enter() {
    const context = this.context!;
    // Through speakers the microphone would hear a room long after the key.
    const name = input.listening && settings.speakers ? "none" : settings.room, loud = wetness(name, settings.around);
    if (this.around && this.around.name !== name) {
      const { echo, wet } = this.around;
      this.around = null;
      // It fades, or you would hear a click.
      this.notes.disconnect(echo);
      wet.gain.setTargetAtTime(0, context.currentTime, 0.05);
      setTimeout(() => wet.disconnect(), 400);
    }
    if (!this.around && loud > 0) {
      const echo = new ConvolverNode(context, { disableNormalization: true }), wet = new GainNode(context, { gain: loud * rooms[name].even });
      this.notes.connect(echo).connect(wet).connect(this.out);
      const mine = this.around = { name, echo, wet };
      // Until it is here you hear only the piano.
      void this.fetchRoom(name).then((buffer) => { if (buffer && this.around === mine) echo.buffer = buffer; });
    }
    if (this.around) this.around.wet.gain.setTargetAtTime(loud * rooms[name].even, context.currentTime, 0.02);
  }
  private fetchRoom(name: RoomName): Promise<AudioBuffer | null> {
    const before = this.halls.get(name);
    if (before) return before;
    const one = fetch(address(`rooms/${name}.mp3`)).then((answer) => answer.arrayBuffer()).then((data) => this.context!.decodeAudioData(data)).catch(() => { this.halls.delete(name); return null; });
    this.halls.set(name, one);
    return one;
  }
  /** When the middle keys of the sound and the room you chose are there, or after a few seconds. */
  async tuned() {
    const name = bankOf(settings.sound);
    for (let i = 0; i < 60 && this.context && ((this.own.get(name)?.[banks[name].first].size ?? 0) < 12 || (this.around && !this.around.echo.buffer)); i++) await new Promise((done) => setTimeout(done, 100));
  }
  private async fetchOwn(name: BankName) {
    if (this.own.has(name)) return;
    const kind = kinds[name], from = banks[name], bank = from.levels.map(() => new Map<number, AudioBuffer>());
    this.own.set(name, bank);
    const order = filesOf(name);
    const one = async () => {
      for (let next = order.shift(); next; next = order.shift()) {
        const { level, midi, url } = next;
        // Something else was chosen meanwhile.
        if (this.own.get(name) !== bank) return;
        try {
          const buffer = this.shorten(await this.context!.decodeAudioData(await (await fetch(url)).arrayBuffer()), from.seconds[level], midi, !!from.uneven);
          if (kind.loops) { this.repeats.set(buffer, loops[midi]); this.levels.set(buffer, -23); }
          bank[level].set(midi, buffer);
        } catch { if (level === from.first && name !== "grand" && name !== "close") bank[level].set(midi, this.calculated(name, midi)); /* Or a neighbor takes over. */ }
        // So that nothing on the screen gets stuck.
        await new Promise((done) => setTimeout(done));
      }
    };
    await Promise.all(Array.from({ length: name === "grand" ? 6 : 4 }, one));
    if (name === "grand") this.loaded = true;
  }
  private calculated(name: SoundName, midi: number): AudioBuffer {
    const { sampleRate } = this.context!;
    const data = calculate(name, midi, sampleRate);
    const whole = new AudioBuffer({ numberOfChannels: 1, length: data.length, sampleRate });
    whole.copyToChannel(data, 0);
    this.levels.set(whole, -21);
    return whole;
  }
  volume() { if (this.context) this.out.gain.value = settings.volume ** 1.6 * 1.6; }

  private loaded = false;
  /** Waits for the recordings of these keys, but not forever. */
  async ready(midis: number[]) {
    for (let i = 0; i < 60 && !this.loaded && this.context?.state === "running" && midis.some((midi) => !this.find("grand", banks.grand.first, midi)); i++) await new Promise((done) => setTimeout(done, 100));
  }
  /** The best recording for this key that is here already. */
  private find(name: BankName, level: number, midi: number) {
    const bank = this.own.get(name);
    for (const one of bank ? nearest(banks[name], level, midi) : []) { const buffer = bank![one.level].get(one.midi); if (buffer) return { buffer, bend: 2 ** (((name === "close" ? sharp(one.midi) : 0) + midi - one.midi) / 12) }; }
    return null;
  }

  /** Some recordings ring for half a minute. A few seconds are enough, and take a third of the memory. */
  private shorten(whole: AudioBuffer, seconds: number, midi: number, uneven: boolean): AudioBuffer {
    const channels = Array.from({ length: whole.numberOfChannels }, (_, i) => whole.getChannelData(i));
    if (uneven) clean(channels, midi, whole.sampleRate);
    const { start, level } = measure(channels, whole.sampleRate);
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
    const kind = kinds[settings.sound];
    const name = bankOf(settings.sound);
    // A warm piano is never played hard.
    const force = kind.dark ? Math.min(velocity, 0.45) : velocity, touch = touchOf(banks[name], force);
    const found = this.find(name, touch.level, midi) ?? this.find("grand", touchOf(banks.grand, force).level, midi);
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
    // A warm piano has felt between hammer and string. Otherwise only the overtones change, or a high key would get quieter between two recordings.
    const color = kind.dark ? new BiquadFilterNode(this.context, { type: "lowpass", Q: 0.3, frequency: Math.max(kind.dark, 440 * 2 ** ((midi - 69) / 12) * 2.2) * (0.6 + velocity * 0.8) })
      : new BiquadFilterNode(this.context, { type: "highshelf", frequency: Math.max(2200, 440 * 2 ** ((midi - 69) / 12) * 3.5), gain: touch.shine });
    if (kind.loops) source.loop = true;
    const repeat = this.repeats.get(found.buffer);
    if (repeat) { source.loopStart = repeat[0]; source.loopEnd = repeat[0] + repeat[1]; }
    if (kind.loops) { const loud = gain.gain.value; gain.gain.setValueAtTime(0, from); gain.gain.linearRampToValueAtTime(loud, from + 0.012); }
    source.connect(color).connect(gain).connect(this.notes);
    source.start(from);
    const voice = { source, gain };
    this.playing.set(midi, voice);
    if (ms) {
      this.examples.add(voice);
      this.rings.push({ midi, until: performance.now() + wait + ms + 300 });
      source.onended = () => { this.examples.delete(voice); if (this.playing.get(midi) === voice) this.playing.delete(midi); };
      this.fade(voice, this.release(midi), from + ms / 1000);
    }
    return voice;
  }
  private rings: { midi: number; until: number }[] = [];
  /** The keys that OddKeys plays now or just played. */
  ringing(): number[] { this.rings = this.rings.filter(({ until }) => until > performance.now()); return this.rings.map(({ midi }) => midi); }
  /** What OddKeys plays, so that it can be stopped without cutting off your own notes. */
  private examples = new Set<Voice>();
  private fade({ source, gain }: Voice, seconds: number, at: number) {
    gain.gain.setTargetAtTime(0, at, seconds / 3);
    source.stop(at + seconds * 2);
  }
  private release(midi: number) { const kind = kinds[settings.sound]; if (kind.own && settings.sound !== "close") return kind.release; /* Long low strings need more time until the felt has stopped them. */ return midi > 90 ? 1.8 : kind.release * (1.9 - ((midi - 21) / 69) * 0.9); }
  private stop(midi: number) {
    const voice = this.playing.get(midi);
    if (!voice || !this.context || this.examples.has(voice)) return;
    this.playing.delete(midi);
    // The highest strings of a piano have no dampers.
    this.fade(voice, this.release(midi), this.context.currentTime);
  }

  /** What you play yourself, if the computer makes the sound. */
  playedDown(midi: number, velocity: number) {
    this.kept.delete(midi);
    const { context } = this;
    if (!context || context.state === "running") { this.start(midi, velocity); return; }
    // The sound was asleep and wakes with this key. The key is heard too, but not if a click comes much later.
    const from = performance.now(), press = input.held.get(midi);
    void context.resume().then(() => { if (performance.now() - from < 400 && input.held.get(midi) === press) this.start(midi, velocity); }, () => {});
  }
  playedUp(midi: number) { if (input.pedalDown) this.kept.add(midi); else this.stop(midi); }
  pedal(down: boolean) { if (!down) { for (const midi of this.kept) this.stop(midi); this.kept.clear(); } }

  /** What OddKeys plays for you: from the computer, or on the piano itself. */
  /** Here: on this computer, also when examples play on the piano. */
  note(midi: number, ms: number, velocity = 0.55, wait = 0, here = false) {
    const onPiano = !here && settings.examples === "piano" && !!input.piano && !input.listening;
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
    // Not every piano knows "all notes off", so each key is let go as well.
    for (const midi of this.onPiano.keys()) input.send([0x80, midi, 0]);
    this.onPiano.clear();
    if (settings.examples === "piano" && input.piano && !input.listening) input.send([0xb0, 123, 0]);
  }

  get silent() { return !!this.context && this.context.state !== "running"; }
  /** A dry knock like that of a wooden metronome. It has no pitch, so it never clashes with the music. */
  click(strong: boolean, wait = 0, loud = strong ? 1.8 : 1.1) {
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
    gain.gain.value = loud;
    source.connect(wood).connect(gain).connect(this.out);
    source.start(at);
  }
  private knock: AudioBuffer | null = null;
  /** The band is a real drum kit and a plucked double bass. A few strokes of each, so that no two in a row are the same. */
  private strokes = new Map<string, AudioBuffer>();
  private turns = new Map<string, number>();
  private bandLoading: Promise<unknown> | null = null;
  loadBand(): Promise<unknown> {
    if (!this.context) return Promise.resolve();
    const { context } = this;
    return this.bandLoading ??= Promise.all(Object.entries(strokes).flatMap(([what, many]) => Array.from({ length: many }, (_, i) => `${what}-${i + 1}`)).map(async (name) => {
      try { this.strokes.set(name, await context.decodeAudioData(await (await fetch(`${import.meta.env.BASE_URL}assets/sounds/band/${name}.mp3`)).arrayBuffer())); } catch { /* That stroke is calculated. */ }
    }));
  }
  /** Plays a recorded stroke. Says no when it isn't here yet. */
  private stroke(one: Hit, ms: number, at: number): boolean {
    const kind = one.what === "bass" ? `bass-${Math.min(45, 36 + Math.round((one.midi - 36) / 3) * 3)}` : one.what;
    const turn = (this.turns.get(kind) ?? 0) % strokes[kind] + 1, buffer = this.strokes.get(`${kind}-${turn}`);
    if (!buffer) return false;
    this.turns.set(kind, turn);
    const source = new AudioBufferSourceNode(this.context!, { buffer }), gain = new GainNode(this.context!, { gain: one.what === "bass" ? levels.bass : levels[one.what] * one.loud });
    source.connect(gain).connect(this.out);
    if (one.what === "bass") {
      source.playbackRate.value = 2 ** ((one.midi - Number(kind.slice(5))) / 12);
      gain.gain.setTargetAtTime(0, at + real(ms) / 1000, 0.05);
      this.endable(source, gain);
    }
    source.start(at);
    if (one.what === "bass") source.stop(at + real(ms) / 1000 + 0.4);
    return true;
  }
  /** A bass note is long, so it has to stop when the song is left. */
  private endable(source: AudioScheduledSourceNode, gain: GainNode) { const voice = { source, gain }; this.examples.add(voice); source.onended = () => this.examples.delete(voice); }
  /** One drum or bass note of the band. Until the recordings are here, it is calculated. */
  hit(one: Hit, ms: number, wait = 0) {
    if (!this.context || this.silent) return;
    const context = this.context, at = context.currentTime + real(wait) / 1000;
    if (this.stroke(one, ms, at)) return;
    const gain = new GainNode(context, { gain: 0 });
    gain.connect(this.out);
    const fall = (loud: number, seconds: number) => { gain.gain.setValueAtTime(loud, at); gain.gain.exponentialRampToValueAtTime(0.001, at + seconds); return at + seconds; };
    const tone = (type: OscillatorType, from: number, to: number, seconds: number, end: number, into: AudioNode = gain) => {
      const source = new OscillatorNode(context, { type, frequency: from });
      source.frequency.setValueAtTime(from, at);
      source.frequency.exponentialRampToValueAtTime(to, at + seconds);
      source.connect(into);
      source.start(at);
      source.stop(end);
      return source;
    };
    if (one.what === "bass") {
      const pitch = 440 * 2 ** ((one.midi - 69) / 12), end = at + real(ms) / 1000;
      const soft = new BiquadFilterNode(context, { type: "lowpass", frequency: pitch * 5, Q: 0.5 });
      soft.connect(gain);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.2, at + 0.008);
      gain.gain.setTargetAtTime(0.11, at + 0.02, 0.25);
      gain.gain.setTargetAtTime(0, end, 0.03);
      this.endable(tone("triangle", pitch, pitch, 0.01, end + 0.2, soft), gain);
      return;
    }
    if (one.what === "kick") return void tone("sine", 130, 46, 0.09, fall(0.42 * one.loud, 0.26));
    const hat = one.what === "hat", end = fall((hat ? 0.09 : 0.24) * one.loud, hat ? 0.05 : 0.16);
    this.hiss ??= (() => { const noise = context.createBuffer(1, Math.round(context.sampleRate * 0.2), context.sampleRate), data = noise.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1; return noise; })();
    const source = new AudioBufferSourceNode(context, { buffer: this.hiss });
    source.connect(new BiquadFilterNode(context, hat ? { type: "highpass", frequency: 7000 } : { type: "bandpass", frequency: 1900, Q: 0.6 })).connect(gain);
    source.start(at);
    source.stop(end);
    if (!hat) tone("triangle", 210, 160, 0.06, end);
  }
  private hiss: AudioBuffer | null = null;
  /** Signs for somebody who looks at the keys and not at the screen. They come from where the examples come from. */
  private sign(notes: [midi: number, wait: number][], loud: number, ms: number) {
    if (!settings.sounds) return;
    for (const [midi, wait] of notes) this.note(midi, ms, loud, wait);
  }
  /** This exercise is over. */
  done() {
    // Each one that goes well is a step higher, so a good lesson climbs.
    const [low, high] = climb[Math.min(this.well++, climb.length - 1)];
    this.bells([[low, 0], [high, 95]], 0.5);
  }
  private well = 0;
  /** Over, but it is worth another try. */
  over() { this.well = Math.max(0, this.well - 1); this.sign([[79, 0], [79, 160]], 0.45, 260); }
  /** The whole lesson is over. */
  lesson() { this.well = 0; this.bells([[60, 0], [67, 0], [76, 0], [79, 90], [84, 180], [88, 270], [91, 360], [96, 480], [103, 640]], 0.5); }
  /** One star lands. The third one is the highest. */
  star(which: number, wait: number) { this.bells([[[84, 88, 91][which] ?? 91, wait], [[91, 95, 96][which] ?? 96, wait + 50], ...(which > 1 ? [[100, wait + 130], [103, wait + 210], [108, wait + 290]] as [number, number][] : [])], 0.55); }
  /** A new level. */
  level() { this.bells([[72, 0], [79, 110], [84, 220], [91, 330], [96, 330]], 0.55); }
  /** A button under the mouse. */
  tap() { if (settings.sounds) this.click(false, 0, 0.16); }
  /** Small bells: soft at the start, clear, and quickly gone. If you hear examples on your own piano, it plays them. */
  private bells(notes: [midi: number, wait: number][], loud: number) {
    if (!settings.sounds) return;
    if (settings.examples === "piano" && input.piano && !input.listening) { for (const [midi, wait] of notes) this.note(midi, 420, loud, wait); return; }
    if (!this.context || this.silent) return;
    const { context } = this;
    for (const [midi, wait] of notes) {
      const at = context.currentTime + real(wait) / 1000, pitch = 440 * 2 ** ((midi - 69) / 12), ring = Math.max(0.5, 2.6 - (midi - 60) * 0.03);
      const side = new StereoPannerNode(context, { pan: Math.max(-0.5, Math.min(0.5, (midi - 82) / 36)) });
      side.connect(this.notes);
      this.rings.push({ midi, until: performance.now() + wait + ring * 700 });
      // A bell is not one tone. What is above it fades first, and that is what makes it soft.
      for (const [times, part, lasts] of [[1, 1, 1], [2, 0.22, 0.6], [3.01, 0.13, 0.3], [5.4, 0.07, 0.12]] as const) {
        if (pitch * times > context.sampleRate * 0.42) continue;
        const source = new OscillatorNode(context, { frequency: pitch * times }), gain = new GainNode(context, { gain: 0 });
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(loud * part * 0.17, at + 0.004);
        gain.gain.setTargetAtTime(0, at + 0.004, (ring * lasts) / 4.5);
        source.connect(gain).connect(side);
        source.start(at);
        source.stop(at + ring * lasts * 1.6);
        if (times === 1) this.endable(source, gain);
      }
    }
  }
  // Nothing sounds for a single right key: it would play into what you play. The key turns green, that is enough.
  wrong() { this.sign([[41, 0]], 0.4, 130); }
}

export const sound = new Sound();
