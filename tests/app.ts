/** Checks what the course robot doesn't: connecting, the menu on the lowest key, MIDI files, and no internet. Needs a build: npm run build && npm run test:app */
import assert from "node:assert/strict";
import { chromium, type Page } from "playwright-core";
import { preview } from "vite";
import { lessons } from "../src/content/course.ts";
import { acoustic, open, silence, robot } from "./pretend.ts";

// Most checks are about something else, so the screen that shows where the hands go stays away.
process.env.PLACES = "0";
const server = await preview({ ...(process.env.BUILT ? { build: { outDir: process.env.BUILT } } : {}), preview: { port: 5280 + 10 * Number(process.env.PART?.[0] ?? 0) }, logLevel: "error" });
const address = `${server.resolvedUrls!.local[0]}play/`;
/** Windows speaks for the browser, so muting the browser doesn't silence the teacher. No test may ever talk to somebody who sits at this computer. */
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome", headless: true, args: ["--mute-audio", "--disable-speech-api"] });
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
    await page.waitForFunction(() => location.hash === "#lesson/bass-fg");
    await page.goto(address + "#course");
    assert.match(await page.locator(".hero").textContent() ?? "", /The bass clef/);
  },
  async "a lost piano is told while a lesson waits, and also when it is back"() {
    const page = await start("#lesson/cde");
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    const lose = (gone: boolean) => page.evaluate((gone) => { const { input } = (window as any).oddkeys; if (gone) { input.waiting = true; } else input.waiting = false; input.tell("change", undefined); }, gone);
    await lose(true);
    assert.match(await page.locator(".note").innerText(), /connection to your piano was lost/);
    await lose(false);
    assert.match(await page.locator(".note").innerText(), /Your piano is back/);
    // Also when it went away while nothing had to be pressed.
    await page.evaluate(() => { const { input, stage } = (window as any).oddkeys; const wants = stage.wants; stage.wants = { kind: "nothing" }; input.waiting = true; input.tell("change", undefined); setTimeout(() => { stage.wants = wants; }, 900); });
    await page.waitForTimeout(400);
    assert.doesNotMatch(await page.locator(".note").innerText(), /connection to your piano/);
    await page.getByText("The connection to your piano was lost").waitFor();
  },
  async "Escape in the menu of a lesson goes on, and the menu key in an exercise asks first"() {
    const page = await start("#lesson/cde");
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    await page.keyboard.press("Escape"); await title(page, "Paused");
    await page.keyboard.press("Escape"); await title(page, "Three white keys");
    const reading = await start("#read", { welcomed: true, lessons: Object.fromEntries(lessons.slice(0, 40).map(({ id }) => [id, { at: Date.now(), times: 1 }])) });
    await reading.locator(".zone", { hasText: "Start" }).click();
    await reading.waitForFunction(() => ["keys", "beat"].includes((window as any).oddkeys.stage.wants.kind) || document.querySelector(".hidden-zones"));
    await press(reading, 21); await title(reading, "Paused");
    await reading.locator(".zone", { hasText: "Keep going" }).click();
    await title(reading, "Level");
  },
  async "keep going after a pause goes on with the next question, and doesn't start over"() {
    const page = await start("#lesson/cg", { welcomed: true, lessons: Object.fromEntries(lessons.slice(0, lessons.findIndex(({ steps }) => steps.some((step) => step.do === "notes"))).map(({ id }) => [id, { at: Date.now(), times: 1 }])) });
    const lesson = lessons.find(({ steps }) => steps.some((step) => step.do === "notes"))!;
    await page.evaluate(({ id, at }) => { const { progress, save } = (window as any).oddkeys; progress.open[id] = at; progress.paused[id] = Date.now(); save(); }, { id: lesson.id, at: lesson.steps.findIndex((step) => step.do === "notes") });
    await page.goto(address + "#course"); await page.goto(address + `#lesson/${lesson.id}`); await page.reload();
    const ready = () => page.waitForFunction(() => (window as any).oddkeys?.stage.wants.kind === "keys"), done = () => page.locator(".dots .done").count();
    for (let i = 0; i < 4; i++) { await ready(); const key = await page.evaluate(() => (window as any).oddkeys.stage.wants.keys[0]); await press(page, key); await page.waitForFunction((before) => document.querySelectorAll(".dots .done").length > before, i); }
    await ready();
    const before = await done();
    await page.keyboard.press("Escape"); await title(page, "Paused");
    await page.locator(".zone", { hasText: "Keep going" }).click();
    await ready();
    assert.ok(await done() >= before && before >= 4, `${before} before, ${await done()} after`);
  },
  async "on a phone every button stands over its own keys"() {
    const page = await start("#lesson/cde");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    await page.keyboard.press("Escape"); await title(page, "Paused");
    const wrong = await page.evaluate(() => { const zones = [...document.querySelectorAll(".zone")].map((one) => one.getBoundingClientRect()), { keyboard } = (window as any).oddkeys.stage; return [30, 45, 60, 75, 90, 100].filter((midi) => { const box = document.querySelector(`[data-midi="${midi}"]`)!.getBoundingClientRect(), middle = box.x + box.width / 2, zone = zones[keyboard.zoneOf(midi, zones.length)]; return middle < zone.left - 8 || middle > zone.right + 8; }); });
    assert.deepEqual(wrong, []);
    await page.locator(".zone", { hasText: "Keep going" }).click();
    await page.waitForFunction(() => document.querySelector(".board-inner")!.getBoundingClientRect().width > 1000);
  },
  async "the warm-up says what to play from memory"() {
    const page = await start("#lesson/warm-up", { welcomed: true, lessons: Object.fromEntries(lessons.slice(0, 11).map(({ id }) => [id, { at: Date.now() - 3 * 86_400_000, times: 1 }])) });
    await page.evaluate(robot, { rate: 6, slips: 0 });
    let seen = false;
    for (let i = 0; i < 300 && !seen; i++) {
      const [name, text, kind] = await page.evaluate(() => [document.querySelector("h1")!.textContent!, document.querySelector(".text")!.textContent!, (window as any).oddkeys.stage.wants.kind]);
      if (/Still know it/.test(name) && kind === "keys") { assert.doesNotMatch(text, /^From [A-Z]/); if (/memory/.test(text)) { assert.match(text, /[A-G], /); seen = true; } }
      await page.waitForTimeout(60);
    }
    assert.ok(seen, "a row from memory came");
  },
  async "the voice stops when you go on, and the next question comes right away"() {
    const page = await open(browser, { welcomed: true }, (problem) => problems.push(problem));
    await page.addInitScript(() => {
      localStorage["oddkeys.settings"] = JSON.stringify({ way: "cable", voice: true, places: false });
      (window as any).said = []; (window as any).cut = 0;
      // A slow talker, who would never be done in time.
      const synth = Object.assign(new EventTarget(), { getVoices: () => [{ name: "Test Natural", lang: "en-US" }], cancel() { (window as any).cut++; }, speak(words: any) { (window as any).said.push(words.text); } });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: synth });
      (window as any).SpeechSynthesisUtterance = class { text: string; constructor(text: string) { this.text = text; } };
    });
    await page.goto(address + "#lesson/steps-skips");
    await page.waitForFunction(() => (window as any).said.length > 0);
    for (let i = 0; i < 3; i++) {
      await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.length || (window as any).oddkeys.stage.wants.kind === "choose");
      const { cut, said } = await page.evaluate(() => ({ cut: (window as any).cut, said: (window as any).said.length }));
      await press(page, await page.evaluate(() => (window as any).oddkeys.stage.wants.keys?.[0] ?? 100));
      // Without the cut the next words would wait for more than 2 seconds.
      await page.waitForFunction(([before, words]) => (window as any).cut > before && (window as any).said.length > words, [cut, said], { timeout: 1900 });
    }
  },
  async "the teacher speaks, and says what went wrong"() {
    const page = await open(browser, { welcomed: true }, (problem) => problems.push(problem));
    await page.addInitScript(() => {
      localStorage["oddkeys.settings"] = JSON.stringify({ way: "cable", voice: true });
      (window as any).said = [];
      const synth = Object.assign(new EventTarget(), { getVoices: () => [{ name: "Test Natural", lang: "en-US" }], cancel() {}, speak(words: any) { (window as any).said.push(words.text); ((window as any).rates ??= []).push(words.rate); (window as any).loud = words.volume; setTimeout(() => words.onend?.(), 50); } });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: synth });
      (window as any).SpeechSynthesisUtterance = class { text: string; constructor(text: string) { this.text = text; } };
    });
    await page.goto(address + "#lesson/steps-skips");
    await page.waitForFunction(() => (window as any).said.some((text: string) => /^[A-G]\b/.test(text)));
    // One sentence explains the step. A key is only its letter, without a sentence around it.
    const said: string[] = await page.evaluate(() => (window as any).said);
    assert.ok(said.filter((text) => text.length >= 16).length <= 1 && said.filter((text) => /^[A-G]\b/.test(text)).every((text) => text.length < 16), said.join(" | "));
    await page.evaluate(() => { (window as any).said = []; });
    // The first mistake is only a low sound. The second time it says the letter.
    await press(page, 70);
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => (window as any).said.length), 0);
    await press(page, 70);
    await page.waitForFunction(() => (window as any).said.some((text: string) => /^(Lower |Higher )?[A-G]\.$/.test(text)));
    // The button at the top stops it in the middle of a sentence, and it stays off after a reload.
    await page.locator(".voice").click();
    const count = await page.evaluate(() => (window as any).said.length);
    await press(page, 62);
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => (window as any).said.length), count);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage["oddkeys.settings"]).voice), false);
    await page.locator(".voice").click();
    await page.locator('[aria-label="Settings"]').click();
    await page.locator("label", { hasText: "Voice speed" }).locator("select").selectOption("1.25");
    await page.waitForFunction(() => (window as any).rates.at(-1) > 1.2 && (window as any).said.at(-1).includes("how I talk"));
    await page.locator("label", { hasText: "Teacher's volume" }).locator("input").fill("0.3");
    await page.waitForFunction(() => (window as any).loud === 0.3);
  },
  async "somebody who plays on after an exercise doesn't skip what comes next"() {
    const page = await start("#lesson/fingers");
    await page.waitForTimeout(800);
    await press(page, 60);
    await title(page, "Thumb on middle C");
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.[0] === 60);
    for (const midi of [60, 62, 64, 65, 67, 65, 64, 62, 60]) { await press(page, midi); await page.waitForTimeout(120); }
    // What was played on top doesn't count for the second round, which has less help.
    await page.waitForFunction(() => /lights wait/.test(document.querySelector(".text")?.textContent ?? "") && (window as any).oddkeys.stage.wants.keys?.[0] === 60);
    for (let round = 0; round < 2; round++) {
      await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.[0] === 60);
      for (const midi of [60, 62, 64, 65, 67]) { await press(page, midi); await page.waitForTimeout(120); }
      await page.waitForTimeout(900);
    }
    await title(page, "And back down");
  },
  async "somebody who was halfway through an older course gets the new lessons first"() {
    const page = await start("#course", { welcomed: true, lessons: Object.fromEntries(["hello", "black-keys", "staff"].map((id) => [id, { at: Date.now(), times: 1 }])), open: { "read-cg": 1 } });
    await page.waitForFunction(() => document.querySelector(".hero")?.getAttribute("href") === "#lesson/sit");
  },
  async "a lesson only counts when you know it, and nobody is locked in"() {
    const page = await start("#lesson/read-d", { welcomed: true, lessons: { hello: { at: 1, times: 1 } }, open: { "read-d": 6 } });
    // Every card goes wrong once, so help comes, and the check comes back.
    await page.evaluate(() => {
      const { stage, input, setRate } = (window as any).oddkeys;
      setRate(12);
      const seen = ((window as any).seen = new Set<string>());
      let last: unknown, since = 0;
      const id = setInterval(() => {
        const name = document.querySelector("h1")!.textContent!;
        seen.add(name);
        if (name === "Nearly there") { clearInterval(id); return; }
        const wants = stage.wants;
        if (wants !== last) { last = wants; since = Date.now(); return; }
        if (Date.now() - since < 60 || wants.kind !== "keys" || !wants.keys.length) return;
        // Not in the same moment: that would be a neighbor that was only brushed.
        since = Infinity;
        const [key] = wants.keys;
        input.down(key + 1, 0.6, "piano"); input.up(key + 1, "piano");
        setTimeout(() => { input.down(key, 0.6, "piano"); input.up(key, "piano"); since = Date.now(); }, 15);
      }, 20);
    });
    await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Nearly there", undefined, { timeout: 120000 });
    assert.ok(await page.evaluate(() => (window as any).seen.has("Do you know it?") && (window as any).seen.has("First, what was hard")));
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.lessons["read-d"]), undefined);
    await page.waitForTimeout(1500);
    await press(page, 30); // Go on anyway
    await title(page, "Lesson done");
    assert.ok(await page.evaluate(() => (window as any).oddkeys.progress.lessons["read-d"]));
  },
  async "how thorough you want it is kept, and a lesson ends in every way"() {
    await Promise.all(["relaxed", "thorough"].map(async (way) => {
      const page = await start("#course", { welcomed: true, lessons: { hello: { at: Date.now(), times: 1 } } });
      await page.getByRole("button", { name: "Settings" }).click();
      await page.locator("label.line", { hasText: "How thorough" }).locator("select").selectOption(way);
      assert.ok(await page.locator("dialog.settings").isVisible(), "the settings stay open");
      assert.match(await page.locator(".week-goal").textContent() ?? "", way === "thorough" ? /30/ : /10/);
      await page.goto(address + "#lesson/left-buns");
      await page.reload();
      assert.equal(await page.evaluate(() => (window as any).oddkeys.settings.effort), way);
      await page.evaluate(robot, { rate: 10, slips: 0 });
      await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Lesson done", undefined, { timeout: 45000 });
    }));
  },
  async "a lesson can be practiced again and again, and never sends you away"() {
    const page = await start("#lesson/left-buns", { welcomed: true, lessons: { hello: { at: 1, times: 1 } }, tried: { "left-buns": 1 } });
    for (let round = 2; round <= 6; round++) {
      // Skipping everything is the fastest way not to pass.
      for (let i = 0; i < 12; i++) {
        await page.waitForFunction(() => (window as any).oddkeys.stage.wants);
        if (await page.locator(".zone", { hasText: "Practice it again" }).count()) break;
        await page.evaluate(() => (window as any).oddkeys.stage.onMenu?.());
        const skip = page.locator(".zone", { hasText: "Skip this" });
        if (await skip.count()) await skip.click();
        await page.waitForTimeout(250);
      }
      assert.equal(await page.locator(".zone").count(), 3);
      assert.doesNotMatch(await page.locator("body").innerText(), /tomorrow|for today|Let it rest/);
      assert.match(await page.locator(".zone.main, .zone[data-main]").textContent() ?? "", round < 4 ? /Practice it again/ : /Go on anyway/);
      await page.locator(".zone", { hasText: "Practice it again" }).click();
      await page.waitForFunction(() => !/Practice it again/.test(document.body.innerText));
    }
  },
  async "what you learned comes back on the next day, and has to go well at the first try"() {
    const then = Date.now() - 2 * 86_400_000;
    const page = await start("#lesson/warm-up", { welcomed: true, lessons: { "lines-spaces": { at: then, times: 1 }, "read-d": { at: then, times: 1 } }, notes: { C4: { level: 3, at: then }, D4: { level: 3, at: then }, G4: { level: 3, at: then } } });
    await page.evaluate(robot, { rate: 10, slips: 0 });
    await page.waitForFunction(() => { const { lessons } = (window as any).oddkeys.progress; return lessons["read-d"].times === 2 && lessons["lines-spaces"].times === 2; }, undefined, { timeout: 40000 });
  },
  async "skipping in a repeat goes on, and doesn't start over"() {
    const page = await start("#lesson/fingers", { welcomed: true, open: { fingers: 1 } });
    await title(page, "Thumb on middle C");
    for (const midi of [60, 62, 64, 65, 67]) { await page.waitForFunction((want) => (window as any).oddkeys.stage.wants.keys?.[0] === want, midi); await press(page, midi); }
    await page.waitForFunction(() => /lights wait/.test(document.querySelector(".text")?.textContent ?? "") && (window as any).oddkeys.stage.wants.keys?.[0] === 60);
    await press(page, 21);
    await title(page, "Paused");
    await page.locator(".zone", { hasText: "Skip this" }).click();
    await title(page, "And back down");
  },
  async "in a lead sheet, a chord counts in any order of its keys"() {
    const page = await start("#lesson/lead-sheet", { welcomed: true, open: { "lead-sheet": 3 } });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.includes(64));
    // C upside down and an octave lower than written, then the tune.
    for (const midi of [40, 43, 48, 64]) await send(page, 0x90, midi, 80);
    await page.waitForFunction(() => { const { keys } = (window as any).oddkeys.stage.wants; return keys?.length === 1 && keys[0] === 64; });
    for (const midi of [40, 43, 48, 64]) await send(page, 0x80, midi, 0);
    // A key in the same moment is only a brushed neighbor.
    await page.waitForTimeout(80);
    await press(page, 41);
    await page.waitForFunction(() => document.querySelector(".note")?.className.includes("wrong"));
  },
  async "a pedal that comes up long before the new chord is noticed"() {
    const page = await start("#lesson/pedal", { welcomed: true, open: { pedal: 2 } });
    const chord = () => page.waitForFunction(() => (window as any).oddkeys.stage.wants.pedal).then(() => page.evaluate(() => (window as any).oddkeys.stage.wants.keys as number[]));
    const first = await chord();
    for (const midi of first) await send(page, 0x90, midi, 80);
    await page.waitForTimeout(100);
    await send(page, 0xb0, 64, 127);
    await page.waitForTimeout(100);
    for (const midi of first) await send(page, 0x80, midi, 0);
    await page.waitForFunction((old) => { const { wants } = (window as any).oddkeys.stage; return wants.pedal && String(wants.keys) !== old; }, String(first));
    await send(page, 0xb0, 64, 0);
    await page.waitForTimeout(600);
    for (const midi of await chord()) await send(page, 0x90, midi, 80);
    await page.waitForFunction(() => document.querySelector(".note")?.textContent?.includes("too early"));
  },
  async "whoever starts the bar again after a slip isn't corrected note by note"() {
    const page = await start("#lesson/hot-cross-buns", { welcomed: true, open: { "hot-cross-buns": 2 } });
    const wants = (key: number) => page.waitForFunction((key) => (window as any).oddkeys.stage.wants.keys?.[0] === key, key);
    // E, D, C, and then E again.
    for (const key of [64, 62, 60, 64]) { await wants(key); await press(page, key); await page.waitForTimeout(80); }
    await wants(62);
    await press(page, 65);
    await page.waitForTimeout(80);
    await press(page, 64);
    await page.waitForFunction(() => document.querySelector(".note")?.textContent?.includes("No need to start"));
    await press(page, 62);
    await wants(60);
  },
  async "sheet music from another program opens as a page, and stays"() {
    const page = await start("#songs");
    const bar = (inside: string) => `<measure>${inside}</measure>`, note = (step: string, octave: number, duration: number, staff: number, finger = "") => `<note><pitch><step>${step}</step><octave>${octave}</octave></pitch><duration>${duration}</duration><voice>${staff}</voice><staff>${staff}</staff>${finger ? `<notations><technical><fingering>${finger}</fingering></technical></notations>` : ""}</note>`;
    const text = `<?xml version="1.0"?><score-partwise><work><work-title>My song</work-title></work><part id="P1">${bar(`<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>${note("C", 4, 2, 1, "1")}${note("E", 4, 2, 1)}<backup><duration>4</duration></backup>${note("C", 3, 4, 2)}`)}${bar(note("G", 4, 4, 1) + "<backup><duration>4</duration></backup>" + note("G", 3, 4, 2))}</part></score-partwise>`;
    await page.locator('input[type="file"]').setInputFiles({ name: "x.musicxml", mimeType: "text/xml", buffer: Buffer.from(text) });
    await title(page, "My song");
    await page.waitForFunction(() => document.querySelectorAll(".sheet .vf-stavenote").length === 5);
    await page.goto(address + "#songs"); await page.reload();
    await page.locator(".row", { hasText: "My song" }).waitFor();
    await page.locator('input[type="file"]').setInputFiles({ name: "x.xml", mimeType: "text/xml", buffer: Buffer.from("Hello") });
    await page.getByText("This is not a sheet music file.").waitFor();
  },
  async "the band plays instead of the clicks, and only when it is on"() {
    const page = await start("#song/ode");
    await page.context().unroute(/\.mp3$/);
    await page.evaluate(() => { const { sound } = (window as any).oddkeys; (window as any).heard = []; (window as any).clicks = 0; sound.hit = (one: { what: string }) => (window as any).heard.push(one.what); const click = sound.click.bind(sound); sound.click = (...all: unknown[]) => { if (all.length < 3) (window as any).clicks++; click(...all); }; });
    await page.locator(".zone", { hasText: "Band" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.settings.band && /Drums/.test(document.querySelector(".text")?.textContent ?? ""));
    await page.evaluate(() => (window as any).oddkeys.setRate(5));
    await page.locator(".zone", { hasText: "With the beat" }).click();
    await page.waitForFunction(() => ["kick", "snare", "hat", "bass"].every((what) => (window as any).heard.includes(what)));
    // Real drums and a real bass, and every file arrives.
    await page.waitForFunction(() => (window as any).oddkeys.sound.strokes.size === 28);
    // Only the four that count in.
    assert.equal(await page.evaluate(() => (window as any).clicks), 4);
  },
  async "you can film your hands and look at them, and nothing is kept"() {
    const page = await start("#hands", {});
    await page.evaluate(() => {
      const paper = document.createElement("canvas"); paper.width = 320; paper.height = 180;
      setInterval(() => { const pen = paper.getContext("2d")!; pen.fillStyle = `hsl(${performance.now() / 9} 60% 50%)`; pen.fillRect(0, 0, 320, 180); }, 40);
      navigator.mediaDevices.getUserMedia = async () => ((window as any).filmed = paper.captureStream(20));
    });
    await page.locator(".zone", { hasText: "From the side" }).click();
    await page.locator(".zone", { hasText: "Film" }).click();
    await page.getByText(/Filming/).waitFor();
    await page.waitForTimeout(600);
    await page.evaluate(() => (window as any).oddkeys.setRate(6));
    await title(page, "Is your wrist level?");
    await page.waitForFunction(() => { const film = document.querySelector("video"); return !!film && film.currentTime > 0 && film.src.startsWith("blob:"); });
    // The camera is off as soon as the filming is over.
    assert.equal(await page.evaluate(() => (window as any).filmed.getTracks()[0].readyState), "ended");
    await page.locator(".zone", { hasText: "Slow motion" }).click();
    await page.waitForFunction(() => document.querySelector("video")?.playbackRate === 0.4);
    await page.locator(".zone", { hasText: "Not yet" }).click();
    await title(page, "Are your fingers round?"); await page.locator(".zone", { hasText: "Looks right" }).click();
    await title(page, "Is your elbow"); await page.locator(".zone", { hasText: "Looks right" }).click();
    await title(page, "One thing to work on");
    await page.locator(".zone", { hasText: "Done" }).click();
    await page.waitForFunction(() => location.hash === "#course" || location.hash === "#connect");
    assert.equal(await page.evaluate(() => localStorage.getItem("oddkeys.hands")), "wrist");
  },
  async "a loop repeats what is chosen, without a beat, until the lowest key"() {
    const page = await start("#song/hot-cross-buns");
    await page.evaluate(() => (window as any).oddkeys.setRate(4));
    await page.locator(".zone").first().click();
    await page.getByLabel("Last bar").fill("1");
    await page.getByLabel("Last bar").press("Tab");
    await page.locator(".zone", { hasText: "OK" }).click();
    await page.waitForFunction(() => /^Bar 1/.test(document.querySelector(".zone")?.textContent ?? ""));
    await page.locator(".zone", { hasText: "Loop" }).click();
    const kinds = new Set<string>();
    for (let i = 0; i < 150 && !/Played 2 times/.test(await page.locator(".note").textContent() ?? ""); i++) {
      const wants = await page.evaluate(() => { const { wants } = (window as any).oddkeys.stage; return { kind: wants.kind, key: wants.keys?.[0], text: document.querySelector("h1")?.textContent }; });
      kinds.add(wants.kind);
      if (wants.kind === "keys") await press(page, wants.key);
      else if (wants.kind === "choose") await press(page, 60);
      await page.waitForTimeout(120);
    }
    assert.match(await page.locator(".note").textContent() ?? "", /Played 2 times/);
    assert.ok(!kinds.has("beat"), [...kinds].join());
    await press(page, 21);
    await page.waitForFunction(() => /^Bar 1/.test(document.querySelector(".zone")?.textContent ?? ""));
    assert.equal(await page.evaluate(() => location.hash), "#song/hot-cross-buns");
  },
  async "I'm lost explains it another way, goes back after the second time, and comes back to the step"() {
    const page = await start("#lesson/read-e", { welcomed: true, lessons: Object.fromEntries(["hello", "c-and-g", "read-d", "read-f"].map((id) => [id, { at: Date.now(), times: 1 }])) });
    const at = await page.evaluate(() => { const { lessons, progress, save } = (window as any).oddkeys; const found = lessons.find((one: any) => one.id === "read-e").steps.findIndex((step: any, i: number) => i && step.do === "notes"); progress.open["read-e"] = found; save(); return found; });
    assert.ok(at > 0);
    await page.goto(address + "#course"); await page.goto(address + "#lesson/read-e");
    await page.evaluate(() => (window as any).oddkeys.setRate(4));
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    const step = await page.locator(".words h1").textContent();
    await page.locator(".lost").click();
    await title(page, "This note is");
    await page.waitForTimeout(400);
    await press(page, 60);
    await page.waitForFunction((old) => !document.querySelector(".words h1")?.textContent?.startsWith("This note is") && document.querySelector(".words h1")?.textContent !== old, step);
    // It is also in the menu on the lowest key, and the question mark opens it.
    await press(page, 21);
    await page.locator(".zone", { hasText: "I'm lost" }).click();
    await title(page, "Something from before may help");
    await page.locator(".zone", { hasText: "Explain it again" }).click();
    await page.waitForFunction(() => document.querySelector(".words h1")?.textContent !== "Something from before may help");
    await page.keyboard.press("?");
    await title(page, "Something from before may help");
    await page.locator(".zone", { hasText: "Play that lesson" }).click();
    await page.waitForFunction(() => /^#lesson\/(?!read-e)/.test(location.hash));
    // The place in the first lesson stays.
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.open["read-e"]), at);
  },
  async "you can hear yourself after a song, and then how it goes"() {
    const page = await start("#song/hot-cross-buns");
    await page.evaluate(() => (window as any).oddkeys.setRate(5));
    await page.waitForTimeout(500);
    await press(page, 105);
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    await page.evaluate(() => { const { stage, input, now } = (window as any).oddkeys; for (const note of stage.wants.notes.slice(0, 9)) { setTimeout(() => input.down(note.midi, 0.6, "piano"), (note.at - now()) / 5); setTimeout(() => input.up(note.midi, "piano"), (note.at + (note.until - note.at) * 0.8 - now()) / 5); } });
    await page.waitForSelector(".accuracy strong", { timeout: 40000 });
    const accuracy = await page.locator(".accuracy strong").textContent();
    await page.waitForTimeout(300);
    await press(page, 25);
    await title(page, "This was you");
    await page.waitForFunction(() => document.querySelectorAll(".sheet .good").length > 3);
    await title(page, "And this is how it is written");
    await page.waitForSelector(".accuracy strong", { timeout: 40000 });
    assert.equal(await page.locator(".accuracy strong").textContent(), accuracy);
    // It counts only once.
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.runs), 1);
  },
  async "reading practice brings new lines, goes up, and stops where your lessons end"() {
    const page = await start("#read", { welcomed: true, lessons: Object.fromEntries(["read-e", "read-cg"].map((id) => [id, { at: Date.now(), times: 1 }])) });
    await page.evaluate(robot, { rate: 8, slips: 0 });
    await page.waitForFunction(() => (window as any).oddkeys.progress.reader.lines >= 6, undefined, { timeout: 40000 });
    assert.deepEqual(await page.evaluate(() => { const { level, best } = (window as any).oddkeys.progress.reader; return [level, best]; }), [2, 2]);
    // Before the first notes were explained there is nothing to read.
    const fresh = await start("#read");
    await fresh.waitForFunction(() => location.hash === "#course");
    assert.equal(await fresh.locator('.extra[href="#read"]').count(), 0);
  },
  async "ear and rhythm practice go on, and go up when it goes well"() {
    const all = Object.fromEntries(["first-ear", "by-ear", "note-lengths", "first-rests", "three-beats"].map((id) => [id, { at: Date.now(), times: 1 }]));
    for (const [hash, name, top] of [["#ear", "ear", 4], ["#rhythm", "rhythm", 3]] as const) {
      const page = await start(hash, { welcomed: true, lessons: all });
      await page.evaluate(robot, { rate: 8, slips: 0 });
      await page.waitForFunction((one) => (window as any).oddkeys.progress[one].lines >= 7, name, { timeout: 60000 });
      assert.equal(await page.evaluate((one) => (window as any).oddkeys.progress[one].level, name), top, name);
    }
  },
  async "a warning at the top can be seen and clicked"() {
    for (const hash of ["#course", "#lesson/black-keys", "#song/mary"]) {
      const page = await start(hash, { welcomed: true, lessons: { hello: { at: Date.now(), times: 1 } } });
      assert.ok(await page.evaluate(() => { const one = document.querySelector<HTMLElement>(".silent")!; one.hidden = false; const box = one.getBoundingClientRect(); return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === one; }), hash);
      await page.context().close();
    }
  },
  async "coming back from another tab doesn't play everything missed at once, and isn't a failed run"() {
    const page = await start("#song/mary", { welcomed: true, lessons: { hello: { at: Date.now(), times: 1 } } });
    await page.evaluate(() => { const { sound } = (window as any).oddkeys; (window as any).clicks = 0; const was = sound.click.bind(sound); sound.click = (...all: unknown[]) => { (window as any).clicks++; was(...all); }; const real = window.requestAnimationFrame.bind(window); let hidden: FrameRequestCallback[] | null = null; window.requestAnimationFrame = (what) => hidden ? hidden.push(what) : real(what); (window as any).hide = () => { hidden = []; }; (window as any).back = () => { const all = hidden!; hidden = null; for (const one of all) real(one); }; });
    await page.locator(".zone", { hasText: "Right hand" }).click();
    await page.locator(".zone", { hasText: "With the beat" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat", null, { timeout: 15000 });
    await page.evaluate(() => { const { stage, now } = (window as any).oddkeys; const first = stage.wants.notes[0]; return new Promise<void>((done) => setTimeout(done, Math.max(0, first.at - now()))).then(() => { const send = (...data: number[]) => (window as any).piano.onmidimessage({ data: new Uint8Array(data) }); send(0x90, first.midi, 80); send(0x80, first.midi, 0); }); });
    await page.evaluate(() => { (window as any).hide(); (window as any).clicks = 0; });
    await page.waitForTimeout(5000);
    await page.evaluate(() => (window as any).back());
    await page.waitForTimeout(700);
    const { clicks, runs } = await page.evaluate(() => ({ clicks: (window as any).clicks, runs: (window as any).oddkeys.progress.runs }));
    assert.ok(clicks <= 1, `${clicks} clicks at once`);
    assert.equal(runs, 0);
  },
  async "a whole song brings a star, a goal for today, and a first try to hear again"() {
    const page = await start("#song/hot-cross-buns", { welcomed: true, lessons: { hello: { at: Date.now(), times: 1 } } });
    await page.evaluate(robot, { rate: 8, slips: 0 });
    await page.waitForFunction(() => (window as any).oddkeys.progress.songs["hot-cross-buns"], undefined, { timeout: 40000 });
    const { goals, first } = await page.evaluate(() => ({ goals: (window as any).oddkeys.progress.goals.done, first: JSON.parse(localStorage.getItem("oddkeys.first") ?? "{}")["hot-cross-buns"] }));
    assert.deepEqual(goals, ["song"]);
    assert.ok(first.keys.length > 10);
    // The robot goes with the old page.
    await page.goto(address + "#songs"); await page.reload();
    await page.waitForSelector(".row .stars");
    assert.match((await page.locator('.row[href="#song/hot-cross-buns"] .stars').getAttribute("aria-label"))!, /[123] of 3 stars/);
    assert.match((await page.locator(".head p").first().textContent())!, /You can play 1 song/);
  },
  async "a long day goes on like a piano lesson: new things, an old song, then fun"() {
    const at = Date.now(), day = new Date().toLocaleDateString("sv");
    const before = Object.fromEntries(lessons.slice(0, lessons.findIndex((one) => one.id === "left-buns")).map((one) => [one.id, { at, times: 1 }]));
    const page = await start("#course", { welcomed: true, lessons: { ...before, "warm-up": { at, times: 1 } }, songs: { mary: { at: at - 86_400_000, speed: 0.7, right: 0.85 } }, goals: { day, done: ["warm", "new"] }, played: { [day]: 19 * 60_000 } });
    assert.match((await page.locator("a.hero").getAttribute("href"))!, /^#lesson/);
    await page.evaluate(() => localStorage.setItem("oddkeys.settings", JSON.stringify({ ...JSON.parse(localStorage.getItem("oddkeys.settings") ?? "{}"), effort: "thorough" })));
    await page.reload();
    await page.waitForSelector(".goals");
    assert.deepEqual(await page.locator(".goals a b").allTextContents(), ["Warm up", "Something new", "A song again", "Train your ear", "Play along"]);
    assert.equal(await page.locator("a.hero").getAttribute("href"), "#song/mary");
    // The next lesson is still one click away.
    assert.match((await page.locator(".goals a").nth(1).getAttribute("href"))!, /^#lesson/);
  },
  async "a wrong answer for the ear is shown on the keys, and then comes another question"() {
    const page = await start("#ear", { welcomed: true, lessons: { hello: { at: Date.now(), times: 1 }, "first-ear": { at: Date.now(), times: 1 } } });
    await page.getByRole("button", { name: "Start" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "choose" && document.querySelector("h1")?.textContent === "Higher or lower?");
    const wrong = await page.evaluate(() => 1 - (window as any).oddkeys.stage.wants.main);
    await page.waitForTimeout(500);
    await page.keyboard.press(String(wrong + 1));
    await page.waitForFunction(() => /It went (up|down)/.test(document.body.textContent ?? ""));
    await page.waitForFunction(() => (window as any).oddkeys.progress.ear.lines === 1, undefined, { timeout: 15000 });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "choose");
  },
  async "what goes well gets faster, and a try that was too fast costs nothing"() {
    const before = Object.fromEntries(lessons.slice(0, lessons.findIndex((one) => one.id === "left-buns")).map((one) => [one.id, { at: Date.now(), times: 1 }]));
    const page = await start("#lesson/left-buns", { welcomed: true, lessons: before, open: { "left-buns": 3 } });
    // Notes the speeds on every result, and which button was the suggested one. A slow computer can't play evenly when it is sped up much.
    await page.evaluate(() => {
      const w = window as any; w.runs = []; let last = "";
      setInterval(() => {
        const texts = [...document.querySelectorAll("button")].map((one) => one.textContent ?? ""), at = texts.findIndex((text) => /^Again\d+%/.test(text));
        const { wants } = w.oddkeys.stage;
        if (at < 0 || wants.kind !== "choose") { if (at < 0) last = ""; return; }
        const speed = (label: string) => Number(new RegExp("^" + label + "(\\d+)%").exec(texts.find((text) => text.startsWith(label)) ?? "")?.[1] ?? 0);
        const now = { again: speed("Again"), faster: speed("Faster"), push: /Now a bit faster/.test(document.body.textContent ?? ""), back: /Back to \d+%/.test(document.body.textContent ?? "") };
        if (JSON.stringify(now) !== last) { last = JSON.stringify(now); w.runs.push(now); }
      }, 5);
    });
    await page.evaluate(robot, { rate: 3, slips: 0 });
    await page.waitForFunction(() => { const { runs } = window as any; return runs.some((one: any, i: number) => one.push && runs[i + 1]); }, undefined, { timeout: 90000 });
    const runs = await page.evaluate(() => (window as any).runs as { again: number; faster: number; push: boolean; back: boolean }[]);
    const at = runs.findIndex((one, i) => one.push && runs[i + 1]), [good, then] = [runs[at], runs[at + 1]];
    assert.equal(good.faster, good.again + 10);
    assert.equal(then.again, then.back ? good.again : good.faster, JSON.stringify(runs));
  },
  async "the speed can be chosen in the menu of a lesson, and any run can be tried faster"() {
    const before = Object.fromEntries(lessons.slice(0, lessons.findIndex((one) => one.id === "left-buns")).map((one) => [one.id, { at: Date.now(), times: 1 }]));
    const at = lessons.find((one) => one.id === "left-buns")!.steps.findIndex((step) => step.do === "beat");
    const page = await start("#lesson/left-buns", { welcomed: true, lessons: before, open: { "left-buns": at } });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    await page.evaluate(() => (window as any).oddkeys.stage.onMenu?.());
    await page.locator(".zone", { hasText: "Speed" }).click();
    await page.locator(".zone", { hasText: "90%" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    // One right key and nothing else is a weak run. Faster is still there.
    await page.evaluate(() => { const { stage, input, now, setRate } = (window as any).oddkeys; setRate(4); const one = stage.wants.notes[2]; setTimeout(() => { input.down(one.midi, 0.6, "piano"); setTimeout(() => input.up(one.midi, "piano"), 100); }, (one.at - now()) / 4); });
    await page.waitForSelector(".accuracy strong", { timeout: 45000 });
    assert.match(await page.locator(".zone", { hasText: "Faster" }).textContent() ?? "", /100%/);
    // The chosen speed stays for whoever starts over.
    await page.locator(".zone", { hasText: "Again" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    await page.getByRole("button", { name: "Start over" }).click();
    await page.waitForTimeout(300);
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    await page.evaluate(() => (window as any).oddkeys.stage.onMenu?.());
    assert.match(await page.locator(".zone", { hasText: "Speed" }).textContent() ?? "", /90%/);
  },
  async "what the low and high keys do is only said to new players"() {
    const hear = async (lessons: object) => {
      const page = await open(browser, { welcomed: true, lessons }, (problem) => problems.push(problem));
      await page.addInitScript(() => {
        localStorage["oddkeys.settings"] = JSON.stringify({ way: "none", voice: true, band: true });
        (window as any).said = [];
        const synth = Object.assign(new EventTarget(), { getVoices: () => [{ name: "Test Natural", lang: "en-US" }], cancel() {}, speak(words: any) { (window as any).said.push(words.text); setTimeout(() => words.onend?.(), 50); } });
        Object.defineProperty(window, "speechSynthesis", { configurable: true, value: synth });
        (window as any).SpeechSynthesisUtterance = class { text: string; constructor(text: string) { this.text = text; } };
      });
      await page.goto(address + "#song/hot-cross-buns");
      await page.locator(".zone", { hasText: "Speed" }).click();
      await page.waitForTimeout(3600);
      return page;
    };
    const said = (page: Page) => page.evaluate(() => (window as any).said.join(" "));
    assert.match(await said(await hear({})), /Low keys|From low/);
    const page = await hear(Object.fromEntries(lessons.slice(0, 8).map((one) => [one.id, { at: Date.now(), times: 1 }])));
    assert.doesNotMatch(await said(page), /low|high/i);
    // The band was on last time, but every visit begins without it.
    assert.equal(await page.evaluate(() => (window as any).oddkeys.settings.band), false);
  },
  async "learn mode goes from bar to bar until full speed, and remembers where it stopped"() {
    const page = await start("#song/ode", { welcomed: true, places: true });
    await page.locator(".zone", { hasText: "Learn" }).click();
    await title(page, "How do you want to learn it?");
    await page.locator(".zone", { hasText: "Start" }).click();
    // First comes which finger goes on which key.
    await title(page, "Suggested fingers, right hand");
    assert.match(await page.locator(".text").textContent() ?? "", /only a suggestion/);
    assert.equal(await page.locator(".big-key.lit").count(), 1);
    assert.match(await page.locator(".big-key.lit").textContent() ?? "", /[1-5]/);
    for (let i = 0; i < 20 && !/No beat/.test(await page.locator(".text").textContent() ?? ""); i++) {
      const keys: number[] = await page.evaluate(() => (window as any).oddkeys.stage.wants.keys ?? []);
      if (keys[0]) await press(page, keys[0]);
      await page.waitForTimeout(250);
    }
    await page.waitForFunction(() => /No beat/.test(document.querySelector(".text")?.textContent ?? ""));
    // The lowest key asks what to do, and doesn't lose the place.
    await press(page, 21);
    await title(page, "Paused");
    await page.locator(".zone", { hasText: "Skip this step" }).click();
    await page.waitForFunction(() => /60%/.test(document.querySelector(".text")?.textContent ?? ""));
    const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem("oddkeys.learn.ode") ?? "{}"));
    assert.equal((await kept()).task, 1);
    await page.reload();
    await page.waitForFunction(() => (window as any).oddkeys?.input.piano);
    await page.waitForFunction(() => /Learn/.test(document.querySelector(".zone.main")?.textContent ?? ""));
    await page.evaluate(robot, { rate: 12, slips: 0 });
    // The robot always presses the main button, so it goes on by itself.
    await page.waitForFunction(() => /^You can play bar/.test(document.querySelector("h1")?.textContent ?? ""), undefined, { timeout: 90000 });
    const one = await kept();
    assert.deepEqual([one.at, one.known[0], one.known[1]], [1, true, false]);
  },
  async "you choose how learn mode goes, and it remembers that"() {
    const page = await start("#song/ode");
    const zone = (text: string | RegExp) => page.locator(".zone", { hasText: text });
    await zone("Learn").click();
    await title(page, "How do you want to learn it?");
    for (const [from, to] of [["Auto bars", "1 bar"], ["1 bar", "2 bars"], ["Each hand", "Both hands"], ["From 60%", "From 70%"], ["To 100%", "To 60%"], ["Fingers on", "Fingers off"], ["Bars 1 to 2", "Bars 3 to 4"]] as const) { await zone(from).first().click(); await zone(to).first().waitFor(); }
    // The first speed is never above the goal.
    assert.equal(await zone(/^From 60%First speed$/).count(), 1);
    await zone("Start").click();
    await title(page, "Bars 3 to 4");
    await page.reload();
    await page.waitForFunction(() => (window as any).oddkeys?.input.piano);
    await zone("Learn").click();
    await zone("2 bars").waitFor();
    await zone("Go on").click();
    await title(page, "Bars 3 to 4");
    assert.match(await page.locator(".text").textContent() ?? "", /^Both hands\. No beat/);
    await press(page, 21);
    await title(page, "Paused");
    await zone("Change the plan").click();
    await title(page, "How do you want to learn it?");
    // Looking is not choosing: the lowest key goes back to learning, as it was.
    await zone("Both hands").click();
    await zone("Right hand").waitFor();
    await press(page, 21);
    await title(page, "Bars 3 to 4");
    assert.match(await page.locator(".text").textContent() ?? "", /^Both hands\. No beat/);
    await press(page, 21);
    await title(page, "Paused");
    await page.keyboard.press("Escape");
    await title(page, "Bars 3 to 4");
  },
  async "looking through the choices of learn mode doesn't forget what you know"() {
    const page = await start("#song/minuet");
    const zone = (text: string | RegExp) => page.locator(".zone", { hasText: text }), saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("oddkeys.learn.minuet")!));
    await zone("Learn").click();
    await zone("Start").click();
    await page.waitForFunction(() => localStorage.getItem("oddkeys.learn.minuet"));
    await page.evaluate(() => { const one = JSON.parse(localStorage.getItem("oddkeys.learn.minuet")!); one.known[0] = true; one.at = 1; one.task = 3; one.speed = 0.8; localStorage.setItem("oddkeys.learn.minuet", JSON.stringify(one)); });
    await page.reload();
    await page.waitForFunction(() => (window as any).oddkeys?.input.piano);
    await zone("Learn").click();
    for (const goal of ["To 100%", "To 60%", "To 70%", "To 80%", "To 90%"]) { const one = zone(goal); if (await one.count()) await one.click(); }
    while (!await zone("To 100%").count()) await zone(/^To \d/).click();
    await zone("Go on").click();
    await page.waitForTimeout(300);
    const { known, at, task, speed } = await saved();
    assert.deepEqual([known[0], at, task, speed], [true, 1, 3, 0.8]);
    // The same in the first part, and for somebody who only looks and goes back.
    await page.evaluate(() => { const one = JSON.parse(localStorage.getItem("oddkeys.learn.minuet")!); one.known.fill(false); one.at = 0; one.task = 4; one.speed = 0.8; localStorage.setItem("oddkeys.learn.minuet", JSON.stringify(one)); });
    await page.reload();
    await page.waitForFunction(() => (window as any).oddkeys?.input.piano);
    await zone("Learn").click();
    await zone(/^To \d/).click();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    const then = await saved();
    assert.deepEqual([then.at, then.task, then.speed], [0, 4, 0.8]);
  },
  async "skipping the only part that is left ends learn mode, and doesn't begin again"() {
    const page = await start("#song/minuet");
    const zone = (text: string | RegExp) => page.locator(".zone", { hasText: text }).first();
    await zone("Learn").click(); await zone("Start").click();
    await page.waitForFunction(() => localStorage.getItem("oddkeys.learn.minuet"));
    await page.evaluate(() => { const one = JSON.parse(localStorage.getItem("oddkeys.learn.minuet")!); one.known.fill(true); one.known[0] = false; one.at = 0; one.task = 99; localStorage.setItem("oddkeys.learn.minuet", JSON.stringify(one)); });
    await page.reload();
    await page.waitForFunction(() => (window as any).oddkeys?.input.piano);
    await zone("Learn").click(); await zone("Go on").click();
    await page.waitForTimeout(400);
    await page.keyboard.press("Escape"); await title(page, "Paused");
    await zone("Skip this step").click();
    await page.getByText("That was the last step.").waitFor();
  },
  async "a song keeps the bars, the hand, and the speed that you chose"() {
    const page = await start("#song/minuet");
    const zone = (text: string | RegExp) => page.locator(".zone", { hasText: text }).first();
    await page.locator(".zone").first().click();
    await page.getByLabel("First bar").fill("3");
    await page.getByLabel("First bar").press("Tab");
    // The last number is only typed, and then a piano key says OK.
    await page.getByLabel("Last bar").fill("12");
    await page.waitForTimeout(600); await press(page, 107);
    await zone("Bars 3 to 12").waitFor();
    await zone("Both hands").click(); await page.waitForTimeout(500);
    await zone("Right hand").waitFor();
    await zone("Speed").click(); await zone("80%").click(); await zone("Speed 80%").waitFor();
    await page.reload();
    await zone("Speed 80%").waitFor(); await zone("Bars 3 to 12").waitFor(); await zone("Right hand").waitFor();
  },
  async "any bars of a song can be practiced, with the piano or typed"() {
    const page = await start("#song/minuet");
    const name = () => page.locator("h1").textContent();
    const part = page.locator(".zone").first();
    await part.click();
    await page.getByLabel("First bar").fill("3");
    await page.getByLabel("First bar").press("Enter");
    await page.getByLabel("Last bar").fill("12");
    await page.getByLabel("Last bar").press("Tab");
    assert.equal(await name(), "Bars 3 to 12");
    // Only what was typed counts when a piano key goes on.
    await page.getByLabel("First bar").fill("14");
    await page.evaluate(() => { for (const one of document.querySelectorAll<HTMLElement>(".zone")) if (one.textContent === "OK") one.dataset.ok = "1"; });
    const ok = await page.locator("[data-ok]").boundingBox(), wide = (await page.locator(".zones").boundingBox())!.width;
    await page.waitForTimeout(1000);
    await press(page, Math.min(108, 21 + Math.round(((ok!.x + ok!.width / 2) / wide) * 87)));
    await page.waitForFunction(() => /Bar 14/.test(document.querySelector(".zone")?.textContent ?? ""));
    await part.click();
    await page.getByLabel("First bar").fill("3"); await page.getByLabel("First bar").press("Tab");
    await page.getByLabel("Last bar").fill("12"); await page.getByLabel("Last bar").press("Tab");
    await page.locator(".zone", { hasText: "Later" }).click();
    await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Bars 7 to 16");
    await page.locator(".zone", { hasText: "Shorter" }).click();
    await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Bars 7 to 15");
    // An end before the start, and more than there is.
    await page.getByLabel("Last bar").fill("5");
    await page.getByLabel("Last bar").press("Tab");
    assert.equal(await name(), "Bar 5");
    await page.getByLabel("Last bar").fill("900");
    await page.getByLabel("Last bar").press("Tab");
    assert.match(await name() ?? "", /^Bars 5 to \d\d$/);
    await page.getByLabel("Last bar").fill("6");
    await page.getByLabel("Last bar").press("Tab");
    await page.locator(".zone", { hasText: "OK" }).click();
    await page.waitForFunction(() => /^Bars 5 to 6/.test(document.querySelector(".zone")?.textContent ?? ""));
    assert.equal(await page.locator(".bar-fields").count(), 0);
    await part.click();
    await page.locator(".zone", { hasText: "All of it" }).click();
    await page.waitForFunction(() => /^All of it/.test(document.querySelector(".zone")?.textContent ?? ""));
  },
  async "a song with two beats counts to four, and then the numbers leave"() {
    const count = async (hash: string) => {
      const page = await start(hash);
      await page.locator(".zone", { hasText: "With the beat" }).click();
      await page.waitForSelector(".dots.beats");
      const many = await page.locator(".dots.beats i").count();
      assert.equal(await page.locator(".dots.beats").isVisible(), true);
      await page.waitForSelector(".dots.beats.over", { state: "attached", timeout: 15000 });
      assert.equal(await page.locator(".dots.beats").isVisible(), false);
      return many;
    };
    assert.equal(await count("#song/arabesque"), 4);
    assert.equal(await count("#song/hot-cross-buns"), 4);
    assert.equal(await count("#song/minuet"), 3);
  },
  async "in a song, faster plays right away, and the lowest key goes back to its choices"() {
    const page = await start("#song/hot-cross-buns");
    await page.evaluate(() => (window as any).oddkeys.setRate(4));
    const speed = () => page.locator(".zone", { hasText: "Speed" }).textContent();
    await page.locator(".zone", { hasText: "With the beat" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    await page.evaluate(() => { const { stage, input, now } = (window as any).oddkeys, one = stage.wants.notes[2]; setTimeout(() => { input.down(one.midi, 0.6, "piano"); setTimeout(() => input.up(one.midi, "piano"), 100); }, (one.at - now()) / 4); });
    await page.waitForSelector(".accuracy strong", { timeout: 45000 });
    await page.locator(".zone", { hasText: "Faster" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    await press(page, 21);
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "choose");
    assert.match(await speed() ?? "", /70%/);
    assert.equal(await page.evaluate(() => location.hash), "#song/hot-cross-buns");
  },
  async "start over begins the same exercise or song again, and counts nothing"() {
    const before = Object.fromEntries(lessons.slice(0, lessons.findIndex((one) => one.id === "left-buns")).map((one) => [one.id, { at: Date.now(), times: 1 }]));
    const page = await start("#lesson/left-buns", { welcomed: true, lessons: before, open: { "left-buns": 1 } });
    const button = page.getByRole("button", { name: "Start over" });
    const wants = () => page.evaluate(() => { const { wants } = (window as any).oddkeys.stage; return wants.kind === "keys" ? wants.keys[0] as number : 0; });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    const first = await wants();
    await press(page, first);
    await page.waitForFunction((key) => { const { wants } = (window as any).oddkeys.stage; return wants.kind === "keys" && wants.keys[0] !== key; }, first);
    const title = await page.locator("h1").first().textContent();
    await button.click();
    await page.waitForFunction((key) => { const { wants } = (window as any).oddkeys.stage; return wants.kind === "keys" && wants.keys[0] === key; }, first);
    assert.equal(await page.locator("h1").first().textContent(), title);
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.open["left-buns"]), 1);
    // With the beat in the song room, too.
    await page.goto(address + "#song/ode"); await page.reload();
    await page.getByRole("button", { name: "With the beat" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    await page.evaluate(() => { (window as any).old = (window as any).oddkeys.stage.wants; });
    await button.click();
    await page.waitForFunction(() => { const w = window as any; return w.oddkeys.stage.wants.kind === "beat" && w.oddkeys.stage.wants !== w.old; });
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.runs), 0);
    // Where nothing runs, there is nothing to start over.
    await page.goto(address + "#songs"); await page.waitForTimeout(500);
    assert.equal(await button.isVisible(), false);
  },
  async "a right key gives off light while it is held, a wrong one doesn't, and nothing stays behind"() {
    const page = await start("#lesson/left-buns", { welcomed: true, open: { "left-buns": 1 } });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    const wanted = await page.evaluate(() => (window as any).oddkeys.stage.wants.keys[0] as number);
    const bright = () => page.evaluate(() => document.querySelector(".beam:not(.leaves), .beside .big-key.good") !== null);
    await send(page, 0x90, wanted + 1, 80); await page.waitForTimeout(150);
    assert.equal(await bright(), false);
    await send(page, 0x80, wanted + 1, 0);
    await send(page, 0x90, wanted, 80); await page.waitForTimeout(900);
    assert.equal(await bright(), true);
    // It must not catch the mouse.
    assert.equal(await page.evaluate(() => { const one = document.createElement("i"); one.className = "beam"; document.body.append(one); const events = getComputedStyle(one).pointerEvents; one.remove(); return events; }), "none");
    await send(page, 0x80, wanted, 0); await page.waitForTimeout(1500);
    assert.equal(await bright(), false);
  },
  async "a click on the small piano gives light too, while the large keys are there"() {
    const page = await start("#lesson/reach", { welcomed: true, open: { reach: 2 } });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    const at = await page.evaluate(() => { const box = document.querySelectorAll(".keys .key")[(window as any).oddkeys.stage.wants.keys[0] - 21].getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.bottom - 12, top: box.top }; });
    await page.mouse.move(at.x, at.y); await page.mouse.down(); await page.waitForTimeout(400);
    const light = await page.evaluate(() => { const box = document.querySelector(".beam:not(.leaves)")?.getBoundingClientRect(); return box && { bottom: box.bottom, middle: box.left + box.width / 2, large: document.querySelector(".closeup")!.getBoundingClientRect().bottom, top: box.top }; });
    assert.ok(light && Math.abs(light.bottom - at.top) < 2 && Math.abs(light.middle - at.x) < 2);
    assert.ok(light.top >= light.large, "it doesn't cover the large keys");
    await page.mouse.up(); await page.waitForTimeout(700);
    assert.equal(await page.locator(".beam").count(), 0);
  },
  async "a hand on the keys shows where each finger goes, and moves when yours has to"() {
    const page = await start("#lesson/reach", { welcomed: true, open: { reach: 4 } });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    // Every fingertip stands on the key that it plays.
    const tip = (finger: number) => page.evaluate((finger) => { const box = [...document.querySelectorAll(".hand text")][finger - 1].getBoundingClientRect(), x = box.left + box.width / 2; return [...document.querySelectorAll(".big-key.white")].find((key) => { const own = key.getBoundingClientRect(); return x > own.left && x < own.right; })?.textContent; }, finger);
    assert.equal(await tip(1), "1C"); assert.equal(await tip(5), "G");
    for (const midi of [60, 62, 64]) { await page.waitForFunction((midi) => (window as any).oddkeys.stage.wants.keys?.[0] === midi, midi); await press(page, midi); }
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.[0] === 67); await page.waitForTimeout(1000);
    assert.equal(await tip(1), "1G"); assert.equal(await tip(3), "B"); assert.equal(await tip(5), "D");
    assert.match(await page.locator(".note").innerText(), /Move your hand. The thumb goes on G/);
  },
  async "hands that start far apart are both in the picture, each finger on its key"() {
    for (const song of ["canon", "greensleeves", "mary-both"]) {
      const page = await start(`#song/${song}`, { welcomed: true, places: true });
      await page.waitForFunction(() => (window as any).oddkeys.stage.wants.count > 5);
      await page.getByRole("button", { name: "At my pace" }).click();
      await title(page, "Put your hands here");
      await page.waitForFunction(() => document.querySelectorAll(".hand text").length === 10);
      const [lit, off] = await page.evaluate(() => {
        const keys = [...document.querySelectorAll(".big-key")].map((key) => key.getBoundingClientRect()), tips = [...document.querySelectorAll(".hand text")].map((tip) => { const box = tip.getBoundingClientRect(); return box.left + box.width / 2; });
        const marks = [...document.querySelectorAll(".big-key.lit")].map((key) => { const box = key.getBoundingClientRect(); return box.left + box.width / 2; });
        return [marks.length, [...tips.filter((x) => !keys.some((key) => x >= key.left && x <= key.right)), ...marks.filter((x) => !tips.some((tip) => Math.abs(tip - x) < 25))].length + (new Set(tips.map(Math.round)).size === 10 ? 0 : 100)];
      });
      assert.ok(lit > 0, song); assert.equal(off, 0, song);
    }
  },
  async "before a song you see where both hands go, once, and only when it changes"() {
    const page = await start("#song/mary-both", { welcomed: true, places: true });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.count > 5);
    await page.getByRole("button", { name: "At my pace" }).click();
    await title(page, "Put your hands here");
    assert.match(await page.locator(".text").innerText(), /Left hand: little finger on C, thumb on G\..*Right hand: thumb on C, little finger on G\. Middle finger on E plays first\./);
    assert.equal(await page.locator(".hand text").count(), 10);
    await page.waitForTimeout(500); await press(page, 60);
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    await page.getByRole("button", { name: /Start this over|Start over/ }).click(); await page.waitForTimeout(700);
    assert.equal(await page.evaluate(() => (window as any).oddkeys.stage.wants.kind), "keys");
  },
  async "nothing on the page of a song moves with each key, so a long piece stays quick"() {
    const page = await start("#song/hot-cross-buns");
    await page.locator(".zone", { hasText: "Loop" }).click();
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    await page.evaluate(() => { const { input, stage } = (window as any).oddkeys; input.down(stage.wants.keys[0], 0.7, "piano"); });
    const [good, moving] = await page.evaluate(() => [document.querySelectorAll(".sheet .good").length, document.getAnimations().filter((one) => one instanceof CSSAnimation && (one.effect as KeyframeEffect).target?.closest(".sheet svg")).length]);
    assert.ok(good > 0);
    assert.equal(moving, 0);
  },
  async "without motion nothing moves in a song, and the stars are still there to see"() {
    const page = await start("#song/hot-cross-buns");
    await page.emulateMedia({ reducedMotion: "reduce" });
    // What began before that may end first.
    await page.waitForFunction(() => !document.getAnimations().length);
    await page.evaluate(() => { const w = window as any; w.moved = new Set(); w.stars = ""; const look = () => { for (const one of document.getAnimations()) if (Number(one.effect?.getComputedTiming().duration) > 1) w.moved.add(`${(one as CSSAnimation).animationName ?? (one as CSSTransition).transitionProperty ?? "script"} on ${((one.effect as KeyframeEffect).target as Element)?.getAttribute("class")}`); for (const what of ["wave", "party", "hit"]) if (document.querySelector(`.${what}`)) w.moved.add(what); const star = document.querySelector(".stars-land .new svg"); if (star) { const box = star.getBoundingClientRect(); w.stars = `${box.width > 20} ${getComputedStyle(star.parentElement!).opacity}`; } requestAnimationFrame(look); }; look(); });
    await page.locator(".zone", { hasText: "With the beat" }).click();
    await page.evaluate(robot, { rate: 6, slips: 0 });
    await page.waitForFunction(() => (window as any).stars, undefined, { timeout: 40000 });
    assert.deepEqual(await page.evaluate(() => [[...(window as any).moved], (window as any).stars]), [[], "true 1"]);
  },
  async "right keys in a row are counted, light runs through the piano at 10, and a slip only starts again"() {
    const page = await start("#song/hot-cross-buns");
    await page.locator(".zone", { hasText: "Loop" }).click();
    const waves = page.evaluate(() => new Promise((done) => { new MutationObserver((all) => { if (all.some((one) => [...one.addedNodes].some((node) => (node as Element).classList?.contains("wave")))) done(document.querySelector(".in-row b")!.textContent); }).observe(document.querySelector(".keys")!, { childList: true }); }));
    for (let i = 0; i < 10; i++) { await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys"); await press(page, await page.evaluate(() => (window as any).oddkeys.stage.wants.keys[0])); }
    assert.equal(await waves, "10");
    assert.ok(await page.evaluate(() => document.querySelector(".in-row")!.classList.contains("on")));
    const { xp, row } = await page.evaluate(() => (window as any).oddkeys.progress);
    assert.equal(row, 10);
    await press(page, 30);
    await page.waitForFunction(() => !document.querySelector(".in-row")!.classList.contains("on"));
    assert.ok(await page.evaluate(() => (window as any).oddkeys.progress.xp) >= xp);
    assert.equal(await page.evaluate(() => document.querySelector(".in-row")!.getBoundingClientRect().width), 0, "no hole in the header");
  },
  async "the light grows while a key is held, and a hard press gives more of it"() {
    const page = await start("#lesson/mary", { welcomed: true, open: { mary: 1 } });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    const press = async (velocity: number) => {
      const midi = await page.evaluate(() => (window as any).oddkeys.stage.wants.keys[0] as number);
      await send(page, 0x90, midi, velocity); await page.waitForSelector(".beam:not(.leaves)", { state: "attached" });
      return midi;
    };
    const look = () => page.evaluate(() => { const one = document.querySelector(".beam:not(.leaves)")!; return { size: Number(getComputedStyle(one, "::before").scale.split(" ")[1] ?? 1), light: Number(getComputedStyle(one).opacity) }; });
    const watch = page.evaluate(() => new Promise<{ size: number }>((done) => { const look = () => { const one = document.querySelector(".beam:not(.leaves)"); if (one) done({ size: Number(getComputedStyle(one, "::before").scale.split(" ")[1] ?? 1) }); else requestAnimationFrame(look); }; look(); }));
    // Seen in the page itself in its first moment, because a slow computer comes back too late.
    const soft = await press(30), early = await watch;
    await page.waitForTimeout(700);
    const late = await look();
    assert.ok(late.size > early.size + 0.1, `${early.size} and then ${late.size}`);
    await send(page, 0x80, soft, 0); await page.waitForFunction(() => !document.querySelector(".beam"));
    await press(120);
    assert.ok((await look()).light > late.light + 0.1);
  },
  async "a right key stays green as long as it is held"() {
    const page = await start("#lesson/fingers", { welcomed: true, lessons: { hello: { at: Date.now(), times: 1 } }, open: { fingers: 1 } });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    const midi = await page.evaluate(() => (window as any).oddkeys.stage.wants.keys[0] as number);
    const green = () => page.evaluate(() => document.querySelectorAll(".key.good").length);
    await send(page, 0x90, midi, 70);
    await page.waitForTimeout(1600);
    assert.equal(await green(), 1);
    await send(page, 0x80, midi, 0);
    await page.waitForFunction(() => !document.querySelector(".key.good"), undefined, { timeout: 1000 });
  },
  async "a beginner plays along with a real song, and the part grows"() {
    const before = Object.fromEntries(lessons.slice(0, lessons.findIndex((one) => one.id === "left-buns")).map((one) => [one.id, { at: Date.now(), times: 1 }]));
    const page = await start("#songs", { welcomed: true, lessons: before });
    await page.locator('a[href="#along"]').click();
    await page.locator('a.row[href="#along/ode"]').click();
    await page.getByRole("button", { name: "Play along" }).waitFor();
    await page.evaluate(robot, { rate: 8, slips: 0 });
    await page.waitForFunction(() => (window as any).oddkeys.progress.along.ode?.step >= 2, undefined, { timeout: 60000 });
    assert.deepEqual(await page.evaluate(() => (window as any).oddkeys.progress.goals.done), ["fun"]);
    // It is a treat, so it says nothing about the lessons.
    assert.equal(await page.evaluate(() => Object.keys((window as any).oddkeys.progress.lessons).length), Object.keys(before).length);
    await page.goto(address + "#along"); await page.reload();
    assert.match((await page.locator('a.row[href="#along/ode"]').textContent())!, /More notes|The tune/);
    // Nobody who just began gets lost in here.
    const other = await start("#along", { welcomed: true, lessons: { hello: { at: Date.now(), times: 1 } } });
    await other.waitForFunction(() => location.hash === "#songs");
    assert.equal(await other.locator('a[href="#along"]').count(), 0);
  },
  async "the left hand of a song can be easier, made from its chords"() {
    const page = await start("#song/ode");
    const count = () => page.evaluate(() => document.querySelectorAll(".sheet .vf-stavenote").length);
    await page.waitForFunction(() => document.querySelectorAll(".sheet .vf-stavenote").length > 10);
    const before = await count();
    const pick = async (label: string) => { await page.locator(".zone", { hasText: label }).first().click(); await page.waitForTimeout(500); };
    await pick("Both hands"); await pick("Both hands"); await pick("Broken chords");
    assert.notEqual(await count(), before);
    assert.match((await page.locator(".zones").textContent())!, /Broken chords/);
  },
  async "the lowest key only leaves the question in the song room, and not the room"() {
    const page = await start("#song/ode");
    await page.locator(".zone", { hasText: "Speed" }).click();
    await page.locator(".zone", { hasText: "40%" }).waitFor();
    await page.waitForTimeout(1000);
    await press(page, 21);
    await page.locator(".zone", { hasText: "At my pace" }).waitFor();
    assert.equal(await page.evaluate(() => location.hash), "#song/ode");
    await press(page, 21);
    await page.waitForFunction(() => location.hash === "#songs");
  },
  async "every sign has a picture and leads to its lesson"() {
    const page = await start("#signs");
    await page.waitForFunction(() => { const cards = [...document.querySelectorAll(".sign-card")]; return cards.length > 20 && cards.every((card) => card.querySelector(".sheet svg")?.getBoundingClientRect().width); });
    await page.waitForTimeout(400);
    await press(page, 65);
    await page.waitForFunction(() => location.hash.startsWith("#lesson/"));
  },
  async "free playing ends by itself, and can be done again"() {
    const page = await start("#lesson/black-tune", { welcomed: true, open: { "black-tune": 5 } });
    await page.evaluate(() => (window as any).oddkeys.setRate(8));
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    await press(page, 66);
    await page.waitForFunction(() => /Play another one/.test(document.querySelector(".zones, .board")?.textContent ?? ""));
    await page.waitForTimeout(400);
    await press(page, 30);
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
  },
  async "Note Rush counts, and ends after three mistakes"() {
    const page = await start("#rush");
    await page.waitForTimeout(700);
    await press(page, 100);
    const wanted = async () => { await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys"); return page.evaluate(() => (window as any).oddkeys.stage.wants.keys[0] as number); };
    for (let i = 0; i < 4; i++) await press(page, await wanted());
    // Far away, because the key before counts as a correction and not as a mistake.
    for (let i = 0; i < 3; i++) { await wanted(); await press(page, 30); }
    await title(page, "A new best");
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.rush), 4);
  },
  async "right keys at the wrong time don't count as good"() {
    const run = async (late: number) => {
      const page = await start("#song/hot-cross-buns");
      await page.evaluate(() => (window as any).oddkeys.setRate(4));
      await page.waitForTimeout(700);
      await press(page, 105);
      await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
      await page.evaluate((away) => { const { stage, input, now } = (window as any).oddkeys; for (const [i, note] of stage.wants.notes.entries()) { const off = away * (i % 2 ? 1 : -1); setTimeout(() => input.down(note.midi, 0.6, "piano"), (note.at + off - now()) / 4); setTimeout(() => input.up(note.midi, "piano"), (note.at + off + (note.until - note.at) * 0.85 - now()) / 4); } }, late);
      await page.waitForSelector(".accuracy strong", { timeout: 45000 });
      return Number.parseInt(await page.locator(".accuracy strong").textContent() ?? "");
    };
    const [steady, uneven] = await Promise.all([run(0), run(190)]);
    assert.ok(steady >= 90, `steady: ${steady}`);
    // 80 is what a song needs for a star, and a lesson to go on.
    assert.ok(uneven < 80, `uneven: ${uneven}`);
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
    await page.evaluate(() => (window as any).oddkeys.setRate(6));
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat", undefined, { timeout: 15000 });
    for (let i = 0; i < 4; i++) { await page.waitForTimeout(150); await press(page, 60); }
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
  async "progress can be saved as a file and loaded in another browser"() {
    const old = await start("#course", { welcomed: true, rating: 655, runs: 4, lessons: { hello: { at: Date.now(), times: 1 }, cde: { at: Date.now(), times: 1 } } });
    await old.locator('[aria-label="Settings"]').click();
    const [file] = await Promise.all([old.waitForEvent("download"), old.getByRole("button", { name: "Save a copy" }).click()]);
    assert.match(file.suggestedFilename(), /^oddkeys-\d{4}-\d\d-\d\d\.json$/);
    const page = await start("#course");
    await page.locator('[aria-label="Settings"]').click();
    const load = page.locator('.settings input[type="file"]');
    await load.setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("no") });
    await page.getByText("This is not a copy from OddKeys.").waitFor();
    await load.setInputFiles((await file.path())!);
    await page.getByText("2 finished lessons and a rating of 655").waitFor();
    await page.getByRole("button", { name: "Replace" }).click();
    await page.waitForFunction(() => (window as any).oddkeys?.progress.rating === 655 && !document.querySelector("dialog"));
    assert.equal(await page.evaluate(() => (window as any).oddkeys.settings.way), "cable");
  },
  async "a file keeps itself up to date, and never loses what another computer wrote"() {
    const done = Object.fromEntries(["hello", "black-keys", "black-tune", "find-c", "cde"].map((id) => [id, { at: Date.now(), times: 1 }]));
    const page = await open(browser, { welcomed: true, lessons: done }, (problem) => problems.push(problem));
    page.setDefaultTimeout(8000);
    // A real file, in the folder that a browser gives each website. Only the window to choose it is pretended.
    await page.addInitScript(() => { const one = async () => (await navigator.storage.getDirectory()).getFileHandle("OddKeys.json", { create: true }); Object.assign(window, { showSaveFilePicker: one, showOpenFilePicker: async () => [await one()] }); });
    const look = () => page.evaluate(async () => { const text = await (await (await (await navigator.storage.getDirectory()).getFileHandle("OddKeys.json", { create: true })).getFile()).text(); return text ? Object.keys(JSON.parse(text).progress.lessons).length : 0; });
    // It can't be read in the moment when it is written.
    const inFile = () => look().catch(async () => { await page.waitForTimeout(400); return look(); });
    const lessonsHere = () => page.evaluate(() => Object.keys((window as any).oddkeys.progress.lessons).length);
    await page.goto(address + "#course");
    // After 5 lessons it reminds you.
    await page.getByRole("button", { name: "New file" }).click();
    await page.waitForFunction(() => !document.querySelector(".notice"));
    // The reminder is already gone while the file is still being written.
    for (let i = 0; i < 40 && await inFile() !== 5; i++) await page.waitForTimeout(100);
    assert.equal(await inFile(), 5);
    await page.evaluate(() => { const { progress } = (window as any).oddkeys; localStorage["oddkeys.learn.ode"] = '{"at":3}'; progress.rating = 900; progress.runs = 50; progress.lessons.fgab = { at: Date.now(), times: 1 }; localStorage["oddkeys.progress"] = JSON.stringify(progress); });
    await page.goto(address + "#songs"); await page.goto(address + "#course"); await page.reload();
    for (let i = 0; i < 40 && await inFile() !== 6; i++) await page.waitForTimeout(100);
    assert.equal(await inFile(), 6);
    // Another computer goes on in the same file.
    await page.evaluate(async () => { const file = await (await navigator.storage.getDirectory()).getFileHandle("OddKeys.json"); const copy = JSON.parse(await (await file.getFile()).text()); copy.saved = new Date(Date.now() + 1000).toISOString(); copy.progress.lessons.beat = { at: Date.now(), times: 1 }; const out = await file.createWritable(); await out.write(JSON.stringify(copy)); await out.close(); });
    await page.goto(address + "#songs"); await page.goto(address + "#course");
    await page.waitForFunction(() => Object.keys((window as any).oddkeys?.progress.lessons ?? {}).length === 7);
    await page.waitForTimeout(500);
    assert.equal(await lessonsHere(), 7);
    assert.equal(await page.locator(".notice").count(), 0);
    // Starting over leaves the file alone.
    await page.locator('[aria-label="Settings"]').click();
    await page.getByText("OddKeys.json gets your progress").waitFor();
    await page.getByRole("button", { name: "Delete my progress" }).click(); await page.getByRole("button", { name: "Yes, delete it" }).click();
    await page.waitForTimeout(600);
    assert.equal(await lessonsHere(), 0);
    assert.equal(await inFile(), 7);
    assert.equal(await page.evaluate(() => localStorage["oddkeys.learn.ode"]), undefined);
    // But choosing it again brings everything back, and doesn't empty it.
    await page.locator('[aria-label="Settings"]').click();
    await page.getByRole("button", { name: "Use one I have" }).click();
    await page.waitForFunction(() => Object.keys((window as any).oddkeys.progress.lessons).length === 7);
    await page.waitForTimeout(500);
    assert.equal(await inFile(), 7);
    assert.deepEqual(await page.evaluate(() => [localStorage["oddkeys.learn.ode"], (window as any).oddkeys.progress.rating]), ['{"at":3}', 900]);
  },
  async "whoever starts further on still hears how to pause, and what comes after works"() {
    const page = await start("#lesson/c-scale", { welcomed: true, from: 7, rating: 900 });
    for (const title of ["The lowest key opens the menu", "When you are lost", "Stop if it hurts"]) {
      await page.waitForFunction((text) => document.querySelector("h1")?.textContent === text, title);
      await page.evaluate(() => (window as any).oddkeys.stage.onMenu?.());
      await page.locator(".zone", { hasText: "Skip this" }).click();
    }
    await page.waitForFunction(() => document.querySelector("h1")?.textContent !== "Stop if it hurts");
  },
  async "somebody from an older version gets the missing lesson first, and a warm-up without anything new"() {
    const then = Date.now() - 2 * 86_400_000, done = lessons.slice(0, 26).filter((one) => one.id !== "by-touch" && one.id !== "touch");
    const old = { welcomed: true, lessons: { ...Object.fromEntries(done.map((one) => [one.id, { at: then, times: 1 }])), "warm-up": { at: Date.now(), times: 1 } }, notes: Object.fromEntries(["F#4", "G#4", "A#4", "C4", "D4", "E4", "F4", "G4"].map((name) => [name, { level: 1, at: then }])) };
    const page = await start("#course", old);
    await page.waitForFunction(() => /still missing/.test(document.querySelector(".hero")?.textContent ?? ""));
    assert.match(await page.locator(".hero").textContent() ?? "", new RegExp(lessons.find((one) => one.id === "by-touch")!.title));
    const again = await start("#lesson/warm-up", { ...old, lessons: { ...old.lessons, "warm-up": { at: then, times: 1 } } });
    for (let i = 0; i < 20 && await again.locator("h1").textContent() !== "Warmed up"; i++) {
      assert.equal(await again.locator(".stave, .sheet svg").filter({ visible: true }).count(), 0, "sheet music before it was taught");
      assert.doesNotMatch(await again.locator("main, body").first().textContent() ?? "", /sharp|flat(?!,)|♯|♭/);
      await again.evaluate(() => (window as any).oddkeys.stage.onMenu?.());
      const skip = again.locator(".zone", { hasText: "Skip this" });
      await skip.click();
      await again.waitForTimeout(250);
    }
    assert.equal(await again.locator("h1").textContent(), "Warmed up");
  },
  async "a long piece stops after a part, and the next day begins with that part"() {
    const page = await start("#lesson/ode", { welcomed: true, lessons: Object.fromEntries(lessons.slice(0, lessons.findIndex((one) => one.id === "ode")).map((one) => [one.id, { at: Date.now(), times: 1 }])) });
    const title = () => page.locator("h1").textContent();
    await page.evaluate(() => { const real = Date.now; Date.now = () => real() + 9 * 60_000; });
    for (let i = 0; i < 9 && await title() !== "A good place to stop"; i++) { await page.evaluate(() => (window as any).oddkeys.stage.onMenu?.()); await page.locator(".zone", { hasText: "Skip this" }).click(); await page.waitForTimeout(250); }
    assert.equal(await title(), "A good place to stop");
    await page.locator(".zone", { hasText: "Stop for today" }).click();
    await page.waitForFunction(() => location.hash === "#course");
    // Home doesn't send you back to it on the same day.
    await page.waitForFunction(() => /goes on tomorrow/.test(document.querySelector(".hero")?.textContent ?? ""));
    await page.evaluate(() => { const { progress, save } = (window as any).oddkeys; progress.paused.ode -= 2 * 86_400_000; save(); });
    await page.goto(address + "#lesson/ode");
    await page.waitForFunction(() => document.querySelector("h1")?.textContent === "From last time");
  },
  async "a piano without a cable is heard by the microphone, wrong keys too"() {
    const page = await open(browser, { welcomed: true }, (problem) => problems.push(problem));
    await page.context().unroute(/\.mp3$/);
    await page.addInitScript(acoustic, { cents: -30 });
    await page.goto(address + "#connect");
    await page.getByRole("button", { name: /^Microphone/ }).click();
    const strike = (...keys: number[]) => page.evaluate((all) => { for (const key of all) void (window as any).strike(key); }, keys);
    const title = (text: string) => page.waitForFunction((start) => document.querySelector("h1")?.textContent?.startsWith(start), text);
    await title("Press middle C");
    for (const left of [2, 1, 0]) { await page.waitForTimeout(500); await strike(60); if (left) await page.waitForFunction((n) => document.querySelector(".note")?.textContent === `Good, ${n} more.`, left); }
    await title("Where do you hear");
    const cents = await page.evaluate(() => (window as any).oddkeys.settings.cents);
    assert.ok(Math.abs(cents + 30) <= 8, `${cents} cents`);
    await page.locator(".zone", { hasText: "Headphones" }).click();
    await page.waitForFunction(() => location.hash === "#course");
    await page.goto(address + "#lesson/c-chord");
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    await page.evaluate(() => { (window as any).heard = []; (window as any).oddkeys.input.on("down", ({ midi }: { midi: number }) => (window as any).heard.push(midi)); });
    const [first] = await page.evaluate(() => (window as any).oddkeys.stage.wants.keys);
    await page.waitForTimeout(500);
    await strike(first + 1);
    await page.waitForFunction((key) => (window as any).heard.includes(key), first + 1);
    await page.waitForFunction(() => /^That was/.test(document.querySelector(".note")?.textContent ?? ""));
    // The end of the piano is hard to hear, so a key near it is enough.
    await page.goto(address + "#lesson/hello"); await title("Use your piano");
    // Like somebody who presses again when nothing happens, because the last string may still sound.
    for (const [key, next] of [[60, "Press the lowest"], [33, "Now the highest"], [96, "Which way do notes"]] as const) {
      const there = () => page.evaluate((start) => !!document.querySelector("h1")?.textContent?.startsWith(start), next);
      for (let i = 0; i < 6 && !await there(); i++) { await page.waitForTimeout(1500); if (await there()) break; await strike(key); await page.waitForTimeout(700); }
      await title(next);
    }
    // When it stops, you are told.
    // Without a cable, or that one takes over.
    await page.evaluate(() => { (window as any).oddkeys.input.midi = null; (window as any).loseMic(); });
    await page.waitForFunction(() => /^The microphone stopped/.test(document.querySelector(".note")?.textContent ?? ""));
  },
  async "without a piano, chords can be played with the mouse"() {
    const page = await start("#lesson/c-chord", { welcomed: true });
    await page.evaluate(() => { (window as any).oddkeys.settings.way = "none"; });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "keys");
    for (let i = 0; i < 60; i++) {
      const wants = await page.evaluate(() => { const { wants } = (window as any).oddkeys.stage; return { kind: wants.kind, keys: wants.keys ?? [], together: !!wants.together }; });
      if (wants.together && wants.keys.length > 2) {
        const before = await page.locator("h1").textContent();
        for (const key of wants.keys) { const box = (await page.locator(`.key[data-midi="${key}"]`).boundingBox())!; await page.mouse.click(box.x + box.width / 2, box.y + box.height - 8); }
        await page.waitForFunction((title) => document.querySelector("h1")?.textContent !== title || /^(Yes|Good|Right|Nice|Great|Well)/.test(document.querySelector(".note")?.textContent ?? "") || (window as any).oddkeys.stage.wants.kind !== "keys", before);
        await page.waitForFunction(() => (window as any).oddkeys.input.held.size === 0);
        return;
      }
      if (wants.kind === "keys") await press(page, wants.keys[0]); else if (await page.locator(".zone").count()) await page.locator(".zone").last().click();
      await page.waitForTimeout(120);
    }
    assert.fail("no chord came");
  },
  async "nothing plays into right keys, only the end of an exercise is heard"() {
    const page = await start("#lesson/black-keys");
    await page.context().unroute(/\.mp3$/);
    await page.reload();
    await page.evaluate(() => { (window as any).oddkeys.settings.mine = "piano"; });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "choose");
    await page.waitForTimeout(700);
    await press(page, 72);
    await title(page, "Find groups of two");
    await page.mouse.click(640, 5);
    await page.waitForTimeout(1500);
    await page.evaluate(() => { (window as any).played = 0; const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...all) { (window as any).played++; return start.apply(this, all); }; const ring = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...all) { (window as any).played++; return ring.apply(this, all); }; });
    const chord = async (keys: number[]) => { for (const key of keys) await send(page, 0x90, key, 70); await page.waitForTimeout(400); for (const key of keys) await send(page, 0x80, key, 0); };
    await chord([61, 63]);
    assert.equal(await page.evaluate(() => (window as any).played), 0);
    for (const keys of [[73, 75], [85, 87], [49, 51], [37, 39]]) await chord(keys);
    await page.waitForFunction(() => (window as any).played >= 2);
  },
  async "free play names chords, plays along, and plays back what you did"() {
    const page = await start("#songs");
    await page.context().unroute(/\.mp3$/);
    await page.reload();
    await page.locator('a[href="#free"]').click();
    await page.waitForTimeout(1500);
    await title(page, "Free play");
    for (const key of [57, 60, 64, 67]) await send(page, 0x90, key, 70);
    await title(page, "Am7");
    for (const key of [57, 60, 64, 67]) await send(page, 0x80, key, 0);
    await page.evaluate(() => { (window as any).played = 0; const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...all) { (window as any).played++; return start.apply(this, all); }; });
    await page.getByRole("button", { name: "Hear it back" }).click();
    await page.waitForFunction(() => (window as any).played === 4);
    await page.getByRole("button", { name: "Hear it back" }).waitFor();
    await page.getByLabel("Plays along").selectOption("waltz");
    await page.waitForFunction(() => (window as any).played > 9);
    // The lowest key is only a key here.
    await press(page, 21);
    assert.equal(await page.evaluate(() => location.hash), "#free");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => location.hash === "#songs");
  },
  async "right is green and brings XP, wrong is red and costs nothing"() {
    const page = await start("#lesson/cde", { welcomed: true, xp: 45 });
    const wants = () => page.evaluate(() => { const { stage } = (window as any).oddkeys; return stage.wants; });
    const xp = () => page.evaluate(() => (window as any).oddkeys.progress.xp);
    for (let i = 0; i < 40 && (await wants()).kind !== "keys"; i++) { const now = await wants(); if (now.kind === "choose") await press(page, 21 + Math.round(((now.main + 0.5) / now.count) * 87)); await page.waitForTimeout(150); }
    const [key] = (await wants()).keys;
    const before = await xp();
    await press(page, key + 1);
    await page.waitForSelector(".edge.wrong", { state: "attached" });
    assert.equal(await xp(), before);
    await press(page, key);
    await page.waitForSelector(".edge.right", { state: "attached" });
    assert.ok(await xp() > before);
    await page.evaluate(robot, { rate: 12, slips: 0 });
    await page.waitForFunction(() => /^Level [2-9]/.test(document.querySelector(".xp b")!.textContent!));
    const kept = await page.evaluate(() => JSON.parse(localStorage["oddkeys.progress"]).xp);
    assert.ok(kept >= 50);
  },
  async "the organ is a recording that goes on while you hold the key"() {
    const page = await start("#free");
    await page.context().unroute(/\.mp3$/);
    await page.reload();
    await page.mouse.click(640, 5);
    const arrived = page.waitForResponse((answer) => answer.url().endsWith("sounds/organ/60.mp3"));
    await page.getByLabel("Sound").selectOption("organ");
    assert.equal((await arrived).status(), 200);
    await page.waitForTimeout(1500);
    await page.evaluate(() => { const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...all) { (window as any).last = { loop: this.loop, long: this.loopEnd - this.loopStart, sides: this.buffer!.numberOfChannels }; return start.apply(this, all); }; });
    await press(page, 60);
    const last = await page.evaluate(() => (window as any).last);
    assert.ok(last.loop && last.long > 2.5 && last.sides === 2, JSON.stringify(last));
  },
  async "the piano stands in the room you chose, and a cathedral rings long after the key"() {
    const page = await start("#songs");
    await page.context().unroute(/\.mp3$/);
    // The concert hall was a sound before. Whoever had chosen it is in the hall now.
    await page.evaluate(() => { const one = JSON.parse(localStorage.getItem("oddkeys.settings") ?? "{}"); delete one.room; localStorage.setItem("oddkeys.settings", JSON.stringify({ ...one, sound: "hall" })); });
    await page.reload();
    await page.waitForFunction(() => (window as any).oddkeys);
    assert.deepEqual(await page.evaluate(() => { const { sound, room } = (window as any).oddkeys.settings; return [sound, room]; }), ["grand", "hall"]);
    await page.getByRole("button", { name: /Settings/ }).first().click();
    const room = page.locator("select.rooms"), much = page.getByLabel(/How much room/);
    /** How loud it still is a second and a half after a short note, beside how loud it was. */
    const rest = async (name: string) => {
      await room.selectOption(name);
      await page.waitForTimeout(700);
      return page.evaluate(async () => {
        const { sound } = (window as any).oddkeys, wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
        await sound.ready([60]); sound.quiet();
        await wait(1500);
        const ear = new AnalyserNode(sound.context, { fftSize: 16384 }), part = new Float32Array(16384);
        sound.out.connect(ear);
        const loud = () => { ear.getFloatTimeDomainData(part); return Math.sqrt(part.reduce((sum, x) => sum + x * x, 0) / part.length); };
        const before = loud();
        sound.note(60, 300, 0.6, 0, true);
        await wait(380);
        const first = loud() - before;
        await wait(1500);
        return 20 * Math.log10(Math.max(1e-9, loud()) / first);
      });
    };
    const none = await rest("none");
    assert.ok(await much.isDisabled());
    const cathedral = await rest("cathedral");
    assert.ok(await much.isEnabled());
    assert.ok(none < -60 && cathedral > -40 && cathedral < -8, `${none} ${cathedral}`);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("oddkeys.settings")!).room), "cathedral");
    await page.screenshot({ path: process.env.SHOT ?? "node_modules/.cache/rooms.png" });
  },
  async "playing by ear says which way to go, and plays it again"() {
    const page = await start("#lesson/first-ear", { welcomed: true, open: { "first-ear": 3 } });
    const wants = (keys: string) => page.waitForFunction((keys) => { const { wants } = (window as any).oddkeys.stage; return wants.kind === "keys" && wants.keys.join() === keys; }, keys);
    const note = (text: string) => page.waitForFunction((text) => document.querySelector(".note")?.textContent?.includes(text), text);
    await wants("60");
    await note("The highest key plays it again");
    await press(page, 60);
    await wants("67");
    await press(page, 64);
    await note("Go higher");
    await press(page, 71);
    await note("Go lower");
    // The highest key is no mistake.
    await press(page, 108);
    await page.waitForFunction(() => document.querySelector(".note")?.textContent === "");
    await press(page, 67);
    await note("Your turn");
    await wants("67");
  },
  async "two tabs never undo each other"() {
    const at = Date.now();
    const page = await start("#songs", { welcomed: true, lessons: { hello: { at, times: 1 } } });
    const other = await page.context().newPage();
    await other.goto(address + "#songs");
    await other.waitForFunction(() => (window as any).oddkeys);
    const finish = (where: typeof page, id: string) => where.evaluate((name) => { const { progress, save } = (window as any).oddkeys; progress.lessons[name] = { at: Date.now(), times: 1 }; save(); }, id);
    await finish(page, "cde");
    await finish(other, "fgab");
    await finish(page, "beat");
    // At the same moment they can overwrite each other, but that is mended right after.
    const all = (where: typeof page) => where.waitForFunction(() => Object.keys(JSON.parse(localStorage["oddkeys.progress"]).lessons).sort().join() === "beat,cde,fgab,hello", null, { timeout: 4000 });
    await all(page); await all(other);
  },
  async "a warm-up comes once a day, and leaving it isn't finishing it"() {
    const at = Date.now() - 3 * 864e5;
    const old = Object.fromEntries(["hello", "black-keys", "find-c", "cde", "fgab", "all-letters"].map((id) => [id, { at, times: 1 }]));
    const page = await start("#lesson/warm-up", { welcomed: true, lessons: old });
    await page.waitForFunction(() => (window as any).oddkeys.stage.lowestIsMenu);
    await page.waitForTimeout(500);
    await press(page, 21);
    await page.waitForFunction(() => document.querySelectorAll(".zone").length >= 3);
    await page.waitForTimeout(700);
    await press(page, 24);
    await page.waitForFunction(() => location.hash === "#course");
    assert.match(await page.locator(".hero").textContent() ?? "", /First today/);
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.lessons.cde.times), 1);
    await page.evaluate(() => { const { progress } = (window as any).oddkeys; progress.lessons["warm-up"] = { at: Date.now(), times: 1 }; });
    await page.goto(address + "#songs"); await page.goto(address + "#course");
    await page.waitForFunction(() => /Next lesson/.test(document.querySelector(".hero")?.textContent ?? ""));
  },
  async "a run without a single key counts nothing"() {
    const page = await start("#song/hot-cross-buns");
    await page.evaluate(() => (window as any).oddkeys.setRate(8));
    await page.waitForTimeout(700);
    await press(page, 105);
    await page.waitForFunction(() => /No key was pressed/.test(document.querySelector(".text")?.textContent ?? ""), undefined, { timeout: 60000 });
    assert.deepEqual(await page.evaluate(() => { const { rating, runs, pace, mind } = (window as any).oddkeys.progress; return [rating, runs, pace, mind.seen]; }), [400, 0, 1, 0]);
  },
  async "a wrong key pressed twice doesn't make the piano smaller"() {
    const page = await start("#lesson/hello");
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "choose");
    await page.waitForTimeout(500);
    await press(page, 60);
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.keys?.[0] === 21, undefined, { timeout: 15000 }).catch(() => undefined);
    await press(page, 60); await press(page, 60); await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => (window as any).oddkeys.settings.low), 21);
  },
  async "every button can be reached on a piano with 49 keys"() {
    const page = await start("#song/ode");
    await page.evaluate(() => { Object.assign((window as any).oddkeys.settings, { low: 36, high: 84 }); });
    await page.goto(address + "#songs"); await page.goto(address + "#song/ode"); await page.waitForTimeout(600);
    const reached = await page.evaluate(() => { const { keyboard } = (window as any).oddkeys.stage; return new Set(Array.from({ length: 49 }, (_, i) => keyboard.zoneOf(36 + i, 6))).size; });
    assert.equal(reached, 6);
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
    // The highest keys jump to the next part, twice.
    for (let i = 0; i < 2; i++) { await press(page, 105); await page.waitForTimeout(500); }
    assert.notEqual(await now(), before);
    const chosen = await now();
    await page.waitForTimeout(400);
    await press(page, 72);
    await page.waitForFunction((hash) => location.hash === hash, chosen);
  },
  async "a lesson made for you ends, and the next one is different"() {
    const page = await start("#lesson/for-you", { welcomed: true, lessons: { "hot-cross-buns": { at: 1, times: 1 } } });
    await page.evaluate(robot, { rate: 12, slips: 0 });
    const piece = () => page.evaluate(() => (window as any).oddkeys.stage.wants.notes?.map((note: { midi: number }) => note.midi).join());
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat", undefined, { timeout: 40000 });
    const first = await piece();
    await page.waitForFunction(() => document.querySelector("h1")?.textContent === "You played something new", undefined, { timeout: 40000 });
    await page.waitForFunction((before) => { const { wants } = (window as any).oddkeys.stage; return wants.kind === "beat" && wants.notes.map((note: { midi: number }) => note.midi).join() !== before; }, first, { timeout: 40000 });
    assert.equal(await page.evaluate(() => (window as any).oddkeys.progress.songs.made), undefined);
  },
  async "after some days away, it offers to catch you up"() {
    const day = (ago: number) => new Date(Date.now() - ago * 864e5).toLocaleDateString("sv");
    const page = await start("#course", { welcomed: true, days: [day(8)], lessons: Object.fromEntries(["hello", "black-keys", "all-letters", "fingers", "beat"].map((id) => [id, { at: Date.now() - 8 * 864e5, times: 1 }])) });
    await page.waitForFunction(() => document.querySelector(".hero")?.getAttribute("href") === "#lesson/catch-up");
    await page.evaluate(robot, { rate: 12, slips: 0 });
    await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Caught up", undefined, { timeout: 40000 });
    // The robot may already be in the next lesson.
    await page.waitForFunction(() => /^#lesson\/(?!catch-up)/.test(location.hash));
    // And it isn't offered again.
    await page.evaluate(() => { location.hash = "#course"; });
    await page.waitForFunction(() => { const href = document.querySelector(".hero")?.getAttribute("href"); return href && href !== "#lesson/catch-up"; });
  },
  async "the page about you says what you did, and the piano leaves it"() {
    const day = new Date().toLocaleDateString("sv");
    const page = await start("#you", { welcomed: true, days: [day], played: { [day]: 25 * 60000 }, lessons: { hello: { at: Date.now(), times: 1 } }, ratings: [400, 420, 431], rating: 431, runs: 3, songs: { mary: { at: 1, speed: 0.8, right: 0.9 } }, notes: { C4: { level: 5, at: Date.now() } } });
    const text = await page.locator(".page").innerText();
    for (const part of ["25 min", `1 of ${lessons.length}`, "1 of 62", "431", "Mary Had a Little Lamb", "90% at 80% speed"]) assert.ok(text.includes(part), part);
    await page.waitForTimeout(500);
    await press(page, 64);
    await page.waitForFunction(() => location.hash === "#course");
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
  async "after learn mode the whole song is ready, and every bar of the result can be read"() {
    const page = await start("#song/minuet");
    const zone = (text: string | RegExp) => page.locator(".zone", { hasText: text }).first();
    await zone("Learn").click(); await zone("Start").click();
    await page.waitForFunction(() => localStorage.getItem("oddkeys.learn.minuet"));
    await page.evaluate(() => { const one = JSON.parse(localStorage.getItem("oddkeys.learn.minuet")!); one.known.fill(true); one.known[0] = false; one.at = 0; one.task = 99; one.speed = 1; localStorage.setItem("oddkeys.learn.minuet", JSON.stringify(one)); });
    await page.reload();
    await page.waitForFunction(() => (window as any).oddkeys?.input.piano);
    // The robot comes after the click, or it may already have chosen something else in the room.
    await zone("Learn").click();
    await page.evaluate(robot, { rate: 10, slips: 0 });
    // In one look, because the robot goes on right away.
    await page.waitForFunction(() => { const zones = [...document.querySelectorAll(".zone")].map((one) => one.textContent ?? ""); return /Now play all of it/.test(document.querySelector(".words")?.textContent ?? "") && /^All of it/.test(zones[0]) && zones.some((one) => /^Speed 100%/.test(one)) && /^With the beat/.test(document.querySelector(".zone.main")?.textContent ?? ""); }, undefined, { timeout: 60000 });
    const wide = await (await page.waitForFunction(() => document.querySelector(".middle .bars > div")?.getBoundingClientRect().width, undefined, { timeout: 60000 })).jsonValue();
    assert.ok(wide! > 40, `a bar is ${wide} wide`);
  },
  async "a song file can be dropped on any page"() {
    const page = await start("#course");
    const drop = (name: string, bytes: number[]) => page.evaluate(({ name, bytes }) => { const data = new DataTransfer(); data.items.add(new File([new Uint8Array(bytes)], name)); document.querySelector("header")!.dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true })); }, { name, bytes });
    const letters = (word: string) => [...word].map((letter) => letter.charCodeAt(0));
    await drop("wrong.mid", letters("not a song at all"));
    await page.getByText("This is not a MIDI file.").waitFor();
    const track = [0, 0x90, 60, 80, 96, 60, 0, 0, 0xff, 0x2f, 0];
    await drop("Dropped.mid", [...letters("MThd"), 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, ...letters("MTrk"), 0, 0, 0, track.length, ...track]);
    await title(page, "Dropped");
  },
  async "a file that gets slower does so with the beat, too, and nobody is late then"() {
    const page = await start("#songs");
    const letters = (word: string) => [...word].map((letter) => letter.charCodeAt(0));
    const speed = (bpm: number) => { const long = Math.round(60_000_000 / bpm); return [0, 0xff, 0x51, 3, long >> 16, (long >> 8) & 255, long & 255]; };
    const four = [60, 62, 64, 65].flatMap((key) => [0, 0x90, key, 80, 96, key, 0]);
    const track = [...speed(120), ...four, ...speed(40), ...four, 0, 0xff, 0x2f, 0];
    await page.locator("input[type=file]").setInputFiles({ name: "Slower.mid", mimeType: "audio/midi", buffer: Buffer.from([...letters("MThd"), 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, ...letters("MTrk"), 0, 0, 0, track.length, ...track]) });
    await title(page, "Slower");
    // The robot comes after the click, or it may already have chosen something else.
    await page.evaluate(() => (window as any).oddkeys.setRate(4));
    await page.locator(".zone", { hasText: "With the beat" }).click();
    await page.evaluate(robot, { rate: 4, slips: 0 });
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat");
    const gaps = await page.evaluate(() => { const at = (window as any).oddkeys.stage.wants.notes.map((note: any) => note.at); return [at[1] - at[0], at[5] - at[4]]; });
    assert.ok(Math.abs(gaps[1] / gaps[0] - 3) < 0.01, gaps.join());
    await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind !== "beat");
    await page.waitForFunction(() => /100/.test(document.querySelector("main")!.textContent!));
  },
  async "it opens without the internet"() {
    const context = await browser.newContext();
    await context.addInitScript(silence);
    const page = await context.newPage();
    await page.goto(address);
    await page.evaluate(() => navigator.serviceWorker.ready);
    // waitForFunction takes a promise for a yes, so this asks again and again by itself.
    const saved = () => page.evaluate(async () => (await (await caches.open("oddkeys-1")).keys()).filter((one) => one.url.endsWith(".mp3")).length);
    for (let i = 0; i < 150 && (await saved()) < 74; i++) await page.waitForTimeout(300);
    assert.ok((await saved()) >= 74, "the sounds aren't saved");
    const missing = () => page.evaluate(async () => { const cache = await caches.open("oddkeys-1"); const gone = []; for (const { name } of performance.getEntriesByType("resource")) if (name.startsWith(location.origin) && /\.(js|css|woff2)$/.test(name) && !name.endsWith("sw.js") && !(await cache.match(name, { ignoreVary: true }))) gone.push(name); return gone; });
    for (let i = 0; i < 40 && (await missing()).length; i++) await page.waitForTimeout(250);
    assert.equal((await missing()).join(), "");
    await context.setOffline(true);
    await page.reload();
    await title(page, "Learn piano");
    const sounds = await page.evaluate(async () => (await fetch("../assets/grand/3/60.mp3")).ok);
    assert.ok(sounds);
    await page.evaluate(() => { localStorage["oddkeys.progress"] = JSON.stringify({ welcomed: true }); });
    await page.goto(address + "#song/ode"); await page.reload();
    await page.waitForFunction(() => document.querySelectorAll(".sheet svg path").length > 20);
    assert.ok(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some((font) => /Onest/.test(font.family) && font.status === "loaded"); }), "the font is missing");
  },
  async "the settings cover what is behind them, and changing the plan keeps the minutes"() {
    const page = await start("#course");
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "Settings" }).click();
    await page.waitForTimeout(500);
    // Whoever tries the sound of a key doesn't start a lesson with it.
    await press(page, 64);
    await page.waitForTimeout(500);
    assert.ok(await page.locator("dialog.settings").isVisible());
    await page.locator("dialog select").filter({ has: page.locator("option", { hasText: "Thorough" }) }).selectOption("thorough");
    assert.match(await page.locator(".week-goal").textContent() ?? "", /^\d+ of 30 min$/);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    await press(page, 64);
    await page.waitForFunction(() => location.hash.startsWith("#lesson/"));
  },
  async "letters on the keys and falling notes do what their switches say, also in a lesson"() {
    const one = lessons.find(({ steps }) => steps.some((step) => step.do === "play" && step.view === "sheet"))!, at = one.steps.findIndex((step) => step.do === "play" && step.view === "sheet");
    const page = await start(`#lesson/${one.id}`, { welcomed: true, lessons: Object.fromEntries(lessons.slice(0, lessons.indexOf(one)).map(({ id }) => [id, { at: Date.now(), times: 1 }])), open: { [one.id]: at }, paused: { [one.id]: Date.now() } });
    const shown = () => page.evaluate(() => !!document.querySelector(".board.with-falling"));
    const toggle = async (name: string) => { await page.locator('[aria-label="Settings"]').click(); await page.getByRole("switch", { name }).click(); await page.keyboard.press("Escape"); };
    const again = async () => { await page.reload(); await page.waitForFunction(() => (window as any).oddkeys?.stage.wants.kind === "keys"); };
    await again();
    const before = await shown();
    await toggle("Falling notes"); await again();
    assert.deepEqual([before, await shown()], [false, true]);
    const names = () => page.evaluate(() => [...document.querySelectorAll(".board .key")].filter((one) => one.lastElementChild?.textContent).length);
    await page.goto(address + "#lesson/fgab"); await page.waitForTimeout(400);
    const many = await names();
    await toggle("Letters on the keys"); await page.reload(); await page.waitForTimeout(700);
    assert.ok(await names() < many, `${await names()} and ${many}`);
  },
  async "a letter key never sticks, and another way to connect doesn't forget the cable"() {
    const page = await start("#free");
    const held = () => page.evaluate(() => [...(window as any).oddkeys.input.held.keys()].join());
    await page.keyboard.down("Shift"); await page.keyboard.down(";");
    assert.equal(await held(), "76");
    await page.keyboard.up("Shift"); await page.keyboard.up(";");
    assert.equal(await held(), "");
    await page.evaluate(() => Object.defineProperty(navigator, "bluetooth", { configurable: true, value: { requestDevice: async () => { throw new DOMException("no", "NotFoundError"); } } }));
    await page.goto(address + "#connect");
    await page.getByRole("button", { name: /^Bluetooth/ }).click();
    await page.getByRole("button", { name: /Go on without it/ }).click();
    await page.waitForFunction(() => (window as any).oddkeys.settings.way === "cable");
  },
  async "nothing is wider than a phone"() {
    const page = await start("#course");
    await page.setViewportSize({ width: 390, height: 780 });
    for (const hash of ["#course", "#songs", "#you", "#song/ode", "#lesson/f-and-g", "#lesson/fingers", "#rush", "#connect", "#free", "#along", "#along/ode", "#signs", "#read", "#ear", "#rhythm", "#hands"]) {
      await page.goto(address + hash); await page.waitForTimeout(500);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, hash);
    }
  },
};

