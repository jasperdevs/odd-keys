/** The top and the bottom of every page, written into the HTML when the site is built. So they are there without scripts too. */
import { readFileSync } from "node:fs";

const name = readFileSync(new URL("../../assets/logo/oddkeys-name.svg", import.meta.url), "utf8").replace("<svg ", '<svg class="name" ').trim();
const logo = readFileSync(new URL("../../assets/logo/oddkeys.svg", import.meta.url), "utf8").replace(/^[\s\S]*?<svg /, '<svg class="logo" aria-hidden="true" ').trim();
export const gitHubIcon = '<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/></svg>';
const repo = "https://github.com/jasperdevs/odd-keys";
const out = 'target="_blank" rel="noopener noreferrer"';

export const parts: Record<string, string> = {
  name, logo,
  github: gitHubIcon,
  header: `<a class="skip" href="#content">Skip to content</a>
    <header class="nav"><div class="wrap">
      <a href="/" class="brand" aria-label="OddKeys, home">${logo}${name}</a>
      <nav aria-label="Pages"><a href="/donate/">Donate</a><a href="${repo}" ${out} aria-label="GitHub" title="GitHub">${gitHubIcon}</a></nav>
    </div></header>`,
  footer: `<footer class="footer"><div class="wrap">
      <div><a href="/" class="brand" aria-label="OddKeys, home">${name}</a><span>GPL-3.0. Part of <a href="https://jasperdevs.github.io/odd-suite/">OddSuite</a>.</span></div>
      <div><a href="${repo}" ${out}>GitHub</a><a href="${repo}/commits/main" ${out}>Changelog</a><a href="/privacy/">Privacy</a></div>
    </div></footer>`,
};
