/** One file on your computer that always has your progress in it. You choose it once. In a folder of a cloud drive it also reaches your other computers.
    Browsers without this (Firefox, Safari) keep the button that saves a copy. */
import { unpack, type Copy } from "./backup.ts";

interface Handle { name: string; getFile(): Promise<File>; createWritable(): Promise<{ write(text: string): Promise<void>; close(): Promise<void> }>; queryPermission?(about: { mode: "readwrite" }): Promise<PermissionState>; requestPermission?(about: { mode: "readwrite" }): Promise<PermissionState> }
const page = window as unknown as { showSaveFilePicker?: (about: object) => Promise<Handle>; showOpenFilePicker?: (about: object) => Promise<Handle[]> };
export const canKeep = () => !!page.showSaveFilePicker && !!page.showOpenFilePicker;
const types = [{ description: "OddKeys progress", accept: { "application/json": [".json"] } }];

/* A file can't be kept in localStorage, only in this. */
const shelf = <T>(work: (store: IDBObjectStore) => IDBRequest<T>) => new Promise<T>((done, fail) => {
  const open = indexedDB.open("oddkeys", 1);
  open.onupgradeneeded = () => open.result.createObjectStore("file");
  open.onerror = () => fail(open.error);
  open.onsuccess = () => {
    const asked = work(open.result.transaction("file", "readwrite").objectStore("file"));
    asked.onsuccess = () => { done(asked.result); open.result.close(); };
    asked.onerror = () => { fail(asked.error); open.result.close(); };
  };
});
let handle: Handle | null = null;
let looked = false;
async function mine(): Promise<Handle | null> {
  if (!looked && canKeep()) { looked = true; handle = await shelf<Handle | undefined>((store) => store.get("mine")).then((one) => one ?? null, () => null); }
  return handle;
}
async function link(one: Handle) { handle = one; looked = true; await shelf((store) => store.put(one, "mine")); }

/** "off": no file chosen. "on": everything is in it. "asleep": the browser wants to be asked once more. "gone": it was moved, deleted, or is something else. */
export type State = { is: "off" } | { is: "on" | "asleep" | "gone"; name: string };
/** What this browser knows, and what it does with what the file knows. */
export interface Here { pack(): string; /** Takes over what is new, and gives back both together. */ join(there: Copy): string }

/** One at a time, also across tabs. */
let line: Promise<unknown> = Promise.resolve();
const inLine = <T>(work: () => Promise<T>): Promise<T> => {
  const turn = line.then(() => (navigator.locks ? navigator.locks.request("oddkeys-file", work) as Promise<T> : work()));
  line = turn.catch(() => undefined);
  return turn;
};
/** Brings the file and this browser together, so that both know everything. */
export const keepSafe = (here: Here): Promise<State> => inLine(async () => {
  const file = await mine();
  if (!file) return { is: "off" };
  const { name } = file;
  if (file.queryPermission && await file.queryPermission({ mode: "readwrite" }) !== "granted") return { is: "asleep", name };
  // A cloud drive may be replacing the file right now, so one more try comes before a warning.
  for (let tries = 0; ; tries++) {
    try {
      const there = await (await file.getFile()).text();
      // A file that is something else is never written over.
      const text = there.trim() ? here.join(unpack(there)) : here.pack();
      if (text !== there) { const out = await file.createWritable(); await out.write(text); await out.close(); }
      return { is: "on", name };
    } catch { if (tries) return { is: "gone", name }; }
    await new Promise((done) => setTimeout(done, 1500));
  }
});

/** These need a click, because the browser asks you. False if you closed the window. */
export async function chooseNew(day: string): Promise<boolean> {
  // With the day in its name, nobody is asked to replace the file of another computer.
  try { await link(await page.showSaveFilePicker!({ suggestedName: `OddKeys ${day}.json`, types })); return true; }
  catch (error) { if ((error as Error).name === "AbortError") return false; throw error; }
}
export async function chooseOld(): Promise<boolean> {
  try {
    const [one] = await page.showOpenFilePicker!({ types });
    unpack(await (await one.getFile()).text());
    if (one.requestPermission && await one.requestPermission({ mode: "readwrite" }) !== "granted") return false;
    await link(one);
    return true;
  } catch (error) { if ((error as Error).name === "AbortError") return false; throw error; }
}
export async function wake(): Promise<boolean> { const file = await mine(); return await file?.requestPermission?.({ mode: "readwrite" }) === "granted"; }
/** The file stays where it is, but nothing is written into it any more. */
export async function unlink() { handle = null; looked = true; await shelf((store) => store.delete("mine")).catch(() => undefined); }
export const fileName = async () => (await mine())?.name ?? null;
