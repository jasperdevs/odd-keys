/** Each level needs 50 more than the one before it: 50, 100, 150. */
export const reach = (level: number) => 25 * level * (level - 1);
export const levelAt = (xp: number) => Math.floor((1 + Math.sqrt(1 + (4 * Math.max(0, xp)) / 25)) / 2 + 1e-9);
export const share = (xp: number) => { const level = levelAt(xp); return (xp - reach(level)) / (reach(level + 1) - reach(level)); };
