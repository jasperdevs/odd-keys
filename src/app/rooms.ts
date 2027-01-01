/** The room around the piano. Each one is a real place where somebody recorded how a sound comes back from the walls. Made by scripts/piano.py. */
export type RoomName = "none" | "studio" | "hall" | "church" | "cathedral";
interface Room { title: string; /** How loud it is beside the piano. */ loud: number; /** What the file was made quieter by, so that it fits. */ even: number }
export const rooms: Record<RoomName, Room> = {
  none: { title: "Only the piano", loud: 0, even: 1 },
  studio: { title: "Music room", loud: 0.2, even: 0.076 },
  hall: { title: "Concert hall", loud: 0.32, even: 0.114 },
  church: { title: "Church", loud: 0.34, even: 0.016 },
  cathedral: { title: "Cathedral chapel", loud: 0.62, even: 0.024 },
};
/** How loud the room is. The slider is in the middle when it is as meant. */
export const wetness = (name: RoomName, amount: number) => rooms[name].loud * (amount * 2) ** 1.5;
