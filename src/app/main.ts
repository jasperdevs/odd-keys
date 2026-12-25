import "@fontsource-variable/onest";
import "../tokens.css";
import "../piano.css";
import "./app.css";
import { lessonOf, lessons, units, type Lesson } from "../content/course.ts";
import { songs } from "../content/songs.ts";
import { now, setRate } from "./clock.ts";
import { el, icons, svg } from "./dom.ts";
import { input } from "./input.ts";
import { openMidi, scoreOf, type Saved } from "./midifile.ts";
import { playLesson, refreshed, stepsOf, warmUp } from "./player.ts";
import { room } from "./room.ts";
import type { Score } from "./score.ts";
import { Scope, Stop } from "./scope.ts";
import { recorded, sound } from "./sound.ts";
import { stage } from "./stage.ts";
import { forget, progress, save, saveSettings, settings } from "./store.ts";
import nameCode from "../../assets/logo/oddkeys-name.svg?raw";

const name = () => { const drawing = svg(nameCode); drawing.classList.add("name"); return drawing; };
const app = document.getElementById("app")!;

/* The top of the screen: where you are, how far, and which piano is connected. */
const where = el("div", { class: "where" });
const bar = el("div", { class: "bar", hidden: true }, el("i"));
const pianoName = el("span");
const piano = el("button", { type: "button", class: "chip", onclick: () => go("#connect") }, icons.piano(), pianoName);
const back = el("button", { type: "button", class: "icon", "aria-label": "All lessons", title: "All lessons", onclick: () => go("#course") }, icons.back());
const menuButton = el("button", { type: "button", class: "icon", "aria-label": "Menu", title: "Menu (lowest key)", onclick: () => stage.onMenu?.() }, icons.menu());
const homeLink = el("a", { href: "../", class: "brand", "aria-label": "OddKeys website" }, name());
const tabs = el("nav", { "aria-label": "Pages" }, el("a", { href: "#course" }, "Course"), el("a", { href: "#songs" }, "Songs"));
const top = {
  progress(done: number, all: number) {
    bar.hidden = all === 0;
    (bar.firstElementChild as HTMLElement).style.width = `${all ? (done / all) * 100 : 0}%`;
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuenow", String(done));
    bar.setAttribute("aria-valuemax", String(all));
    bar.setAttribute("aria-label", "This lesson");
  },
  name(title: string, about: string) { where.replaceChildren(el("b", {}, title), about ? el("small", {}, about) : ""); },
};
const header = el("header", {}, homeLink, back, where, bar, tabs, el("div", { class: "tools" }, piano, menuButton, el("button", { type: "button", class: "icon", "aria-label": "Settings", title: "Settings", onclick: openSettings }, icons.settings())));
const main = el("main", {}, stage.scene, stage.page);
app.append(header, main, stage.board);

function paintPiano() {
  pianoName.textContent = input.waiting ? "Lost it, looking..." : input.piano ? (/bluetooth|midi/i.test(input.piano) || input.piano.length > 22 ? "Piano connected" : input.piano) : "Connect piano";
  piano.classList.toggle("on", !!input.piano && !input.waiting);
}
input.on("change", paintPiano);
paintPiano();

/* Your own keys make a sound, unless the piano does that itself. */
input.on("down", ({ midi, velocity, source }) => { sound.wake(); if (source !== "piano" || settings.mine === "computer") sound.playedDown(midi, velocity); });
input.on("up", ({ midi }) => sound.playedUp(midi));
input.on("pedal", (down) => sound.pedal(down));
for (const kind of ["pointerdown", "keydown"]) window.addEventListener(kind, () => sound.wake(), { capture: true });
input.listenToLetters();

