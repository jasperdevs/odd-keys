/** Takes the pictures and the film of the README from the real app: npm run pictures:readme. Needs ffmpeg for the film. */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";
import { createServer } from "vite";
import { lessons } from "../src/content/course.ts";
import { songs } from "../src/content/songs.ts";
import { open, robot } from "../tests/pretend.ts";

const only = process.argv.slice(2);
const wanted = (name: string) => !only.length || only.includes(name);
const server = await createServer({ server: { port: 5392, ws: false, watch: null }, logLevel: "error" });
await server.listen();
const play = `${server.resolvedUrls!.local[0]}play/`;
const browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome", headless: true, args: ["--mute-audio", "--disable-speech-api"] });
const root = new URL("../", import.meta.url), to = new URL("assets/readme/", root);
mkdirSync(new URL("features/", to), { recursive: true });

// Somebody in the middle of the course.
const day = (ago: number) => new Date(Date.now() - ago * 864e5).toLocaleDateString("sv");
const days = Array.from({ length: 14 }, (_, at) => day(13 - at));
const level = (level: number) => ({ level, best: level, lines: 40, row: 2 });
const student = {
  welcomed: true, places: false, lessons: Object.fromEntries(lessons.slice(0, 90).map(({ id }) => [id, { at: Date.now(), times: 1 }])),
  runs: 90, copied: { at: Date.now(), lessons: 99, later: 0 }, rating: 742, ratings: [400, 431, 455, 440, 470, 498, 512, 505, 560, 590, 610, 655, 640, 700, 742], rush: 21,
  days, played: Object.fromEntries(days.map((one, at) => [one, (500 + ((at * 97) % 400)) * 1000])),
  songs: Object.fromEntries(songs.slice(0, 14).map(({ id }, at) => [id, { at: Date.now(), speed: 1, right: 0.97 - at / 100 }])),
  reader: level(9), ear: level(7), rhythm: level(6),
};

async function begin(at: string, { width = 900, height = 600, moves = false, falling = false, scale = 2, saved = student as object } = {}) {
  const page = await open(browser, saved, console.log, { viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: moves ? "no-preference" : "reduce" });
  if (falling) await page.addInitScript(() => { localStorage["oddkeys.settings"] = JSON.stringify({ ...JSON.parse(localStorage["oddkeys.settings"]), falling: true }); });
  await page.goto(play + at);
  await page.waitForTimeout(1200);
  return page;
}
const press = (page: Page, text: string) => page.locator(".zone", { hasText: text }).first().click();
/** Plays some right keys, and holds the last ones. */
const right = (page: Page, times: number) => page.evaluate(async (times) => {
  const pause = (ms: number) => new Promise((next) => setTimeout(next, ms));
  const { input, stage } = (window as any).oddkeys;
  for (let i = 0; stage.wants.kind !== "keys"; i++) { if (i > 200) throw new Error("No key to press"); await pause(50); }
  for (let i = 0; i < times; i++) {
    for (const key of [...input.held.keys()]) input.up(key, "screen");
    await pause(140);
    for (const key of stage.wants.keys) input.down(key, 0.6, "screen");
    await pause(140);
  }
}, times);
const shoot = async (page: Page) => { const picture = await page.screenshot(); await page.context().close(); return picture; };

const shots: Record<string, () => Promise<Buffer>> = {
  course: async () => shoot(await begin("#course")),
  lesson: async () => { const page = await begin("#lesson/cde"); await page.waitForTimeout(600); return shoot(page); },
  wait: async () => { const page = await begin("#song/minuet"); await press(page, "At my pace"); await right(page, 6); return shoot(page); },
  learn: async () => { const page = await begin("#song/fur-elise"); return shoot(page); },
  result: async () => {
    const page = await begin("#song/hot-cross-buns");
    await press(page, "With the beat");
    await page.evaluate(robot, { rate: 3, slips: 0 });
    // The robot must not press on, or the result is gone before the picture is taken.
    await page.waitForFunction(() => { if (!document.querySelector(".result")) return false; (window as any).piano.onmidimessage = null; return true; });
    await page.waitForTimeout(1500);
    return shoot(page);
  },
  trainers: async () => shoot(await begin("#ear")),
  songs: async () => shoot(await begin("#songs")),
  you: async () => shoot(await begin("#you")),
  connect: async () => shoot(await begin("#connect")),
  banner: async () => { const page = await begin("#song/minuet", { width: 900, height: 570 }); await press(page, "At my pace"); await right(page, 12); return shoot(page); },
};

