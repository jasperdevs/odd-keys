/** The page about you: what you did, what you know, and what comes next. Everything on it comes from this browser. */
import { levelAt } from "./levels.ts";
import { el, svg } from "./dom.ts";
import { away, canMake } from "./made.ts";
import { recall } from "./mind.ts";
import { isBlack, midiOf, nameOf, pretty } from "./score.ts";
import { progress, today } from "./store.ts";
import { noticed } from "./tailor.ts";
import { lessons, units } from "../content/course.ts";
import { songs } from "../content/songs.ts";

const DAY = 86_400_000;
export const spoken = (ms: number) => { const minutes = Math.round(ms / 60_000); return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`; };
const section = (title: string, about: string, ...inside: (Node | string)[]) => el("section", { class: "part" }, el("div", { class: "unit" }, el("h2", {}, title), el("p", {}, about)), el("div", { class: "inside" }, ...inside));
const meter = (name: string, share: number, value: string) => el("div", { class: "share" }, el("span", {}, name), el("span", { class: "track" }, el("i", { style: `width:${Math.round(share * 100)}%` })), el("b", {}, value));

/** The rating over the last pieces. The point under the mouse says how much. */
function ratingLine(all: number[]): HTMLElement {
  const [W, H, side, top] = [720, 200, 8, 24];
  const low = Math.min(...all) - 10, high = Math.max(...all) + 10;
  const x = (i: number) => side + (i / (all.length - 1)) * (W - 2 * side);
  const y = (value: number) => top + (1 - (value - low) / (high - low)) * (H - top - 12);
  const last = all.length - 1;
  const drawn = svg(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Rating, from ${all[0]} to ${all[last]} over ${all.length} pieces"><path class="floor" d="M${side} ${H - 6}H${W - side}"/><path class="line" d="${all.map((value, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join("")}"/><path class="hair" d=""/><circle class="dot" r="6" cx="${x(last)}" cy="${y(all[last])}"/></svg>`);
  const says = el("p", { class: "says" });
  const show = (i: number) => {
    drawn.querySelector(".dot")!.setAttribute("cx", String(x(i)));
    drawn.querySelector(".dot")!.setAttribute("cy", String(y(all[i])));
    drawn.querySelector(".hair")!.setAttribute("d", i === last ? "" : `M${x(i)} ${top - 12}V${H - 6}`);
    says.replaceChildren(el("b", {}, String(all[i])), i === last ? " now" : ` ${last - i} ${last - i === 1 ? "piece" : "pieces"} ago`);
  };
  show(last);
  drawn.addEventListener("pointermove", (event) => { const box = drawn.getBoundingClientRect(); show(Math.max(0, Math.min(last, Math.round((((event as PointerEvent).clientX - box.left) / box.width * W - side) / (W - 2 * side) * last)))); });
  drawn.addEventListener("pointerleave", () => show(last));
  return el("div", { class: "chart" }, says, drawn);
}

/** Twelve weeks, one square for each day. Darker means longer. */
function calendar(): HTMLElement {
  const now = new Date(`${today()}T12:00`);
  const first = new Date(now.getTime() - (11 * 7 + ((now.getDay() + 6) % 7)) * DAY);
  const squares: HTMLElement[] = [];
  for (let day = first; day <= now; day = new Date(day.getTime() + DAY)) {
    const key = day.toLocaleDateString("sv");
    const ms = progress.played[key] ?? 0;
    const step = ms >= 20 * 60_000 ? 3 : ms >= 10 * 60_000 ? 2 : ms || progress.days.includes(key) ? 1 : 0;
    squares.push(el("i", { class: `s${step}${key === today() ? " now" : ""}`, title: `${day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}: ${ms ? spoken(Math.max(60_000, ms)) : step ? "played" : "not played"}` }));
  }
  return el("div", {}, el("div", { class: "calendar", role: "img", "aria-label": `You played on ${progress.days.length} days` }, ...squares),
    el("p", { class: "legend" }, el("span", {}, el("i", { class: "s0" }), "not played"), el("span", {}, el("i", { class: "s1" }), "played"), el("span", {}, el("i", { class: "s2" }), "10 min"), el("span", {}, el("i", { class: "s3" }), "20 min or more")));
}