/* Pages. Only one thing runs at a time, and leaving a page ends it. */
let scope = new Scope();
const go = (to: string) => { if (location.hash === to) void open(); else location.hash = to; };
function layout(kind: "play" | "list") {
  app.dataset.page = kind;
  stage.scene.hidden = kind !== "play";
  stage.page.hidden = kind !== "list";
  top.progress(0, 0);
}
async function open() {
  scope.end();
  sound.quiet();
  scope = new Scope();
  const mine = scope;
  stage.onMenu = null;
  stage.clear();
  document.querySelector("dialog[open]")?.remove();
  const [page, about] = location.hash.replace("#", "").split("/");
  for (const link of tabs.children) link.toggleAttribute("aria-current", link.getAttribute("href") === `#${page || "course"}`);
  try {
    if (page === "connect" || !progress.welcomed) await connect(mine);
    else if (page === "lesson") await lesson(about, mine);
    else if (page === "songs") await songList(mine);
    else if (page === "song") await practice(decodeURIComponent(about), mine);
    else await course(mine);
  } catch (error) { if (!(error instanceof Stop)) throw error; }
}
window.addEventListener("hashchange", () => void open());
window.addEventListener("keydown", (event) => { if (event.key === "Escape" && !document.querySelector("dialog[open]")) { if (stage.onMenu) stage.onMenu(); else if (app.dataset.page !== "list" && progress.welcomed) go("#course"); } });

async function lesson(id: string, mine: Scope) {
  const found = id === "warm-up" ? warmUp() : lessonOf(id);
  if (!found) return go("#course");
  layout("play");
  const after = await playLesson(found, mine, top);
  if (id === "warm-up") refreshed(found);
  if (after === "home") go("#course");
  else if (after === "again") void open();
  else go(`#lesson/${after.lesson}`);
}

async function practice(id: string, mine: Scope) {
  const score = songs.find((song) => song.id === id)?.score ?? files().map(scoreOf).find((one) => one.id === id);
  if (!score) return go("#songs");
  layout("play");
  await room(score as Score, mine, top);
  go("#songs");
}

