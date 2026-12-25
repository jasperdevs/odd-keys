type Child = Node | string | number | null | undefined | false;
/** Makes an element: el("p", { class: "quiet" }, "Hello"). */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, about: Record<string, unknown> = {}, ...children: (Child | Child[])[]): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(about)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith("on")) element.addEventListener(name.slice(2), value as EventListener);
    else element.setAttribute(name, value === true ? "" : String(value));
  }
  element.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false).map((child) => (child instanceof Node ? child : String(child))));
  return element;
}
export function svg(code: string): SVGElement {
  const box = document.createElement("template");
  box.innerHTML = code;
  return box.content.firstElementChild as SVGElement;
}
const line = (path: string) => () => svg(`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`);
export const icons = {
  menu: line('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  back: line('<path d="m15 5-7 7 7 7"/>'),
  settings: line('<path d="M4 8h9m5 0h2M4 16h2m5 0h9"/><circle cx="15.500" cy="8" r="2.500"/><circle cx="8.500" cy="16" r="2.500"/>'),
  piano: line('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v8m6-8v8M9 19v-6m6 6v-6"/>'),
  voice: line('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="waves" d="M15.500 9a4.200 4.200 0 0 1 0 6m2.500-8.500a7.800 7.800 0 0 1 0 11"/><path class="cross" d="m16 9.500 5 5m0-5-5 5"/>'),
  star: () => svg('<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.700 5.900 6.300.700-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.700z"/></svg>'),
  check: line('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
  again: line('<path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500"/>'),
  open: line('<path d="M3 7a2 2 0 0 1 2-2h4l2 2.500h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
};

/** Large flat drawings that run off the edge of what they lie on. */
export const art = {
  ear: () => svg('<svg class="art" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="26" stroke-linecap="square" aria-hidden="true"><path d="M44 84a56 56 0 1 1 100 34c-18 20-22 26-24 42a26 26 0 0 1-48 6M78 92a24 24 0 1 1 36 20"/></svg>'),
  beat: () => svg('<svg class="art" viewBox="0 0 200 200" fill="currentColor" aria-hidden="true"><path d="M8 40h30v130H8zM58 92h30v78H58zM108 66h30v104h-30zM158 92h30v78h-30z"/></svg>'),
  camera: () => svg('<svg class="art" viewBox="0 0 200 200" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M64 34h72l14 26h34v112H16V60h34zM100 74a40 40 0 1 0 0 80 40 40 0 0 0 0-80zm0 24a16 16 0 1 1 0 32 16 16 0 0 1 0-32z"/></svg>'),
  sharp: () => svg('<svg class="art" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="24" aria-hidden="true"><path d="M74 22v164M126 14v164M34 82l132-24M34 142l132-24"/></svg>'),
  note: () => svg('<svg class="art" viewBox="0 0 200 200" fill="currentColor" aria-hidden="true"><path d="M78 26a10 10 0 0 1 8-9.800l82-16A10 10 0 0 1 180 10v128h-22V54L100 65v95H78z"/><ellipse cx="68" cy="162" rx="35" ry="26" transform="rotate(-18 68 162)"/><ellipse cx="148" cy="140" rx="35" ry="26" transform="rotate(-18 148 140)"/></svg>'),
  again: () => svg('<svg class="art" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" aria-hidden="true"><path d="M44 62a72 72 0 1 1-14 58"/><path d="M36 16v52h52" stroke-linecap="round"/></svg>'),
};

/** Somebody who doesn't want things to move. */
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
