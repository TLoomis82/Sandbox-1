import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { SHARE_PAGES } from "./share-pages";

const SITE = "https://tylerloomis.com";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** At build time, emits <slug>/index.html for every share page: the built index.html with that page's preview tags. */
function sharePages(): Plugin {
  return {
    name: "share-pages",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const index = bundle["index.html"];
      if (!index || index.type !== "asset") throw new Error("share-pages: index.html was not built");
      const base = String(index.source);
      const set = (html: string, attr: string, key: string, value: string) => {
        const tag = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
        if (!tag.test(html)) throw new Error(`share-pages: no ${key} tag in index.html`);
        return html.replace(tag, (_m, open: string, close: string) => open + esc(value) + close);
      };
      for (const p of SHARE_PAGES) {
        const url = `${SITE}/${p.slug}`;
        const image = `${SITE}/share/${p.slug}.jpg`;
        let html = base;
        html = set(html, "name", "description", p.description);
        html = set(html, "property", "og:url", url);
        html = set(html, "property", "og:title", p.title);
        html = set(html, "property", "og:description", p.description);
        html = set(html, "property", "og:image", image);
        html = set(html, "property", "og:image:alt", p.alt);
        html = set(html, "name", "twitter:title", p.title);
        html = set(html, "name", "twitter:description", p.description);
        html = set(html, "name", "twitter:image", image);
        html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(p.title)}</title>\n    <link rel="canonical" href="${url}" />`);
        this.emitFile({ type: "asset", fileName: `${p.slug}/index.html`, source: html });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), sharePages()],
  server: { port: 5173 },
});
