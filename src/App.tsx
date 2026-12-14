import { useCallback, useEffect, useMemo, useState, lazy, Suspense } from "react";
import { jobs as rawJobs, profile } from "./data/experience";
import type { Job, PortfolioItem } from "./data/types";
import { jobStart } from "./lib/dates";
import { track, trackView } from "./lib/analytics";
import { pathFor, routeView, titleFor } from "./lib/routes";
import { tourStopMs } from "./lib/readingTime";
import { applyFilters, yearBounds, type Filters } from "./lib/filters";
import { isLocated, placeKey } from "./lib/places";
import { useGeocodedJobs } from "./lib/useGeocodedJobs";
import { TopBar, type View } from "./components/TopBar";
import { Intro } from "./components/Intro";
import { Timeline } from "./components/Timeline";
import { ExperiencePanel } from "./components/ExperiencePanel";
import { Lightbox } from "./components/Lightbox";
import { ResumeView } from "./components/ResumeView";
import { AboutView } from "./components/AboutView";
import { Welcome, shouldShowWelcome } from "./components/Welcome";
import { ServicesView } from "./components/ServicesView";
import { SideProjectsView } from "./components/SideProjectsView";
import { BooksPage } from "./components/BooksPage";
import { ScreenplaysPage } from "./components/ScreenplaysPage";
import { MAN_IN_COMA, STORY_MAKER, VideoTeaser } from "./components/VideoTeaser";
import { UnwrittenPath } from "./components/UnwrittenPath";
import { Waitlist } from "./components/Waitlist";
import { Bag } from "./components/Bag";
import { PaperbackNews } from "./components/PaperbackNews";
import { GobbledygookBook } from "./components/GobbledygookBook";
import { FruitBowlBook } from "./components/FruitBowlBook";
import { BOOK_IDS, isBookId, type BookId } from "./data/books";
import { SirBook } from "./components/SirBook";
import { RemyaBook } from "./components/RemyaBook";

/** The tab behind each address (see lib/routes.ts), so recruiters and clients can be sent straight there. */
const ROUTE_VIEWS: Record<string, View> = {
  resume: "resume",
  about: "about",
  services: "services",
  side: "side",
  screenplays: "screenplays",
  books: "books",
  story: "screenplays",
  "man-in-coma": "screenplays",
  "unwritten-path": "screenplays",
  // Every children's book opens over the Children's Books page.
  ...Object.fromEntries(BOOK_IDS.map((id) => [id, "books" as View])),
};

const bounds = yearBounds(rawJobs);
const allFilters = (): Filters => ({ companies: new Set(), years: bounds });

