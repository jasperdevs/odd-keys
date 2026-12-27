/** You film your own hands and look at them. OddKeys doesn't judge the picture: it says what to look for, one thing at a time.
    The video lives in the memory of this page. It is never sent, and it is gone when you leave. */
import { now } from "./clock.ts";
import { el } from "./dom.ts";
import { pictureOf, type Picture } from "./pictures.ts";
import { Stop, type Scope } from "./scope.ts";
import { stage } from "./stage.ts";
import { voice } from "./voice.ts";

interface Look { id: string; ask: string; text: string; /** What helps, if it isn't right yet. */ fix: string; /** Another drawing than the rest of its view. */ picture?: Picture }
interface View { label: string; about: string; place: string; picture: Picture; looks: Look[] }
const SECONDS = 15;
export const views: View[] = [
  { label: "From the side", about: "Wrists and arms", picture: "curve", place: "Put the camera beside the keys, as high as your hands. Your wrist and your elbow should be in the picture.", looks: [
    { id: "wrist", ask: "Is your wrist level?", text: "It should be about as high as your hand, not lower and not higher.", fix: "Let your arm hang, then lift only the forearm until the hand lies on the keys. Keep that height." },
    { id: "curve", ask: "Are your fingers round?", text: "They should curve as if they lay on a ball. The last joint shouldn't bend inward.", fix: "Put your hand on your knee, and lift it to the keys in the same shape." },
    { id: "elbow", picture: "sit", ask: "Is your elbow as high as the keys?", text: "A little higher is fine, too. Lower pulls the wrist down.", fix: "Change the height of your seat first. A firm cushion helps if it is too low." },
  ] },
  { label: "From above", about: "Thumbs and fingers", picture: "fingers", place: "Hold the camera above the keys, or let somebody hold it. Both hands should be in the picture.", looks: [
    { id: "line", ask: "Is your hand in line with your arm?", text: "It shouldn't bend toward the little finger.", fix: "Move the whole arm along the keys, so that the hand stays straight in front of it." },
    { id: "near", ask: "Do the resting fingers stay near the keys?", text: "Look at the little finger. It often sticks up.", fix: "Play five keys very slowly and softly. Let each finger lie on its key until its turn." },
    { id: "numbers", ask: "Do the right fingers play?", text: "Compare them with the numbers on the page. OddKeys can't hear this.", fix: "Say the finger numbers out loud while you play, slowly, one hand at a time." },
  ] },
];

const KEY = "oddkeys.hands";
/** What wasn't right last time. Only these words are kept, never the video. */
export const lastLook = (): Look | null => { try { const id = localStorage.getItem(KEY); return views.flatMap(({ looks }) => looks).find((one) => one.id === id) ?? null; } catch { return null; } };
export const forgetLook = () => keep(undefined);
const keep = (one: Look | undefined) => { try { if (one) localStorage.setItem(KEY, one.id); else localStorage.removeItem(KEY); } catch { /* it still works without */ } };

const trouble = (error: unknown): [string, string] => {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return ["The camera is blocked", "Your browser didn't allow it. Click the camera or the lock next to the address, allow it, and try again."];
  if (name === "NotFoundError" || name === "OverconstrainedError") return ["No camera here", "Open OddKeys on your phone and choose Watch your hands there. You don't need to connect the piano for it."];
  if (name === "NotReadableError") return ["The camera is busy", "Another program is using it. Close that one, and try again."];
  return ["The camera didn't start", "This browser can't film here. Try another browser, or your phone."];
};

