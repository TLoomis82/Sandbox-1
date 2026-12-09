import { useEffect, useState } from "react";
import { ArrowIcon, CloseIcon } from "./icons";
import { AboutAuthors } from "./AboutAuthors";
import { BookReasons } from "./BookReasons";
import { BuyBook, BuyNote } from "./BuyBook";
import { BOOK_SALES, BOOK_BYLINE, REMYA_REASONS, REMYA_SAY, REMYA_TITLE } from "../data/books";
import type { StrandDef } from "../lib/hair";
import { useHair } from "../lib/useHair";
import { bookMailto, useBookOverlay } from "../lib/useBookOverlay";

const art = (name: string) => `/side/books/remya/${name}.webp`;

/**
 * Curls rooted off every edge of the screen. The pale, thick ones sit far back
 * and move slowly; the bright ones up front move most, which is the parallax.
 */
const STRANDS: StrandDef[] = [
  { ax: -0.08, ay: 0.3, rx: 0.13, ry: 0.24, width: 24, depth: 0.08, sx: 0.03, sy: 0.16 },
  { ax: 1.08, ay: 0.62, rx: 0.87, ry: 0.7, width: 24, depth: 0.08, sx: 0.03, sy: 0.16 },
  { ax: 0.5, ay: -0.1, rx: 0.56, ry: 0.07, width: 20, depth: 0.15, sx: 0.12, sy: 0.02 },
  { ax: -0.05, ay: 0.14, rx: 0.07, ry: 0.2, width: 13, depth: 0.7, sx: 0.025, sy: 0.09 },
  { ax: -0.05, ay: 0.52, rx: 0.08, ry: 0.47, width: 15, depth: 1, sx: 0.035, sy: 0.12 },
  { ax: -0.05, ay: 0.86, rx: 0.07, ry: 0.8, width: 12, depth: 0.6, sx: 0.025, sy: 0.08 },
  { ax: 1.05, ay: 0.2, rx: 0.93, ry: 0.26, width: 14, depth: 0.9, sx: 0.03, sy: 0.11 },
  { ax: 1.05, ay: 0.48, rx: 0.92, ry: 0.44, width: 12, depth: 0.55, sx: 0.025, sy: 0.08 },
  { ax: 1.05, ay: 0.9, rx: 0.92, ry: 0.84, width: 15, depth: 1, sx: 0.035, sy: 0.12 },
  { ax: 0.2, ay: -0.06, rx: 0.17, ry: 0.07, width: 12, depth: 0.8, sx: 0.08, sy: 0.02 },
  { ax: 0.82, ay: -0.06, rx: 0.84, ry: 0.06, width: 11, depth: 0.65, sx: 0.08, sy: 0.02 },
  { ax: 0.34, ay: 1.07, rx: 0.3, ry: 0.95, width: 12, depth: 0.75, sx: 0.08, sy: 0.02 },
];

const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

type Props = { email: string; onClose: () => void };

/**
 * Remya and The Curious Case of Peculiar Hair: the first four pages of the
 * book as a parallax scroll. Her curls fill the background, slide around as
 * the reader scrolls and reach for the pointer. Each page has something to
 * tap: find the curl, tickle Dad's nose, guess who wins the race.
 */
