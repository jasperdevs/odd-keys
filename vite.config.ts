import { defineConfig } from "vite";
import { resolve } from "node:path";
import { parts } from "./src/site/parts.ts";

const page = (path: string) => resolve(import.meta.dirname, path);

const base = "/odd-keys/";

/** An own address is one line to change. */
export default defineConfig({
  base,
  plugins: [{
    name: "parts",
    // "pre", so that Vite puts the base path into the addresses of these parts too.
    transformIndexHtml: { order: "pre", handler: (html) => html.replace(/<!--(\w+)-->/g, (whole, part) => parts[part] ?? whole).replace(/href="\/((?:play|donate|privacy)\/)?"/g, (_, path = "") => `href="${base}${path}"`) },
  }],
  build: {
    chunkSizeWarningLimit: 900,
    assetsInlineLimit: 0,
    rollupOptions: { input: { home: page("index.html"), play: page("play/index.html"), privacy: page("privacy/index.html"), donate: page("donate/index.html"), missing: page("404.html") } },
  },
});
