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
  private waiting = 0;
  private ends = new Set<() => void>();
  private get synth() { return typeof speechSynthesis === "undefined" ? null : speechSynthesis; }

  constructor() {
    this.look();
    this.synth?.addEventListener?.("voiceschanged", () => this.look());
  }
  private look() {
    const rank = (voice: SpeechSynthesisVoice) => (/natural|neural|premium|enhanced/i.test(voice.name) ? 8 : /google|siri/i.test(voice.name) ? 4 : 0) + (/en-US/i.test(voice.lang) ? 2 : 0) + (/ava|aria|jenny|samantha/i.test(voice.name) ? 1 : 0);
    this.all = (this.synth?.getVoices() ?? []).filter((voice) => /^en/i.test(voice.lang)).sort((a, b) => rank(b) - rank(a));
  }
  /** Every English voice of this browser, the best one first. */
  all: SpeechSynthesisVoice[] = [];
  /** Another browser may not have the one you chose. */
  private get best() { return this.all.find((voice) => voice.name === settings.voiceName) ?? this.all[0] ?? null; }
  get able() { return !!this.best; }

  /** Says one short thing, such as the next letter, once what is being said is over. A newer one takes its place. */
  next(text: string, wait = 0) {
    const turn = ++this.turn;
    const go = () => { if (turn === this.turn) this.say(text, wait); };
    if (this.talking) void this.ready().then(go); else go();
  }
  private turn = 0;
  /** Says it right away, and drops what was being said. */
  say(text: string, wait = 0) {
    this.quiet();
    if (!settings.voice || !settings.voiceVolume || !this.best || !this.synth || !text.trim()) return;
    const words = new SpeechSynthesisUtterance(spoken(text));
    const { best } = this;
    words.voice = best;
    words.lang = best.lang;
    words.rate = 1.04 * settings.voiceSpeed;
    words.volume = settings.voiceVolume;
    const end = () => this.finish();
    words.onend = end;
    words.onerror = end;
    this.set(true);
    // Some browsers never tell that they are done.
    const longest = after(wait + 2500 + (text.length * 95) / settings.voiceSpeed, end);
    this.ends.add(() => { words.onend = words.onerror = null; clearTimeout(longest); });
    this.waiting = after(wait, () => this.synth!.speak(words));
  }
  quiet() {
    this.turn++;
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
