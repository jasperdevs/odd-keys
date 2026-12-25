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

async function open(device: BluetoothDevice, heard: (message: number[]) => void): Promise<BluetoothRemoteGATTCharacteristic> {
  let problem: unknown;
  // The first try often fails while the piano is still waking up.
  for (let attempt = 0; attempt < 4; attempt++) {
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
      await new Promise((done) => setTimeout(done, 700));
    }
  }
  throw problem;
}

/** Shows the browser's list of pianos nearby. Has to start with a click, browsers want that. */
export async function chooseBluetooth(heard: (message: number[]) => void, lost: () => void, back: () => void): Promise<BluetoothPiano> {
  const device = await navigator.bluetooth.requestDevice({ filters: [{ services: [SERVICE] }] });
  return use(device, heard, lost, back);
}

/** A piano that was allowed before, if this browser remembers it. */
export async function knownBluetooth(heard: (message: number[]) => void, lost: () => void, back: () => void): Promise<BluetoothPiano | null> {
  const devices = (await navigator.bluetooth?.getDevices?.()) ?? [];
  for (const device of devices) {
    try { return await use(device, heard, lost, back); } catch { /* it is off or away */ }
  }
  return null;
}

async function use(device: BluetoothDevice, heard: (message: number[]) => void, lost: () => void, back: () => void): Promise<BluetoothPiano> {
  let closed = false;
  let channel = await open(device, heard);
  device.addEventListener("gattserverdisconnected", async () => {
    if (closed) return;
    lost();
    // It comes back by itself when the piano was only off for a moment.
    for (let attempt = 0; attempt < 20 && !closed; attempt++) {
      try { channel = await open(device, heard); back(); return; } catch { await new Promise((done) => setTimeout(done, 3000)); }
    }
  });
  let line = Promise.resolve();
  return {
    name: device.name || "Bluetooth piano",
    send(message) {
      const time = performance.now() & 0x1fff;
      const packet = new Uint8Array([0x80 | (time >> 7), 0x80 | (time & 0x7f), ...message]);
      line = line.then(() => channel.writeValueWithoutResponse(packet)).catch(() => undefined);
    },
    close() { closed = true; device.gatt?.disconnect(); },
  };
}
