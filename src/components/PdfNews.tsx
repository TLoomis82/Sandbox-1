import { useEffect, useState } from "react";
import { CloseIcon } from "./icons";
import { BOOK_SALES, BOOK_SHELF, PDF_BUNDLE } from "../data/books";
import { track } from "../lib/analytics";
import { addToBag, openBag } from "../lib/bag";

/**
 * The "PDFs are here" hello. Each visitor sees it once, on the books pages,
 * and it stops showing by itself after UNTIL. To take it away sooner, delete
 * this file and its line in App.tsx.
 */
const SEEN = "tl-news-pdfs";
const UNTIL = new Date("2026-12-20T00:00:00");
const CONFETTI = ["#e5533d", "#ffd45c", "#5b8f3a", "#6a4c9c", "#2f8f8a", "#f08a4b"];

export function PdfNews({ show }: { show: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!show || open) return;
    if (Date.now() > UNTIL.getTime() || !BOOK_SHELF.some((b) => BOOK_SALES[b.id].buyUrl)) return;
    try {
      if (localStorage.getItem(SEEN)) return;
    } catch {
      return; // No storage means no way to show it only once, so it stays quiet.
    }
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(SEEN, "1");
      } catch {
        return;
      }
      setOpen(true);
      track("pdf_news_shown");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [show, open]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  if (!open) return null;
  const getAll = () => {
    BOOK_SHELF.forEach((b) => BOOK_SALES[b.id].buyUrl && addToBag({ book: b.id, format: "pdf" }));
    setOpen(false);
    openBag();
  };
  return (
    <div className="news" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="news__card" role="dialog" aria-modal="true" aria-labelledby="news-title">
        <span className="news__confetti" aria-hidden>
          {Array.from({ length: 22 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  "--c": CONFETTI[i % CONFETTI.length],
                  "--x": `${4 + i * 4.3}%`,
                  "--t": `${2.2 + (i % 5) * 0.28}s`,
                  "--w": `${0.15 + ((i * 7) % 11) * 0.09}s`,
                  "--drift": `${((i % 3) - 1) * 26}px`,
                  "--spin": `${260 + i * 40}deg`,
                } as React.CSSProperties
              }
            />
          ))}
        </span>
        <button className="news__close" onClick={() => setOpen(false)} aria-label="Close">
          <CloseIcon size={14} />
        </button>
        <div className="news__covers" aria-hidden>
          {BOOK_SHELF.map((b, i) => (
            <img key={b.id} src={b.poster} alt="" width={b.width} height={b.height} style={{ "--n": i, "--drop": `${Math.abs(i - 1.5) * 9}px` } as React.CSSProperties} />
          ))}
        </div>
        <p className="news__kicker">Just in</p>
        <h2 id="news-title">Yay! PDFs are now available!</h2>
        <p className="news__body">No more excuses. Snuggle up and giggle today.</p>
        <p className="news__fine">
          Each picture book is {BOOK_SALES[BOOK_SHELF[0].id].price} as a PDF, delivered by email
          {PDF_BUNDLE.url ? `, or all four for ${PDF_BUNDLE.price}` : ""}.
        </p>
        <div className="news__actions">
          {PDF_BUNDLE.url && (
            <button className="news__go" onClick={getAll} data-track="PDF news: Get all four">
              Get all four · {PDF_BUNDLE.price}
            </button>
          )}
          <button className="news__later" onClick={() => setOpen(false)} data-track="PDF news: Show me the books">
            Show me the books
          </button>
        </div>
      </div>
    </div>
  );
}
