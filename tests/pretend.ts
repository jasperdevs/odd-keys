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

/** Opens a page that believes a piano is on a cable. */
export async function open(browser: Browser, progress: object, problem: (text: string) => void, look: BrowserContextOptions = {}): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 760 }, ...look });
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
