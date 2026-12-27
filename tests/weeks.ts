/** Somebody plays the whole course, 25 minutes a day, with one memory from the first key to the last. The clock is pretended, so weeks take minutes.

    npm run test:weeks                 three different players
    npm run test:weeks "weak left"     only one of them */
import { chromium } from "playwright-core";
import { createServer, preview } from "vite";
import { open } from "./pretend.ts";

interface Player { name: string; wrong: number; left: number; jump: number; mix: number; forgets: number; gap?: number }
const players: Player[] = [
  { name: "quick", wrong: 0.02, left: 0, jump: 0, mix: 0, forgets: 0.02 },
  { name: "weak left", wrong: 0.04, left: 0.3, jump: 0.05, mix: 0, forgets: 0.05 },
  { name: "mixes and forgets", wrong: 0.05, left: 0.03, jump: 0.15, mix: 0.6, forgets: 0.2, gap: 9 },
];
const DAYS = Number(process.env.DAYS ?? 60);
const port = 5490 + (process.pid % 200);
const server = process.env.BUILT ? await preview({ build: { outDir: process.env.BUILT }, preview: { port }, logLevel: "error" }) : await (await createServer({ server: { port, ws: false, watch: null }, logLevel: "error" })).listen();
const address = `${server.resolvedUrls!.local[0]}play/`;
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome", headless: true, args: ["--mute-audio", "--disable-speech-api"] });

/** Runs inside the page. Gets better at what is hard with every try, and worse overnight. */
function learner(who: Player) {
  const { stage } = (window as any).oddkeys;
  const port = (window as any).piano;
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
  const send = (...data: number[]) => port.onmidimessage?.({ data: new Uint8Array(data) });
  const skill = ((window as any).skill = { left: who.left, jump: who.jump, mix: who.mix, night: 0 });
  const diary = ((window as any).diary = { log: [] as string[], keys: 0, wrong: 0, screen: "", since: performance.now(), longest: 0, stuck: "" });
  let last = 60;
  const slip = (key: number): number | null => {
    diary.keys++;
    const hard = { left: key < 60 ? skill.left : 0, jump: Math.abs(key - last) > 4 ? skill.jump : 0, mix: key % 12 === 5 || key % 12 === 7 ? skill.mix * 0.5 : 0 };
    for (const one of ["left", "jump", "mix"] as const) if (hard[one]) skill[one] *= 0.9992;
    skill.night *= 0.99;
    last = key;
    if (Math.random() < hard.mix) return key % 12 === 5 ? key + 2 : key - 2;
    return Math.random() < who.wrong + hard.left + hard.jump + skill.night ? key + (Math.random() < 0.5 ? 1 : -1) : null;
  };
  const tap = async (key: number, ms = 200, force = 76) => { send(0x90, key, force); await wait(ms); send(0x80, key, 0); };
  void (async () => {
    for (;;) {
      const wants = stage.wants;
      const title = `${location.hash} ${document.querySelector(".scene:not([hidden]) h1")?.textContent ?? ""}`;
      if (title !== diary.screen) { diary.screen = title; diary.since = performance.now(); if (/warm-up|for-you|catch-up|For you|tired|break|Made for|new to play|Welcome back|What you know so far/.test(title)) diary.log.push(title); }
      const long = performance.now() - diary.since;
      if (long > diary.longest) { diary.longest = long; diary.stuck = title; }
      if (wants.kind === "choose") {
        await wait(900); if (stage.wants !== wants) continue;
        await tap(21 + Math.round(((wants.main + 0.5) / wants.count) * 87)); await wait(150);
      } else if (wants.kind === "keys" && wants.keys.length) {
        await wait(350 + Math.random() * 500); if (stage.wants !== wants) continue;
        const wrong = slip(wants.keys[0]);
        if (wrong !== null && !wants.keys.includes(wrong) && wrong > 21 && wrong < 109) { diary.wrong++; await tap(wrong, 120); await wait(350); if (stage.wants !== wants) continue; }
        for (const key of wants.keys) send(0x90, key, Math.round((wants.velocity ?? 0.6) * 127));
        if (wants.pedal) { await wait(80); send(0xb0, 64, 127); await wait(120); }
        await wait(wants.smooth ? 320 : 220);
        for (const key of wants.keys) if (!wants.smooth) send(0x80, key, 0);
        if (wants.smooth) { const keys = wants.keys; void wait(60).then(() => { for (const key of keys) send(0x80, key, 0); }); }
        if (wants.pedal) { await wait(700); send(0xb0, 64, 0); await wait(200); }
      } else if (wants.kind === "beat") {
        for (const note of wants.notes) {
          const wrong = slip(note.midi);
          const off = (Math.random() + Math.random() - 1) * 70;
          const key = wrong ?? note.midi;
          if (wrong !== null) diary.wrong++;
          setTimeout(() => { if (stage.wants === wants) send(0x90, key, 76); }, Math.max(0, note.at + off - performance.now()));
          setTimeout(() => send(0x80, key, 0), Math.max(0, note.at + off + (note.until - note.at) * 0.85 - performance.now()));
        }
        while (stage.wants === wants) await wait(40);
      } else await wait(30);
    }
  })();
}

