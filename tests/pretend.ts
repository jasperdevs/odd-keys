/** A pretended piano, and a robot that plays on it. */
import type { Browser, BrowserContextOptions, Page } from "playwright-core";

/** Runs inside the page. */
export function robot({ rate, slips }: { rate: number; slips: number }) {
  const { stage, setRate, now } = (window as any).oddkeys;
  const port = (window as any).piano;
  setRate(rate);
  const send = (...data: number[]) => port.onmidimessage?.({ data: new Uint8Array(data) });
  const down = (midi: number, velocity = 0.6) => send(0x90, midi, Math.round(velocity * 127));
  const up = (midi: number) => send(0x80, midi, 0);
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms / rate));
  let last: unknown = null;
  let since = now();
  let before = -1;
  const loop = async () => {
    for (;;) {
      const wants = stage.wants;
      if (wants !== last) { last = wants; since = now(); }
      if (wants.kind === "choose" && now() - since > 650) {
        const key = 21 + Math.round(((wants.main + 0.5) / wants.count) * 87);
        down(key); await wait(80); up(key);
        since = now();
      } else if (wants.kind === "keys" && wants.keys.length && now() - since > 60) {
        if (Math.random() < slips) { const wrong = wants.keys[0] + 1; if (!wants.keys.includes(wrong) && wrong < 109) { down(wrong); await wait(40); up(wrong); } }
        for (const key of wants.keys) down(key, wants.velocity);
        if (wants.pedal) { await wait(80); send(0xb0, 64, 127); await wait(120); }
        if (wants.smooth) { if (before >= 0) up(before); before = wants.keys[0]; await wait(60); if (stage.wants.kind !== "keys") { up(before); before = -1; } }
        else { await wait(70); for (const key of wants.keys) up(key); }
        if (wants.pedal) { await wait(700); send(0xb0, 64, 0); await wait(200); }
        since = now();
      } else if (wants.kind === "beat") {
        const todo = wants.notes.map((note: object) => ({ ...note, state: 0 }));
        while (stage.wants === wants) {
          for (const note of todo) {
            if (note.state === 0 && now() >= note.at - 25 * rate / 4) { note.state = 1; up(note.midi); down(note.midi); }
            else if (note.state === 1 && now() >= note.until) { note.state = 2; if (!todo.some((other: any) => other !== note && other.midi === note.midi && other.state === 1)) up(note.midi); }
          }
          await new Promise((done) => setTimeout(done, 4));
        }
        for (const note of todo) up(note.midi);
      } else await new Promise((done) => setTimeout(done, 5));
    }
  };
  void loop();
}

/** Somebody who has never played: slow, often wrong, uneven, and with chords that don't come together. Runs inside the page. */
export function beginner({ rate, level }: { rate: number; level: number }) {
  const { stage, setRate, now, progress } = (window as any).oddkeys;
  const port = (window as any).piano;
  setRate(rate);
  const send = (...data: number[]) => port.onmidimessage?.({ data: new Uint8Array(data) });
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms / rate));
  const odd = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const force = (wish = 0.6) => Math.max(8, Math.min(127, Math.round((wish + odd() * 0.2) * 127)));
  const diary: { screens: number; results: { title: string; accuracy: number; main: string }[]; paces: number[] } = { screens: 0, results: [], paces: [] };
  (window as any).diary = diary;
  const tap = async (midi: number, ms = 220, velocity = force()) => { send(0x90, midi, velocity); await wait(ms); send(0x80, midi, 0); };
  let held: number[] = [];
  const loop = async () => {
    for (;;) {
      const wants = stage.wants;
      if (held.length && wants.kind !== "keys") { for (const key of held) send(0x80, key, 0); held = []; }
      if (wants.kind === "choose") {
        await wait(1500 + Math.random() * 1500);
        if (stage.wants !== wants) continue;
        const accuracy = document.querySelector(".accuracy strong")?.textContent;
        if (accuracy) { diary.results.push({ title: document.querySelector("h1")!.textContent!, accuracy: parseInt(accuracy), main: document.querySelector(".zone.main, .zone[data-main]")?.textContent ?? String(wants.main) }); diary.paces.push(progress.pace); }
        diary.screens++;
        await tap(21 + Math.round(((wants.main + 0.5) / wants.count) * 87));
      } else if (wants.kind === "keys" && wants.keys.length) {
        await wait(700 + Math.random() * 2200);
        if (stage.wants !== wants) continue;
        if (Math.random() < level) { await tap(Math.max(21, Math.min(108, wants.keys[0] + [1, -1, 2, -2, 3][Math.floor(Math.random() * 5)]))); await wait(400); if (stage.wants !== wants) continue; }
        for (const key of wants.keys) { send(0x90, key, wants.velocity ? Math.round(wants.velocity * 127) : force()); await wait(Math.random() * 120); }
        if (wants.pedal) { await wait(150); send(0xb0, 64, 127); await wait(200); }
        // Beginners let go before they press the next key, or a while after it.
        const old = held; held = [];
        if (old.length) { await wait(60); for (const key of old) send(0x80, key, 0); }
        if (wants.smooth && Math.random() > level && stage.wants.kind === "keys") { held = wants.keys; await wait(60); }
        else { await wait(200 + Math.random() * 200); for (const key of wants.keys) send(0x80, key, 0); }
        if (wants.pedal) { await wait(700); send(0xb0, 64, 0); await wait(200); }
      } else if (wants.kind === "beat") {
        const drag = 40 + odd() * 60;
        for (const note of wants.notes) {
          if (Math.random() < level * 0.5) continue;
          const key = Math.random() < level * 0.6 ? note.midi + (Math.random() < 0.5 ? 2 : -2) : note.midi;
          const at = note.at + drag + odd() * 260 * Math.min(1, level * 3);
          setTimeout(() => { if (stage.wants === wants) send(0x90, key, force()); }, Math.max(0, at - now()) / rate);
          setTimeout(() => send(0x80, key, 0), Math.max(0, at + (note.until - note.at) * (0.6 + Math.random() * 0.4) - now()) / rate);
        }
        while (stage.wants === wants) await wait(50);
        await wait(600);
      } else await wait(40);
    }
  };
  void loop();
}