let bad = 0;
/** What did not work while others ran too. A slow computer is late then, so it is tried once more alone. */
const again: [string, () => Promise<void>][] = [];
const one = async ([name, check]: [string, () => Promise<void>], alone = true) => {
  const from = Date.now();
  try { await check(); console.log(`  ok  ${name}, ${Math.round((Date.now() - from) / 1000)} s`); } catch (error) { if (alone) bad++; else again.push([name, check]); console.log(` ${alone ? "FAIL" : "late"} ${name}\n      ${(error as Error).message.split("\n").slice(0, 14).join("\n      ")}`); }
};
/** These play in time, so nothing else may take the computer's attention. */
const exact = /loop repeats|wrong time|microphone/;
const all = Object.entries(checks).filter(([name]) => !process.argv[2] || name.includes(process.argv[2])).filter((_, i) => !process.env.PART || i % Number(process.env.PART[2]) === Number(process.env.PART[0]) - 1);
const queue = all.filter(([name]) => !exact.test(name));
await Promise.all(Array.from({ length: process.env.PART ? 4 : 8 }, async () => { for (let next = queue.shift(); next; next = queue.shift()) await one(next, false); }));
for (const context of browser.contexts()) await context.close();
for (const check of [...again, ...all.filter(([name]) => exact.test(name))]) await one(check);
for (const problem of problems) console.log(problem);
process.exit(bad || problems.length ? 1 : 0);