const problems: string[] = [];
await Promise.all(players.filter(({ name }) => !process.argv[2] || name === process.argv[2]).map(async (who) => {
  const page = await open(browser, { welcomed: true }, (problem) => problems.push(`${who.name}: ${problem}`));
  await page.clock.install({ time: new Date("2026-09-01T17:00:00") });
  await page.goto(address);
  await page.waitForFunction(() => (window as any).oddkeys);
  await page.clock.runFor(1500);
  await page.evaluate(learner, who);
  const state = () => page.evaluate(() => { const { progress, lessons } = (window as any).oddkeys; const { keys, wrong, log, longest, stuck } = (window as any).diary; const done = lessons.filter((one: any) => progress.lessons[one.id]).length; const out = { done, keys, wrong, log: [...new Set(log)] as string[], longest: Math.round(longest / 60000), stuck, pace: progress.pace, rating: progress.rating, weak: progress.mind.weak, half: Object.entries(progress.mind.memory).map(([, one]: any) => one[0]).sort((a: number, b: number) => a - b) }; (window as any).diary.log = []; (window as any).diary.keys = (window as any).diary.wrong = (window as any).diary.longest = 0; return out; });
  let days = 0, before = 0, still = 0;
  for (; days < DAYS; days++) {
    for (let minute = 0; minute < 25; minute++) {
      // Every second day ends with something that was made for them.
      if (minute === 18 && days % 2) await page.evaluate(() => { if ((window as any).oddkeys.progress.lessons["hot-cross-buns"]) location.hash = "#lesson/for-you"; });
      // In small bites, so that files and fonts can load in between.
      for (let bite = 0; bite < 12; bite++) await page.clock.runFor(5000);
      if (minute % 5 === 4 && await page.evaluate(() => { const { progress, lessons } = (window as any).oddkeys; return lessons.every((one: any) => progress.lessons[one.id]); })) break;
    }
    const now = await state();
    console.log(`${who.name}, day ${days + 1}: ${now.done} lessons, ${now.keys} keys, ${Math.round((100 * (now.keys - now.wrong)) / Math.max(1, now.keys))}% right, pace ${now.pace.toFixed(2)}, rating ${now.rating}, longest screen ${now.longest} min${now.longest > 4 ? ` (${now.stuck})` : ""}, weak ${now.weak.join(" ") || "-"}, knows for ${now.half[Math.floor(now.half.length / 2)]?.toFixed(1)} days | ${now.log.map((one) => one.replace(/#lesson\/(warm-up|for-you|catch-up)?\S* /, (_, kind) => (kind ? `${kind}: ` : ""))).join(" + ")}`);
    still = now.done === before ? still + 1 : 0;
    before = now.done;
    if (still >= 4) { problems.push(`${who.name} doesn't get on after ${now.done} lessons: ${now.stuck}`); break; }
    if (now.done === await page.evaluate(() => (window as any).oddkeys.lessons.length)) break;
    await page.evaluate((nights) => { location.hash = "#course"; (window as any).skill.night = Math.min(0.4, nights); }, who.forgets * (who.gap && days === 10 ? 2 : 1));
    await page.clock.fastForward((who.gap && days === 10 ? who.gap * 24 : 23.5) * 3_600_000);
    await page.clock.runFor(1000);
    await page.evaluate(() => { location.hash = "#songs"; }); await page.clock.runFor(300);
    await page.evaluate(() => { location.hash = "#course"; }); await page.clock.runFor(600);
  }
  console.log(`== ${who.name}: ${before} lessons in ${days + 1} days`);
}));
for (const problem of problems) console.log(problem);
process.exit(problems.length ? 1 : 0);