export async function watchHands(outer: Scope): Promise<void> {
  const scope = outer.child();
  let left = false, stream: MediaStream | null = null, address = "";
  const off = () => { for (const track of stream?.getTracks() ?? []) track.stop(); stream = null; };
  const forget = () => { if (address) URL.revokeObjectURL(address); address = ""; };
  const film = el("video", { playsinline: true, "aria-label": "Your hands" });
  film.muted = true;
  const show = (more?: Node) => stage.show("own", el("div", { class: more ? "watch two" : "watch" }, film, more));
  const say = (title: string, text: string, aloud?: string) => { stage.clear(); stage.onMenu = () => { left = true; scope.end(); }; stage.say(title, text, aloud); };
  scope.atEnd(() => { off(); film.pause(); film.srcObject = null; film.removeAttribute("src"); film.load(); forget(); });
  try {
    for (;;) {
      const before = lastLook();
      say("Watch your hands", `OddKeys hears keys, but it can't see you. Film ${SECONDS} seconds and look for yourself. The video never leaves this device.${before ? ` Last time you wanted to work on this: ${before.fix}` : ""}`, "Film your hands, and look for yourself. From the side, or from above?");
      const at = await stage.choose(scope, [{ label: "Back" }, ...views.map(({ label, about }, i) => ({ label, about, main: before ? views[i].looks.includes(before) : i === 0 }))], { calm: true }) - 1;
      if (at < 0) return;
      const view = views[at];
      let camera = 0;
      let ready = false;
      while (!ready) {
        off();
        say("One moment", "Your browser may ask whether OddKeys can use the camera.", "Allow the camera.");
        let cameras: MediaDeviceInfo[] = [];
        try {
          if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error();
          const size = { width: { ideal: 1280 }, height: { ideal: 720 } };
          const id = camera ? (await navigator.mediaDevices.enumerateDevices()).filter(({ kind }) => kind === "videoinput")[camera]?.deviceId : "";
          const mine = await navigator.mediaDevices.getUserMedia({ audio: false, video: id ? { ...size, deviceId: { exact: id } } : { ...size, facingMode: "environment" } });
          // Somebody may have left while the browser asked.
          if (scope.ended) { for (const track of mine.getTracks()) track.stop(); throw new Stop(); }
          stream = mine;
          cameras = (await navigator.mediaDevices.enumerateDevices()).filter(({ kind }) => kind === "videoinput");
        } catch (error) {
          if (error instanceof Stop || scope.ended) throw error;
          const [title, text] = trouble(error);
          say(title, text);
          if (await stage.choose(scope, [{ label: "Back" }, { label: "Try again", main: true }], { calm: true })) continue;
          return;
        }
        say(view.label, view.place);
        film.removeAttribute("src");
        film.srcObject = stream;
        film.loop = false;
        show();
        void film.play().catch(() => undefined);
        const picked = await stage.choose(scope, [{ label: "Back" }, ...(cameras.length > 1 ? [{ label: "Other camera" }] : []), { label: "Film", about: `${SECONDS} seconds`, main: true }], { calm: true });
        if (!picked) { off(); break; }
        if (cameras.length > 1 && picked === 1) camera = (camera + 1) % cameras.length;
        else ready = true;
      }
      if (!ready) continue;

      say("Play something you know well", "Slowly, without looking at the screen. It stops by itself.", "Play something you know well. I'll tell you when it's over.");
      show(); void film.play().catch(() => undefined);
      await scope.until(voice.ready());
      const parts: Blob[] = [];
      const recorder = new MediaRecorder(stream!);
      recorder.ondataavailable = ({ data }) => { if (data.size) parts.push(data); };
      const stopped = new Promise<void>((done) => { recorder.onstop = () => done(); recorder.onerror = () => done(); });
      const life = scope.child();
      life.atEnd(() => { if (recorder.state !== "inactive") recorder.stop(); });
      recorder.start(1000);
      const start = now();
      let shown = -1;
      await life.promise<void>((done) => life.frames((time) => {
        const rest = Math.ceil(SECONDS - (time - start) / 1000);
        if (rest !== shown) { shown = rest; stage.tell(`Filming. ${Math.max(0, rest)} seconds left.`, "", ""); }
        if (rest <= 0) done();
      })).finally(() => life.end());
      await scope.until(stopped);
      off();
      forget();
      const video = new Blob(parts, { type: recorder.mimeType });
      if (!video.size) {
        say("Nothing was filmed", "The camera stopped too early.");
        if (await stage.choose(scope, [{ label: "Back" }, { label: "Try again", main: true }], { calm: true })) continue;
        return;
      }
      address = URL.createObjectURL(video);
      film.srcObject = null;
      film.src = address;
      film.loop = true;
      let slow = false;
      const wrong: Look[] = [];
      for (const [i, look] of view.looks.entries()) {
        for (;;) {
          say(look.ask, look.text, look.ask);
          stage.count(i, view.looks.length);
          show(pictureOf(look.picture ?? view.picture));
          film.playbackRate = film.defaultPlaybackRate = slow ? 0.4 : 1;
          void film.play().catch(() => undefined);
          const answer = await stage.choose(scope, [{ label: "Not yet" }, { label: slow ? "Full speed" : "Slow motion" }, { label: "Looks right", main: true }], { calm: true });
          if (answer === 1) { slow = !slow; continue; }
          if (!answer) wrong.push(look);
          break;
        }
      }
      keep(wrong[0]);
      for (;;) {
        // More than one thing at a time only makes the hands stiff.
        if (wrong.length) say("One thing to work on", `${wrong[0].fix}${wrong.length > 1 ? " The rest can wait until this is easy." : ""}`);
        else say("That looks right", "Check again in a week or two, because old habits can come back.");
        show(); void film.play().catch(() => undefined);
        const next = await stage.choose(scope, [{ label: "Done" }, { label: "Save the video", about: "To compare later" }, { label: "Film again", main: wrong.length > 0 }].map((one, i) => ({ ...one, main: one.main || (!wrong.length && i === 0) })), { calm: true });
        if (next === 1) { el("a", { href: address, download: `hands-${new Date().toLocaleDateString("sv")}.${video.type.includes("mp4") ? "mp4" : "webm"}` }).click(); continue; }
        if (!next) return;
        break;
      }
      film.pause();
      film.removeAttribute("src");
      forget();
    }
  } catch (error) { if (!(error instanceof Stop) || outer.ended || !left) throw error; }
  finally { scope.end(); stage.onMenu = null; }
}
