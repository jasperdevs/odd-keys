/** The teacher: the OddKeys logo with a face. Its mouth is the three keys of the logo. */
import { svg } from "./dom.ts";
import { input } from "./input.ts";
import { voice } from "./voice.ts";
import logo from "../../assets/logo/oddkeys.svg?raw";

const path = /<path[^>]* d="([^"]+)"/.exec(logo)![1];
/** The last part of the path is the hole with the keys. The middle one can be pressed. */
export type Mood = "" | "good" | "wrong" | "proud";

export function face(): SVGElement {
  const pair = (r: number, name: string) => `<g class="${name}"><circle cx="428" cy="292" r="${r}"/><circle cx="596" cy="292" r="${r}"/></g>`;
  return svg(`<svg class="teacher" viewBox="96 149 832 725" aria-hidden="true"><rect class="teeth" x="300" y="380" width="424" height="264" rx="24"/><path class="body" fill-rule="evenodd" d="${path}"/>${pair(84, "body")}<g class="eyes">${pair(58, "white")}${pair(28, "pupils")}</g></svg>`);
}

export class Teacher {
  readonly root = face();
  private timer = 0;
  constructor() {
    voice.onTalk = (talking) => this.root.classList.toggle("talking", talking);
    // While you play, the teacher looks down at your hands.
    input.on("down", () => this.root.classList.add("watching"));
    input.on("up", () => { if (!input.held.size) this.root.classList.remove("watching"); });
  }
  mood(mood: Mood) {
    clearTimeout(this.timer);
    this.root.classList.remove("good", "wrong", "proud");
    if (!mood) return;
    void this.root.getBoundingClientRect();
    this.root.classList.add(mood);
    if (mood !== "proud") this.timer = window.setTimeout(() => this.root.classList.remove(mood), 1300);
  }
}
