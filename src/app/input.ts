/** Everything you can play on: a piano by cable or Bluetooth, the piano on the screen, and the letters of the computer. */
import { canBluetooth, chooseBluetooth, knownBluetooth, type BluetoothPiano } from "./ble.ts";
import { now } from "./clock.ts";

export type Source = "piano" | "screen" | "letters";
export interface Press { midi: number; velocity: number; time: number; source: Source }

type Events = { down: Press; up: Press; pedal: boolean; change: void };
type Listener<K extends keyof Events> = (event: Events[K]) => void;

const letters = "awsedftgyhujkolp;'";

class Input {
  /** The keys that are down now, with when they were pressed. */
  held = new Map<number, Press>();
  pedalDown = false;
  /** The name of the piano that is connected, or "" for none. */
  piano = "";
  /** The connection was lost, and OddKeys is trying to get it back. */
  waiting = false;
  /** The microphone hears the piano. It knows which key and when, but not how long, and nothing about the pedal. */
  listening = false;
  /** Tells whether this piano notices how hard a key is pressed. */
  velocities = new Set<number>();
  private bluetooth: BluetoothPiano | null = null;
  private midi: MIDIAccess | null = null;
  private listeners: { [K in keyof Events]: Set<Listener<K>> } = { down: new Set(), up: new Set(), pedal: new Set(), change: new Set() };

  on<K extends keyof Events>(kind: K, listener: Listener<K>): () => void {
    this.listeners[kind].add(listener);
    return () => { this.listeners[kind].delete(listener); };
  }
  private tell<K extends keyof Events>(kind: K, event: Events[K]) { for (const listener of [...this.listeners[kind]]) listener(event); }

  down(midi: number, velocity: number, source: Source, time = now()) {
    // Bluetooth can lose the release of a key. Then the next press counts all the same, but not one that only arrives twice.
    const before = this.held.get(midi);
    if (source === "piano" && before?.source === "piano" && time - before.time > 60) this.up(midi, source);
    if (midi < 21 || midi > 108 || this.held.has(midi)) return;
    const press = { midi, velocity, time, source };
    this.held.set(midi, press);
    if (source === "piano") this.velocities.add(velocity);
    this.tell("down", press);
  }
  up(midi: number, source: Source) {
    const press = this.held.get(midi);
    if (!press) return;
    this.held.delete(midi);
    this.tell("up", { ...press, time: now(), source });
  }
  pedal(down: boolean) {
    if (down === this.pedalDown) return;
    this.pedalDown = down;
    this.tell("pedal", down);
  }
  private release() { for (const midi of [...this.held.keys()]) this.up(midi, "piano"); this.pedal(false); }

  private heard = (message: number[] | Uint8Array) => {
    const [status, a, b] = message;
    const kind = status & 0xf0;
    // A second tab in the background hears the piano too, but nobody plays in it.
    if (this.listening) return;
    if (kind === 0x90 && b > 0) { if (!document.hidden) this.down(a, b / 127, "piano"); }
    else if (kind === 0x80 || kind === 0x90) this.up(a, "piano");
    else if (kind === 0xb0 && a === 64) this.pedal(b >= 64);
  };

  /** Listens to pianos on a cable. Some browsers ask first. */
  async cable(): Promise<boolean> {
    if (!navigator.requestMIDIAccess) return false;
    if (!this.midi) {
      this.midi = await navigator.requestMIDIAccess();
      this.midi.addEventListener("statechange", () => this.look());
    }
    // Whoever chooses the cable is done with Bluetooth, also when that is still looking for a piano that was turned off.
    if (this.bluetooth && this.ports().length) { this.release(); this.bluetooth.close(); this.bluetooth = null; this.waiting = false; this.piano = ""; }
    this.look();
    return !!this.piano;
  }
  /** Already allowed, so it can be done without a question. */
  async cableIfAllowed(): Promise<boolean> {
    try {
      const { state } = await navigator.permissions.query({ name: "midi" as PermissionName });
      return state === "granted" ? await this.cable() : false;
    } catch { return false; }
  }
  /** Windows has an input of its own that isn't a piano, and so do virtual cables that nobody plays. */
  private ports() { return [...this.midi!.inputs.values()].filter((port) => port.state === "connected" && !/through|wavetable/i.test(port.name ?? "")); }
  private look() {
    const inputs = this.ports();
    for (const port of inputs) port.onmidimessage = (event) => { if (event.data) this.heard(event.data); };
    if (this.bluetooth || this.listening) return;
    const name = inputs[0]?.name ?? "";
    if (name !== this.piano) {
      // Also when another one is still there: what was held on this one never comes up.
      if (this.piano) this.release();
      this.piano = name;
      this.had ||= !!name;
      if (name) this.deaf = false;
      this.tell("change", undefined);
    }
  }

