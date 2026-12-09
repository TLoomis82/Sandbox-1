import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { ALL_PAGES, HOME_PAGE, SHARE_PAGES, SITE, pageImage, pageUrl, type SharePage } from "./share-pages";
import { profile } from "./src/data/experience";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const person = {
  "@type": "Person",
  "@id": `${SITE}/#tyler`,
  name: profile.name,
  jobTitle: profile.headline,
  url: `${SITE}/`,
  image: `${SITE}/profile.jpg`,
  ...(profile.linkedin ? { sameAs: [profile.linkedin] } : {}),
};

/** Structured data that tells search engines who the site is about and what each book is. */
function structuredData(p: SharePage): string {
  const graph: object[] = [];
  if (p === HOME_PAGE) graph.push({ "@type": "WebSite", name: profile.name, url: `${SITE}/` }, person);
  else if (p.slug === "resume" || p.slug === "about") graph.push({ "@type": "ProfilePage", url: pageUrl(p), mainEntity: person });
  else if (p.book)
    graph.push({
      "@type": "Book",
      name: p.title,
      description: p.description,
      url: pageUrl(p),
      image: pageImage(p),
      genre: "Children's picture book",
      inLanguage: "en",
      author: [
        { "@type": "Person", name: profile.name, url: `${SITE}/` },
        { "@type": "Person", name: "Kiera Loomis" },
      ],
    });
  if (!graph.length) return "";
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return `    <script type="application/ld+json">${json}</script>\n`;
}

/**
 * At build time, gives every address in share-pages.ts its own HTML file
 * (<slug>/index.html) with that page's title, description, preview tags,
 * canonical address and structured data, and writes sitemap.xml.
 * scripts/prerender.mjs then adds each page's content.
 */
function sharePages(): Plugin {
  let ssr = false;
  return {
    name: "share-pages",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      ssr = Boolean(config.build.ssr);
    },
    generateBundle(_, bundle) {
      if (ssr) return;
      const index = bundle["index.html"];
      if (!index || index.type !== "asset") throw new Error("share-pages: index.html was not built");
      const base = String(index.source);
      const set = (html: string, attr: string, key: string, value: string) => {
        const tag = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
        if (!tag.test(html)) throw new Error(`share-pages: no ${key} tag in index.html`);
        return html.replace(tag, (_m, open: string, close: string) => open + esc(value) + close);
      };
      const canonical = /(<link rel="canonical" href=")[^"]*(")/;
      if (!canonical.test(base)) throw new Error("share-pages: no canonical link in index.html");
      if (!base.includes(`<title>${esc(HOME_PAGE.title)}</title>`))
        throw new Error("share-pages: the title in index.html does not match HOME_PAGE in share-pages.ts");

      const build = (p: SharePage) => {
        const url = pageUrl(p);
        const image = pageImage(p);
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
        html = html.replace(canonical, (_m, open: string, close: string) => open + url + close);
        html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(p.title)}</title>`);
        // The Children's Books shop has its own header without the profile photo: don't fetch it up front there.
        if (p.book || p.view === "books") html = html.replace(/ *<link rel="preload" as="image" href="\/profile\.webp" \/>\n/, "");
        return html.replace("</head>", () => `${structuredData(p)}  </head>`);
      };

      index.source = build(HOME_PAGE);
      for (const p of SHARE_PAGES) this.emitFile({ type: "asset", fileName: `${p.slug}/index.html`, source: build(p) });

      const today = new Date().toISOString().slice(0, 10);
      const urls = ALL_PAGES.filter((p) => p.listed !== false)
        .map((p) => `  <url><loc>${pageUrl(p)}</loc><lastmod>${today}</lastmod></url>`)
        .join("\n");
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), sharePages()],
  server: { port: 5173 },
});
