import { ALL_PAGES } from "../../share-pages";

/**
 * Real addresses for every view: /resume, /books, /story-maker and so on
 * (the list is in share-pages.ts). Each one is its own page to a search
 * engine. Old links that used a # (tylerloomis.com/#resume) still open the
 * right view and are rewritten to the new address.
 */
const bySlug = new Map(ALL_PAGES.map((p) => [p.slug, p]));
const byView = new Map(ALL_PAGES.map((p) => [p.view, p]));
// The tab has two addresses, one per setting of OPEN_FOR_WORK (share-pages.ts).
// A link to the one not in use still opens the tab, at its current address.
for (const alias of ["services", "what-i-do"]) if (!bySlug.has(alias)) bySlug.set(alias, byView.get("services")!);

/** The view named by the current address: "map", "resume", "story", a book id... */
export function routeView(): string {
  const slug = location.pathname.replace(/^\/+|\/+$/g, "");
  if (slug) return bySlug.get(slug)?.view ?? "map";
  const old = location.hash.slice(1);
  return byView.has(old) ? old : "map";
}

export const pathFor = (view: string) => `/${byView.get(view)?.slug ?? ""}`;
export const titleFor = (view: string) => (byView.get(view) ?? byView.get("map")!).title;
