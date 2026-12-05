import { BOOK_SALES, type BookId } from "../data/books";
import { openWaitlist } from "./Waitlist";

type Props = { book: BookId; className: string; track: string };

/**
 * The book's sale buttons: "Buy the PDF" and "Buy the paperback", each shown
 * once it has a link. Until the PDF is out, a button joins the book's waitlist
 * instead.
 */
export function BuyBook({ book, className, track }: Props) {
  const { price, buyUrl, paperbackUrl } = BOOK_SALES[book];
  return (
    <>
      {buyUrl ? (
        <a className={className} href={buyUrl} target="_blank" rel="noopener" data-track={`${track}: Buy the PDF`}>
          Buy the PDF · {price}
        </a>
      ) : (
        <button className={className} onClick={() => openWaitlist(book)} data-track={`${track}: Join the waitlist`}>
          Join the waitlist
        </button>
      )}
      {paperbackUrl && (
        <a className={className} href={paperbackUrl} target="_blank" rel="noopener" data-track={`${track}: Buy the paperback`}>
          Buy the paperback
        </a>
      )}
    </>
  );
}

/** Said wherever a book is offered: the page plays, the book is a book. */
const FORMAT = "The book is a classic picture book to read together. The tapping and poking lives only on this page.";

/** The line under the buttons: what is out, what is coming, and that extra is welcome on the PDF. */
export function BuyNote({ book, className }: { book: BookId; className: string }) {
  const { price, buyUrl, paperbackUrl } = BOOK_SALES[book];
  if (!buyUrl && !paperbackUrl) {
    return (
      <p className={className}>
        <b className="soon-tag">Coming soon</b> As a PDF and a paperback. Join the waitlist for an email the day the
        book goes live. {FORMAT}
      </p>
    );
  }
  if (!buyUrl) {
    return (
      <p className={className}>
        The paperback is out now on Amazon. <b className="soon-tag">PDF coming soon</b> Join the waitlist for an email
        the day it goes live. {FORMAT}
      </p>
    );
  }
  return (
    <p className={className}>
      {price} for the full PDF{paperbackUrl ? ", or get the paperback on Amazon" : ""}. Want to chip in more toward the
      next book? Add any amount at the PDF checkout. {FORMAT}
    </p>
  );
}

/** True while a book has nothing for sale yet. */
export const comingSoon = (book: BookId) => !BOOK_SALES[book].buyUrl && !BOOK_SALES[book].paperbackUrl;