  /** A piano was there, and now it isn't. */
  get cut() { return this.waiting || (this.had && !this.piano); }
  private had = false;
  /** It was the microphone that stopped. */
  deaf = false;
  /** What happened, and what helps. */
  get why() { return this.deaf ? "The microphone stopped. Turn it on again at the top of the screen." : this.waiting ? "The connection to your piano was lost. OddKeys is looking for it." : "Your piano is disconnected. Check that it is on and connected."; }
  private lost = () => { this.release(); this.waiting = true; this.tell("change", undefined); };
  private back = () => { this.waiting = false; this.tell("change", undefined); };
  private gone = () => { this.bluetooth = null; this.piano = ""; this.waiting = false; if (this.midi) this.look(); this.tell("change", undefined); };
  private watch = { heard: this.heard, lost: this.lost, back: this.back, gone: this.gone };
  private use(piano: BluetoothPiano | null) {
    if (!piano) return false;
    this.bluetooth?.close();
    this.bluetooth = piano;
    this.piano = piano.name;
    this.had = true;
    this.deaf = false;
    this.waiting = false;
    this.tell("change", undefined);
    return true;
  }
  /** This connection, to remember how late its notes are. */
  get device() { return this.piano && `${this.listening ? "mic" : this.bluetooth ? "bluetooth" : "cable"} ${this.piano}`; }
  canBluetooth = canBluetooth;
  async chooseBluetooth() { return this.use(await chooseBluetooth(this.watch)); }
  async knownBluetooth() { return this.use(await knownBluetooth(this.watch)); }

  listen(on: boolean, lost = false) {
    this.release();
    this.listening = on;
    this.waiting = false;
    if (on) { this.bluetooth?.close(); this.bluetooth = null; }
    this.piano = on ? "Microphone on" : "";
    this.had = this.deaf = lost;
    if (!on && this.midi) this.look();
    this.tell("change", undefined);
  }

  /** Plays something on the piano itself, if it listens. */
  send(message: number[]) {
    if (this.bluetooth) this.bluetooth.send(message);
    else for (const port of this.midi?.outputs.values() ?? []) if (!/wavetable|through/i.test(port.name ?? "")) port.send(message);
  }

  /** The middle row of the computer's keyboard is an octave from middle C, the row above has the black keys. */
  listenToLetters() {
    // With Shift, the last two are other signs.
    const key = (event: KeyboardEvent) => letters.indexOf(({ ":": ";", '"': "'" } as Record<string, string>)[event.key] ?? event.key.toLowerCase());
    /** Shift can change between down and up, so the place of the key counts for its release. */
    const pressed = new Map<string, number>();
    window.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || (event.target as HTMLElement).matches?.("input, select, textarea")) return;
      const at = key(event);
      if (at >= 0) { pressed.set(event.code, 60 + at); this.down(60 + at, event.shiftKey ? 0.95 : 0.6, "letters"); }
    });
    window.addEventListener("keyup", (event) => { const midi = pressed.get(event.code); pressed.delete(event.code); if (midi) this.up(midi, "letters"); });
    window.addEventListener("blur", () => { for (const [midi, press] of this.held) if (press.source !== "piano") this.up(midi, press.source); });
  }
}

export const input = new Input();
