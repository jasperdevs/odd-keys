/** A robot that plays the whole course on a pretended piano, without a mouse. It finds lessons that can't be finished.

    npm run test:course            all lessons
    npm run test:course minuet     only some
    CLUMSY=0.2 npm run test:course played by a beginner who gets 1 of 5 keys wrong, and always does what the main button says */
import { chromium, type Page } from "playwright-core";
import { createServer } from "vite";
import { beginner, open, robot } from "./pretend.ts";

const RATE = 6;
const PAGES = 12;
/** Nothing takes longer than the Prelude: 2 minutes of music, a few times. */
const LIMIT = Number(process.env.LIMIT ?? 200) * 1000;
const only = process.argv.slice(2);
const clumsy = Number(process.env.CLUMSY ?? 0);

const server = await createServer({ server: { port: 5190 + (process.pid % 200), ws: false, watch: null }, optimizeDeps: { noDiscovery: false }, logLevel: "error" });
await server.listen();
const address = `${server.resolvedUrls!.local[0]}play/`;
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome", headless: true });
const problems: string[] = [];

const newPage = (progress: object) => open(browser, progress, (problem) => problems.push(problem));

const first = await newPage({ welcomed: true });
await first.goto(address);
await first.waitForFunction(() => (window as any).oddkeys);
const ids: string[] = await first.evaluate(() => (window as any).oddkeys.lessons.map((lesson: { id: string }) => lesson.id));
await first.context().close();
const queue = ids.filter((id) => !only.length || only.includes(id));
const total = queue.length;
/** How it went for the beginner: every result, and how the speed changed. */
const told = (page: Page) => page.evaluate(() => { const { results, screens, paces } = (window as any).diary; return `, ${screens} screens, ${results.map((one: { accuracy: number; main: string }) => `${one.accuracy}%>${one.main}`).join(" ")}${paces.length ? `, pace ${paces.at(-1).toFixed(2)}` : ""}`; });
let good = 0;
const began = Date.now();

await Promise.all(Array.from({ length: Math.min(PAGES, total) }, async () => {
  for (let id = queue.shift(); id; id = queue.shift()) {
    const start = Date.now();
    const page = await newPage({ welcomed: true });
    await page.goto(`${address}#lesson/${id}`);
    await page.waitForFunction(() => (window as any).oddkeys?.input.piano);
    if (clumsy) await page.evaluate(beginner, { rate: RATE, level: clumsy }); else await page.evaluate(robot, { rate: RATE, slips: 0.04 });
    try {
      await page.waitForFunction((lesson) => (window as any).oddkeys.progress.lessons[lesson], id, { timeout: LIMIT, polling: 200 });
      good++;
      console.log(`  ok  ${id}, ${Math.round((Date.now() - start) / 1000)} s${clumsy ? await told(page) : ""}`);
    } catch {
      const at = await page.evaluate(() => ({ title: document.querySelector("h1")?.textContent, note: document.querySelector(".note")?.textContent, wants: (window as any).oddkeys.stage.wants }));
      problems.push(`${id} stops at ${JSON.stringify(at)}`);
      console.log(` FAIL ${id}${clumsy ? await told(page) : ""}`);
    }
    await page.context().close();
  }
}));
await browser.close();
await server.close();
console.log(`${good} of ${total} lessons finished in ${Math.round((Date.now() - began) / 1000)} s`);
for (const problem of problems) console.log(problem);
process.exit(problems.length || good !== total ? 1 : 0);
