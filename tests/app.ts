/** Checks what the course robot doesn't: connecting, the menu on the lowest key, MIDI files, and no internet. Needs a build: npm run build && npm run test:app */
import assert from "node:assert/strict";
import { chromium, type Page } from "playwright-core";
import { preview } from "vite";
import { open } from "./pretend.ts";

const server = await preview({ preview: { port: 5280 }, logLevel: "error" });
const address = `${server.resolvedUrls!.local[0]}play/`;
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome", headless: true });
const problems: string[] = [];
const title = (page: Page, text: string) => page.waitForFunction((want) => document.querySelector("h1")?.textContent?.includes(want), text, { timeout: 8000 });
const send = (page: Page, ...data: number[]) => page.evaluate((bytes) => (window as any).piano.onmidimessage({ data: new Uint8Array(bytes) }), data);
const press = async (page: Page, midi: number) => { await send(page, 0x90, midi, 80); await page.waitForTimeout(60); await send(page, 0x80, midi, 0); };
const start = async (hash: string, progress: object = { welcomed: true }) => { const page = await open(browser, progress, (problem) => problems.push(problem)); page.setDefaultTimeout(8000); await page.goto(address + hash); await page.waitForFunction(() => (window as any).oddkeys); return page; };

const checks: Record<string, () => Promise<void>> = {
  async "a new visitor connects a cable and lands in the first lesson"() {
    const page = await start("", {});
    await title(page, "Learn piano");
    await page.getByRole("button", { name: /^Cable/ }).click();
    await title(page, "Connected");
    await press(page, 60);
    await title(page, "Did three notes");
    await page.waitForTimeout(700);
    await press(page, 30); // No
    await title(page, "Where do you want");
    await page.waitForTimeout(700);
    await press(page, 100); // This computer
    await title(page, "Have you played before");
    await page.waitForTimeout(700);
    await press(page, 30); // Never
    await page.waitForFunction(() => location.hash === "#lesson/hello");
    assert.equal(await page.evaluate(() => (window as any).oddkeys.settings.mine), "computer");
  },
  async "someone without a piano goes straight to the first lesson"() {
    const page = await start("", {});
    await page.getByRole("button", { name: /^No piano/ }).click();
    await page.getByRole("button", { name: /^Never/ }).click();
    await page.waitForFunction(() => location.hash === "#lesson/hello");
  },
  async "someone who reads notes starts further on"() {
    const page = await start("", {});
    await page.getByRole("button", { name: /^No piano/ }).click();
    await page.getByRole("button", { name: /^Yes/ }).click();
    await page.waitForFunction(() => location.hash === "#lesson/left-five");
    await page.goto(address + "#course");
    assert.match(await page.locator(".hero").textContent() ?? "", /Five fingers on the left/);
  },
  async "the teacher speaks, and says what went wrong"() {
    const page = await open(browser, { welcomed: true }, (problem) => problems.push(problem));
    await page.addInitScript(() => {
      localStorage["oddkeys.settings"] = JSON.stringify({ way: "cable", voice: true });
      (window as any).said = [];
      const synth = Object.assign(new EventTarget(), { getVoices: () => [{ name: "Test Natural", lang: "en-US" }], cancel() {}, speak(words: any) { (window as any).said.push(words.text); setTimeout(() => words.onend?.(), 50); } });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: synth });
      (window as any).SpeechSynthesisUtterance = class { text: string; constructor(text: string) { this.text = text; } };
    });
    await page.goto(address + "#lesson/steps-skips");
    await page.waitForFunction(() => (window as any).said.some((text: string) => text.includes("These are steps")));
    await press(page, 62);
    await page.waitForFunction(() => (window as any).said.some((text: string) => text.includes("That was D")));
  },
  async "somebody who plays on after an exercise doesn't skip what comes next"() {
    const page = await start("#lesson/fingers");
    await page.waitForTimeout(800);
    await press(page, 60);
    await title(page, "Thumb on middle C");
    for (const midi of [60, 62, 64, 65, 67, 65, 64, 62, 60]) { await press(page, midi); await page.waitForTimeout(120); }
    await title(page, "And back down");
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.[0] === 67);
  },
  async "Note Rush counts, and ends after three mistakes"() {
    const page = await start("#rush");
    await page.waitForTimeout(700);
    await press(page, 100);
    const wanted = async () => { await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys"); return page.evaluate(() => (window as any).oddkeys.stage.wants.keys[0] as number); };
    for (let i = 0; i < 4; i++) await press(page, await wanted());
    for (let i = 0; i < 3; i++) await press(page, await wanted() + 1);
    await title(page, "A new best");
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.rush), 4);
  },
  async "right keys at the wrong time don't count as good"() {
    const run = async (late: number) => {
      const page = await start("#song/hot-cross-buns");
      await page.waitForTimeout(700);
      await press(page, 105);
      await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
      await page.evaluate((away) => { const { stage, input, now } = (window as any).oddkeys; for (const [i, note] of stage.wants.notes.entries()) { const off = away * (i % 2 ? 1 : -1); setTimeout(() => input.down(note.midi, 0.6, "piano"), note.at + off - now()); setTimeout(() => input.up(note.midi, "piano"), note.at + off + (note.until - note.at) * 0.85 - now()); } }, late);
      await page.waitForSelector(".accuracy strong", { timeout: 45000 });
      return Number.parseInt(await page.locator(".accuracy strong").textContent() ?? "");
    };
    const [steady, uneven] = await Promise.all([run(0), run(190)]);
    assert.ok(steady >= 90, `steady: ${steady}`);
    assert.ok(uneven <= 75, `uneven: ${uneven}`);
  },
  async "Bluetooth connects, and its notes arrive"() {
    const page = await open(browser, {}, (problem) => problems.push(problem));
    page.setDefaultTimeout(8000);
    // Before the page loads: a browser without Bluetooth has that button switched off.
    await page.addInitScript(() => {
      const characteristic: any = Object.assign(new EventTarget(), { startNotifications: async () => characteristic, writeValueWithoutResponse: async () => {}, readValue: async () => new DataView(new ArrayBuffer(0)), properties: { writeWithoutResponse: true } });
      const device: any = Object.assign(new EventTarget(), { id: "1", name: "", gatt: { connected: true, connect: async () => ({ getPrimaryService: async () => ({ getCharacteristic: async () => characteristic }) }), disconnect() {} } });
      Object.defineProperty(navigator, "bluetooth", { configurable: true, value: { requestDevice: async () => device, getDevices: async () => [] } });
      (window as any).note = (...bytes: number[]) => { characteristic.value = new DataView(new Uint8Array(bytes).buffer); characteristic.dispatchEvent(new Event("characteristicvaluechanged")); };
    });
    await page.goto(address);
    await page.getByRole("button", { name: /^Bluetooth/ }).click();
    await title(page, "Connected");
    await page.evaluate(() => (window as any).note(0x80, 0x80, 0x90, 62, 90, 0x81, 0x80, 62, 0));
    await title(page, "Did three notes");
  },
  async "after a song, pressing again and again still goes on"() {
    const page = await start("#lesson/mary");
    await page.evaluate(() => { const { progress } = (window as any).oddkeys; progress.open.mary = 4; });
    await page.goto(address + "#course"); await page.goto(address + "#lesson/mary");
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat", undefined, { timeout: 15000 });
    await page.waitForSelector(".result", { timeout: 60000 });
    const kind = () => page.evaluate(() => document.querySelectorAll(".result").length);
    for (let i = 0; i < 9 && await kind(); i++) { await press(page, 21 + 80); await page.waitForTimeout(500); }
    assert.equal(await kind(), 0);
  },
  async "a Bluetooth piano that was forgotten needs one click"() {
    const page = await open(browser, { welcomed: true }, (problem) => problems.push(problem));
    await page.addInitScript(() => {
      localStorage["oddkeys.settings"] = JSON.stringify({ way: "bluetooth", voice: false });
      const characteristic: any = Object.assign(new EventTarget(), { startNotifications: async () => characteristic, writeValueWithoutResponse: async () => {} });
      const device: any = Object.assign(new EventTarget(), { id: "1", name: "", gatt: { connected: true, connect: async () => ({ getPrimaryService: async () => ({ getCharacteristic: async () => characteristic }) }), disconnect() {} } });
      Object.defineProperty(navigator, "bluetooth", { configurable: true, value: { requestDevice: async () => device, getDevices: async () => [] } });
    });
    await page.goto(address + "#lesson/cde");
    await title(page, "Connect your piano");
    await page.locator(".way.main").click();
    await page.waitForFunction(() => document.querySelector(".chip")?.classList.contains("on") && !document.querySelector(".ways"));
    assert.equal(await page.evaluate(() => location.hash), "#lesson/cde");
  },
  async "the lowest key pauses a lesson, and leaves it"() {
    const page = await start("#lesson/ode-first");
    await page.waitForTimeout(800);
    await press(page, 21);
    await page.waitForFunction(() => document.querySelectorAll(".zone").length >= 3);
    await page.waitForTimeout(700);
    await press(page, 24);
    await page.waitForFunction(() => location.hash === "#course");
  },
  async "the course can be chosen with the piano"() {
    const page = await start("#course");
    await page.waitForTimeout(800);
    const now = () => page.locator("main a[aria-current]").getAttribute("href");
    const before = await now();
    await press(page, 100);
    await page.waitForTimeout(300);
    assert.notEqual(await now(), before);
    const chosen = await now();
    await page.waitForTimeout(400);
    await press(page, 80);
    await page.waitForFunction((hash) => location.hash === hash, chosen);
  },
  async "a MIDI file can be practiced, and is still there later"() {
    const page = await start("#songs");
    const letters = (word: string) => [...word].map((letter) => letter.charCodeAt(0));
    const track = [0, 0x90, 60, 80, 96, 60, 0, 0, 64, 80, 96, 64, 0, 0, 0xff, 0x2f, 0];
    await page.locator("input[type=file]").setInputFiles({ name: "My song.mid", mimeType: "audio/midi", buffer: Buffer.from([...letters("MThd"), 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, ...letters("MTrk"), 0, 0, 0, track.length, ...track]) });
    await title(page, "My song");
    await page.waitForTimeout(700);
    await press(page, 81); // At my pace
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.[0] === 60);
    await press(page, 60);
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.[0] === 64);
    await press(page, 64);
    await page.waitForFunction(() => document.querySelector(".text")?.textContent?.includes("No wrong key"));
    await page.goto(address + "#songs"); await page.reload();
    await page.getByText("My song").first().waitFor();
    await page.locator("input[type=file]").setInputFiles({ name: "x.mid", mimeType: "audio/midi", buffer: Buffer.from("hello, this is not one") });
    await page.getByText("This is not a MIDI file.").waitFor();
  },
  async "it opens without the internet"() {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(address);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(async () => (await (await caches.open("oddkeys-1")).keys()).filter((one) => one.url.endsWith(".mp3")).length >= 74, undefined, { timeout: 45000, polling: 300 });
    const missing = () => page.evaluate(async () => { const cache = await caches.open("oddkeys-1"); const gone = []; for (const { name } of performance.getEntriesByType("resource")) if (name.startsWith(location.origin) && /\.(js|css|woff2)$/.test(name) && !name.endsWith("sw.js") && !(await cache.match(name, { ignoreVary: true }))) gone.push(name); return gone; });
    for (let i = 0; i < 40 && (await missing()).length; i++) await page.waitForTimeout(250);
    assert.equal((await missing()).join(), "");
    await context.setOffline(true);
    await page.reload();
    await title(page, "Learn piano");
    const sounds = await page.evaluate(async () => (await fetch("../assets/piano/60.mp3")).ok);
    assert.ok(sounds);
    await page.evaluate(() => { localStorage["oddkeys.progress"] = JSON.stringify({ welcomed: true }); });
    await page.goto(address + "#song/ode"); await page.reload();
    await page.waitForFunction(() => document.querySelectorAll(".sheet svg path").length > 20);
    assert.ok(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some((font) => /Onest/.test(font.family) && font.status === "loaded"); }), "the font is missing");
  },
  async "nothing is wider than a phone"() {
    const page = await start("#course");
    await page.setViewportSize({ width: 390, height: 780 });
    for (const hash of ["#course", "#songs", "#song/ode", "#lesson/f-and-g", "#lesson/fingers", "#rush", "#connect"]) {
      await page.goto(address + hash); await page.waitForTimeout(500);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, hash);
    }
  },
};

let bad = 0;
await Promise.all(Object.entries(checks).map(async ([name, check]) => {
  try { await check(); console.log(`  ok  ${name}`); } catch (error) { bad++; console.log(` FAIL ${name}\n      ${(error as Error).message.split("\n")[0]}`); }
}));
for (const problem of problems) console.log(problem);
process.exit(bad || problems.length ? 1 : 0);
