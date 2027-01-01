import "@fontsource-variable/onest";
import { along, canJoin, lettersNow, stepNames } from "./along.ts";
import { alongSongs } from "./easy.ts";
import { moveOn, planDay, songAgain, type Item } from "./plan.ts";
import { efforts, type EffortName } from "./effort.ts";
import { has } from "./compose.ts";
import { jumped, learning, nextLesson } from "./taught.ts";
import "../tokens.css";
import "../piano.css";
import "./app.css";
import "./look.css";
import "./keys.css";
import { pack, unpack, type Copy } from "./backup.ts";
import { keptNow, mergeKept, putKept, withoutSongs } from "./kept.ts";
import { merge, mergeFiles } from "./merge.ts";
import { canKeep, chooseNew, chooseOld, fileName, keepSafe, unlink, wake } from "./safe.ts";
import { lessonOf, lessons, units, type Lesson } from "../content/course.ts";
import { songs } from "../content/songs.ts";
import { now, setRate } from "./clock.ts";
import { art, calm, el, icons, svg } from "./dom.ts";
import { input } from "./input.ts";
import { openMidi, scoreOf, type Saved } from "./midifile.ts";
import { openSheet } from "./musicxml.ts";
import { forgetLook, watchHands } from "./watch.ts";
import { playLesson, refreshed, stepsOf, warmUp } from "./player.ts";
import { room } from "./room.ts";
import { read, type Score } from "./score.ts";
import { Sheet } from "./sheet.ts";
import { handsOf } from "./learn.ts";
import { forgetFirst, forgetFirsts } from "./firsts.ts";
import { doneToday, type Goal } from "./goals.ts";
import { nextStar, starsOf } from "./stars.ts";
import { drill, drills, openIn, type Kind } from "./reader.ts";
import { signs } from "./signs.ts";
import { rush } from "./rush.ts";
import { microphone } from "./mic.ts";
import { chooseWay, micProblem, tuneIn } from "./tune.ts";
import { newPart, sittings } from "./sittings.ts";
import { Scope, Stop } from "./scope.ts";
import { free } from "./free.ts";
import { recorded, sound } from "./sound.ts";
import { type RoomName, rooms } from "./rooms.ts";
import { kinds, type SoundName } from "./voices.ts";
import { stage } from "./stage.ts";
import { away, canMake, catchUp, madeForYou } from "./made.ts";
import { you } from "./you.ts";
import { forget, goal, hooks, playing, progress, save, saveSettings, settings, today } from "./store.ts";
import { face } from "./teacher.ts";
import { voice } from "./voice.ts";
import { inRow } from "./feel.ts";
import { badge, follow } from "./xp.ts";
import nameCode from "../../assets/logo/oddkeys-name.svg?raw";

const name = () => { const drawing = svg(nameCode); drawing.classList.add("name"); return drawing; };
const app = document.getElementById("app")!;