/** Takes the voice out of the page. Runs inside it, before anything else. */
export function silence() {
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: Object.assign(new EventTarget(), { getVoices: () => [], speak() {}, cancel() {} }) });
}

/** Opens a page that believes a piano is on a cable. */
export async function open(browser: Browser, progress: object, problem: (text: string) => void, look: BrowserContextOptions = {}): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 760 }, ...look });
  await context.addInitScript(silence);
  await context.addInitScript((saved) => {
    const port = Object.assign(new EventTarget(), { name: "Piano", state: "connected", onmidimessage: null });
    (window as any).piano = port;
    const access = Object.assign(new EventTarget(), { inputs: new Map([["1", port]]), outputs: new Map() });
    navigator.requestMIDIAccess = async () => access as unknown as MIDIAccess;
    navigator.permissions.query = async () => ({ state: "granted" }) as PermissionStatus;
    if (!localStorage["oddkeys.progress"]) localStorage["oddkeys.progress"] = JSON.stringify(saved);
    localStorage["oddkeys.settings"] ??= JSON.stringify({ way: "cable", voice: false, places: (saved as any).places ?? true });
  }, { ...(process.env.PLACES === "0" ? { places: false } : {}), ...progress });
  await context.route(/\.mp3$/, (route) => route.abort());
  const page = await context.newPage();
  page.on("pageerror", (error) => problem(`${page.url()}: ${error.message}`));
  return page;
}

/** A piano without a cable in a small room, a bit out of tune. Its sound only goes into a pretended microphone, never to the speakers. Runs inside the page, before anything else. */
export function acoustic({ cents }: { cents: number }) {
  let context: AudioContext, into: AudioNode, stream: MediaStream;
  const recordings = new Map<number, Promise<AudioBuffer>>();
  const ready = () => {
    if (context) return;
    context = new AudioContext();
    const out = context.createMediaStreamDestination();
    stream = out.stream;
    const room = context.createConvolver();
    const echo = context.createBuffer(1, context.sampleRate * 0.5, context.sampleRate);
    const data = echo.getChannelData(0);
    data[0] = 1;
    for (let i = 200; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.02 * Math.exp((-6 * i) / data.length);
    room.normalize = false;
    room.buffer = echo;
    const hiss = context.createBufferSource();
    const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    noise.getChannelData(0).forEach((_, i, all) => { all[i] = (Math.random() - 0.5) * 0.002; });
    hiss.buffer = noise;
    hiss.loop = true;
    hiss.connect(out);
    hiss.start();
    room.connect(out);
    into = room;
  };
  const recording = (midi: number) => {
    if (!recordings.has(midi)) recordings.set(midi, fetch(new URL(`../assets/piano/${midi}.mp3`, location.href)).then((file) => file.arrayBuffer()).then((file) => context.decodeAudioData(file)));
    return recordings.get(midi)!;
  };
  (window as any).loseMic = () => { for (const track of stream.getTracks()) { track.stop(); track.dispatchEvent(new Event("ended")); } };
  navigator.mediaDevices.getUserMedia = async () => { ready(); await Promise.all(Array.from({ length: 30 }, (_, i) => recording(21 + i * 3))); return stream; };
  const strike = async (midi: number, ms = 350, velocity = 0.6) => {
    ready();
    const near = 21 + Math.round((midi - 21) / 3) * 3;
    const source = context.createBufferSource();
    source.buffer = await recording(near);
    source.detune.value = (midi - near) * 100 + cents;
    const gain = context.createGain();
    gain.gain.value = velocity ** 1.2;
    source.connect(gain).connect(into);
    source.start();
    gain.gain.setTargetAtTime(0, context.currentTime + ms / 1000, 0.06);
    source.stop(context.currentTime + ms / 1000 + 0.5);
  };
  (window as any).strike = strike;
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
  const diary = { presses: 0, again: 0, stuck: [] as string[], results: [] as string[] };
  (window as any).diary = diary;
  (window as any).playAlong = async () => {
    const { stage, settings, now } = (window as any).oddkeys;
    for (;;) {
      const wants = stage.wants;
      if (wants.kind === "choose") {
        const result = document.querySelector(".accuracy strong")?.textContent;
        if (result) diary.results.push(`${document.querySelector("h1")?.textContent} ${result}`);
        await wait(1100);
        const at = (wants.main + 0.5) / wants.count;
        for (let i = 0; i < 6 && stage.wants === wants; i++) { void strike(Math.round(settings.low + at * (settings.high - settings.low))); await wait(1000); }
      } else if (wants.kind === "keys" && wants.keys.length) {
        await wait(260);
        for (let i = 0; stage.wants === wants && i < 12; i++) {
          if (i) diary.again++;
          if (i === 5) diary.stuck.push(`${document.querySelector("h1")?.textContent}: ${wants.keys}`);
          diary.presses++;
          for (const key of wants.keys) void strike(key, 300, wants.velocity ?? 0.6);
          for (let t = 0; t < 45 && stage.wants === wants; t++) await wait(20);
        }
      } else if (wants.kind === "beat") {
        for (const note of wants.notes) setTimeout(() => { if (stage.wants === wants) void strike(note.midi, Math.max(120, note.until - note.at)); }, note.at - now());
        while (stage.wants === wants) await wait(20);
      } else await wait(20);
    }
  };
}