const url = (data: Buffer | string, kind: string) => `data:${kind};base64,${Buffer.from(data).toString("base64")}`;
const read = (path: string) => readFileSync(new URL(path, root));
const burst = url(read("public/assets/burst.svg"), "image/svg+xml");
const base = `<style>
  @font-face { font-family: Onest; src: url(${url(read("node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2"), "font/woff2")}); font-weight: 100 900; }
  body { margin: 0; height: 100vh; overflow: hidden; position: relative; isolation: isolate; background: var(--ground); color: #fff; font-family: Onest; }
  body.light { --ground: #dfe3e8; --shape: #ced4db; } body.dark .window { outline: 2px solid #3a4149; } body.dark { --ground: #14171a; --shape: #2a2f35; }
  i { position: absolute; z-index: -1; aspect-ratio: 1; background: var(--shape); mask: url("${burst}") 50% / contain no-repeat; transform: rotate(14deg); }
  .window { position: absolute; display: block; box-shadow: 0 24px 60px rgb(8 11 16 / .42); }
</style>`;
async function draw(width: number, height: number, look: "light" | "dark", what: string, scale = 1) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(base + what);
  await page.evaluate((look) => { document.body.className = look; return document.fonts.ready; }, look);
  await page.waitForTimeout(150);
  return page;
}
/** The browser itself turns the picture into WebP. */
async function webp(page: Page, name: string) {
  const data = await page.evaluate(async (data) => {
    const picture = await createImageBitmap(await (await fetch(data)).blob());
    const canvas = Object.assign(document.createElement("canvas"), { width: picture.width, height: picture.height });
    canvas.getContext("2d")!.drawImage(picture, 0, 0);
    return canvas.toDataURL("image/webp", 0.88).split(",")[1];
  }, url(await page.screenshot(), "image/png"));
  writeFileSync(new URL(`${name}.webp`, to), Buffer.from(data, "base64"));
  await page.close();
}
const shown = (picture: Buffer, left: number, top: number, width: number, radius = 14) => `<img class="window" src="${url(picture, "image/png")}" style="left:${left}px;top:${top}px;width:${width}px;border-radius:${radius}px">`;

const features = ["course", "lesson", "wait", "learn", "result", "trainers", "songs", "you", "connect"];
await Promise.all(features.filter(wanted).map(async (name) => webp(await draw(900, 600, "light", `<i style="width:760px;left:430px;top:-90px"></i>${shown(await shots[name](), 60, 40, 780)}`), `features/${name}`)));

if (wanted("banner")) {
  const name = read("assets/logo/oddkeys-name.svg").toString().replace("<svg ", '<svg style="display:block;width:100%;height:auto" ');
  await webp(await draw(1920, 720, "dark", `<i style="width:1500px;left:560px;top:-420px"></i>
    <div style="position:absolute;left:105px;width:800px;height:100%;display:grid;align-content:center;gap:52px;font-size:64px;line-height:1.22;font-weight:600">${name}<div>A free piano course<br>in your browser</div></div>
    ${shown(await shots.banner(), 1000, 92, 1010, 20)}`), "banner");
}

