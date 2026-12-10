import { OPEN_FOR_WORK } from "../../share-pages";
/**
 * Google Analytics 4. The tag in index.html loads gtag with automatic page
 * views off, because tabs change without a page load. Each tab is reported as
 * its own path instead.
 *
 * Events (each parameter needs a matching custom dimension in GA4 to show in reports):
 *   select_company  company_name, source       a company picked on the map, timeline, or resume
 *   open_work       company_name, work_title   a work sample opened
 *   button_click    button_name, tab           any element with a data-track attribute
 *   story_progress  scene_number, scene_name   scenes reached in The Story Maker and Man in Coma
 */
type Gtag = (...args: unknown[]) => void;

// Paths match the real addresses in share-pages.ts.
const PATHS: Record<string, { path: string; title: string }> = {
  map: { path: "/", title: "Career map" },
  resume: { path: "/resume", title: "Resume" },
  about: { path: "/about", title: "About" },
  services: OPEN_FOR_WORK ? { path: "/services", title: "Services" } : { path: "/what-i-do", title: "What I do" },
  side: { path: "/side-projects", title: "Side projects" },
  screenplays: { path: "/screenplays", title: "Screenplays" },
  books: { path: "/books", title: "Children's books" },
  story: { path: "/story-maker", title: "The Story Maker" },
  "man-in-coma": { path: "/man-in-coma", title: "Man in Coma" },
  "unwritten-path": { path: "/unwritten-path", title: "The UnWritten Path" },
  gobbledygook: { path: "/gobbledygook", title: "The Gobbledygook Book" },
  vitamemes: { path: "/fruit-bowl-picture-day", title: "Fruit Bowl Picture Day" },
  remya: { path: "/remya", title: "Remya and The Curious Case of Peculiar Hair" },
  "sir-talks-a-lot": { path: "/sir-talks-a-lot", title: "Sir Talks a Lot" },
};

let currentPage = "map";

/** Sends an event; a no-op when gtag is blocked (ad blockers) or missing (local tests). */
export function track(name: string, params: Record<string, string | number> = {}) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", name, params);
}

export function trackView(view: string) {
  const page = PATHS[view];
  if (!page) return;
  currentPage = view;
  track("page_view", {
    page_path: page.path,
    page_title: `Tyler Grant Loomis · ${page.title}`,
    page_location: location.origin + page.path,
  });
}

// One listener for every tracked button: tag an element with data-track="Name" and it reports itself.
// (No document while the build writes the pages' HTML.)
if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    (e) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-track]");
      if (el) track("button_click", { button_name: el.dataset.track!, tab: currentPage });
    },
    { capture: true },
  );
}
