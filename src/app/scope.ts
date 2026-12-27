/** The lifetime of something on the screen. When it ends, everything that waits for a key or a time ends with it. */
import { after, now } from "./clock.ts";
import { input, type Press } from "./input.ts";

export class Stop extends Error {}
/** Whoever tries the sound with the settings open doesn't answer what is behind them. */
const covered = () => typeof document !== "undefined" && !!document.querySelector("dialog[open]");

export class Scope {
  ended = false;
  private ends: (() => void)[] = [];

  atEnd(what: () => void) { if (this.ended) what(); else this.ends.push(what); }
  end() {
    if (this.ended) return;
    this.ended = true;
    for (const what of this.ends.splice(0).reverse()) what();
  }

  /** A promise that is given up when the scope ends. */
  promise<T>(start: (done: (value: T) => void) => void): Promise<T> {
    return new Promise((done, stop) => {
      if (this.ended) { stop(new Stop()); return; }
      this.atEnd(() => stop(new Stop()));
      start(done);
    });
  }
  /** Waits for something that knows nothing of this scope, but not longer than the scope lasts. */
  until(what: Promise<unknown>) { return this.promise<void>((done) => { void what.then(() => done()); }); }
  wait(ms: number) { return this.promise<void>((done) => { const timer = after(ms, () => done()); this.atEnd(() => clearTimeout(timer)); }); }
  onDown(what: (press: Press) => void) { this.atEnd(input.on("down", (press) => { if (!this.ended && !covered()) what(press); })); }
  onUp(what: (press: Press) => void) { this.atEnd(input.on("up", (press) => { if (!this.ended) what(press); })); }
  onPedal(what: (down: boolean) => void) { this.atEnd(input.on("pedal", (down) => { if (!this.ended && !(down && covered())) what(down); })); }
  /** Runs with every picture of the screen, about 60 times a second. */
  frames(what: (time: number) => void) {
    let frame = 0;
    const next = () => { if (this.ended) return; what(now()); frame = requestAnimationFrame(next); };
    frame = requestAnimationFrame(next);
    this.atEnd(() => cancelAnimationFrame(frame));
  }
  child(): Scope { const child = new Scope(); this.atEnd(() => child.end()); return child; }
}
