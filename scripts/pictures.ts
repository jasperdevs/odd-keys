/** Takes the pictures of the website from the real app, in light and dark: npm run pictures */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium, type Page } from "playwright-core";
import { createServer } from "vite";
import { open, robot } from "../tests/pretend.ts";

const server = await createServer({ server: { port: 5390, ws: false, watch: null }, logLevel: "error" });
await server.listen();
const play = `${server.resolvedUrls!.local[0]}play/`;
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome", headless: true, args: ["--mute-audio", "--disable-speech-api"] });
const to = new URL("../public/assets/pictures/", import.meta.url);

/** The browser itself turns the picture into WebP. */
async function save(page: Page, name: string) {
  const png = (await page.screenshot()).toString("base64");
  const webp = await page.evaluate(async (data) => {
    const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = Object.assign(document.createElement("canvas"), { width: 1200, height: 800 });
    const pen = canvas.getContext("2d")!;
    pen.imageSmoothingQuality = "high";
    pen.drawImage(picture, 0, 0, 1200, 800);
    return canvas.toDataURL("image/webp", 0.9).split(",")[1];
  }, png);
  writeFileSync(new URL(`${name}.webp`, to), Buffer.from(webp, "base64"));
}

const done = Object.fromEntries(["hello", "black-keys", "black-tune", "find-c", "cde", "fgab", "all-letters", "sit", "fingers", "steps-skips", "beat", "hot-cross-buns"].map((id) => [id, { at: Date.now(), times: 1 }]));
await Promise.all((["light", "dark"] as const).map(async (colorScheme) => {
  const begin = async (at: string, extra = {}) => {
    const page = await open(browser, { welcomed: true, ...extra }, console.log, { viewport: { width: 1080, height: 720 }, deviceScaleFactor: 2, colorScheme, reducedMotion: "reduce" });
    await page.goto(play + at);
    await page.waitForTimeout(900);
    return page;
  };
  const course = await begin("#course", { lessons: done, runs: 9, copied: { at: Date.now(), lessons: 99, later: 0 }, rating: 512, ratings: [400, 431, 455, 470, 498, 512], rush: 21, days: [2, 1, 0].map((n) => new Date(Date.now() - n * 864e5).toLocaleDateString("sv")), played: { [new Date().toLocaleDateString("sv")]: 430_000 } });
  await save(course, `course-${colorScheme}`);
  await save(await begin("#song/ode"), `songs-${colorScheme}`);
  const wait = await begin("#song/minuet");
  await wait.keyboard.press("5");
  await wait.waitForTimeout(500);
  await wait.evaluate(async () => { for (let i = 0; i < 5; i++) { const { input, stage } = (window as any).oddkeys; for (const key of stage.wants.keys) input.down(key, 0.6, "screen"); await new Promise((next) => setTimeout(next, 120)); for (const key of [...input.held.keys()]) input.up(key, "screen"); await new Promise((next) => setTimeout(next, 120)); } });
  await wait.waitForTimeout(700);
  await save(wait, `wait-${colorScheme}`);
  const zones = await begin("#lesson/hot-cross-buns");
  await zones.evaluate(robot, { rate: 6, slips: 0 });
  // The robot must not press on, or the result is gone before the picture is taken.
  await zones.waitForFunction(() => { if (!document.querySelector(".result")) return false; (window as any).piano.onmidimessage = null; return true; });
  await zones.waitForTimeout(700);
  await save(zones, `zones-${colorScheme}`);
}));

const name = readFileSync(new URL("../assets/logo/oddkeys-name.svg", import.meta.url), "utf8");
const social = await browser.newPage({ viewport: { width: 1280, height: 640 } });
await social.goto(`${play}?`);
await social.setContent(`<style>
  @font-face { font-family: Oddface; src: url("${new URL("../assets/fonts/Oddface-Regular.woff2", play)}"); }
  body { margin: 0; height: 640px; overflow: hidden; background: #14171a; color: #fff; font: 56px/1.1 Oddface; position: relative; isolation: isolate; }
  i { position: absolute; z-index: -1; width: 640px; height: 640px; right: -190px; top: -150px; background: #2a2f35; mask: url("${new URL("../assets/burst.svg", play)}") 50% / contain no-repeat; transform: rotate(14deg); }
  svg { display: block; width: 560px; margin: 100px 0 0 90px; } p { margin: 34px 0 0 90px; }
  div { position: absolute; bottom: 0; left: 0; right: 0; height: 170px; display: flex; } b { flex: 1; background: #fff; border-right: 2px solid #c9cfd6; border-radius: 0 0 8px 8px; position: relative; }
  .k::after { content: ""; position: absolute; z-index: 1; top: 0; right: -20px; width: 38px; height: 104px; background: #1a1d21; border-radius: 0 0 6px 6px; } .on { background: #14171a; }
</style><i></i>${name}<p>Learn piano from the first key</p><div>${Array.from({ length: 21 }, (_, at) => `<b class="${at % 7 === 2 || at % 7 === 6 ? "" : "k"} ${[7, 9, 11].includes(at) ? "on" : ""}"></b>`).join("")}</div>`);
await social.evaluate(() => document.fonts.ready);
await social.waitForTimeout(300);
await social.screenshot({ path: "public/assets/social.png" });
await browser.close();
await server.close();
process.exit(0);
