/** The teacher's voice. It is the best one that this browser has. */
import { after } from "./clock.ts";
import { settings } from "./store.ts";

/** Written signs, as they are said. */
export const spoken = (text: string) => text
  .replace(/♯|(?<=\b[A-G])#/g, " sharp").replace(/♭/g, " flat")
  .replace(/\b(\d)\/(\d)\b/g, "$1 $2").replace(/(\d)%/g, "$1 percent").replace(/(\d)\. (?=\d)/g, "$1, ")
  .replace(/\bAm\b/g, "A minor").replace(/\bDm\b/g, "D minor").replace(/\bEm\b/g, "E minor")
  .replace(/…|\.\.\./g, ".").replace(/\s+/g, " ").trim();

class Voice {
  /** True while the teacher speaks. */
  talking = false;
  onTalk: ((talking: boolean) => void) | null = null;
  private best: SpeechSynthesisVoice | null = null;
  private waiting = 0;
  private ends = new Set<() => void>();
  private get synth() { return typeof speechSynthesis === "undefined" ? null : speechSynthesis; }

  constructor() {
    this.look();
    this.synth?.addEventListener?.("voiceschanged", () => this.look());
  }
  private look() {
    const rank = (voice: SpeechSynthesisVoice) => (/natural|neural|premium|enhanced/i.test(voice.name) ? 8 : /google|siri/i.test(voice.name) ? 4 : 0) + (/en-US/i.test(voice.lang) ? 2 : 0) + (/ava|aria|jenny|samantha/i.test(voice.name) ? 1 : 0);
    const english = (this.synth?.getVoices() ?? []).filter((voice) => /^en/i.test(voice.lang));
    this.best = english.sort((a, b) => rank(b) - rank(a))[0] ?? null;
  }
  get able() { return !!this.best; }

  /** Says it right away, and drops what was being said. */
  say(text: string, wait = 0) {
    this.quiet();
    if (!settings.voice || !this.best || !this.synth || !text.trim()) return;
    const words = new SpeechSynthesisUtterance(spoken(text));
    words.voice = this.best;
    words.lang = this.best.lang;
    words.rate = 1.04;
    words.volume = Math.min(1, 0.35 + settings.volume * 0.8);
    const end = () => this.finish();
    words.onend = end;
    words.onerror = end;
    this.set(true);
    // Some browsers never tell that they are done.
    const longest = after(wait + 2500 + text.length * 95, end);
    this.ends.add(() => { words.onend = words.onerror = null; clearTimeout(longest); });
    this.waiting = after(wait, () => this.synth!.speak(words));
  }
  quiet() {
    clearTimeout(this.waiting);
    if (this.talking) this.synth?.cancel();
    this.finish();
  }
  private set(talking: boolean) { if (this.talking !== talking) { this.talking = talking; this.onTalk?.(talking); } }
  private finish() { const ends = [...this.ends]; this.ends.clear(); this.set(false); for (const end of ends) end(); }
  /** Waits until everything is said, so that the music doesn't talk over it. */
  ready(): Promise<void> { return this.talking ? new Promise((done) => this.ends.add(done)) : Promise.resolve(); }
}
export const voice = new Voice();
