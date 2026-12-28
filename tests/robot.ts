/** A robot that plays the whole course on a pretended piano, without a mouse. It finds lessons that can't be finished.

    npm run test:course            all lessons
    npm run test:course minuet     only some
    CLUMSY=0.2 npm run test:course played by a beginner who gets 1 of 5 keys wrong, and always does what the main button says */
import { chromium, type Page } from "playwright-core";
import { createServer, preview } from "vite";
import { beginner, open, robot } from "./pretend.ts";

/** How many times faster than a person. Only rhythm needs an exact clock, everything else can go much faster. */
const RATE = Number(process.env.RATE ?? 8);
const QUICK = Math.max(RATE, 20);
const PAGES = Number(process.env.PAGES ?? 12);
/** Real pieces take a beginner half an hour, which is 4 minutes here. */
const LIMIT = Number(process.env.LIMIT ?? 400) * 1000;
const only = process.argv.slice(2);
const clumsy = Number(process.env.CLUMSY ?? 0);

/** BUILT=folder plays a finished build, so that the source can change meanwhile. */
const port = 5190 + (process.pid % 200);
const server = process.env.BUILT ? await preview({ build: { outDir: process.env.BUILT }, preview: { port }, logLevel: "error" }) : await (await createServer({ server: { port, ws: false, watch: null }, optimizeDeps: { noDiscovery: false }, logLevel: "error" })).listen();
const address = `${server.resolvedUrls!.local[0]}play/`;
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome", headless: true, args: ["--mute-audio", "--disable-speech-api"] });
const problems: string[] = [];

const newPage = (progress: object) => open(browser, progress, (problem) => problems.push(problem));

const first = await newPage({ welcomed: true });
await first.goto(address);
await first.waitForFunction(() => (window as any).oddkeys);
const timed = new Set<string>(await first.evaluate(() => (window as any).oddkeys.lessons.filter((lesson: { steps: { do: string }[] }) => lesson.steps.some((step) => ["beat", "play", "jam", "echo"].includes(step.do))).map((lesson: { id: string }) => lesson.id)));
const ids: string[] = await first.evaluate(() => (window as any).oddkeys.lessons.map((lesson: { id: string }) => lesson.id));
await first.context().close();
/** PART=2/12 plays the second of 12 parts, so that several computers can share the course. */
const [part, parts] = (process.env.PART ?? "1/1").split("/").map(Number);
const queue = ids.filter((id) => !only.length || only.includes(id)).filter((_, i) => i % parts === part - 1);
const total = queue.length;
/** How it went for the beginner: every result, and how the speed changed. */
const told = (page: Page) => page.evaluate(() => { const { results, screens, paces } = (window as any).diary; return `, ${screens} screens, ${results.map((one: { accuracy: number; main: string }) => `${one.accuracy}%>${one.main}`).join(" ")}${paces.length ? `, pace ${paces.at(-1).toFixed(2)}` : ""}`; });
let good = 0;
const began = Date.now();

await Promise.all(Array.from({ length: Math.min(PAGES, total) }, async () => {
  for (let id = queue.shift(); id; id = queue.shift()) {
    const start = Date.now();
    const rate = timed.has(id) ? RATE : QUICK;
    const page = await newPage({ welcomed: true });
    await page.goto(`${address}#lesson/${id}`);
    await page.waitForFunction(() => (window as any).oddkeys?.input.piano);
    if (clumsy) await page.evaluate(beginner, { rate, level: clumsy }); else await page.evaluate(robot, { rate, slips: 0.04 });
    try {
      await page.waitForFunction((lesson) => (window as any).oddkeys.progress.lessons[lesson], id, { timeout: LIMIT, polling: 200 });
      good++;
      console.log(`  ok  ${id}, ${Math.round((Date.now() - start) / 1000)} s, ${Math.round(((Date.now() - start) / 60000) * rate * 10) / 10} min${clumsy ? await told(page) : ""}`);
    } catch {
      const at = await page.evaluate(() => ({ memory: Math.round(((performance as any).memory?.usedJSHeapSize ?? 0) / 1e6), title: document.querySelector("h1")?.textContent, note: document.querySelector(".note")?.textContent, wants: (window as any).oddkeys.stage.wants })).catch((error: Error) => error.message.split("\n")[0]);
      problems.push(`${id} stops at ${JSON.stringify(at)}`);
      console.log(` FAIL ${id}${clumsy ? await told(page).catch(() => ", the page is gone") : ""}`);
    }
    await page.context().close();
  }
}));
await browser.close();
await server.close();
console.log(`${good} of ${total} lessons finished in ${Math.round((Date.now() - began) / 1000)} s`);
for (const problem of problems) console.log(problem);
process.exit(problems.length || good !== total ? 1 : 0);