/** A list where the piano chooses: two parts of the keys go up and down, one opens. */
async function browse(mine: Scope, rows: HTMLElement[], start: number, act: string, extra: { label: string; to: string }): Promise<void> {
  let at = start;
  const choose = (next: number, move = true) => {
    rows[at]?.removeAttribute("aria-current");
    at = Math.max(0, Math.min(rows.length - 1, next));
    rows[at]?.setAttribute("aria-current", "true");
    if (move) rows[at]?.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  choose(at, false);
  rows[at]?.scrollIntoView({ block: "center" });
  for (;;) {
    const title = rows[at]?.dataset.title ?? "";
    const chosen = await stage.choose(mine, [{ label: extra.label }, { label: "Back one" }, { label: act, about: title, main: true }, { label: "Forward one" }]);
    if (chosen === 0) return go(extra.to);
    if (chosen === 1) choose(at - 1);
    if (chosen === 3) choose(at + 1);
    if (chosen === 2) return go(rows[at].getAttribute("href")!);
  }
}

const row = (to: string, title: string, about: string, side: (Node | string)[], state = "") => el("a", { href: to, class: `row ${state}`, "data-title": title }, el("span", { class: "sign" }, state === "done" ? icons.check() : ""), el("span", { class: "what" }, el("b", {}, title), el("small", {}, about)), el("span", { class: "side" }, ...side));

async function course(mine: Scope) {
  layout("list");
  const rows: HTMLElement[] = [];
  const add = (one: HTMLElement) => { rows.push(one); return one; };
  const done = lessons.filter((one) => progress.lessons[one.id]).length;
  const next = lessons.find((one) => progress.open[one.id]) ?? lessons.find((one) => !progress.lessons[one.id]);
  const warm = warmUp();
  const status = (one: Lesson) => (progress.lessons[one.id] ? "done" : one === next ? "next" : "");
  const side = (one: Lesson) => { const at = progress.open[one.id]; return [at && !progress.lessons[one.id] ? `${Math.round((at / stepsOf(one).length) * 100)}% done` : `${one.minutes} min`]; };
  stage.page.replaceChildren(
    el("div", { class: "head" },
      el("h1", {}, done ? (next ? "Where you left off" : "You finished the course") : "From the first key to Bach"),
      el("p", {}, done ? `${done} of ${lessons.length} lessons${progress.days.length > 1 ? `, on ${progress.days.length} days` : ""}. Nothing is locked, so go wherever you like.` : `${lessons.length} short lessons in ${units.length} parts. Nothing is locked, so skip what you know.`)),
    warm ? el("section", {}, el("div", { class: "unit" }, el("h2", {}, "Today"), el("p", {}, "Before something new.")), el("div", { class: "rows" }, add(row("#lesson/warm-up", warm.title, warm.about, [`${warm.minutes} min`], "next")))) : "",
    ...units.map((unit, at) => el("section", {},
      el("div", { class: "unit" }, el("h2", {}, el("span", { class: "number" }, `${at + 1}`), unit.title), el("p", {}, unit.about)),
      el("div", { class: "rows" }, ...unit.lessons.map((one) => add(row(`#lesson/${one.id}`, one.title, one.about, side(one), status(one))))))),
    el("p", { class: "foot" }, "OddKeys is free and open source. ", el("a", { href: "https://github.com/jasperdevs/odd-keys" }, "GitHub"), " · ", el("a", { href: "https://discord.gg/SbqR2C2wBC" }, "Discord")),
  );
  const start = warm ? 0 : Math.max(0, rows.findIndex((one) => next && one.getAttribute("href") === `#lesson/${next.id}`));
  await browse(mine, rows, start, "Start", { label: "Songs", to: "#songs" });
}

/* Songs from your own MIDI files stay in this browser. */
const files = (): Saved[] => { try { return JSON.parse(localStorage.getItem("oddkeys.files") ?? "[]"); } catch { return []; } };
const keep = (list: Saved[]) => localStorage.setItem("oddkeys.files", JSON.stringify(list));

async function songList(mine: Scope) {
  layout("list");
  const rows: HTMLElement[] = [];
  const add = (one: HTMLElement) => { rows.push(one); return one; };
  const best = (id: string) => { const run = progress.songs[id]; return run ? [`${Math.round(run.right * 100)}% at ${Math.round(run.speed * 100)}% speed`] : []; };
  const problem = el("p", { class: "note wrong", role: "alert" });
  const take = async (file: File | undefined) => {
    if (!file) return;
    try {
      const saved = openMidi(await file.arrayBuffer(), file.name.replace(/\.midi?$/i, ""));
      keep([saved, ...files().filter((one) => one.id !== saved.id)]);
      go(`#song/${encodeURIComponent(saved.id)}`);
    } catch (error) { problem.textContent = error instanceof DOMException ? "There is no more room for songs in this browser. Remove one first." : error instanceof RangeError ? "This MIDI file ends too early. Download it again." : (error as Error).message; }
  };
  const chooser = el("input", { type: "file", accept: ".mid,.midi,audio/midi", hidden: true, onchange: (event: Event) => void take((event.target as HTMLInputElement).files?.[0]) });
  const own = files();
  const levels = ["One hand", "Both hands", "Chords and wider hands", "Real pieces"];
  stage.page.replaceChildren(
    el("div", { class: "head" }, el("h1", {}, "Songs"), el("p", {}, "Practice any of them: one hand or both, part by part, as slowly as you like."),
      el("button", { type: "button", class: "button", onclick: () => chooser.click() }, icons.open(), "Open a MIDI file"), chooser, problem),
    own.length ? el("section", {}, el("div", { class: "unit" }, el("h2", {}, "Your files"), el("p", {}, "They stay in this browser.")), el("div", { class: "rows" }, ...own.map((one) => el("div", { class: "with-remove" }, add(row(`#song/${encodeURIComponent(one.id)}`, one.title, `${one.notes.length} notes`, best(one.id))), el("button", { type: "button", class: "remove", onclick: () => { keep(files().filter((other) => other.id !== one.id)); void open(); } }, "Remove"))))) : "",
    ...levels.map((title, at) => el("section", {}, el("div", { class: "unit" }, el("h2", {}, title)), el("div", { class: "rows" }, ...songs.filter((one) => one.level === at + 1).map((one) => add(row(`#song/${one.id}`, one.title, `${one.by}. ${one.about}`, best(one.id), progress.songs[one.id]?.right >= 0.8 ? "done" : "")))))),
  );
  stage.page.ondragover = (event) => event.preventDefault();
  stage.page.ondrop = (event) => { event.preventDefault(); void take(event.dataTransfer?.files[0]); };
  await browse(mine, rows, 0, "Practice", { label: "Course", to: "#course" });
}

/* The one time when you need the mouse: browsers want a click before they show a piano. */
async function connect(mine: Scope) {
  layout("play");
  app.dataset.page = "connect";
  const again = progress.welcomed;
  top.name(again ? "Your piano" : "Welcome", "");
  const finish = () => { const first = !progress.welcomed; progress.welcomed = true; save(); if (first && !progress.lessons.hello) go("#lesson/hello"); else go("#course"); };
  for (;;) {
    stage.clear();
    stage.say(again ? "Which piano?" : "Learn piano, from the first key", again ? (input.piano ? `Connected now: ${input.piano}.` : "Click how it is connected.") : "OddKeys listens to what you play, shows you what comes next, and waits for you. First, how is your piano connected?");
    const way = await mine.promise<"bluetooth" | "cable" | "none">((done) => {
      const card = (kind: "bluetooth" | "cable" | "none", title: string, about: string, able = true) => el("button", { type: "button", class: "way", disabled: !able, onclick: () => done(kind) }, el("b", {}, title), el("small", {}, about));
      stage.show("own", el("div", { class: "ways" },
        card("bluetooth", "Bluetooth", input.canBluetooth() ? "Turn the piano on. Don't pair it in your system's settings." : "This browser can't do that. Chrome and Edge can.", input.canBluetooth()),
        card("cable", "Cable", "USB from the piano to this computer.", !!navigator.requestMIDIAccess),
        card("none", "No piano yet", "Use the keys on the screen, or the letters A to L on your keyboard.")));
    });
    settings.way = way;
    saveSettings();
    if (way === "none") return finish();
    stage.show("nothing");
    stage.say("Looking for your piano...", way === "bluetooth" ? "Choose it in the browser's list, then Pair. Not in the list? Turn the piano off and on while the list is open." : "If the browser asks, allow it.");
    let problem = "";
    try {
      const found = way === "bluetooth" ? await input.chooseBluetooth() : await input.cable();
      if (!found) problem = "No piano on a cable yet. Is it on, and does the cable carry data? Some only charge.";
    } catch (error) {
      problem = (error as DOMException).name === "NotFoundError" ? "No piano was chosen. Turn it off and on, then try once more." : (error as DOMException).name === "NotAllowedError" || (error as DOMException).name === "SecurityError" ? "The browser didn't allow it. Click the sign left of the address to change that." : "The piano didn't answer. Turn it off and on, then try once more.";
    }
    if (mine.ended) return;
    if (problem) {
      stage.say("Not found yet", problem);
      if (await stage.choose(mine, [{ label: "Go on without it" }, { label: "Try again", main: true }]) === 0) { settings.way = "none"; saveSettings(); return finish(); }
      continue;
    }
    stage.say("Connected", "Press any key on your piano.");
    stage.wants = { kind: "keys", keys: [60], together: false };
    const heard = await Promise.race([mine.promise<boolean>((done) => mine.onDown(({ source }) => { if (source === "piano") done(true); })), mine.wait(25000).then(() => false)]);
    if (!heard) {
      stage.say("I don't hear anything", "The connection is there, but no notes come. Turn the piano off and on, then try once more.");
      if (await stage.choose(mine, [{ label: "Go on anyway" }, { label: "Try again", main: true }]) === 0) return finish();
      continue;
    }
    await mine.wait(500);
    await who(mine);
    return finish();
  }
}

/** Finds out where you hear things. Someone with headphones in the piano hears nothing from the computer. */
async function who(mine: Scope) {
  stage.clear();
  stage.say("Listen to your piano", "OddKeys tries to play three notes on it.");
  await mine.wait(1300);
  [60, 64, 67].forEach((midi, i) => { setTimeout(() => input.send([0x90, midi, 80]), i * 400); setTimeout(() => input.send([0x80, midi, 0]), i * 400 + 380); });
  await mine.wait(1300);
  stage.say("Did three notes come out of the piano?", "Not from the computer. If you wear headphones, listen there.");
  const byItself = await stage.choose(mine, [{ label: "No, nothing" }, { label: "Yes, I heard them" }]) === 1;
  if (byItself) { settings.mine = "piano"; settings.examples = "piano"; }
  else {
    settings.examples = "computer";
    stage.say("Where do you want to hear yourself?", "OddKeys plays its examples on this computer. So with headphones, plug them in here, choose This computer, and turn the piano down.");
    settings.mine = await stage.choose(mine, [{ label: "From my piano" }, { label: "From this computer", main: true }]) === 0 ? "piano" : "computer";
  }
  saveSettings();
}

function openSettings() {
  const dialog = el("dialog", { class: "settings", "aria-labelledby": "settings-title" });
  const line = (title: string, about: string, control: HTMLElement) => el("label", { class: "line" }, el("span", {}, el("b", {}, title), el("small", {}, about)), control);
  const toggle = (key: "letters" | "falling" | "click" | "sounds") => el("input", { type: "checkbox", role: "switch", checked: settings[key], onchange: (event: Event) => { settings[key] = (event.target as HTMLInputElement).checked; saveSettings(); stage.keyboard.names(settings.letters ? "all" : "c"); } });
  const choice = <K extends "mine" | "examples">(key: K, options: [string, string][]) => el("select", { onchange: (event: Event) => { settings[key] = (event.target as HTMLSelectElement).value as never; saveSettings(); } }, ...options.map(([value, label]) => el("option", { value, selected: settings[key] === value }, label)));
  let sure = false;
  const reset = el("button", { type: "button", class: "button", onclick: () => { if (!sure) { sure = true; reset.textContent = "Forget everything"; return; } forget(); dialog.close(); go("#course"); } }, "Start over");
  dialog.append(
    el("h2", { id: "settings-title" }, "Settings"),
    line("Your own keys", "Who makes the sound when you play.", choice("mine", [["piano", "My piano"], ["computer", "This computer"]])),
    line("Examples", "Where OddKeys plays for you. Not every piano can do it.", choice("examples", [["computer", "This computer"], ["piano", "My piano"]])),
    line("Volume", "Of this computer's piano.", el("input", { type: "range", min: 0, max: 1, step: 0.05, value: settings.volume, oninput: (event: Event) => { settings.volume = Number((event.target as HTMLInputElement).value); sound.volume(); saveSettings(); }, onchange: () => sound.note(60, 500) })),
    line("Click", "Keeps the beat while you play.", toggle("click")),
    line("Falling notes", "Together with the sheet music.", toggle("falling")),
    line("Letters on the keys", "Turn them off when you know them.", toggle("letters")),
    line("Sounds", "Two soft tones when something is done.", toggle("sounds")),
    line("Progress", "It is only saved in this browser.", reset),
    el("div", { class: "end" }, el("button", { type: "button", class: "button main", onclick: () => dialog.close() }, "Done")),
  );
  dialog.addEventListener("close", () => dialog.remove());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.body.append(dialog);
  dialog.showModal();
}

// For the test that plays the whole course: what the screen waits for, and a faster clock.
Object.assign(window, { oddkeys: { stage, input, setRate, now, lessons, songs, progress, settings, scoreOf } });

void (async () => {
  if (progress.welcomed && settings.way !== "none") {
    if (settings.way === "bluetooth") void input.knownBluetooth().catch(() => false);
    else void input.cableIfAllowed();
  }
  await open();
})();
// Everything that was loaded so far, and the whole piano, so that OddKeys also opens without the internet.
if ("serviceWorker" in navigator && import.meta.env.PROD) void (async () => {
  await navigator.serviceWorker.register("../sw.js", { scope: "../" });
  const worker = (await navigator.serviceWorker.ready).active;
  const loaded = performance.getEntriesByType("resource").map((entry) => entry.name);
  worker?.postMessage([...new Set([location.href.split("#")[0], ...loaded, ...recorded.map(({ url }) => new URL(url, location.href).href)])].filter((address) => address.startsWith(location.origin)));
})().catch(() => { /* It works without, only not offline. */ });