export function RemyaBook({ email, onClose }: Props) {
  const scroller = useBookOverlay(onClose);
  const { canvas, hair } = useHair({ strands: STRANDS, scroll: () => scroller.current?.scrollTop ?? 0, grabbers: 2, reach: 2.6 });
  const [found, setFound] = useState(false);
  const [sneezes, setSneezes] = useState(0);
  const [guess, setGuess] = useState<"remya" | "curl" | null>(null);
  const selling = Boolean(BOOK_SALES.remya.buyUrl);

  // Parallax: each page gets --p, its distance from the middle of the screen
  // (-1 above, 0 centered, 1 below). CSS moves pictures, words and the big
  // background word by different amounts of it.
  useEffect(() => {
    const el = scroller.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pages = [...el.querySelectorAll<HTMLElement>("[data-page]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = el.clientHeight;
      for (const pg of pages) {
        const r = pg.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        pg.style.setProperty("--p", ((r.top + r.height / 2 - vh / 2) / vh).toFixed(4));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scroller]);

  const at = (e: React.PointerEvent<HTMLElement>) => hair.current?.pointer(e.clientX, e.clientY);

  return (
    <div
      className="bk rm"
      data-theme="remya"
      role="dialog"
      aria-label={REMYA_TITLE}
      ref={scroller}
      tabIndex={-1}
      onPointerMove={at}
      onPointerDown={at}
      onPointerUp={(e) => e.pointerType !== "mouse" && hair.current?.pointer(null)}
      onPointerLeave={() => hair.current?.pointer(null)}
    >
      <canvas className="rm-hair" ref={canvas} aria-hidden />

      <section className="bk-page rm-cover" data-page>
        <div className="rm-cover__inner">
          <h1 className="sb-sr">{REMYA_TITLE}, Book One</h1>
          <div className="rm-layer rm-layer--art">
            <img className="rm-cover__art rise" src="/side/books/remya-poster.webp" alt={`The cover of ${REMYA_TITLE}: Remya smiles up at one golden curl looping above her head`} draggable={false} />
          </div>
          <p className="rm-say rise" style={d(1)}>
            Remya <span>say it</span> <i>{REMYA_SAY}</i>
          </p>
          <p className="rm-by rise" style={d(2)}>
            {BOOK_BYLINE}
          </p>
        </div>
        <div className="bk-hint" aria-hidden>
          <span>Scroll. The curls come too.</span>
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>

      <section className="bk-page rm-page" data-page>
        <span className="rm-word" aria-hidden>
          one
        </span>
        <div className="rm-page__body">
          <div className="rm-layer rm-layer--art">
            <img className="rise" src={art("born")} alt="Dad and Mom lean over newborn Remya in her crib. One golden curl sits right on top of her head" loading="lazy" draggable={false} />
          </div>
          <div className="rm-layer rm-layer--text">
            <p className="rm-folio rise">Page 1 of 4</p>
            <p className="rm-text rise" style={d(1)}>
              The day Remya was born, Dad counted ten tiny fingers. Mom counted ten tiny toes. And right on top of baby Remya?
            </p>
            <div className="rm-act rise" style={d(2)} aria-live="polite">
              {found ? (
                <p className="rm-pop">One little curl.</p>
              ) : (
                <button
                  className="rm-btn"
                  onClick={() => {
                    setFound(true);
                    hair.current?.kick(0.5);
                  }}
                  data-track="Remya: Look on top"
                >
                  Look on top
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bk-page rm-page rm-page--flip" data-page>
        <span className="rm-word" aria-hidden>
          ah…
        </span>
        {/* Remounting on each sneeze replays the shake. */}
        <div className="rm-page__body" data-shake={sneezes > 0 || undefined} key={sneezes}>
          <div className="rm-layer rm-layer--art">
            <img className="rise" src={art("achoo")} alt="Dad leans in close and Remya's curl tickles the tip of his nose" loading="lazy" draggable={false} />
          </div>
          <div className="rm-layer rm-layer--text">
            <p className="rm-folio rise">Page 2 of 4</p>
            <p className="rm-text rise" style={d(1)}>
              Dad leaned in. The curl tickled the tip of his nose. “Ah… ah…”
            </p>
            <div className="rm-act rise" style={d(2)} aria-live="polite">
              {sneezes > 0 && (
                <>
                  <p className="rm-pop rm-pop--loud">“ACHOO!”</p>
                  <p className="rm-text rm-text--after">He turned away. Remya slept through the whole thing.</p>
                </>
              )}
              <button
                className={sneezes > 0 ? "rm-btn rm-btn--ghost" : "rm-btn"}
                onClick={() => {
                  setSneezes((s) => s + 1);
                  hair.current?.kick(1.5);
                }}
                data-track="Remya: Tickle Dad's nose"
              >
                {sneezes > 0 ? "Tickle again" : "Tickle Dad’s nose"}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="bk-page rm-page" data-page>
        <span className="rm-word" aria-hidden>
          get set…
        </span>
        <div className="rm-page__body">
          <div className="rm-layer rm-layer--art">
            <img className="rise" src={art("pacifier")} alt="Baby Remya reaches for her pacifier while her curl stretches out and reaches for it too" loading="lazy" draggable={false} />
          </div>
          <div className="rm-layer rm-layer--text">
            <p className="rm-folio rise">Page 3 of 4</p>
            <p className="rm-text rise" style={d(1)}>
              Soon Remya could reach for her pacifier. So could her curl. On your marks… get set…
            </p>
            <div className="rm-act rise" style={d(2)}>
              <p className="rm-ask">Who got there first?</p>
              <div className="rm-choices">
                {(["remya", "curl"] as const).map((g) => (
                  <button
                    key={g}
                    className="rm-btn"
                    data-picked={guess === g || undefined}
                    data-faded={(guess && guess !== g) || undefined}
                    onClick={() => {
                      setGuess(g);
                      hair.current?.kick(0.7);
                    }}
                    data-track={`Remya: Guess ${g}`}
                  >
                    {g === "remya" ? "Remya" : "Her curl"}
                  </button>
                ))}
              </div>
              <p className="rm-verdict" aria-live="polite">
                {guess === "curl" && "You know this curl already. Keep scrolling."}
                {guess === "remya" && "Good guess. The curl was quicker. Keep scrolling."}
                {!guess && " "}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bk-page rm-page rm-page--flip" data-page>
        <span className="rm-word" aria-hidden>
          plop!
        </span>
        <div className="rm-page__body">
          <div className="rm-layer rm-layer--art">
            <img className="rise" src={art("plop")} alt="The curl drops the pacifier right into baby Remya's mouth as she kicks both feet" loading="lazy" draggable={false} />
          </div>
          <div className="rm-layer rm-layer--text">
            <p className="rm-folio rise">Page 4 of 4</p>
            <p className="rm-text rise" style={d(1)}>
              The pacifier dangled over her nose. Remya kicked both feet. Kick, kick… <strong>plop!</strong> A perfect landing. Right in her mouth.
            </p>
          </div>
        </div>
      </section>

      <section className="bk-page rm-more" data-page>
        <div className="rm-more__inner">
          <p className="rm-folio rise">And that is only page four</p>
          <h2 className="rise" style={d(1)}>
            Remya grew. Her curl grew.
          </h2>
          <p className="rm-text rise" style={d(2)}>
            By the time she could say “Mine!” she had a whole headful of curls with ideas of their own.
          </p>
          <ul className="rm-peeks">
            {[
              ["toothbrush", "A stolen toothbrush.", "Remya with a foamy mustache and empty hands while a curl scrubs her teeth"],
              ["cookie", "A cookie on the move.", "A curl lifts a cookie off the plate while Remya keeps drawing"],
              ["socks", "Two socks. One cat.", "Remya giggles at the cat, who has a striped sock over each eye"],
            ].map(([name, caption, alt], i) => (
              <li key={name} className="rise" style={d(3 + i)}>
                <div className="rm-layer rm-layer--peek" style={{ "--k": i - 1 } as React.CSSProperties}>
                  <img src={art(name)} alt={alt} loading="lazy" draggable={false} />
                  <p>{caption}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bk-page rm-cliff" data-page>
        <div className="rm-cliff__inner">
          <h2 className="rise">
            Does “my turn” ever become <em>“our turn”</em>?
          </h2>
          <p className="rise" style={d(2)}>
            Thirty-one illustrated pages of toothbrushes, cookies, spilled milk and one brave walk up to the preschool door. The rest is in the book.
          </p>
        </div>
      </section>

      <BookReasons title="Four reasons families will want this one" reasons={REMYA_REASONS} />

      <section className="bk-page rm-end" data-page>
        <div className="rm-end__inner">
          <h2 className="rise">“Read that one again.”</h2>
          <p className="rm-text rise" style={d(1)}>
            The hope behind this book: a child scoots a little closer, points to a favorite part and says exactly that. That extra minute together is what it was written for.
          </p>
          <div className="bk-actions rise" style={d(2)}>
            <BuyBook book="remya" className="rm-btn" track="Remya" />
            <a className={selling ? "rm-btn rm-btn--ghost" : "rm-btn"} href={bookMailto(email, REMYA_TITLE)} data-track="Remya: Ask about the book">
              Ask about the book <ArrowIcon />
            </a>
            <button className="rm-btn rm-btn--ghost" onClick={onClose} data-track="Remya: Back to side projects">
              Back to side projects
            </button>
          </div>
          <BuyNote book="remya" className="bk-buynote rise" />
          <p className="rm-by rise" style={d(3)}>
            {BOOK_BYLINE}
          </p>
        </div>
      </section>

      <AboutAuthors />

      <button className="icon-btn bk__close" data-track="Remya: close" onClick={onClose} aria-label="Close Remya and The Curious Case of Peculiar Hair">
        <CloseIcon />
      </button>
    </div>
  );
}