/** As wide as its words, or GitHub stretches it. */
async function button(name: string, words: string, icon: string, look: "main" | "white" | "soft") {
  const [ground, ink] = { main: ["#14171a", "#fff"], white: ["#fff", "#14171a"], soft: ["#dfe3e8", "#14171a"] }[look];
  const page = await browser.newPage({ viewport: { width: 600, height: 48 }, deviceScaleFactor: 3 });
  await page.setContent(`${base}<style>body{background:none;--ground:none}</style><span style="display:inline-flex;height:48px;box-sizing:border-box;align-items:center;gap:10px;padding:0 22px;border-radius:12px;background:${ground};color:${ink};font-size:${look === "soft" ? 18 : 20}px;font-weight:600;white-space:nowrap">${icon}${words}</span>`);
  await page.evaluate(() => document.fonts.ready);
  await page.locator("span").screenshot({ path: new URL(`${name}.png`, to).pathname.replace(/^\/(\w:)/, "$1"), omitBackground: true });
  await page.close();
}
const line = (path: string) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
if (wanted("buttons")) {
  const keys = line('<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M8.800 20v-6M15.200 20v-6"/><path d="M8.800 4v9M15.200 4v9" stroke-width="4.500" stroke-linecap="butt"/>');
  await button("open", "Open OddKeys", keys, "main");
  await button("open-dark", "Open OddKeys", keys, "white");
  await button("website", "Website", line('<circle cx="12" cy="12" r="9.500"/><path d="M2.500 12h19M12 2.500c3.500 3 3.500 16 0 19M12 2.500c-3.500 3-3.500 16 0 19"/>'), "soft");
  await button("report", "Report a problem", line('<path d="M4 3.500h16a1.500 1.500 0 0 1 1.500 1.500v11a1.500 1.500 0 0 1-1.500 1.500h-7L8 21.500v-4H4A1.500 1.500 0 0 1 2.500 16V5A1.500 1.500 0 0 1 4 3.500zM12 7v4M12 14v.1"/>'), "soft");
  await button("kofi", "Ko-fi", `<img src="${url(read("assets/readme/brand-kofi.png"), "image/png")}" height="24">`, "soft");
  await button("paypal", "PayPal", `<img src="${url(read("assets/readme/brand-paypal.svg"), "image/svg+xml")}" height="22">`, "soft");
}

if (wanted("film")) {
  const width = 1200, height = 800, inside = 1080, edge = 60, top = 40, slow = 0.2, fps = 25;
  const folder = mkdtempSync(join(tmpdir(), "oddkeys-film-"));
  const page = await begin("#song/minuet", { width: 1080, height: 720, moves: true, falling: true, scale: 1 });
  // The app and its motion run slowly, so that every picture of the film is in time.
  const tools = await page.context().newCDPSession(page);
  await tools.send("Animation.enable");
  await tools.send("Animation.setPlaybackRate", { playbackRate: slow });
  await page.evaluate(robot, { rate: slow, slips: 0 });
  await press(page, "With the beat");
  await page.waitForFunction(() => (window as any).oddkeys.stage.wants.kind === "beat", null, { timeout: 60000 });
  await page.evaluate(async () => { const { stage, now } = (window as any).oddkeys, first = stage.wants.notes[0].at; while (now() < first - 300) await new Promise((next) => setTimeout(next, 10)); });
  const count = 8 * fps, start = Date.now();
  for (let at = 0; at < count; at++) {
    const due = start + (at * 1000) / fps / slow;
    if (Date.now() < due) await page.waitForTimeout(due - Date.now());
    writeFileSync(join(folder, `${String(at).padStart(4, "0")}.png`), await page.screenshot());
  }
  console.log("late", Date.now() - start - (count * 1000) / fps / slow, "ms");
  const ground = await draw(width, height, "light", `<i style="width:1000px;left:560px;top:-110px"></i><div class="window" style="left:${edge}px;top:${top}px;width:${inside}px;height:720px;border-radius:14px"></div>`);
  const hole = await ground.evaluate(async ([data, x, y, w]) => {
    const picture = await createImageBitmap(await (await fetch(data as string)).blob()), canvas = Object.assign(document.createElement("canvas"), { width: picture.width, height: picture.height }), pen = canvas.getContext("2d")!;
    pen.drawImage(picture, 0, 0);
    pen.globalCompositeOperation = "destination-out";
    pen.beginPath(); pen.roundRect(x as number, y as number, w as number, 720, 14); pen.fill();
    return canvas.toDataURL("image/png").split(",")[1];
  }, [url(await ground.screenshot(), "image/png"), edge, top, inside]);
  writeFileSync(join(folder, "ground.png"), Buffer.from(hole, "base64"));
  const made = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", `${fps}`, "-i", join(folder, "%04d.png"), "-i", join(folder, "ground.png"), "-filter_complex", `[0]pad=${width}:${height}:${edge}:${top}[a];[a][1]overlay=format=rgb`, "-c:v", "libwebp_anim", "-quality", "78", "-compression_level", "4", "-loop", "0", new URL("film.webp", to).pathname.replace(/^\/(\w:)/, "$1")], { stdio: "inherit" });
  if (made.status) console.error("The film needs ffmpeg.");
  rmSync(folder, { recursive: true });
}
await browser.close();
await server.close();
process.exit(0);
