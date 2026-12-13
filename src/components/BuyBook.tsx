import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BOOK_SALES, BOOK_SHELF, PDF_BUNDLE, moreSoon, waitingFor, type BookId } from "../data/books";
import { track } from "../lib/analytics";
import { FORMAT_NAME, addToBag, flyToBag, formatsFor, useBag, type Format } from "../lib/bag";

export { moreSoon, waitingFor };
import { openWaitlist } from "./Waitlist";

type Props = { book: BookId; className: string; track: string };

/**
 * A link to a Kit product. Kit's checkout opens as a pop-up over the page.
 * Kit's script only wires up links that exist when it runs, so it is loaded on
 * the tap, for the tapped link alone. If it cannot load, the link opens Kit's
 * product page.
 */
export function KitLink({ url, className, track, children }: { url: string; className?: string; track: string; children: ReactNode }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const a = e.currentTarget;
    if (a.hasAttribute("data-initialized")) return; // Kit is wired up and handles this tap itself.
    e.preventDefault();
    const fallback = () => window.location.assign(url);
    a.setAttribute("data-commerce", "");
    const s = document.createElement("script");
    s.src = `${new URL(url).origin}/commerce.js`;
    s.onload = () => (a.hasAttribute("data-initialized") ? a.click() : fallback());
    s.onerror = fallback;
    document.head.appendChild(s);
  };
  return (
    <a className={className} href={url} target="_blank" rel="noopener" onClick={onClick} data-track={track}>
      {children}
    </a>
  );
}

/**
 * The book's one sale button. A tap opens the formats (hardcover, paperback,
 * PDF); picking one drops the book in the bag. After the first pick the button
 * adds that same format in one tap, with "Other formats" under it. A format
 * that is not out yet offers the waitlist instead.
 */
export function BuyBook({ book, className, track: where }: Props) {
  const { items, pref } = useBag();
  const [menu, setMenu] = useState<{ left: number; top: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const formats = formatsFor(book);
  const mine = items.filter((i) => i.book === book);
  const quick = !mine.length ? formats.find((f) => f.format === pref && f.out) : undefined;
  const poster = BOOK_SHELF.find((b) => b.id === book)!.poster;

  // The formats hang under the button, kept inside the screen.
  const openMenu = () => {
    const r = button.current!.getBoundingClientRect();
    const width = 236;
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, r.left + r.width / 2 - width / 2));
    const height = formats.length * 52 + 16;
    const top = r.bottom + 8 + height > window.innerHeight ? Math.max(8, r.top - 8 - height) : r.bottom + 8;
    setMenu({ left, top });
  };
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    // A scroll puts the formats away once the button has really moved, not on a few stray pixels.
    const from = button.current?.getBoundingClientRect().top ?? 0;
    const moved = () => Math.abs((button.current?.getBoundingClientRect().top ?? 0) - from) > 24 && close();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    const away = (e: Event) => !(e.target as Element).closest(".bagpick, .bag-add") && close();
    window.addEventListener("scroll", moved, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("scroll", moved, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, [menu]);

  const add = (format: Format) => {
    setMenu(null);
    addToBag({ book, format });
    track("add_to_bag", { book, format, button_name: where });
    if (button.current) flyToBag(button.current, poster, book);
  };

  if (!formats.some((f) => f.out)) {
    return (
      <button className={className} onClick={() => openWaitlist(book)} data-track={`${where}: Join the waitlist`}>
        Join the waitlist
      </button>
    );
  }
  return (
    <span className={`bag-add${quick ? " bag-add--quick" : ""}`}>
      <button
        ref={button}
        className={className}
        aria-haspopup={quick ? undefined : "menu"}
        aria-expanded={quick ? undefined : Boolean(menu)}
        onClick={() => (quick ? add(quick.format) : menu ? setMenu(null) : openMenu())}
      >
        {mine.length ? "In your bag ✓" : quick ? `Add ${FORMAT_NAME[quick.format]} · ${quick.price}` : "Add to bag"}
      </button>
      {quick && (
        <button className="bag-add__other" onClick={() => (menu ? setMenu(null) : openMenu())} aria-haspopup="menu" aria-expanded={Boolean(menu)}>
          Other formats
        </button>
      )}
      {menu &&
        createPortal(
          <div className="bagpick" role="menu" aria-label="Choose a format" style={menu}>
            {formats.map((f) => {
              const have = mine.some((i) => i.format === f.format);
              return (
                <button
                  key={f.format}
                  role="menuitem"
                  disabled={have}
                  onClick={() => {
                    if (f.out) return add(f.format);
                    setMenu(null);
                    openWaitlist(book);
                  }}
                >
                  <b>{FORMAT_NAME[f.format]}</b>
                  <span>{have ? "In your bag" : f.out ? f.price : "Soon · email me"}</span>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </span>
  );
}

/** Said wherever a book is offered: the page plays, the book is a book. */
const FORMAT = "The book is a classic picture book to read together. The tapping and poking lives only on this page.";

/** The line under the buttons: what is out, what is coming, and that extra is welcome on the PDF. */
export function BuyNote({ book, className }: { book: BookId; className: string }) {
  const { price, buyUrl, paperbackUrl, paperbackPrice, hardcover, hardcoverPrice } = BOOK_SALES[book];
  if (hardcover && !buyUrl && !paperbackUrl) {
    return (
      <p className={className}>
        The hardcover is out now for {hardcoverPrice}, printed to order and shipped to your door.{" "}
        <b className="soon-tag">PDF and paperback coming soon</b> Join the waitlist for an email the day they go live.{" "}
        {FORMAT}
      </p>
    );
  }
  if (hardcover && buyUrl) {
    return (
      <p className={className}>
        The hardcover is {hardcoverPrice}, printed to order and shipped to your door.
        {paperbackUrl && ` The paperback is ${paperbackPrice} on Amazon.`} The full PDF is {price}, delivered by email
        {PDF_BUNDLE.url && (
          <>
            , or{" "}
            <KitLink url={PDF_BUNDLE.url} className="kit-inline" track="PDF bundle (book note)">
              all four PDFs for {PDF_BUNDLE.price}
            </KitLink>
          </>
        )}
        . Want to chip in more toward the next book? Add any amount at the PDF checkout.{" "}
        {!paperbackUrl && (
          <>
            <b className="soon-tag">Paperback coming soon</b> Pick it in the format list for an email the day it goes live.{" "}
          </>
        )}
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

/** True while a book has nothing for sale yet. */
export const comingSoon = (book: BookId) =>
  !BOOK_SALES[book].buyUrl && !BOOK_SALES[book].paperbackUrl && !BOOK_SALES[book].hardcover;
