// Runs at the end of `npm run build`. Renders the app once per address (share-pages.ts)
// and puts that page's real content inside its HTML file, so search engines and
// anything else that does not run JavaScript can read every page.
// Needs: dist/ (vite build) and dist-ssr/entry-server.js (vite build --ssr).
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const dist = join(root, "dist");

// The few browser things the app asks about while rendering. No effects run here.
const location = { pathname: "/", hash: "", search: "", origin: "https://tylerloomis.com" };
const noop = () => {};
globalThis.location = location;
globalThis.window = globalThis;
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop, removeEventListener: noop });
// A returning visitor: the first-visit welcome is an animation, not content.
globalThis.localStorage = { getItem: (k) => (k.startsWith("welcome-seen") ? "1" : null), setItem: noop };

const { render, ALL_PAGES } = await import(pathToFileURL(join(root, "dist-ssr", "entry-server.js")).href);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
// Plain links to every page, so crawlers can walk the site (the app's own tabs are buttons).
const nav =
  `<nav aria-label="All pages">` +
  ALL_PAGES.map((p) => `<a href="/${p.slug}">${esc(p.title)}</a>`).join("") +
  `</nav>`;

const EMPTY = '<div id="root"></div>';
for (const page of ALL_PAGES) {
  location.pathname = `/${page.slug}`;
  // This copy is not displayed once scripts run (index.html), and lazy pictures that are not
  // displayed are never fetched, so the app's own download is not crowded out.
  const body = render()
    .replace(/(<img [^>]*?) loading="[^"]*"/g, "$1")
    .replace(/<img /g, '<img loading="lazy" ')
    .replace(/(<video [^>]*?) preload="[^"]*"/g, "$1")
    .replace(/<video /g, '<video preload="none" ');
  if (!body.includes("<h1") && !body.includes("<h2")) throw new Error(`prerender: /${page.slug} rendered without a heading`);
  const file = join(dist, page.slug, "index.html");
  const html = readFileSync(file, "utf8");
  if (!html.includes(EMPTY)) throw new Error(`prerender: no empty #root in ${file}`);
  writeFileSync(file, html.replace(EMPTY, () => `<div id="root" data-prerendered>${body}${nav}</div>`));
  console.log(`prerendered /${page.slug}  (${Math.round(body.length / 1024)} kB)`);
}
rmSync(join(root, "dist-ssr"), { recursive: true, force: true });
