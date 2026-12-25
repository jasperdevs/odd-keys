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
const SYNCED = "oddkeys.synced";
let handle: Handle | null = null;
let looked = false;
async function mine(): Promise<Handle | null> {
  if (!looked && canKeep()) { looked = true; handle = await shelf<Handle | undefined>((store) => store.get("mine")).then((one) => one ?? null, () => null); }
  return handle;
}
async function link(one: Handle) { handle = one; looked = true; await shelf((store) => store.put(one, "mine")); }

/** "off": no file chosen. "asleep": the browser wants to be asked once more. "newer": the file knows more than this browser. "gone": it was moved or deleted. */
export type State = { is: "off" | "on" | "asleep" | "gone"; name?: string } | { is: "newer"; name: string; copy: Copy; text: string };
const lessonsIn = (copy: Copy) => Object.keys(copy.progress.lessons).length;

/** Writes your progress into the file, unless another computer was there in between. */
export async function keepSafe(text: string): Promise<State> {
  const file = await mine();
  if (!file) return { is: "off" };
  const { name } = file;
  if (await file.queryPermission?.({ mode: "readwrite" }) !== "granted") return { is: "asleep", name };
  try {
    const there = await (await file.getFile()).text();
    const here = unpack(text);
    if (there.trim()) {
      let copy: Copy | null = null;
      // Never write over a file that is something else.
      try { copy = unpack(there); } catch { return { is: "gone", name }; }
      if (copy.saved !== localStorage.getItem(SYNCED) || lessonsIn(copy) > lessonsIn(here)) return { is: "newer", name, copy, text: there };
      if (JSON.stringify([copy.progress, copy.settings, copy.files]) === JSON.stringify([here.progress, here.settings, here.files])) return { is: "on", name };
    }
    await write(file, text);
    return { is: "on", name };
  } catch { return { is: "gone", name }; }
}
async function write(file: Handle, text: string) {
  const out = await file.createWritable();
  await out.write(text);
  await out.close();
  localStorage.setItem(SYNCED, unpack(text).saved);
}
/** This one counts, whatever the file says. */
export async function insist(text: string) { const file = await mine(); if (file) await write(file, text); }
/** What is in the file is now also here. */
export const agreed = (copy: Copy) => localStorage.setItem(SYNCED, copy.saved);

/** These need a click, because the browser asks you. False if you closed the window. */
export async function chooseNew(text: string): Promise<boolean> {
  try { const one = await page.showSaveFilePicker!({ suggestedName: "OddKeys.json", types }); await write(one, text); await link(one); return true; }
  catch (error) { if ((error as Error).name === "AbortError") return false; throw error; }
}
export async function chooseOld(): Promise<boolean> {
  try {
    const [one] = await page.showOpenFilePicker!({ types });
    unpack(await (await one.getFile()).text());
    if (one.requestPermission && await one.requestPermission({ mode: "readwrite" }) !== "granted") return false;
    localStorage.removeItem(SYNCED);
    await link(one);
    return true;
  } catch (error) { if ((error as Error).name === "AbortError") return false; throw error; }
}
export async function wake(): Promise<boolean> { const file = await mine(); return await file?.requestPermission?.({ mode: "readwrite" }) === "granted"; }
/** The file stays where it is, but nothing is written into it any more. */
export async function unlink() { handle = null; looked = true; localStorage.removeItem(SYNCED); await shelf((store) => store.delete("mine")).catch(() => undefined); }
export const fileName = async () => (await mine())?.name ?? null;