/* The top of the screen: where you are, how far, and which piano is connected. */
const where = el("div", { class: "where" });
const bar = el("div", { class: "bar", hidden: true }, el("i"));
const pianoName = el("span");
const piano = el("button", { type: "button", class: "chip", onclick: () => go("#connect") }, icons.piano(), pianoName);
const back = el("button", { type: "button", class: "icon", "aria-label": "Back", title: "Back", onclick: () => go(/^#(song|along|free)/.test(location.hash) ? "#songs" : "#course") }, icons.back());
const menuButton = el("button", { type: "button", class: "icon", "aria-label": "Menu", title: "Menu (lowest key)", onclick: () => stage.onMenu?.() }, icons.menu());
const voiceButton = el("button", { type: "button", class: "icon voice", onclick: (event: MouseEvent) => { turnVoice(!settings.voice); if (event.detail) voiceButton.blur(); } }, icons.voice());
function turnVoice(on: boolean) {
  settings.voice = on;
  saveSettings();
  if (!on) voice.quiet();
  paintVoice();
}
function paintVoice() {
  voiceButton.classList.toggle("off", !settings.voice);
  voiceButton.setAttribute("aria-pressed", String(settings.voice));
  voiceButton.title = settings.voice ? "Turn the teacher's voice off" : "Turn the teacher's voice on";
  voiceButton.setAttribute("aria-label", "Teacher's voice");
}
paintVoice();
const homeLink = el("a", { href: "../", class: "brand", "aria-label": "OddKeys website" }, name());
const tabs = el("nav", { "aria-label": "Pages" }, el("a", { href: "#course" }, "Course"), el("a", { href: "#songs" }, "Songs"), el("a", { href: "#you" }, "You"));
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
const header = el("header", {}, homeLink, back, where, bar, tabs, el("div", { class: "tools" }, inRow, stage.restart, badge, piano, voiceButton, menuButton, el("button", { type: "button", class: "icon", "aria-label": "Settings", title: "Settings", onclick: openSettings }, icons.settings())));
const main = el("main", {}, stage.scene, stage.page);
app.append(header, main, stage.board);

function paintPiano() {
  pianoName.textContent = input.waiting ? "Lost it, looking..." : input.piano ? (/bluetooth|midi/i.test(input.piano) || input.piano.length > 22 ? "Piano connected" : input.piano) : "Connect piano";
  piano.classList.toggle("on", !!input.piano && !input.waiting);
}
input.on("change", paintPiano);
/** A button under the mouse clicks a little. With a piano key you already hear the key. */
document.addEventListener("pointerdown", (event) => { if ((event.target as HTMLElement).closest?.("button, a, select, [role=switch]")) sound.tap(); }, { passive: true });
paintPiano();
/** While OddKeys waits for a key, a lost piano has to be heard, or nothing seems to happen. */
let cut = false, told = false;
const waits = () => app.dataset.page === "play" && ["keys", "choose"].includes(stage.wants.kind);
/** Also when it was lost while OddKeys played or talked, and again on the next screen. Some screens say it themselves. */
const warn = () => {
  if (!input.cut) return;
  if (waits() && !document.querySelector("dialog[open]") && stage.note.textContent !== input.why && !/connection to your piano|disconnected|microphone stopped/.test(stage.scene.querySelector(".words")?.textContent ?? "")) { stage.tell(input.why, "wrong", told ? "" : input.deaf ? "The microphone stopped." : "Your piano is disconnected."); told = true; }
  setTimeout(warn, 700);
};
input.on("change", () => {
  if (cut === input.cut) return;
  cut = input.cut;
  if (cut) { warn(); return; }
  if (told && waits()) { stage.tell("Your piano is back."); voice.say("Your piano is back."); }
  told = false;
});
/** Whether to leave. The key for the menu is easy to hit by accident. */
async function leaves(mine: Scope, goOn: string): Promise<boolean> {
  const life = mine.child();
  let on = false;
  sound.quiet();
  stage.clear();
  stage.say("Paused", "Press any key under the button you want.", "Paused.");
  stage.onMenu = () => { on = true; life.end(); };
  try { return await stage.choose(life, [{ label: "Leave" }, { label: goOn, main: true }], { calm: true, lowest: 1 }) === 0; }
  catch (error) { if (!(error instanceof Stop) || mine.ended || !on) throw error; return false; }
  finally { life.end(); stage.onMenu = null; }
}
follow();
window.addEventListener("storage", () => { follow(); paintVoice(); });

/* Your own keys make a sound, unless the piano does that itself. */
input.on("down", ({ midi, velocity, source }) => { sound.wake(); if (source !== "piano" || (settings.mine === "computer" && !input.listening)) sound.playedDown(midi, velocity); });
input.on("down", playing);
input.on("up", ({ midi }) => sound.playedUp(midi));
input.on("pedal", (down) => sound.pedal(down));
// The microphone and a room don't go together through speakers.
input.on("change", () => sound.choose());
for (const kind of ["pointerdown", "keydown"]) window.addEventListener(kind, () => sound.wake(), { capture: true });
input.listenToLetters();
// A browser keeps a new page silent until the first click.
const silent = el("button", { type: "button", class: "silent", hidden: true, onclick: () => { silent.hidden = true; } }, matchMedia("(pointer: coarse)").matches ? "Tap once to turn the sound on" : "Click once to turn the sound on");
document.body.append(silent);
const hush = () => { silent.hidden = !sound.silent; };
sound.onSilent = hush;
for (const kind of ["pointerdown", "keydown"]) window.addEventListener(kind, () => setTimeout(hush, 300));
input.on("down", ({ source }) => { if (source === "piano") setTimeout(hush, 400); });

/* Pages. Only one thing runs at a time, and leaving a page ends it. */
let scope = new Scope();
/** Whether you were asked to connect the Bluetooth piano in this visit. */
let asked = false;
const forgotten = () => !asked && !input.piano && !input.waiting && (settings.way === "bluetooth" ? input.canBluetooth() : settings.way === "mic" && microphone.can);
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
  drawn = today();
  follow();
  // What ran before cleans up after itself first, or it would clear the new page.
  await new Promise((done) => setTimeout(done));
  if (mine.ended) return;
  stage.onMenu = stage.onLost = stage.onAgain = null;
  stage.pedalGoesOn = true;
  stage.clear();
  document.querySelector("dialog[open]")?.remove();
  const [page, about] = location.hash.replace("#", "").split("/");
  for (const link of tabs.children) if (link.getAttribute("href") === `#${page || "course"}`) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
  try {
    // A phone can film without a piano.
    if (page === "hands") await handCamera(mine);
    else if (page === "connect" || !progress.welcomed || forgotten()) await connect(mine);
    else if (page === "lesson") await lesson(about, mine);
    else if (page === "rush") await noteRush(mine);
    else if (page === "read" || page === "ear" || page === "rhythm") await endless(page === "read" ? "reader" : page, mine);
    else if (page === "signs") await lookUp(mine);
    else if (page === "free") await freePlay(mine);
    else if (page === "along") await (about ? joinIn(decodeURIComponent(about), mine) : joinList(mine));
    else if (page === "songs") await songList(mine);
    else if (page === "you") await aboutYou(mine);
    else if (page === "song") await practice(decodeURIComponent(about), mine);
    else await course(mine);
  } catch (error) { if (!(error instanceof Stop)) throw error; }
}
window.addEventListener("hashchange", () => void open());
/** A page that stayed open overnight still shows the plan of yesterday. */
let drawn = "";
const morning = () => { if (!document.hidden && app.dataset.page === "list" && drawn && drawn !== today() && !document.querySelector("dialog[open]")) void open(); };
document.addEventListener("visibilitychange", morning);
window.addEventListener("focus", morning);
window.addEventListener("keydown", (event) => { if (event.key === "?" && !document.querySelector("dialog[open]")) stage.onLost?.(); if (event.key === "Escape" && !document.querySelector("dialog[open]")) { if (stage.onMenu) stage.onMenu(); else if (app.dataset.page !== "list" && progress.welcomed) go("#course"); } });

async function lesson(id: string, mine: Scope) {
  const found = id === "warm-up" ? warmUp() : id === "for-you" ? (canMake() ? madeForYou() : null) : id === "catch-up" ? catchUp() : lessonOf(id);
  if (!found) return go("#course");
  layout("play");
  let after = await playLesson(found, mine, top);
  if (id === "warm-up") {
    if (after !== "left") refreshed(found);
    while (after === "again") after = await playLesson(found, mine, top);
  }
  if (id === "catch-up" && after !== "left") refreshed(found);
  if (after === "home" || after === "left") go("#course");
  else if (after === "again") void open();
  else go(`#lesson/${after.lesson}`);
}

async function handCamera(mine: Scope) {
  layout("play");
  top.name("Watch your hands", "");
  await watchHands(mine);
  go("#course");
}

async function noteRush(mine: Scope) {
  layout("play");
  top.name("Note Rush", "");
  let leave = false;
  while (!leave) {
    const life = mine.child();
    stage.onMenu = () => life.end();
    try { if (await rush(life) === "home") leave = true; } catch (error) { if (!(error instanceof Stop) || mine.ended) throw error; leave = await leaves(mine, "Play again"); } finally { life.end(); }
  }
  go("#course");
}

async function endless(kind: Kind, mine: Scope) {
  if (!openIn(kind)) return go("#course");
  layout("play");
  top.name(drills[kind].title, "");
  for (let again = false; ; again = true) {
    const life = mine.child();
    stage.onMenu = () => life.end();
    try { await drill(life, kind, again); break; } catch (error) { if (!(error instanceof Stop) || mine.ended) throw error; if (await leaves(mine, "Keep going")) break; } finally { life.end(); }
  }
  go("#course");
}

/** Every sign in one place. Each one leads to the lesson that explains it. */
async function lookUp(mine: Scope) {
  layout("list");
  const rows: HTMLElement[] = [];
  const sections = signs.map(({ title, all }) => el("section", {}, el("div", { class: "unit" }, el("h2", {}, title)), el("div", { class: "signs" }, ...all.map((one) => {
    const sheet = new Sheet(), score = read({ id: "sign", title: one.name, by: "", bpm: 60, ...one.sheet });
    const taught = lessons.find((each) => each.id === one.lesson)!;
    const card = el("a", { href: `#lesson/${one.lesson}`, class: "sign-card", "data-title": taught.title }, sheet.root, el("b", {}, one.name), el("span", {}, one.about), el("small", {}, `Lesson: ${taught.title}`));
    requestAnimationFrame(() => { sheet.draw(score, { hands: handsOf(score), time: !!one.time, fingers: !!one.fingers }); sheet.still(); });
    rows.push(card);
    return card;
  }))));
  stage.page.replaceChildren(el("div", { class: "head" }, el("h1", {}, "Signs"), el("p", {}, "Find out what a mark on the page means."), art.note()), ...sections);
  await browse(mine, rows, 0, "Lesson", [{ label: "Course", to: "#course" }]);
}

async function freePlay(mine: Scope) {
  layout("play");
  top.name("Free play", "Songs");
  stage.onMenu = () => go("#songs");
  await free(mine);
}

/** Real songs, with a small part for you. */
async function joinList(mine: Scope) {
  if (!canJoin()) return go("#songs");
  layout("list");
  const all = alongSongs(lettersNow()), played = progress.along;
  const rows = all.map((one) => row(`#along/${one.id}`, one.score.title, one.score.by, played[one.id] ? [el("span", {}, stepNames[played[one.id].step])] : [], played[one.id] ? "done" : ""));
  stage.page.replaceChildren(
    el("div", { class: "head" }, el("h1", {}, "Play along"), el("p", {}, "OddKeys plays a real song, and you add a few notes that you know. Wrong notes don't matter here."), art.note()),
    el("section", {}, el("div", { class: "rows" }, ...rows)),
  );
  const last = Object.keys(played).sort((a, b) => played[b].at - played[a].at)[0];
  await browse(mine, rows, Math.max(0, all.findIndex((one) => one.id === last)), "Play along", [{ label: "Songs", to: "#songs" }]);
}
async function joinIn(id: string, mine: Scope) {
  const one = canJoin() && alongSongs(lettersNow()).find((song) => song.id === id);
  if (!one) return go("#songs");
  layout("play");
  go(await along(one, mine, top) === "song" ? `#song/${id}` : "#along");
}

/** Only the file you want. Another one that can't be shown is no reason to stop. */
const opened = (id: string) => { const one = files().find((file) => file.id === id); try { return one && scoreOf(one); } catch { return undefined; } };
async function practice(id: string, mine: Scope) {
  const score = songs.find((song) => song.id === id)?.score ?? opened(id);
  if (!score) return go("#songs");
  layout("play");
  try { localStorage.setItem("oddkeys.last", id); } catch { /* full */ }
  await room(score as Score, mine, top);
  go("#songs");
}

/** Opens or closes one part of the course. */
function fold(part: HTMLElement, closed: boolean) { part.classList.toggle("closed", closed); part.querySelector(".unit")?.setAttribute("aria-expanded", String(!closed)); }
/** A list where the piano chooses: two parts of the keys go up and down, one opens. */
async function browse(mine: Scope, rows: HTMLElement[], start: number, act: string, extras: { label: string; to: string }[]): Promise<void> {
  let at = start;
  // Many rows are slow one by one. A phone has no room for one more button.
  const jumps = rows.length > 20 && rows.some((one) => one.closest("section") !== rows[0].closest("section")) && innerWidth > 900;
  const choose = (next: number, move = true) => {
    rows[at]?.removeAttribute("aria-current");
    at = Math.max(0, Math.min(rows.length - 1, next));
    rows[at]?.setAttribute("aria-current", "true");
    // A closed part opens while the piano is in it.
    const part = rows[at]?.closest<HTMLElement>(".octave");
    for (const one of stage.page.querySelectorAll<HTMLElement>("[data-peek]")) if (one !== part) { delete one.dataset.peek; fold(one, true); }
    if (part?.classList.contains("closed")) { part.dataset.peek = ""; fold(part, false); }
    if (move) rows[at]?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
  };
  choose(at, false);
  // A page that opens further down begins with the title of a part, not in the middle of something.
  const part = rows[at]?.closest<HTMLElement>("section");
  const list = location.hash === "#songs" && part;
  if (list) list.scrollIntoView({ block: "start" });
  if (at) { if (!list || rows[at].getBoundingClientRect().bottom > stage.page.getBoundingClientRect().bottom - 24) rows[at]?.scrollIntoView({ block: "center" }); } else if (!list) stage.page.scrollTop = 0;
  for (;;) {
    const title = rows[at]?.dataset.title ?? "";
    const chosen = await stage.choose(mine, [...extras, { label: "Previous" }, { label: act, about: title, main: true }, { label: "Next" }, ...(jumps ? [{ label: "Next part" }] : [])]) - extras.length;
    if (chosen < 0) return go(extras[chosen + extras.length].to);
    if (chosen === 0) choose(at - 1);
    if (chosen === 2) choose(at + 1);
    if (chosen === 3) { const after = rows.findIndex((one, i) => i > at && one.closest("section") !== rows[at].closest("section")); choose(after < 0 ? 0 : after); }
    if (chosen === 1) return go(rows[at].getAttribute("href")!);
  }
}

const card = (to: string, title: string, about: string, art: Node | string) => el("a", { class: "extra", href: to, "data-title": title }, el("b", {}, title), el("small", {}, about), art);
const row = (to: string, title: string, about: string, side: (Node | string)[], state = "") => el("a", { href: to, class: `row ${state}`, "data-title": title }, el("span", { class: "tick" }, state === "done" ? icons.check() : ""), el("span", { class: "what" }, el("b", {}, title), el("small", {}, about)), el("span", { class: "side" }, ...side));

async function course(mine: Scope) {
  layout("list");
  const rows: HTMLElement[] = [];
  const add = (one: HTMLElement) => { rows.push(one); return one; };
  // The lessons build on each other, so what is still missing comes before what you only began.
  const next = nextLesson();
  const warm = warmUp();
  const status = (one: Lesson) => (progress.lessons[one.id] ? "done" : one === next ? "next" : "");
  const lasts = (one: Lesson) => { const { days, each } = sittings(one); return days > 1 ? `${days} days, ${each} min each` : `${one.minutes} min`; };
  const side = (one: Lesson) => { const at = progress.open[one.id]; return [at && !progress.lessons[one.id] ? `${Math.round((at / stepsOf(one).length) * 100)}% done` : lasts(one)]; };
  const minutes = Math.floor((progress.played[today()] ?? 0) / 60_000);
  // After some days away, everything comes back first, and not only the next lesson.
  const back = away() >= 4 && progress.lessons["catch-up"]?.at !== undefined ? new Date(progress.lessons["catch-up"].at).toLocaleDateString("sv") !== today() : away() >= 4;
  const old = catchUp();
  // Whoever stopped for today between two parts isn't sent back to the same piece.
  const rested = !!next && sittings(next).days > 1 && !!progress.paused[next.id] && new Date(progress.paused[next.id]).toLocaleDateString("sv") === today() && newPart(stepsOf(next), progress.open[next.id] ?? 0);
  // The day as a teacher would plan it, only from what is open already.
  const done = doneToday();
  const tune = songAgain(songs, progress.songs);
  // Now and then a song that nobody asked for yet, as hard as the lessons are.
  const ready = ["hot-cross-buns", "rolling-waltz", "canon", "fur-elise"].findLastIndex((id) => progress.lessons[id]) + 1;
  const unplayed = songs.filter((one) => !progress.songs[one.id] && !lessons.some((lesson) => lesson.song === one.id));
  const another = unplayed.filter((one) => one.level === ready)[0] ?? unplayed.filter((one) => one.level < ready)[0];
  const swap = another && (!tune || new Date().getDate() % 2 === 0);
  const weakest = (["ear", "rhythm", "reader"] as const).filter((one) => openIn(one)).sort((a, b) => progress[a].level / openIn(a) - progress[b].level / openIn(b))[0];
  const long = settings.effort === "thorough", sized = (about: string, minutes: number) => (long ? `${minutes} min, ${about}` : about);
  const goals = planDay([
    warm || done.includes("warm") ? { id: "warm" as Goal, to: warm ? "#lesson/warm-up" : "#course", title: "Warm up", about: sized(long ? "what you know" : "What you know", warm?.minutes ?? 9), minutes: warm?.minutes ?? 9 } : null,
    next ? { id: "new" as Goal, to: `#lesson/${next.id}`, title: "Something new", about: sized(next.title, 10), minutes: 10 } : null,
    swap ? { id: "song" as Goal, to: `#song/${another.id}`, title: "A song you don't have yet", about: sized(another.title, 4), minutes: 4 } : tune ? { id: "song" as Goal, to: `#song/${tune.id}`, title: "A song again", about: sized(tune.title, 4), minutes: 4 } : null,
    weakest ? { id: "train" as Goal, to: { ear: "#ear", rhythm: "#rhythm", reader: "#read" }[weakest], title: drills[weakest].title, about: sized(long ? "five short ones" : "Five short ones", 3), minutes: 3 } : null,
    canJoin() ? { id: "fun" as Goal, to: "#along", title: "Play along", about: sized(long ? "just for fun" : "Just for fun", 4), minutes: 4 } : null,
  ] satisfies (Item | null)[], long, new Date().getDate());
  const then = moveOn(goals, done, minutes, long);
  const main = back && old
    ? { to: "#lesson/catch-up", over: `Welcome back, ${old.minutes} min`, title: old.title, about: old.about, share: 0 }
    : warm
    ? { to: "#lesson/warm-up", over: `First today, ${warm.minutes} min`, title: warm.title, about: warm.about, share: 0 }
    : rested ? (canMake() ? { to: "#lesson/for-you", over: "Your part for today is done", title: "Made for you", about: `Something short. ${next!.title} goes on tomorrow.`, share: 0 } : { to: "#rush", over: "Your part for today is done", title: "Note Rush", about: `${next!.title} goes on tomorrow.`, share: 0 })
    : then ? { to: then.to, over: "Enough new things for now", title: then.title, about: then.about, share: 0 }
    : next ? { to: `#lesson/${next.id}`, over: `${progress.open[next.id] ? "Go on" : "Next lesson"}, ${sittings(next).each} min${sittings(next).days > 1 ? " today" : ""}`, title: next.title, about: jumped(next) ? "This one is still missing, and later lessons build on it." : next.about, share: (progress.open[next.id] ?? 0) / stepsOf(next).length }
    : { to: "#songs", over: "You finished the course", title: "Play your songs", about: "Try to bring them up to full speed.", share: 1 };
  // Only the part you are in is open. The others are one line each, until you want them.
  const current = units.find((unit) => unit.lessons.some((one) => one === next)) ?? units.at(-1);
  const made = canMake(), catching = !!old && !(back && old);
  const extra = (...of: Parameters<typeof card>) => add(card(...of));
  stage.page.replaceChildren(
    el("h1", { class: "unseen" }, "Course"),
    add(el("a", { class: "hero", href: main.to, "data-title": main.title }, el("span", { class: "say" }, el("small", {}, main.over), el("b", {}, main.title), el("span", {}, main.about), main.share ? el("span", { class: "fill" }, el("i", { style: `width:${main.share * 100}%` })) : "", el("span", { class: "go" }, "Start")), face())),
    el("div", { class: "goals" }, el("h2", {}, goals.every((one) => done.includes(one.id)) ? "All done for today" : "Today", el("small", { class: "week-goal" }, `${minutes} of ${goal() / 60_000} min`)), ...(goals.length > 1 ? goals : []).map((one) => { const have = done.includes(one.id); return el("a", { href: one.to, class: have ? "have" : "" }, el("span", { class: "tick" }, have ? icons.check() : ""), el("span", {}, el("b", {}, one.title), el("small", {}, have ? "Done" : one.about))); })),
    ...units.map((unit, at) => {
      const all = unit.lessons.length, have = unit.lessons.filter((one) => progress.lessons[one.id]).length;
      // Never more than an octave in a row, or the names get no room.
      const wide = Math.ceil(all / Math.ceil(all / 7));
      const part = el("section", { class: `octave ${unit === current ? "" : "closed"}` },
        el("button", { type: "button", class: "unit", "aria-expanded": String(unit === current), onclick: () => { delete part.dataset.peek; fold(part, !part.classList.contains("closed")); } }, el("span", { class: "number" }, `${at + 1}`), el("span", { class: "says" }, el("b", { role: "heading", "aria-level": "2" }, unit.title), el("small", {}, unit.about)), el("span", { class: "have" }, have === all ? icons.check() : have ? `${have} of ${all}` : `${all} lessons`)),
        // A real piece of a piano: no black key after the third and the seventh white one.
        el("div", { class: "lesson-keys", style: `--wide:${wide}` }, ...unit.lessons.map((one, i) => add(el("a", { href: `#lesson/${one.id}`, class: `lesson-key ${status(one)} ${i % wide < wide - 1 && i < all - 1 && ![2, 6].includes(i % wide) ? "sharp" : ""}`, title: one.about, "data-title": one.title }, el("span", { class: "sign" }, status(one) === "done" ? icons.check() : ""), el("b", {}, one.title), el("small", {}, ...side(one)))))));
      return part;
    }),
    el("h2", { class: "practice" }, "Practice more"),
    el("div", { class: "extras plain" },
      made ? extra("#lesson/for-you", "Made for you", "A new lesson each time, based on how you play.", face()) : "",
      catching ? extra("#lesson/catch-up", "Catch me up", "What you learned so far, in a few minutes.", art.again()) : "",
      canJoin() ? extra("#along", "Play along", "Join in on a real song, with the notes you know.", art.note()) : "",
      openIn("reader") ? extra("#read", "Read new music", progress.reader.lines ? `You read at level ${progress.reader.level}. Every line is new.` : "Short lines that you've never seen before.", art.note()) : "",
      openIn("ear") ? extra("#ear", "Train your ear", progress.ear.lines ? `Level ${progress.ear.level}. Something new each time.` : "Hear a tune or a chord, and find it.", art.ear()) : "",
      openIn("rhythm") ? extra("#rhythm", "Train your rhythm", progress.rhythm.lines ? `Level ${progress.rhythm.level}. A new one each time.` : "New rhythms to read, on any one key.", art.beat()) : "",
      ...(has("read-cg") ? [extra("#rush", "Note Rush", progress.rush ? `Your best is ${progress.rush} notes in 90 seconds.` : "Read as many notes as you can in 90 seconds.", art.note())] : []),
      extra("#hands", "Watch your hands", "Film 15 seconds, and see what your wrists and fingers do.", art.camera()),
      extra("#signs", "Look up a sign", "Every mark on the page, with a picture.", art.sharp())),
    el("p", { class: "foot" }, "OddKeys is free and open source. ", el("a", { href: "https://github.com/jasperdevs/odd-keys" }, "GitHub")),
  );
  void safety().then((card) => { if (card && !mine.ended) stage.page.querySelector(".goals")?.after(card); });
  await browse(mine, rows, 0, "Start", [{ label: "Songs", to: "#songs" }, ...(canMake() ? [{ label: "Made for you", to: "#lesson/for-you" }] : [])]);
}

/* Songs from your own MIDI files stay in this browser. */
const files = (): Saved[] => { try { return JSON.parse(localStorage.getItem("oddkeys.files") ?? "[]"); } catch { return []; } };
const keep = (list: Saved[]) => localStorage.setItem("oddkeys.files", JSON.stringify(list));

/** Opens a song from your computer, from wherever it was dropped. What went wrong stands in the list of songs. */
let refused = "";
const openFile = async (file: File | undefined) => {
  if (!file) return;
  try {
    const data = await file.arrayBuffer(), name = file.name.replace(/\.\w+$/, "");
    const midi = /\.midi?$/i.test(file.name) || new TextDecoder().decode(data.slice(0, 4)) === "MThd";
    const saved = midi ? openMidi(data, name) : await openSheet(data, name);
    if (!(saved.bpm > 0) || !scoreOf(saved).bars.length) throw new Error("OddKeys can't show this file.");
    const old = files().find((one) => one.id === saved.id);
    keep([saved, ...files().filter((one) => one.id !== saved.id)]);
    // Another file with the same name is another song.
    if (old && JSON.stringify(old.notes) !== JSON.stringify(saved.notes)) { forgetFirst(saved.id); delete progress.songs[saved.id]; }
    progress.own[saved.id] = Date.now();
    save();
    const there = `#song/${encodeURIComponent(saved.id)}`;
    if (location.hash === there) void open(); else go(there);
  } catch (error) {
    refused = error instanceof DOMException ? "There is no more room for songs in this browser. Remove one first." : error instanceof RangeError ? "This file ends too early. Download it again." : (error as Error).message;
    if (location.hash === "#songs") void open(); else go("#songs");
  }
};
window.addEventListener("dragover", (event) => event.preventDefault());
window.addEventListener("drop", (event) => { event.preventDefault(); void openFile(event.dataTransfer?.files[0]); });

async function songList(mine: Scope) {
  layout("list");
  const rows: HTMLElement[] = [];
  const add = (one: HTMLElement) => { rows.push(one); return one; };
  const starred = (many: number) => el("span", { class: "stars", role: "img", "aria-label": `${many} of 3 stars` }, ...[0, 1, 2].map((at) => el("i", { class: at < many ? "have" : "" }, icons.star())));
  const best = (id: string) => { const run = progress.songs[id]; return run ? [starred(starsOf(run)), el("span", {}, `${Math.round(run.right * 100)}% at ${Math.round(run.speed * 100)}% speed`)] : []; };
  const able = songs.filter((one) => starsOf(progress.songs[one.id])).length, stars = songs.reduce((sum, one) => sum + starsOf(progress.songs[one.id]), 0);
  const problem = el("p", { class: "note wrong", role: "alert" }, refused);
  refused = "";
  const chooser = el("input", { type: "file", accept: ".mid,.midi,.musicxml,.mxl,.xml,audio/midi", hidden: true, onchange: (event: Event) => { const from = event.target as HTMLInputElement; void openFile(from.files?.[0]); from.value = ""; } });
  const own = files();
  const levels = ["One hand", "Both hands", "Chords and wider hands", "Real pieces"];
  stage.page.replaceChildren(
    el("div", { class: "head" }, el("h1", {}, "Songs"), el("p", {}, able ? `You can play ${able} ${able === 1 ? "song" : "songs"}, with ${stars} ${stars === 1 ? "star" : "stars"} so far. The first star is for ${nextStar(0)}.` : "Practice any of them: one hand or both, part by part, as slowly as you like."),
      el("button", { type: "button", class: "button", onclick: () => chooser.click() }, icons.open(), "Open a song file"), chooser, problem, art.note()),
    el("div", { class: "extras" }, canJoin() ? add(card("#along", "Play along", "Join in on a real song now, with a few notes that you know.", art.note())) : "", add(card("#free", "Free play", "Play anything. It names your chords, plays along, and lets you hear it back.", art.beat()))),
    own.length ? el("section", {}, el("div", { class: "unit" }, el("h2", {}, "Your files"), el("p", {}, "MIDI files show falling notes. MusicXML files also show sheet music. Your files stay in this browser.")), el("div", { class: "rows" }, ...own.map((one) => el("div", { class: "with-remove" }, add(row(`#song/${encodeURIComponent(one.id)}`, one.title, `${one.notes.length} notes`, best(one.id))), el("button", { type: "button", class: "remove", "aria-label": `Remove ${one.title}`, onclick: (event: MouseEvent) => { if (event.detail > 1) return; const button = event.currentTarget as HTMLElement; if (button.textContent === "Remove") { button.textContent = "Remove it?"; button.setAttribute("aria-label", `Remove ${one.title}? Press again to remove it.`); return; } keep(files().filter((other) => other.id !== one.id)); progress.own[one.id] = -Date.now(); forgetFirst(one.id); save(); void open(); } }, "Remove"))))) : "",
    ...levels.map((title, at) => el("section", {}, el("div", { class: "unit" }, el("h2", {}, title), learning() && !lessons.some((one) => has(one.id) && songs.some((song) => song.id === one.song && song.level === at + 1)) ? el("p", {}, "These need lessons that you haven't done yet. You can still try them.") : !at && !able ? el("p", {}, "Start with any of these. They are short, and need only one hand.") : ""), el("div", { class: "rows" }, ...songs.filter((one) => one.level === at + 1).map((one) => add(row(`#song/${one.id}`, one.title, `${one.by}. ${one.about}`, best(one.id), starsOf(progress.songs[one.id]) ? "done" : "")))))),
  );
  let last: string | null = null;
  try { last = localStorage.getItem("oddkeys.last"); } catch { /* not allowed */ }
  const recent = [...songs, ...own].find((one) => one.id === last) ?? songs.filter((one) => progress.songs[one.id]).sort((a, b) => progress.songs[b.id].at - progress.songs[a.id].at)[0];
  await browse(mine, rows, Math.max(0, rows.findIndex((one) => recent && one.getAttribute("href") === `#song/${encodeURIComponent(recent.id)}`)), "Practice", [{ label: "Course", to: "#course" }]);
}

/** Nothing to choose here, so the piano only scrolls and goes back. */
async function aboutYou(mine: Scope) {
  layout("list");
  stage.page.replaceChildren(...you({ copy: saveCopy }));
  stage.page.scrollTop = 0;
  for (;;) {
    const chosen = await stage.choose(mine, [{ label: "Up" }, { label: "Course", main: true }, { label: "Down" }]);
    if (chosen === 1) return go("#course");
    stage.page.scrollBy({ top: (chosen ? 0.75 : -0.75) * stage.page.clientHeight, behavior: calm() ? "auto" : "smooth" });
  }
}

/* The one time when you need the mouse: browsers want a click before they show a piano. */
async function connect(mine: Scope) {
  layout("play");
  app.dataset.page = "connect";
  const again = progress.welcomed;
  top.name(again ? "Your piano" : "Welcome", "");
  const finish = async () => {
    const first = !progress.welcomed && !progress.lessons.hello;
    if (first) {
      stage.clear();
      stage.say("Have you played before?", `${input.piano ? "Press any key under your answer. It" : "Your answer"} decides where you start. You can change your mind later, because every lesson is open.`);
      const answer = await stage.choose(mine, [{ label: "Never", main: true }, { label: "A little", about: "I know the keys" }, { label: "Yes", about: "I read notes" }, { label: "A lot", about: "Both hands, and chords" }]);
      progress.from = [0, 1, 3, 7][answer];
      progress.rating = [400, 500, 700, 900][answer];
    }
    progress.welcomed = true;
    save();
    go(first ? `#lesson/${progress.from ? units[progress.from].lessons[0].id : "hello"}` : "#course");
  };
  // Most browsers forget a Bluetooth piano when the page closes. Then one click has to be enough.
  let quick = again && !input.piano && (settings.way === "bluetooth" ? input.canBluetooth() : settings.way === "mic" && microphone.can);
  for (;;) {
    stage.clear();
    if (quick) {
      const listens = settings.way === "mic";
      stage.say(listens ? "Turn the microphone on" : "Connect your piano", listens ? "Click the button, and allow it if the browser asks." : "Turn it on, click the button, and choose it in the list.");
      const next = await mine.promise<"connect" | "other" | "without">((done) => {
        const off = input.on("change", () => { if (input.piano) done("without"); });
        mine.atEnd(off);
        stage.show("own", el("div", { class: "ways quick" },
          el("button", { type: "button", class: "way main", onclick: () => done("connect") }, el("b", {}, listens ? "Listen to my piano" : "Connect"), el("small", {}, "After this click you can keep your hands on the piano.")),
          el("div", {}, el("button", { type: "button", class: "button", onclick: () => done("other") }, "Another way"), el("button", { type: "button", class: "button", onclick: () => done("without") }, "Go on without it"))));
      });
      if (next === "without") { asked = true; return void open(); }
      quick = false;
      if (next === "connect" && listens) {
        stage.show("nothing");
        try { await microphone.start(); asked = true; if (!mine.ended) return location.hash === "#connect" ? go("#course") : void open(); return; } catch (error) { if (mine.ended) return; stage.say("The microphone isn't on yet", micProblem(error)); }
        if (await stage.choose(mine, [{ label: "Go on without it" }, { label: "Try again", main: true }]) === 0) { asked = true; return void open(); }
        quick = true;
      } else if (next === "connect") {
        stage.show("nothing");
        stage.say("Looking for your piano...", "Not in the list? Turn the piano off and on while the list is open.");
        try { if (await input.chooseBluetooth()) { asked = true; if (!mine.ended) return location.hash === "#connect" ? go("#course") : void open(); return; } } catch { if (mine.ended) return; }
        stage.say("Not found yet", "Turn the piano off and on, then try again.");
        if (await stage.choose(mine, [{ label: "Go on without it" }, { label: "Try again", main: true }]) === 0) { asked = true; return void open(); }
        quick = true;
      }
      continue;
    }
    stage.say(again ? "Which piano?" : "Learn piano, from the first key", again ? (input.piano ? `Connected now: ${input.piano}.` : "Choose how it's connected.") : "OddKeys listens to what you play, tells you what comes next, and waits for you. How is your piano connected?");
    const choosing = mine.child();
    const way = await choosing.promise<"keep" | "bluetooth" | "cable" | "mic" | "none">((done) => {
      // Whoever only looked in here goes back with any key.
      const keep = again && !!input.piano;
      if (keep) void stage.choose(choosing, [{ label: "Press any key to keep this piano", main: true }]).then(() => done("keep"), () => {});
      const card = (kind: "bluetooth" | "cable" | "mic" | "none", title: string, about: string, able = true) => el("button", { type: "button", class: "way", disabled: !able, onclick: () => done(kind) }, el("b", {}, title), el("small", {}, about));
      stage.show("own", el("div", { class: "ways" },
        ...(keep ? [el("button", { type: "button", class: "way", onclick: () => done("keep") }, el("b", {}, "Keep this one"), el("small", {}, input.piano))] : []),
        card("bluetooth", "Bluetooth", input.canBluetooth() ? "Turn the piano on. Don't pair it in your system's settings." : "This browser can't do that. Chrome and Edge can.", input.canBluetooth()),
        card("cable", "Cable", "USB from the piano to this computer.", !!navigator.requestMIDIAccess),
        card("mic", "Microphone", microphone.can ? "For a piano without a cable. It can miss notes in chords." : "This browser can't do that.", microphone.can),
        card("none", "No piano yet", "Use the keys on the screen, or the letters A to L on your keyboard.")));
    }).finally(() => choosing.end());
    if (way === "keep") return finish();
    const before = settings.way;
    chooseWay(way);
    if (way === "mic") { if (await tuneIn(mine)) return finish(); if (mine.ended) return; continue; }
    if (way === "none") return finish();
    stage.show("nothing");
    stage.say("Looking for your piano...", way === "bluetooth" ? "Choose it in the browser's list, then click Pair. Not in the list? Turn the piano off and on while the list is open." : "If the browser asks, allow it.");
    let problem = "";
    try {
      const found = way === "bluetooth" ? await input.chooseBluetooth() : await input.cable();
      if (!found) problem = "OddKeys found no piano on a cable. Is it turned on? Some USB cables only charge and can't send notes.";
    } catch (error) {
      problem = (error as DOMException).name === "NotFoundError" ? "No piano was chosen. Turn it off and on, then try again." : (error as DOMException).name === "NotAllowedError" || (error as DOMException).name === "SecurityError" ? "The browser didn't allow it. Click the icon to the left of the address to change that." : "The piano didn't answer. Turn it off and on, then try again.";
    }
    if (mine.ended) return;
    if (problem) {
      // The piano from before is still there. Only the other way didn't work.
      const still = !!input.piano && !input.waiting && before !== "mic";
      if (still) { settings.way = before; saveSettings(); }
      stage.say("Not found yet", problem);
      if (await stage.choose(mine, [{ label: "Go on without it" }, { label: "Try again", main: true }]) === 0) { if (!still) { settings.way = "none"; saveSettings(); } return finish(); }
      continue;
    }
    stage.say("Connected", "Press any key on your piano.");
    stage.wants = { kind: "keys", keys: [60], together: false };
    const heard = await Promise.race([mine.promise<boolean>((done) => mine.onDown(({ source }) => { if (source === "piano") done(true); })), mine.wait(25000).then(() => false)]);
    if (!heard) {
      stage.say("I don't hear anything", "Your piano is connected, but no notes are arriving. Turn the piano off and on, then try again.");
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
  stage.say("Did three notes come out of the piano?", "Press any key under your answer. We mean the piano, not the computer. If your headphones are plugged into the piano, listen there.");
  const byItself = await stage.choose(mine, [{ label: "No, nothing" }, { label: "Yes, I heard them" }]) === 1;
  if (byItself) { settings.mine = "piano"; settings.examples = "piano"; }
  else {
    settings.examples = "computer";
    stage.say("Where do you want to hear yourself?", "OddKeys plays its examples on this computer. If you use headphones, plug them in here and choose From this computer. Then turn the piano's own volume down to 0.");
    settings.mine = await stage.choose(mine, [{ label: "From my piano" }, { label: "From this computer", main: true }]) === 0 ? "piano" : "computer";
  }
  saveSettings();
}

const packed = () => pack(progress, settings, files(), undefined, keptNow());
const finished = () => lessons.filter((one) => progress.lessons[one.id]).length;
/** The next file is one that you chose for what is in it. So it is added to what is here, also when you started over here before. */
let joins = false;
const useOld = async () => { const chosen = await chooseOld(); joins ||= chosen; return chosen; };
/** The file and this browser learn from each other, and nobody has to choose. */
const here = {
  pack: packed,
  join(there: Copy) {
    if (joins) progress.begun = there.progress.begun;
    joins = false;
    const both = merge(progress, there.progress), here = keptNow();
    const kept = withoutSongs(progress.begun === there.progress.begun ? mergeKept(here, there.kept) : progress.begun > there.progress.begun ? here : there.kept, both.own);
    const own = mergeFiles(files(), there.files as Saved[], both.own);
    const same = JSON.stringify([both, own, kept]) === JSON.stringify([there.progress, there.files, there.kept]);
    // Its songs may not fit in here. Then they stay in the file.
    try { if (own.length !== files().length) keep(own); } catch { hooks.full(); }
    try { if (JSON.stringify(kept) !== JSON.stringify(here)) putKept(kept); } catch { hooks.full(); }
    const { copied } = progress;
    Object.assign(progress, both, { copied });
    quietly(save);
    return same ? pack(there.progress, there.settings, there.files, there.saved, there.kept) : pack({ ...both, copied }, settings, own, undefined, kept);
  },
};
const sync = () => keepSafe(here).catch(() => ({ is: "off" }) as const);
/* After every exercise, and not only on this page. */
let soon = 0;
let hushed = false;
const quietly = (what: () => void) => { hushed = true; try { what(); } finally { hushed = false; } };
hooks.saved = () => {
  if (hushed) return;
  clearTimeout(soon);
  soon = window.setTimeout(async () => {
    const state = await sync();
    if (app.dataset.page === "list") return;
    if (state.is === "asleep") alarm("Keep saving to your file", async () => { if (await wake()) await sync(); });
    if (state.is === "gone") alarm("Your file can't be written. Choose a new one", async () => { if (await chooseNew(today())) await sync(); });
  }, 2500);
};
/** A notice at the top that stays until you click it. Each one comes once. */
const alarmed = new Set<string>();
function alarm(text: string, act: () => unknown) {
  if (alarmed.has(text)) return;
  alarmed.add(text);
  const one: HTMLElement = el("button", { type: "button", class: "silent", onclick: () => { one.remove(); void act(); } }, text);
  document.body.append(one);
}
hooks.full = () => alarm(files().length ? "This browser is full. Save a copy, then remove a song" : "This browser can't save your progress. Save a copy", saveCopy);
/** Something about your saved progress that you should know, or nothing. */
async function safety(): Promise<HTMLElement | null> {
  // Browsers may delete what a website saved when space gets low. This asks them not to. Only where it doesn't open a question.
  if (canKeep() && finished()) void navigator.storage?.persist?.().catch(() => undefined);
  const before = finished();
  const state = await sync();
  if (finished() !== before) { go("#course"); return null; }
  const card = (title: string, text: string, ...buttons: HTMLElement[]) => el("div", { class: "rush-card notice" }, el("span", {}, el("b", {}, title), el("small", {}, text)), el("span", { class: "pair" }, ...buttons));
  const button = (text: string, act: () => unknown, main = false) => el("button", { type: "button", class: `button${main ? " main" : ""}`, onclick: () => void Promise.resolve(act()).catch((error: Error) => alarm(error.message, () => {})) }, text);
  if (state.is === "asleep") return card("Keep saving to your file?", "After a restart, your browser asks you again. Choose to allow it on every visit.", button("Yes", async () => { if (await wake()) go("#course"); }, true), button("Stop", async () => { await unlink(); go("#course"); }));
  if (state.is === "gone") return card("Your file can't be written", `${state.name} was moved, deleted, or changed. Your progress is still in this browser.`, button("New file", async () => { if (await chooseNew(today())) go("#course"); }, true), button("Stop", async () => { await unlink(); go("#course"); }));
  const { copied } = progress;
  if (state.is === "on" || finished() - copied.lessons < 5 || Date.now() < Math.max(copied.later, copied.at + 3 * 864e5)) return null;
  const later = button("Not now", () => { progress.copied = { ...copied, later: Date.now() + 5 * 864e5 }; save(); go("#course"); });
  return card("Keep your progress safe", canKeep() ? "Choose a file once, and OddKeys saves to it after each lesson. Then you still have it if this browser loses it." : "Save a copy, in case this browser loses it.",
    ...(canKeep() ? [button("New file", async () => { if (await chooseNew(today())) go("#course"); }), button("Use one I have", async () => { if (await useOld()) go("#course"); })] : [button("Save a copy", () => { saveCopy(); go("#course"); }, true)]), later);
}
/** Your progress, settings, and songs as one file. */
function saveCopy() {
  progress.copied = { at: Date.now(), lessons: finished(), later: 0 };
  save();
  const link = el("a", { href: URL.createObjectURL(new Blob([packed()], { type: "application/json" })), download: `oddkeys-${today()}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
/** Shows what is in the file first, because it takes the place of what is here. */
function take(copy: Copy): boolean {
  const old = { kept: keptNow(), files: files(), progress: { ...progress }, settings: { ...settings } };
  // How the piano is connected belongs to this computer and not to the copy.
  const { way, late, device, delays, low, high, cents, speakers } = settings;
  try { keep(copy.files as Saved[]); putKept(copy.kept); } catch { keep(old.files); putKept(old.kept); return false; }
  // A new beginning, or the other tabs would bring back what was here. In a new browser there is nothing to bring back,
  // and a file that it shares with another computer must not lose what was played there.
  const fresh = !finished() && !Object.keys(progress.songs).length && progress.begun <= copy.progress.begun;
  Object.assign(progress, copy.progress, { begun: fresh ? copy.progress.begun : Date.now() });
  Object.assign(settings, copy.settings, { way, late, device, delays, low, high, cents, speakers });
  if (!save()) { Object.assign(progress, old.progress); Object.assign(settings, old.settings); keep(old.files); putKept(old.kept); return false; }
  saveSettings();
  location.hash = "#course";
  location.reload();
  return true;
}
async function loadCopy(file: File | undefined, note: HTMLElement) {
  if (!file) return;
  try {
    const copy = unpack(await file.text());
    const count = (all: object) => lessons.filter((one) => one.id in all).length;
    const done = count(copy.progress.lessons);
    const day = copy.saved && !Number.isNaN(Date.parse(copy.saved)) ? ` from ${new Date(copy.saved).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}` : "";
    note.replaceChildren(el("span", {}, `This copy${day} has ${done} finished ${done === 1 ? "lesson" : "lessons"} and a rating of ${Math.round(copy.progress.rating)}. It replaces what is saved here: ${count(progress.lessons)} finished, rating ${progress.rating}.`),
      el("button", { type: "button", class: "button main", onclick: () => {
        if (!take(copy)) note.textContent = "There is not enough room for the songs in this browser.";
      } }, "Replace"));
    note.scrollIntoView({ block: "nearest" });
  } catch (error) { note.textContent = (error as Error).message; }
}

function openSettings() {
  const dialog = el("dialog", { class: "settings", "aria-labelledby": "settings-title" });
  const line = (title: string, about: string, control: HTMLElement) => el("label", { class: "line" }, el("span", {}, el("b", {}, title), el("small", {}, about)), control);
  const toggle = (key: "letters" | "places" | "falling" | "click" | "sounds" | "voice") => el("input", { type: "checkbox", role: "switch", checked: settings[key], onchange: (event: Event) => { settings[key] = (event.target as HTMLInputElement).checked; if (key === "voice") turnVoice(settings.voice); saveSettings(); if (key === "letters") stage.keyboard.names(settings.letters ? "all" : "c"); } });
  const choice = <K extends "mine" | "examples">(key: K, options: [string, string][]) => el("select", { onchange: (event: Event) => { settings[key] = (event.target as HTMLSelectElement).value as never; saveSettings(); if (key === "examples") [60, 64, 67].forEach((midi, i) => sound.note(midi, 700, 0.55, i * 260)); } }, ...options.map(([value, label]) => el("option", { value, selected: settings[key] === value }, label)));
  // A few notes to compare, from low to high.
  // Always on this computer, because that is what these change.
  let tasted = 0;
  const taste = async () => { const mine = ++tasted; await sound.tuned(); if (mine === tasted && dialog.isConnected) [48, 60, 64, 67, 72].forEach((midi, i) => sound.note(midi, 900, 0.55, 120 + i * 230, true)); };
  const much = el("input", { type: "range", min: 0, max: 1, step: 0.05, value: settings.around, disabled: settings.room === "none", oninput: () => { settings.around = Number(much.value); sound.choose(); saveSettings(); }, onchange: () => void taste() }) as HTMLInputElement;
  const before = settings.effort;
  let sure = false;
  const note = el("div", { class: "copy-note", role: "status" });
  const own = el("div", { class: "line" });
  const paintOwn = async () => {
    const name = await fileName();
    const act = (text: string, what: () => Promise<unknown>) => el("button", { type: "button", class: "button", onclick: () => void what().then(paintOwn, (error: Error) => { note.textContent = error.message; }) }, text);
    own.replaceChildren(el("span", {}, el("b", {}, "A file that updates itself"), el("small", {}, name ? `${name} gets your progress after each lesson.` : "Choose it once. If it's in a OneDrive, Google Drive, or Dropbox folder, your other computers can use it too.")),
      el("span", { class: "pair" }, ...(name ? [act("Stop", unlink)] : [act("New file", async () => { if (await chooseNew(today())) await sync(); }), act("Use one I have", async () => { if (await useOld()) { await sync(); dialog.close(); go("#course"); } })])));
  };
  void paintOwn();
  const chooser = el("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: (event: Event) => { const from = event.target as HTMLInputElement; void loadCopy(from.files?.[0], note); from.value = ""; } });
  const reset = el("button", { type: "button", class: "button", onclick: (event: MouseEvent) => { if (event.detail > 1 && event.detail < 4) return; if (!sure) { sure = true; reset.textContent = "Yes, delete it"; return; } void unlink(); forget(); forgetFirsts(); forgetLook(); dialog.close(); go("#course"); } }, "Delete my progress");
  dialog.append(
    el("h2", { id: "settings-title", tabindex: -1, autofocus: true }, "Settings"),
    el("div", { class: "scroll" },
    el("h3", {}, "Sound"),
    ...(input.listening ? [line("Where you hear this computer", "With speakers, OddKeys doesn't listen while it plays or talks.", el("select", { onchange: (event: Event) => { settings.speakers = (event.target as HTMLSelectElement).value === "speakers"; saveSettings(); sound.choose(); } }, el("option", { value: "headphones", selected: !settings.speakers }, "Headphones"), el("option", { value: "speakers", selected: settings.speakers }, "Speakers")))] : [
    line("Your own keys", "What makes the sound when you play. If it is this computer, turn the piano's own volume to 0. If you hear nothing from your keys, change this.", choice("mine", [["piano", "My piano"], ["computer", "This computer"]])),
    line("Examples", "Where you hear OddKeys play. If you choose My piano and hear nothing, your piano can't do this.", choice("examples", [["computer", "This computer"], ["piano", "My piano"]])),
    ]),
    line("Which sound", "For everything that this computer plays.", el("select", { class: "voices", onchange: (event: Event) => { settings.sound = (event.target as HTMLSelectElement).value as SoundName; saveSettings(); sound.wake(); sound.quiet(); sound.choose(); taste(); } }, ...Object.entries(kinds).map(([value, { title }]) => el("option", { value, selected: settings.sound === value }, title)))),
    line("Room", "Real places that were recorded. A large one rings longer.", el("select", { class: "rooms", onchange: (event: Event) => { settings.room = (event.target as HTMLSelectElement).value as RoomName; saveSettings(); sound.wake(); sound.quiet(); sound.choose(); much.disabled = settings.room === "none"; void taste(); } }, ...Object.entries(rooms).map(([value, { title }]) => el("option", { value, selected: settings.room === value }, title)))),
    line("How much room", "Left is close to the piano, right is far away.", much),
    line("Tone", "Left is darker, right is brighter.", el("input", { type: "range", min: 0, max: 1, step: 0.05, value: (settings.tone + 1) / 2, oninput: (event: Event) => { settings.tone = Number((event.target as HTMLInputElement).value) * 2 - 1; sound.choose(); saveSettings(); }, onchange: taste })),
    line("Piano volume", "How loud the piano sound of this computer is.", el("input", { type: "range", min: 0, max: 1, step: 0.05, value: settings.volume, oninput: (event: Event) => { settings.volume = Number((event.target as HTMLInputElement).value); sound.volume(); saveSettings(); }, onchange: () => sound.note(60, 500) })),
    line("Sounds", "You hear high notes when something is done, and a low one for a wrong key.", toggle("sounds")),
    el("h3", {}, "Teacher"),
    line("Teacher's voice", voice.able ? "Reads out what is on the screen, and what went wrong." : "This browser has no English voice.", toggle("voice")),
    voice.all.length > 1 ? line("Which voice", "Voices marked natural may need the internet.", el("select", { class: "voices", onchange: (event: Event) => { settings.voiceName = (event.target as HTMLSelectElement).value; saveSettings(); voice.say("Hello, I am your teacher."); } }, el("option", { value: "" }, "Best available"), ...voice.all.map((one) => el("option", { value: one.name, selected: settings.voiceName === one.name }, one.name.replace(/^(Microsoft|Google) /, "").replace(/ Online \(Natural\)/, ", natural").replace(/ - English /, " "))))) : "",
    line("Teacher's volume", "Only the voice, not the piano.", el("input", { type: "range", min: 0, max: 1, step: 0.05, value: settings.voiceVolume, oninput: (event: Event) => { settings.voiceVolume = Number((event.target as HTMLInputElement).value); saveSettings(); }, onchange: () => voice.say("This is how loud I am.") })),
    line("Voice speed", "Change it to hear how it sounds.", el("select", { onchange: (event: Event) => { settings.voiceSpeed = Number((event.target as HTMLSelectElement).value); saveSettings(); voice.say("This is how I talk now."); } }, ...([[0.8, "Slow"], [1, "Normal"], [1.25, "Quick"], [1.5, "Very quick"]] as [number, string][]).map(([value, label]) => el("option", { value, selected: settings.voiceSpeed === value }, label)))),
    el("h3", {}, "While you play"),
    line("How thorough", "Relaxed repeats less. Thorough repeats more, forgives less, and plans 30 minutes a day.", el("select", { onchange: (event: Event) => { settings.effort = (event.target as HTMLSelectElement).value as EffortName; saveSettings(); const goalNow = document.querySelector(".week-goal"); if (goalNow) goalNow.textContent = goalNow.textContent!.replace(/of .*/, `of ${goal() / 60_000} min`); } }, ...Object.entries(efforts).map(([value, { label }]) => el("option", { value, selected: settings.effort === value }, label)))),
    line("Pauses", "How long OddKeys waits before the next thing comes.", el("select", { onchange: (event: Event) => { settings.pace = Number((event.target as HTMLSelectElement).value); saveSettings(); } }, ...([[2.2, "Very calm"], [1.5, "Calm"], [1, "Short"], [0.6, "Very short"]] as [number, string][]).map(([value, label]) => el("option", { value, selected: settings.pace === value }, label)))),
    line("Click", "Keeps the beat while you play.", toggle("click")),
    line("Show where hands go", "Shows you before you play, when your hands have to go somewhere new.", toggle("places")),
    line("Falling notes", "Shows them under the sheet music. Without them, you learn to read better.", toggle("falling")),
    line("Letters on the keys", "Turn them off when you know them.", toggle("letters")),
    el("h3", {}, "Your progress"),
    el("div", { class: "line" }, el("span", {}, el("b", {}, "A copy"), el("small", {}, "Everything is saved in this browser. A copy keeps it safe, or takes it to another browser.")), el("span", { class: "pair" }, el("button", { type: "button", class: "button", onclick: saveCopy }, "Save a copy"), el("button", { type: "button", class: "button", onclick: () => chooser.click() }, "Load a copy"), chooser)),
    canKeep() ? own : "",
    note,
    el("div", { class: "line" }, el("span", {}, el("b", {}, "Start from zero"), el("small", {}, "Deletes your progress here. Save a copy first if you want it back.")), reset),
    ),
    el("div", { class: "end" }, el("button", { type: "button", class: "button main", onclick: () => dialog.close() }, "Done")),
  );
  // The dark part of a slider ends at its knob.
  const fill = (one: HTMLInputElement) => one.style.setProperty("--at", `${Number(one.value) * 100}%`);
  for (const one of dialog.querySelectorAll<HTMLInputElement>('[type="range"]')) { fill(one); one.addEventListener("input", () => fill(one)); }
  dialog.addEventListener("close", () => { dialog.remove(); if (settings.effort !== before && app.dataset.page === "course") void open(); });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.body.append(dialog);
  dialog.showModal();
}

// For the test that plays the whole course: what the screen waits for, and a faster clock.
Object.assign(window, { oddkeys: { sound, stage, input, setRate, now, lessons, songs, progress, save, settings, scoreOf } });

void (async () => {
  if (progress.welcomed && settings.way !== "none") {
    // A browser that remembers the piano gets a moment to find it before the screen asks for a click.
    if (settings.way === "bluetooth") await Promise.race([input.knownBluetooth().catch(() => false), new Promise((done) => setTimeout(done, 1500))]);
    else if (settings.way === "mic") await Promise.race([microphone.startIfAllowed(), new Promise((done) => setTimeout(done, 1500))]);
    else void input.cableIfAllowed();
  }
  // The recordings are here before the first key, or that one would be silent.
  if (progress.welcomed) sound.wake();
  await open();
})();
// Everything that was loaded so far, and the whole piano, so that OddKeys also opens without the internet.
if ("serviceWorker" in navigator && import.meta.env.PROD) void (async () => {
  await navigator.serviceWorker.register("../sw.js", { scope: "../" });
  const worker = (await navigator.serviceWorker.ready).active;
  const send = (files: string[]) => { const own = files.filter((address) => address.startsWith(location.origin)); if (own.length) worker?.postMessage([...new Set(own)]); };
  // What loads a moment later, such as a font, has to be saved too.
  new PerformanceObserver((list) => send(list.getEntries().map((entry) => entry.name).filter((address) => /\.(js|css|woff2|svg)$/.test(address) && !address.endsWith("sw.js")))).observe({ type: "resource", buffered: true });
  send([location.href.split("#")[0], ...performance.getEntriesByType("resource").map((entry) => entry.name), new URL(`${import.meta.env.BASE_URL}assets/ear.js`, location.href).href, ...recorded().map((url) => new URL(url, location.href).href)]);
})().catch(() => { /* It works without, only not offline. */ });
