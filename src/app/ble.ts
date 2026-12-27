/** Pianos with Bluetooth MIDI, straight from the browser. No pairing and no driver: Windows can't pair many of them, but it can talk to them. */
const SERVICE = "03b80e5a-ede8-4b33-a751-6ce34ec4c700";
const CHANNEL = "7772e5db-3868-4112-a1a9-f2669d106bf3";

/** One packet can hold many messages, each with a time, and may leave out the kind of message if it is the same as before. */
export function parsePacket(bytes: Uint8Array): number[][] {
  const found: number[][] = [];
  let at = 1;
  let status = 0;
  let sysex = false;
  while (at < bytes.length) {
    if (bytes[at] & 0x80) {
      at++; // the time
      if (at < bytes.length && bytes[at] & 0x80) {
        const next = bytes[at++];
        if (next >= 0xf8) { found.push([next]); continue; }
        if (next === 0xf0) { sysex = true; continue; }
        if (next === 0xf7) { sysex = false; status = 0; continue; }
        sysex = false;
        status = next;
      }
    }
    if (sysex || !status) {
      while (at < bytes.length && !(bytes[at] & 0x80)) at++;
      continue;
    }
    const kind = status & 0xf0;
    const need = kind === 0xc0 || kind === 0xd0 || status === 0xf1 || status === 0xf3 ? 1 : status >= 0xf4 ? 0 : 2;
    const data: number[] = [];
    while (data.length < need && at < bytes.length && !(bytes[at] & 0x80)) data.push(bytes[at++]);
    if (data.length === need) found.push([status, ...data]);
    if (status >= 0xf0) status = 0;
  }
  return found;
}

export const canBluetooth = () => typeof navigator !== "undefined" && !!navigator.bluetooth;

export interface BluetoothPiano { name: string; send(message: number[]): void; close(): void }

type Heard = (message: number[]) => void;
/** What the rest of the app hears about the connection. "gone" is when nobody looks for the piano anymore. */
export interface Watch { heard: Heard; lost(): void; back(): void; gone(): void }

const rest = (ms: number) => new Promise((done) => setTimeout(done, ms));

async function open(device: BluetoothDevice, heard: Heard, tries: number, wanted = () => true): Promise<BluetoothRemoteGATTCharacteristic> {
  let problem: unknown = new Error("closed");
  // The first try often fails while the piano is still waking up.
  for (let attempt = 0; attempt < tries && wanted(); attempt++) {
    try {
      const server = await device.gatt!.connect();
      const service = await server.getPrimaryService(SERVICE);
      const channel = await service.getCharacteristic(CHANNEL);
      channel.addEventListener("characteristicvaluechanged", () => {
        const value = channel.value!;
        parsePacket(new Uint8Array(value.buffer, value.byteOffset, value.byteLength)).forEach(heard);
      });
      await channel.startNotifications();
      return channel;
    } catch (error) {
      problem = error;
      device.gatt!.disconnect();
      await rest(700);
    }
  }
  throw problem;
}

/** Pianos that are in use, so that choosing the same one again doesn't cut its own connection. */
const used = new WeakMap<BluetoothDevice, BluetoothPiano>();

/** Shows the browser's list of pianos nearby. Has to start with a click, browsers want that. */
export async function chooseBluetooth(watch: Watch): Promise<BluetoothPiano> {
  const device = await navigator.bluetooth.requestDevice({ filters: [{ services: [SERVICE] }] });
  return use(device, watch);
}

/** A piano that was allowed before, if this browser remembers it. */
export async function knownBluetooth(watch: Watch): Promise<BluetoothPiano | null> {
  const devices = (await navigator.bluetooth?.getDevices?.()) ?? [];
  for (const device of devices) {
    try { return await use(device, watch); } catch { /* it is off or away */ }
  }
  return null;
}

async function use(device: BluetoothDevice, { heard, lost, back, gone }: Watch): Promise<BluetoothPiano> {
  // The old one goes on looking until the new one is there. Otherwise a piano that is off would never be found again.
  const before = used.get(device);
  let closed = false;
  let looking = false;
  // The same piano chosen again has the same channel. The old listener must not hear every note a second time.
  const hear: Heard = (message) => { if (!closed) heard(message); };
  let channel = await open(device, hear, 4);
  const onLost = async () => {
    // A try that fails also reports a lost connection. One search at a time is enough.
    if (closed || looking) return;
    looking = true;
    lost();
    // It comes back by itself when the piano was only off for a while.
    const until = Date.now() + 15 * 60_000;
    while (!closed && Date.now() < until) {
      try {
        channel = await open(device, hear, 1, () => !closed);
        looking = false;
        if (!closed) back();
        return;
      } catch { await rest(2500); }
    }
    looking = false;
    if (!closed) { piano.close(); gone(); }
  };
  device.addEventListener("gattserverdisconnected", onLost);
  let line = Promise.resolve();
  const piano: BluetoothPiano = {
    name: device.name || "Bluetooth piano",
    send(message) {
      const time = performance.now() & 0x1fff;
      const packet = new Uint8Array([0x80 | (time >> 7), 0x80 | (time & 0x7f), ...message]);
      line = line.then(() => channel.writeValueWithoutResponse(packet)).catch(() => undefined);
    },
    close() {
      if (closed) return;
      closed = true;
      device.removeEventListener("gattserverdisconnected", onLost);
      if (used.get(device) === piano) { used.delete(device); device.gatt?.disconnect(); }
    },
  };
  used.set(device, piano);
  before?.close();
  return piano;
}
