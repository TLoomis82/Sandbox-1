import { useRef, useState } from "react";
import { ArrowIcon, PlayIcon } from "./icons";
import { BOOK_SALES, BOOK_SHELF, BOOK_BYLINE, PDF_BUNDLE, type BookId } from "../data/books";
import { BuyBook, KitLink, comingSoon, moreSoon } from "./BuyBook";
import { AboutAuthors } from "./AboutAuthors";
import { GobbleBanner } from "./GobbleBanner";
import { RemyaBanner } from "./RemyaBanner";
import { SirBanner } from "./SirBanner";
import { VitaBanner } from "./VitaBanner";
import { useBannerParallax } from "../lib/useBannerParallax";
import { NavLink } from "./NavLink";

type Props = {
  onOpenBook: (id: BookId) => void;
  onBack: () => void;
  onHome: () => void;
  onOpenScreenplays: () => void;
};

const has = (k: "hardcover" | "buyUrl" | "paperbackUrl") => BOOK_SHELF.some((b) => BOOK_SALES[b.id][k]);
const papers = BOOK_SHELF.filter((b) => BOOK_SALES[b.id].paperbackUrl).length;
const allPapers = papers === BOOK_SHELF.length;
const OUT = [has("hardcover") && "in hardcover", has("buyUrl") && "as a PDF", allPapers && "as a paperback"].filter(Boolean);
// Paperbacks arrive one book at a time, so the line says how far along they are.
const SOON = !has("buyUrl")
  ? `${papers ? "PDFs" : "PDFs and paperbacks"} are coming soon, with a waitlist for each.`
  : allPapers
    ? ""
    : papers
      ? `${papers === 1 ? "The first paperback is" : "Some paperbacks are"} on Amazon now, and the rest are coming soon.`
      : "Paperbacks are coming soon, with a waitlist for each.";
/** The line under the shelf headline: which formats are out and which are still to come. */
const SHELF_LINE = !OUT.length
  ? " All four are coming soon. Join a waitlist for an email on launch day."
  : ` Take one home ${OUT.length > 2 ? `${OUT[0]}, ${OUT[1]} or ${OUT[2]}` : OUT.join(" or ")}.${SOON ? ` ${SOON}` : ""}`;

/**
 * Children's Books: a small bookshop. Its own header replaces the resume
 * site's tabs, the shelf shows every cover, and one book at a time takes the
 * stage below with its interactive banner.
 */
export function BooksPage({ onOpenBook, onBack, onHome, onOpenScreenplays }: Props) {
  const scroller = useRef<HTMLElement>(null);
  const [featured, setFeatured] = useState<BookId>(BOOK_SHELF[0].id);
  useBannerParallax(scroller, featured);

  const open = (id: BookId) => () => onOpenBook(id);

  return (
    <main className="side shop" ref={scroller}>
      <header className="shop__bar">
        <NavLink to="side" onGo={onBack} className="shop__back" data-track="Books: back to Side projects" aria-label="Back to Side projects">
          <ArrowIcon />
        </NavLink>
        <span className="shop__brand">
          <span>Books by </span>
          <strong>Tyler &amp; Kiera Loomis</strong>
        </span>
        <NavLink to="map" onGo={onHome} className="shop__home" data-track="Books: tylerloomis.com">
          tylerloomis.com
        </NavLink>
      </header>

      <section className="shop__head">
        <p className="shop__kicker">Children&rsquo;s Books</p>
        <h1>Picture books made for snuggling up and reading out loud.</h1>
        <p className="shop__sub">
          Four stories with silly voices, big feelings and plenty of giggles. Peek inside any of them.
          {SHELF_LINE}
        </p>
        <p className="shop__by">{BOOK_BYLINE}</p>
      </section>

      <section className="shelf" aria-label="All books">
        {BOOK_SHELF.map((b, i) => (
          <article key={b.id} className="shelf__book" style={{ "--i": i, "--cover": b.color } as React.CSSProperties}>
            <button className="shelf__cover" onClick={open(b.id)} aria-label={`Peek inside ${b.title}`} data-track={`${b.track}: shelf cover`}>
              <img src={b.poster} alt={b.alt} width={b.width} height={b.height} loading="lazy" />
              {comingSoon(b.id) && <span className="shelf__soon">Coming soon</span>}
            </button>
            <span className="shelf__ledge" aria-hidden />
            <p className="shelf__kind">{b.kind}</p>
            <p className="shelf__ages">{b.ages}</p>
            <h2>{b.title}</h2>
            <p className="shelf__hook">{b.hook}</p>
            <div className="shelf__actions">
              <NavLink to={b.id} onGo={open(b.id)} className="btn shelf__peek" data-track={`${b.track}: shelf Peek inside`}>
                <PlayIcon size={11} /> Peek inside
              </NavLink>
              <BuyBook book={b.id} className="btn shelf__buy" track={`${b.track} shelf`} />
            </div>
            {moreSoon(b.id) && <p className="shelf__more">{moreSoon(b.id)}</p>}
          </article>
        ))}
      </section>

      {PDF_BUNDLE.url && (
        <section className="bundle" aria-label={PDF_BUNDLE.name}>
          <div className="bundle__covers" aria-hidden>
            {BOOK_SHELF.map((b) => (
              <img key={b.id} src={b.poster} alt="" width={b.width} height={b.height} loading="lazy" />
            ))}
          </div>
          <div className="bundle__text">
            <p className="bundle__kicker">All four as PDFs</p>
            <h2>{PDF_BUNDLE.name}</h2>
            <p>
              All four picture books as PDFs for {PDF_BUNDLE.price}, delivered by email. That is {PDF_BUNDLE.saves} less
              than buying them one by one.
            </p>
            <KitLink url={PDF_BUNDLE.url} className="btn bundle__buy" track="PDF bundle (shelf)">
              Get all four PDFs · {PDF_BUNDLE.price}
            </KitLink>
          </div>
        </section>
      )}

      <section className="stage">
        <div className="stage__head">
          <h2>Pick one to play with</h2>
          <p className="stage__note">
            The games live only on this page. The books themselves are classic picture books, made to hold and read
            together.
          </p>
          <div className="stage__tabs" role="tablist" aria-label="Featured book">
            {BOOK_SHELF.map((b) => (
              <button
                key={b.id}
                role="tab"
                aria-selected={featured === b.id}
                onClick={() => setFeatured(b.id)}
                data-track={`${b.track}: stage tab`}
              >
                <img src={b.poster} alt="" width={b.width} height={b.height} loading="lazy" />
                <span>{b.id === "remya" ? "Remya" : b.title}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="stage__banner" key={featured}>
          {featured === "remya" && <RemyaBanner onOpen={open("remya")} />}
          {featured === "sir-talks-a-lot" && <SirBanner onOpen={open("sir-talks-a-lot")} />}
          {featured === "vitamemes" && <VitaBanner onOpen={open("vitamemes")} />}
          {featured === "gobbledygook" && <GobbleBanner onOpen={open("gobbledygook")} />}
        </div>
      </section>

      <div className="shop__authors">
        <AboutAuthors />
      </div>

      <footer className="shop__foot">
        <NavLink to="screenplays" onGo={onOpenScreenplays} data-track="Books: to Screenplays">
          Tyler also writes for the screen. See the screenplays <ArrowIcon />
        </NavLink>
      </footer>
    </main>
  );
}
