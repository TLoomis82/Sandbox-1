import { useEffect, useState } from "react";
import { CloseIcon } from "./icons";
import { KitLink } from "./BuyBook";
import { BOOK_SALES, BOOK_SHELF, PDF_BUNDLE, type BookId } from "../data/books";
import { track } from "../lib/analytics";
import { BAG_FED, BAG_OPEN, addToBag, bagLine, dollars, priceOf, removeFormat, removeFromBag, useBag, type BagItem } from "../lib/bag";

const shelf = (book: BookId) => BOOK_SHELF.find((b) => b.id === book)!;
const money = (n: number) => `$${n.toFixed(2)}`;

/**
 * A hardcover's checkout: Lulu's own page for that book, opened in a new tab.
 * Lulu's in-page pop-up showed the cart but its "Proceed" button did nothing
 * for visitors, so the bag does not use it. Lulu's page takes one book per
 * link, so each hardcover has its own button.
 */
const luluLink = (id: string) => `https://svc.lulu.com/?items=${id}`;

/** The bag has a little face. It smiles all the time and beams when a book lands in it. */
function BagIcon() {
  return (
    <svg viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17 18v-4a7 7 0 0 1 14 0v4" />
      <path d="M9 18h30l-2.4 20.2a4 4 0 0 1-4 3.8H15.4a4 4 0 0 1-4-3.8z" fill="currentColor" fillOpacity="0.14" />
      <g className="bag-face bag-face--calm" strokeWidth="2.2">
        <circle cx="19" cy="27" r="1.3" fill="currentColor" />
        <circle cx="29" cy="27" r="1.3" fill="currentColor" />
        <path d="M20 32.5q4 3 8 0" />
      </g>
      <g className="bag-face bag-face--happy" strokeWidth="2.2">
        <path d="M16.5 28q2.5-3.5 5 0" />
        <path d="M26.5 28q2.5-3.5 5 0" />
        <path d="M19.5 31.5q4.5 7 9 0z" fill="currentColor" />
      </g>
    </svg>
  );
}

function Line({ item }: { item: BagItem }) {
  const b = shelf(item.book);
  return (
    <div className="bag__line">
      <img src={b.poster} alt="" width={b.width} height={b.height} loading="lazy" />
      <span className="bag__title">{b.title}</span>
      <span className="bag__price">{priceOf(item)}</span>
      <button className="bag__remove" onClick={() => removeFromBag(item)} aria-label={`Remove ${b.title}`}>
        <CloseIcon size={11} />
      </button>
    </div>
  );
}