/** Which notes you can read right now, on the keys where they lie. */
function noteMap(): HTMLElement {
  const known = Object.keys(progress.notes).filter((name) => /^[A-G][#b]?\d$/.test(name));
  const at = Date.now();
  const state = new Map(known.map((name) => {
    const left = recall(progress.mind, `note:${name}`, at);
    const { level } = progress.notes[name];
    return [midiOf(name), level >= 4 && left > 0.5 ? 2 : level >= 2 ? 1 : 0] as const;
  }));
  const keys = [...state.keys()];
  let from = Math.min(48, ...keys), to = Math.max(72, ...keys);
  while (from % 12 !== 0) from--;
  while (to % 12 !== 0) to++;
  const whites = Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((midi) => !isBlack(midi));
  const words = ["learning", "almost", "sure"];
  const one = (midi: number, more = "") => { const how = state.get(midi); return el("i", { class: `${isBlack(midi) ? "sharp " : ""}${how === undefined ? "" : `k${how}`}`, style: more, title: `${pretty(nameOf(midi))}: ${how === undefined ? "not read yet" : words[how]}` }, isBlack(midi) ? "" : pretty(nameOf(midi))); };
  const sure = [...state.values()].filter((how) => how === 2).length;
  return el("div", {}, el("div", { class: "map", role: "img", "aria-label": `${sure} of ${keys.length} notes are sure` }, ...whites.map((midi) => one(midi)),
    ...Array.from({ length: to - from }, (_, i) => from + i).filter(isBlack).map((midi) => one(midi, `left:${(whites.filter((white) => white < midi).length / whites.length) * 100}%;width:${62 / whites.length}%`))),
    el("p", { class: "legend" }, el("span", {}, el("i", { class: "k2" }), "sure"), el("span", {}, el("i", { class: "k1" }), "almost"), el("span", {}, el("i", { class: "k0" }), "learning")));
}

export function you(more: { copy: () => void }): HTMLElement[] {
  const total = Object.values(progress.played).reduce((sum, ms) => sum + ms, 0);
  const done = lessons.filter((one) => progress.lessons[one.id]).length;
  const played = songs.filter((one) => progress.songs[one.id]).map((one) => ({ one, best: progress.songs[one.id] })).sort((a, b) => b.best.at - a.best.at);
  const { weak, strong } = noticed();
  const tile = (value: string, name: string) => el("div", {}, el("strong", {}, value), el("span", {}, name));
  const list = (title: string, all: string[]) => (all.length ? el("div", {}, el("h3", {}, title), el("ul", {}, ...all.map((one) => el("li", {}, one)))) : "");
  const skills = ([["reading", "Reading"], ["timing", "Rhythm"], ["right", "Right hand"], ["left", "Left hand"]] as const).filter(([id]) => progress.skills[id] !== undefined);
  const gone = away();
  return [
    el("div", { class: "head" }, el("h1", {}, "You"), el("p", {}, !done ? "This page fills up once you've finished your first lesson." : gone > 1 && !progress.days.includes(today()) ? `You last played ${gone} days ago.` : "All of this stays in this browser."),
    el("div", { class: "tiles" }, tile(`Level ${levelAt(progress.xp)}`, `${progress.xp} XP`), tile(spoken(total), "played"), tile(String(progress.days.length), progress.days.length === 1 ? "day" : "days"), tile(`${done} of ${lessons.length}`, "lessons"), tile(`${played.length} of ${songs.length}`, "songs"), ...(progress.runs ? [tile(String(progress.rating), "rating")] : []), ...(progress.row >= 5 ? [tile(String(progress.row), "right in a row")] : []), ...(progress.rush ? [tile(String(progress.rush), "Note Rush")] : []), ...([["reader", "reading"], ["ear", "ear"], ["rhythm", "rhythm"]] as const).filter(([id]) => progress[id].lines).map(([id, name]) => tile(`Level ${progress[id].level}`, name)))),
    ...(weak.length || strong.length ? [section("What OddKeys noticed", "OddKeys looks at every key you press and chooses your exercises from that.", el("div", { class: "both" }, list("Comes back more often", weak), list("Goes well", strong)), canMake() ? el("a", { class: "button", href: "#lesson/for-you" }, "Practice this") : "")] : []),
    ...(progress.ratings.length > 1 ? [section("Rating", "It changes each time you play a piece with the beat.", ratingLine(progress.ratings))] : []),
    section("Your days", "It's fine to miss a day. You also remember new things better after a night's sleep.", calendar()),
    ...(skills.length ? [section("Skills", "How well each one went lately.", ...skills.map(([id, name]) => meter(name, progress.skills[id]!, `${Math.round(progress.skills[id]! * 100)}%`)))] : []),
    ...(Object.keys(progress.notes).length ? [section("Notes you can read", `You need about ${(progress.reading / 1000).toFixed(1)} seconds to read one.`, noteMap())] : []),
    section("The course", "How far you are in each part.", ...units.map((unit) => { const all = unit.lessons.length, have = unit.lessons.filter((one) => progress.lessons[one.id]).length; return meter(unit.title, have / all, `${have} of ${all}`); })),
    ...(played.length ? [section("Songs", "Your best run of each song. The latest one comes first.", el("div", { class: "best" }, ...played.slice(0, 12).map(({ one, best }) => el("a", { href: `#song/${one.id}` }, el("span", {}, one.title), el("b", {}, `${Math.round(best.right * 100)}% at ${Math.round(best.speed * 100)}% speed`)))))] : []),
    section("Save your progress", "If you delete this website's data in your browser, all of this is gone.", el("button", { type: "button", class: "button", onclick: more.copy }, "Save a copy")),
  ];
}