function useDarkMode() {
  const query = "(prefers-color-scheme: dark)";
  const [dark, setDark] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setDark(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return dark;
}

// The map is the heaviest thing on the site. Pages that never show it (a shared link to the
// books or a screenplay) should not download it or hold its memory, which matters most on phones.
const MapView = lazy(() => import("./components/MapView").then((m) => ({ default: m.MapView })));

export default function App() {
  const dark = useDarkMode();
  const jobs = useGeocodedJobs(rawJobs);
  // What the address asked for when the page loaded: a tab, a teaser or a book.
  const [start] = useState(routeView);
  const [view, setView] = useState<View>(() => ROUTE_VIEWS[start] ?? "map");
  const [intro, setIntro] = useState(() => !ROUTE_VIEWS[start]);
  // The map starts the first time its view is shown, then stays for the rest of the visit.
  // (Never while the build writes the pages' HTML: there is no browser to draw it.)
  const [mapWanted, setMapWanted] = useState(!import.meta.env.SSR && view === "map");
  useEffect(() => {
    if (view === "map") setMapWanted(true);
  }, [view]);
  const [filters, setFilters] = useState<Filters>(allFilters);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ item: PortfolioItem; job: Job } | null>(null);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [tourPaused, setTourPaused] = useState(false);
  // `welcome` drives the app--welcome class (holds the intro back);
  // `welcomeMounted` keeps the overlay alive through its exit animation.
  const [welcome, setWelcome] = useState(shouldShowWelcome);
  const [welcomeMounted, setWelcomeMounted] = useState(welcome);
  // Mobile home screen: the text has scrolled away and the globe is in full view.
  const [globeView, setGlobeView] = useState(false);
  const exitWelcome = useCallback(() => setWelcome(false), []);
  const endWelcome = useCallback(() => setWelcomeMounted(false), []);
  // The Story Maker plays full screen over the Screenplays page; /story-maker links straight to it.
  const [story, setStory] = useState(start === "story");
  const openStory = useCallback(() => setStory(true), []);
  // The UnWritten Path is a teaser to press play on, at /unwritten-path.
  const [path, setPath] = useState(start === "unwritten-path");
  const openPath = useCallback(() => setPath(true), []);
  const closePath = useCallback(() => {
    setPath(false);
    setView("screenplays");
  }, []);
  // Man in Coma plays the same way, at /man-in-coma.
  const [coma, setComa] = useState(start === "man-in-coma");
  const openComa = useCallback(() => setComa(true), []);
  const closeComa = useCallback(() => {
    setComa(false);
    setView("screenplays");
  }, []);
  const closeStory = useCallback(() => {
    setStory(false);
    setView("screenplays");
    setIntro(false);
  }, []);
  // The children's books open the same way; /gobbledygook, /remya and the rest link straight to them.
  const [book, setBook] = useState<BookId | null>(isBookId(start) ? start : null);
  const closeBook = useCallback(() => {
    setBook(null);
    setView("books");
    setIntro(false);
  }, []);

  const visible = useMemo(() => applyFilters(jobs, filters), [jobs, filters]);
  const visibleIds = useMemo(() => new Set(visible.map((j) => j.id)), [visible]);
  const chronological = useMemo(() => [...jobs].sort((a, b) => jobStart(a) - jobStart(b)), [jobs]);
  const selected = jobs.find((j) => j.id === selectedId) ?? null;

  const siblings = useMemo(() => {
    if (!selected || !isLocated(selected)) return [];
    const key = placeKey(selected);
    return jobs.filter((j) => j.id !== selected.id && isLocated(j) && placeKey(j) === key);
  }, [jobs, selected]);

  // Close the panel if the selected company gets filtered out.
  useEffect(() => {
    if (selectedId && !visibleIds.has(selectedId)) setSelectedId(null);
  }, [visibleIds, selectedId]);

  // Every tab, story and book keeps its own address and title, so the address bar can be
  // copied and shared and search engines see each one as its own page.
  useEffect(() => {
    const shown = story ? "story" : coma ? "man-in-coma" : path ? "unwritten-path" : book ?? view;
    history.replaceState(null, "", pathFor(shown));
    document.title = titleFor(shown);
  }, [view, story, coma, path, book]);

  useEffect(() => {
    trackView(story ? "story" : coma ? "man-in-coma" : path ? "unwritten-path" : book ?? view);
  }, [view, story, coma, path, book]);

  // Guided tour: oldest role to newest. The timeline's progress bar times each
  // stop and calls nextStop when it fills, so pausing freezes the countdown.
  useEffect(() => {
    if (tourStep === null) return;
    const job = chronological[tourStep];
    if (!job) {
      setTourStep(null);
      setTourPaused(false);
      setSelectedId(null);
      return;
    }
    setSelectedId(job.id);
  }, [tourStep, chronological]);

  const startTour = () => {
    setFilters(allFilters());
    setView("map");
    setIntro(false);
    setTourPaused(false);
    setTourStep(0);
  };
  const stopTour = useCallback(() => {
    setTourStep(null);
    setTourPaused(false);
  }, []);
  const nextStop = useCallback(() => setTourStep((s) => (s === null ? null : s + 1)), []);
  const prevStop = useCallback(() => setTourStep((s) => (s === null ? null : Math.max(0, s - 1))), []);
  const toggleTourPause = useCallback(() => setTourPaused((p) => !p), []);

  // Clicking anything interactive during the tour (a role, a portfolio card, a
  // link, a pin) means the visitor wants to look closer: pause until they press play.
  useEffect(() => {
    if (tourStep === null) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(".timeline")) return; // the tour's own controls and bars
      if (target.closest("a, button, [role='tab'], input, .marker")) setTourPaused(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [tourStep]);

  // Keyboard: ← / → move between stops, space pauses, Esc ends the tour.
  useEffect(() => {
    if (tourStep === null) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (lightbox || target.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") nextStop();
      else if (e.key === "ArrowLeft") prevStop();
      // A focused button already handles space itself; don't toggle twice.
      else if (e.key === " " && !target.closest("button")) toggleTourPause();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tourStep, lightbox, nextStop, prevStop, toggleTourPause]);

  // Picking something by hand ends the tour.
  const select = useCallback(
    (id: string | null) => {
      stopTour();
      setSelectedId(id);
    },
    [stopTour],
  );
  // During the tour, picking a company (pin, "same building" link) jumps the
  // tour there and pauses it; clicking empty map pauses rather than ending it.
  const selectDuringTour = (id: string | null) => {
    if (tourStep === null) return select(id);
    setTourPaused(true);
    if (id) setTourStep(chronological.findIndex((j) => j.id === id));
  };
  const closePanel = useCallback(() => select(null), [select]);
  // Reports a company picked by hand. Tour stops aren't picks, so they're not counted.
  const trackCompany = (id: string | null, source: string) => {
    const job = id && jobs.find((j) => j.id === id);
    if (job) track("select_company", { company_name: job.company, source });
  };
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const changeView = (v: View) => {
    stopTour();
    setIntro(false);
    setView(v);
  };
  // The name in the top bar always leads back to the opening screen.
  const goHome = () => {
    select(null);
    setLightbox(null);
    setFilters(allFilters());
    setView("map");
    setIntro(true);
  };

  return (
    <div
      className={`app ${intro ? "app--intro" : ""} ${intro && globeView ? "app--globe" : ""} ${welcome ? "app--welcome" : ""} ${selected && view === "map" ? "app--panel" : ""}`}
    >
      {welcomeMounted && <Welcome profile={profile} onExit={exitWelcome} onDone={endWelcome} />}

      {mapWanted && (
        <Suspense fallback={null}>
          <MapView
            jobs={jobs}
            visibleIds={visibleIds}
            selectedId={selectedId}
            onSelect={(id) => {
              trackCompany(id, "map");
              selectDuringTour(id);
            }}
            dark={dark}
            intro={intro}
          />
        </Suspense>
      )}

      {/* In the HTML the build writes for each address, the opening screen belongs to the home page only. */}
      {(intro || !import.meta.env.SSR) && (
        <Intro
          profile={profile}
          visible={intro}
          onTour={startTour}
          onExplore={() => setIntro(false)}
          onResume={() => changeView("resume")}
          onServices={() => changeView("services")}
          onAbout={() => changeView("about")}
          onGlobeView={setGlobeView}
        />
      )}

      {/* The Children's Books page is a shop for parents, with its own header. */}
      {view !== "books" && <TopBar profile={profile} view={view} onViewChange={changeView} onHome={goHome} />}

      {view === "map" && (
        <>
          <Timeline
            jobs={chronological}
            visibleIds={visibleIds}
            selectedId={selectedId}
            // During the tour, clicking a bar jumps the tour there instead of ending it.
            onSelect={(id) => {
              trackCompany(id, "timeline");
              if (tourStep === null) select(id);
              else setTourStep(chronological.findIndex((j) => j.id === id));
            }}
            filters={filters}
            bounds={bounds}
            onFiltersChange={setFilters}
            tour={{
              step: tourStep,
              paused: tourPaused,
              // Longer on companies with more to read and more work to look at.
              stepMs: tourStep !== null && chronological[tourStep] ? tourStopMs(chronological[tourStep]) : 8000,
              onStart: startTour,
              onPrev: prevStop,
              onNext: nextStop,
              onTogglePause: toggleTourPause,
              onStop: () => select(null),
            }}
          />
          <ExperiencePanel
            job={selected}
            siblings={siblings}
            email={profile.email}
            onSelect={(id) => {
              trackCompany(id, "same_building");
              selectDuringTour(id);
            }}
            onClose={closePanel}
            onOpenItem={(item, job) => {
              track("open_work", { company_name: job.company, work_title: item.title });
              // Opening work pauses the tour rather than ending it.
              if (tourStep !== null) setTourPaused(true);
              setLightbox({ item, job });
            }}
          />
        </>
      )}

      {view === "resume" && (
        <ResumeView
          profile={profile}
          jobs={jobs}
          onShowOnMap={(id) => {
            trackCompany(id, "resume");
            setFilters(allFilters());
            setView("map");
            setSelectedId(id);
          }}
        />
      )}

      {view === "about" && <AboutView profile={profile} onGo={changeView} />}

      {view === "services" && (
        <ServicesView
          profile={profile}
          onSeeWork={() => {
            setView("map");
            setIntro(false);
          }}
        />
      )}

      {view === "side" && (
        <SideProjectsView onOpenScreenplays={() => changeView("screenplays")} onOpenBooks={() => changeView("books")} />
      )}
      {view === "screenplays" && (
        <ScreenplaysPage
          email={profile.email}
          onOpenStory={openStory}
          onOpenComa={openComa}
          onOpenPath={openPath}
          onBack={() => changeView("side")}
          onOpenBooks={() => changeView("books")}
        />
      )}
      {view === "books" && (
        <BooksPage
          onOpenBook={setBook}
          onBack={() => changeView("side")}
          onHome={goHome}
          onOpenScreenplays={() => changeView("screenplays")}
        />
      )}
      {story && <VideoTeaser film={STORY_MAKER} email={profile.email} onClose={closeStory} />}
      {coma && <VideoTeaser film={MAN_IN_COMA} email={profile.email} onClose={closeComa} />}
      {path && <UnwrittenPath email={profile.email} onClose={closePath} />}
      <Waitlist email={profile.email} />
      <Bag />
      <PaperbackNews show={view === "books" || Boolean(book)} onBrowse={() => book && closeBook()} />
      {book === "gobbledygook" && <GobbledygookBook email={profile.email} onClose={closeBook} />}
      {book === "vitamemes" && <FruitBowlBook email={profile.email} onClose={closeBook} />}
      {book === "remya" && <RemyaBook email={profile.email} onClose={closeBook} />}
      {book === "sir-talks-a-lot" && <SirBook email={profile.email} onClose={closeBook} />}

      <Lightbox item={lightbox?.item ?? null} job={lightbox?.job ?? null} email={profile.email} onClose={closeLightbox} />
    </div>
  );
}