/** The bag button in the corner, and the panel it opens. Shown once the bag holds something. */
export function Bag() {
  const { items } = useBag();
  const [open, setOpen] = useState(false);
  const hard = items.filter((i) => i.format === "hardcover");
  const pdfs = items.filter((i) => i.format === "pdf");
  const paper = items.filter((i) => i.format === "paperback");
  const set = Boolean(PDF_BUNDLE.url) && pdfs.length === BOOK_SHELF.length;
  const hardTotal = hard.reduce((n, i) => n + dollars(priceOf(i)), 0);
  const pdfTotal = set ? dollars(PDF_BUNDLE.price) : pdfs.reduce((n, i) => n + dollars(priceOf(i)), 0);
  const total = hardTotal + pdfTotal + paper.reduce((n, i) => n + dollars(priceOf(i)), 0);
  const sellers = [hard.length, pdfs.length, paper.length].filter(Boolean).length;

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(BAG_OPEN, show);
    return () => window.removeEventListener(BAG_OPEN, show);
  }, []);
  useEffect(() => {
    if (!items.length) setOpen(false);
  }, [items.length]);
  // The bag says a little something each time a book lands in it.
  const [say, setSay] = useState("");
  const [happy, setHappy] = useState(0);
  useEffect(() => {
    let timer = 0;
    const fed = (e: Event) => {
      setSay(bagLine((e as CustomEvent<BookId>).detail));
      setHappy((n) => n + 1);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setSay(""), 2600);
    };
    window.addEventListener(BAG_FED, fed);
    return () => {
      window.removeEventListener(BAG_FED, fed);
      window.clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  // One offer at a time: the PDF set first, then the PDF of a hardcover in the bag.
  const lone = hard.find((h) => BOOK_SALES[h.book].buyUrl && !pdfs.some((p) => p.book === h.book));
  const addAllPdfs = () => BOOK_SHELF.forEach((b) => BOOK_SALES[b.id].buyUrl && addToBag({ book: b.id, format: "pdf" }));
  const missing = BOOK_SHELF.length - pdfs.length;
  const more = dollars(PDF_BUNDLE.price) - pdfTotal;
  // Kit sells one product per checkout and has no cart. So two or three PDFs would mean a checkout each:
  // the PDF section leads with the collection, which is one checkout for all four.
  const setOffer = Boolean(PDF_BUNDLE.url) && pdfs.length >= 2 && !set;
  const offer =
    lone && !setOffer ? (
      <div className="bag__offer">
        <p>
          Read <em>{shelf(lone.book).title}</em> tonight while the hardcover is printed and shipped.
        </p>
        <button onClick={() => addToBag({ book: lone.book, format: "pdf" })} data-track="Bag: Add the PDF">
          Add the PDF · {BOOK_SALES[lone.book].price}
        </button>
      </div>
    ) : null;

  return (
    <>
      <button
        id="bag-button"
        key={happy}
        className={`bag-button${say ? " is-happy" : ""}`}
        data-count={items.length}
        style={items.length ? undefined : { visibility: "hidden" }}
        onClick={() => setOpen(true)}
        aria-label={`Open your book bag, ${items.length} ${items.length === 1 ? "book" : "books"}`}
        data-track="Bag: open"
      >
        <span className="bag-button__covers" aria-hidden>
          {items.slice(0, 4).map((i, n) => (
            <img key={`${i.book}-${i.format}`} src={shelf(i.book).poster} alt="" style={{ "--n": n } as React.CSSProperties} />
          ))}
        </span>
        <BagIcon />
        <b>{items.length}</b>
      </button>

      <p className="bag-say" role="status" aria-live="polite">
        {say && !open && items.length > 0 && <span key={say}>{say}</span>}
      </p>

      {open && (
        <div className="bag" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="bag__panel" role="dialog" aria-modal="true" aria-label="Your book bag">
            <button className="bag__close" onClick={() => setOpen(false)} aria-label="Close">
              <CloseIcon size={14} />
            </button>
            <h2>Your book bag</h2>
            {sellers > 1 && <p className="bag__steps">Each kind of book has its own checkout, so this bag takes {sellers} short steps.</p>}

            {hard.length > 0 && (
              <section>
                <h3>Hardcovers</h3>
                <p className="bag__how">Printed to order and shipped to you. Shipping is added at checkout.</p>
                {hard.length > 1 && (
                  <p className="bag__notice">
                    <b>One hardcover per checkout for now.</b> Our printer's checkout can't take more than one book at a time at the
                    moment. We've reported it and hope to have it fixed soon. Until then, please buy each hardcover on its own. Sorry
                    for the inconvenience!
                  </p>
                )}
                <ul>
                  {hard.map((i) => (
                    <li key={i.book} className="bag__pdf">
                      <Line item={i} />
                      <a
                        className={`bag__pay${hard.length > 1 ? " bag__pay--small" : ""}`}
                        href={luluLink(BOOK_SALES[i.book].hardcover)}
                        target="_blank"
                        rel="noopener"
                        onClick={() => track("bag_checkout", { seller: "lulu", book: i.book, value: dollars(priceOf(i)) })}
                        data-track={`Bag: Buy the hardcover (${shelf(i.book).track})`}
                      >
                        {hard.length > 1 ? "Buy this hardcover" : "Check out the hardcover"} · {priceOf(i)}
                      </a>
                    </li>
                  ))}
                </ul>
                
                <p className="bag__gift">Sending a gift? Hardcovers can ship to any address.</p>
              </section>
            )}

            {pdfs.length > 0 && (
              <section>
                <h3>PDFs</h3>
                <p className="bag__how">Delivered by email. Add any amount at checkout toward the next book.</p>
                {set ? (
                  <>
                    <ul>
                      <li className="bag__line bag__line--set">
                        <span className="bag__fan" aria-hidden>
                          {BOOK_SHELF.map((b) => <img key={b.id} src={b.poster} alt="" loading="lazy" />)}
                        </span>
                        <span className="bag__title">
                          {PDF_BUNDLE.name}
                          <small>All four PDFs. {PDF_BUNDLE.saves} less than one by one.</small>
                        </span>
                        <span className="bag__price">{PDF_BUNDLE.price}</span>
                        <button className="bag__remove" onClick={() => removeFormat("pdf")} aria-label="Remove the PDFs">
                          <CloseIcon size={11} />
                        </button>
                      </li>
                    </ul>
                    <KitLink url={PDF_BUNDLE.url} className="bag__pay" track="Bag: Check out the PDF set">
                      Check out the set · {PDF_BUNDLE.price}
                    </KitLink>
                  </>
                ) : (
                  <>
                    {setOffer && (
                      <div className="bag__offer bag__offer--set">
                        <p>
                          <b>One checkout for all four.</b> These {pdfs.length} PDFs come to {money(pdfTotal)}, bought one at a time. All four
                          as {PDF_BUNDLE.name} are {PDF_BUNDLE.price}: {more < 1 ? `${Math.round(more * 100)} cents` : money(more)} more for{" "}
                          {missing === 1 ? "the fourth book" : `${missing} more books`}.
                        </p>
                        <button className="bag__pay" onClick={addAllPdfs} data-track="Bag: Get all four PDFs">
                          Get all four PDFs · {PDF_BUNDLE.price}
                        </button>
                      </div>
                    )}
                    <ul>
                      {pdfs.map((i) => (
                        <li key={i.book} className="bag__pdf">
                          <Line item={i} />
                          <KitLink
                            url={BOOK_SALES[i.book].buyUrl}
                            className={`bag__pay bag__pay--small${setOffer ? " bag__pay--ghost" : ""}`}
                            track={`Bag: Buy the PDF (${shelf(i.book).track})`}
                          >
                            {setOffer ? "Buy on its own" : "Buy this PDF"} · {priceOf(i)}
                          </KitLink>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}

            {paper.length > 0 && (
              <section>
                <h3>Paperbacks</h3>
                <p className="bag__how">Sold and shipped by Amazon.</p>
                <ul>
                  {paper.map((i) => (
                    <li key={i.book} className="bag__pdf">
                      <Line item={i} />
                      <a className="bag__pay bag__pay--small" href={BOOK_SALES[i.book].paperbackUrl} target="_blank" rel="noopener" data-track={`Bag: Amazon (${shelf(i.book).track})`}>
                        Buy on Amazon · {priceOf(i)}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {offer}
            <p className="bag__total">
              <span>Books in your bag</span>
              <b>{money(total)}</b>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
