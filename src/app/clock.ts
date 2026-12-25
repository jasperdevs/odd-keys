/** The time in milliseconds. The test that plays the whole course runs it faster. */
let rate = 1;
export const now = () => performance.now() * rate;
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms / rate));
export const after = (ms: number, what: () => void) => window.setTimeout(what, ms / rate);
export const setRate = (value: number) => { rate = value; };
