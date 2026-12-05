import { PlayIcon } from "./icons";
import { BuyBook, BuyNote } from "./BuyBook";
import { BOOK_BYLINE } from "../data/books";
import { tilt } from "../lib/useBannerParallax";

type Props = { onOpen: () => void };

/** Nonsense from The Gobbledygook Book, drifting behind its banner. */
const GOBBLE_WORDS = ["Bwoopity!", "Fwoooom!", "Zibba dabadoo…", "Snorbl.", "Pibbit.", "Arrrogg", "ffip.", "Zayzay."];

/** Banner for The Gobbledygook Book: the cover's navy, gold and cream, with nonsense words floating behind. */
export function GobbleBanner({ onOpen }: Props) {
  return (
    <section className="sp-banner sp-banner--book sp-banner--gobble" {...tilt}>
      <div className="sp-gobble__words" aria-hidden>
        {GOBBLE_WORDS.map((w, i) => (
          <span
            key={w}
            style={
              {
                "--i": i,
                left: `${(i * 37) % 88}%`,
                top: `${(i * 29 + 6) % 86}%`,
                rotate: `${((i * 5) % 13) - 6}deg`,
              } as React.CSSProperties
            }
          >
            {w}
          </span>
        ))}
      </div>
      <div className="sp-banner__inner">
        <button className="sp-poster sp-poster--square" onClick={onOpen} aria-label="Open The Gobbledygook Book" data-track="Gobbledygook: poster">
          <img
            src="/side/books/gobbledygook-poster.jpg"
            alt="The Gobbledygook Book: a book of silly words and even sillier voices, written by Tyler Grant Loomis and Kiera Loomis"
            width={1198}
            height={1198}
          />
        </button>
        <div className="sp-banner__text">
          <p className="sp-banner__kicker">Read-aloud picture book · Ages 1 to 8</p>
          <h2>
            <span className="sp-gobble__the">The</span>
            <span className="sp-gobble__gook">Gobbledygook</span>
            <span className="sp-gobble__book">Book</span>
          </h2>
          <p>
            A book of silly words and even sillier voices. The grown-up peeks at a secret voice cue, then reads a page
            of pure nonsense out loud. Pirate. Robot. Leaky balloon. Good luck keeping a straight face.
          </p>
          <div className="sp-book__by">{BOOK_BYLINE}</div>
          <div className="sp-book__actions">
            <button className="btn btn--primary btn--large" onClick={onOpen} data-track="Gobbledygook: View the story">
              <PlayIcon /> View the story
            </button>
            <BuyBook book="gobbledygook" className="btn btn--large sp-book__buy" track="Gobbledygook banner" />
          </div>
          <p className="sp-banner__note">A peek inside, with a pirate voice to try. Best read out loud.</p>
          <BuyNote book="gobbledygook" className="sp-banner__note" />
        </div>
      </div>
    </section>
  );
}
