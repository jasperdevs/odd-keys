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
    localStorage["oddkeys.settings"] ??= JSON.stringify({ way: "cable", voice: false });
  }, progress);
  await context.route(/\.mp3$/, (route) => route.abort());
  const page = await context.newPage();
  page.on("pageerror", (error) => problem(`${page.url()}: ${error.message}`));
  return page;
}
