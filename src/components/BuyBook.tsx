import { createElement, useEffect } from "react";
import { BOOK_SALES, type BookId } from "../data/books";
import { openWaitlist } from "./Waitlist";

type Props = { book: BookId; className: string; track: string };

const LULU_SCRIPT = "https://js.lulu.com/lulu-buy.js";

/** Lulu's own hardcover checkout button. Its script is added once, the first time a button shows. */
function Hardcover({ id, price, track }: { id: string; price: string; track: string }) {
  useEffect(() => {
    if (document.querySelector(`script[src="${LULU_SCRIPT}"]`)) return;
    const s = document.createElement("script");
    s.src = LULU_SCRIPT;
    s.defer = true;
    document.head.appendChild(s);
  }, []);
  return (
    <span className="hc-buy" data-track={`${track}: Buy the hardcover`}>
      {createElement("lulu-buy-button", { "buy-button-id": id, variant: "button-only" })}
      <span className="hc-buy__price">Hardcover · {price}</span>
    </span>
  );
}

/**
 * The book's sale buttons: the hardcover, "Buy the PDF" and "Buy the
 * paperback", each shown once it is set. Until the PDF is out, a button joins
 * the book's waitlist instead.
 */
export function BuyBook({ book, className, track }: Props) {
  const { price, buyUrl, paperbackUrl, hardcover, hardcoverPrice } = BOOK_SALES[book];
  return (
    <>
      {hardcover && <Hardcover id={hardcover} price={hardcoverPrice} track={track} />}
      {buyUrl ? (
        <a className={className} href={buyUrl} target="_blank" rel="noopener" data-track={`${track}: Buy the PDF`}>
          Buy the PDF · {price}
        </a>
      ) : (
        <button className={className} onClick={() => openWaitlist(book)} data-track={`${track}: Join the waitlist`}>
          {hardcover ? "PDF and paperback waitlist" : "Join the waitlist"}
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
  const { price, buyUrl, paperbackUrl, hardcover, hardcoverPrice } = BOOK_SALES[book];
  if (hardcover && !buyUrl && !paperbackUrl) {
    return (
      <p className={className}>
        The hardcover is out now for {hardcoverPrice}, printed to order and shipped to your door.{" "}
        <b className="soon-tag">PDF and paperback coming soon</b> Join the waitlist for an email the day they go live.{" "}
        {FORMAT}
      </p>
    );
  }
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

/** True while a book is out in hardcover only, with the PDF and paperback still to come. */
export const moreSoon = (book: BookId) =>
  Boolean(BOOK_SALES[book].hardcover) && !BOOK_SALES[book].buyUrl && !BOOK_SALES[book].paperbackUrl;

/** True while a book has nothing for sale yet. */
export const comingSoon = (book: BookId) =>
  !BOOK_SALES[book].buyUrl && !BOOK_SALES[book].paperbackUrl && !BOOK_SALES[book].hardcover;
