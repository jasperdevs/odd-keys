/** A piano without a cable: the microphone hears what you play. The sound stays in this browser tab. */
import { after, now } from "./clock.ts";
import { decide, Ear, echoes, isLow, type Found } from "./ear.ts";
import { input } from "./input.ts";
import { sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { settings } from "./store.ts";
import { voice } from "./voice.ts";

/** Between these keys it hears exactly. All songs of the course fit in. */
export const HEARS = { low: 36, high: 84 };

class Microphone {
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private ear: Ear | null = null;
  private ups = new Map<number, number>();
  /** While the piano is tuned in: gets how far middle C is from its usual pitch, and how much the sound was like it. */
  onPitch: ((cents: number, near: number) => void) | null = null;
  get can() { return !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== "undefined"; }

  /** A click while the page is still starting it must not turn on a second one. */
  private starting: Promise<void> | null = null;
  start(): Promise<void> { return this.starting ??= this.begin().finally(() => { this.starting = null; }); }
  private async begin(): Promise<void> {
    if (this.stream) return;
    // What makes speech clear on a call takes music apart.
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
    const context = new AudioContext();
    try {
      await context.audioWorklet.addModule(`${import.meta.env.BASE_URL}assets/ear.js`);
      const node = new AudioWorkletNode(context, "ear", { numberOfOutputs: 0 });
      const ear = new Ear(context.sampleRate, settings.cents);
      let first = -1, ready = () => {};
      const awake = new Promise<void>((done) => { ready = done; });
      node.port.onmessage = ({ data }: MessageEvent<{ block: Float32Array; end: number }>) => {
        if (first < 0) first = data.end - data.block.length;
        if (ear.awake) ready();
        for (const found of ear.push(data.block, this.expected())) this.heard(found, now() - (context.currentTime - first / context.sampleRate - found.at) * 1000);
      };
      context.createMediaStreamSource(stream).connect(node);
      this.ear = ear;
      void context.resume();
      // Nobody should be asked to play before it listens. A browser that waits for a click doesn't hold up the rest.
      await Promise.race([awake, new Promise((done) => setTimeout(done, 2000))]);
    } catch (error) { for (const track of stream.getTracks()) track.stop(); void context.close(); throw error; }
    this.stream = stream;
    this.context = context;
    for (const track of stream.getTracks()) track.onended = () => this.stop(true);
    input.listen(true);
  }
  async startIfAllowed(): Promise<boolean> {
    try {
      const { state } = await navigator.permissions.query({ name: "microphone" as PermissionName });
      if (state !== "granted") return false;
      await this.start();
      return true;
    } catch { return false; }
  }
  /** Lost: it stopped by itself, because it was unplugged or taken away. */
  stop(lost = false) {
    if (!this.stream) return;
    for (const track of this.stream.getTracks()) { track.onended = null; track.stop(); }
    void this.context?.close();
    this.stream = this.context = this.ear = null;
    input.listen(false, lost);
  }
  tune(cents: number) { this.ear?.tune(cents); }

  /** The keys that the screen is waiting for. */
  private expected(): number[] {
    const { wants } = stage;
    if (this.onPitch) return [];
    if (wants.kind === "keys") return wants.keys;
    if (wants.kind === "beat") return [...new Set(wants.notes.filter((note) => note.at > now() - 480 && note.at < now() + 260).map((note) => note.midi))];
    return [];
  }
  private heard(found: Found, time: number) {
    if (document.hidden) return;
    // Its own voice isn't the piano.
    if (this.onPitch && voice.talking) return;
    if (this.onPitch) { const cents = this.ear!.offset(60); this.onPitch(cents, this.ear!.like(60, cents)); return; }
    const expected = this.expected();
    const { kind } = stage.wants;
    let keys = decide(found, expected);
    // At the ends of the piano it can't tell which key it was. For a button it is enough that it was low or high.
    const away = expected.find((midi) => midi < HEARS.low || midi > HEARS.high);
    if (!keys.length && found.notes.length) {
      if (isLow(found)) keys = [away !== undefined && away < HEARS.low ? away : HEARS.low];
      else if (away !== undefined && away > HEARS.high) keys = [away];
      else if (kind === "choose") keys = [found.notes[0].midi];
    }
    if (kind === "choose") keys = keys.slice(0, 1);
    if (settings.speakers) {
      // What this computer plays or says comes back through the microphone.
      const own = sound.ringing();
      const sure = expected.length > 0 && expected.reduce((sum, midi) => sum + (found.notes.find((one) => one.midi === midi)?.share ?? 0), 0) > 0.5;
      if ((voice.talking || (own.length && kind !== "beat")) && !sure) return;
      keys = keys.filter((midi) => !own.some((mine) => mine === midi || (!expected.includes(midi) && echoes.has(Math.abs(mine - midi)))));
    }
    // How loud a key is compared to the ones before it is what counts, because every microphone is different.
    const velocity = Math.max(0.12, Math.min(1, 0.55 * 10 ** ((found.level - 10 * Math.log10(Math.max(1, keys.length)) - found.usual) / 26)));
    // A wrong key first: with the last right one the exercise goes on.
    for (const midi of keys.sort((a, b) => Number(expected.includes(a)) - Number(expected.includes(b)))) {
      if (midi > HEARS.high && !expected.includes(midi) && kind !== "choose") continue;
      const held = input.held.get(midi);
      if (held && time - held.time < 150) continue;
      this.up(midi);
      input.down(midi, velocity, "piano", time);
      // It can't hear for sure when a key comes up. So a key counts as down for a moment, long enough for a chord that isn't quite together.
      this.ups.set(midi, after(expected.length ? 900 : 180, () => this.up(midi)));
    }
  }
  private up(midi: number) { clearTimeout(this.ups.get(midi)); this.ups.delete(midi); input.up(midi, "piano"); }
}
export const microphone = new Microphone();
