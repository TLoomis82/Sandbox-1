import { PlayIcon } from "./icons";
import { BuyBook, BuyNote } from "./BuyBook";
import { BOOK_BYLINE } from "../data/books";
import { Bunting, Kingdom } from "./SirScenery";

type Props = { onOpen: () => void };

/**
 * Side Projects banner for Sir Talks a Lot: the book's peach sky and plum ink,
 * royal pennants along the top and the far-off kingdom along the bottom. The
 * kingdom's layers slide with the pointer (--off, set by the page).
 */
export function SirBanner({ onOpen }: Props) {
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  };
  return (
    <section className="sp-banner sp-banner--book sp-banner--paper sp-banner--sir" data-theme="sir" onPointerMove={onMove}>
      <Bunting />
      <Kingdom />
      <div className="sp-banner__inner">
        <button className="sp-poster sp-poster--square" onClick={onOpen} aria-label="Open Sir Talks a Lot" data-track="Sir Talks a Lot: poster">
          <img
            src="/side/books/sir-talks-a-lot-poster.webp"
            alt="Sir Talks a Lot: A Knight, His Dragon, and His Horse, written by Tyler Grant Loomis and Kiera Loomis. A small knight with a red plume waves from a village path beside a purple dragon and a cream-colored horse"
            width={1205}
            height={1205}
            loading="lazy"
          />
        </button>
        <div className="sp-banner__text">
          <p className="sp-banner__kicker">Rhyming picture book · Ages 1 to 8</p>
          <h2>Sir Talks a Lot</h2>
          <div className="sp-paper__sub">A Knight, His Dragon, and His Horse</div>
          <p>
            The king has lost his voice and the whole village is in a frenzy. Up steps a very small knight with a very
            big gift for talking, plus a dragon named Finny and a horse named Steve. A rhyming read-aloud about telling
            stories and learning to listen.
          </p>
          <div className="sp-book__by">{BOOK_BYLINE}</div>
          <div className="sp-book__actions">
            <button className="btn btn--primary btn--large" onClick={onOpen} data-track="Sir Talks a Lot: View the story">
              <PlayIcon /> View the story
            </button>
            <BuyBook book="sir-talks-a-lot" className="btn btn--large sp-book__buy" track="Sir Talks a Lot banner" />
          </div>
          <p className="sp-banner__note">Meet the knight, the dragon and the horse. Then try to cheer up the king.</p>
          <BuyNote book="sir-talks-a-lot" className="sp-banner__note" />
        </div>
      </div>
    </section>
  );
}
