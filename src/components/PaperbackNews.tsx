import { useEffect, useState } from "react";
import { CloseIcon } from "./icons";
import { BOOK_SALES, BOOK_SHELF } from "../data/books";
import { track } from "../lib/analytics";
import { addToBag, dollars, openBag } from "../lib/bag";

/**
 * The "paperbacks are on Amazon" hello. Each visitor sees it once, on the
 * books pages, with no end date. To take it away, delete this file and its
 * line in App.tsx. The "seen it" note is kept
 * two ways, in storage and as a cookie, so it survives a browser clearing one.
 */
const SEEN = "tl-news-paperbacks-4";
const PICTURE = "/side/books/paperbacks-on-amazon.webp";
const CONFETTI = ["#e5533d", "#ffd45c", "#5b8f3a", "#6a4c9c", "#2f8f8a", "#f08a4b"];
const COUNT = ["", "", "both", "all three", "all four"];

/** True once shown, false if not yet, null when the browser keeps no notes (so it stays quiet). */
function seen(): boolean | null {
  try {
    return Boolean(localStorage.getItem(SEEN)) || document.cookie.split("; ").includes(`${SEEN}=1`);
  } catch {
    return null;
  }
}

function remember(): boolean {
  try {
    localStorage.setItem(SEEN, "1");
    document.cookie = `${SEEN}=1; max-age=31536000; path=/; SameSite=Lax`;
    return true;
  } catch {
    return false;
  }
}

export function PaperbackNews({ show, onBrowse }: { show: boolean; onBrowse: () => void }) {
  const [open, setOpen] = useState(false);
  const out = BOOK_SHELF.filter((b) => BOOK_SALES[b.id].paperbackUrl);

  useEffect(() => {
    if (!show || open) return;
    if (out.length < 2) return;
    if (seen() !== false) return;
    const timer = window.setTimeout(() => {
      if (seen() !== false || !remember()) return;
      setOpen(true);
      track("paperback_news_shown");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [show, open, out.length]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  if (!open) return null;
  const total = out.reduce((n, b) => n + dollars(BOOK_SALES[b.id].paperbackPrice), 0);
  const getAll = () => {
    out.forEach((b) => addToBag({ book: b.id, format: "paperback" }));
    setOpen(false);
    openBag();
  };
  const browse = () => {
    setOpen(false);
    onBrowse();
  };
  return (
    <div className="news" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="news__card news__card--picture" role="dialog" aria-modal="true" aria-labelledby="news-title">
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
        <img
          className="news__picture"
          src={PICTURE}
          alt="Now available in paperback on Amazon: Remya and The Curious Case of Peculiar Hair, Sir Talks a Lot, Fruit Bowl Picture Day, and The Gobbledygook Book."
          width={1280}
          height={640}
        />
        <h2 id="news-title" className="news__hidden">Now available in paperback on Amazon!</h2>
        <p className="news__body">Four picture books, ready for little hands and bedtime giggles.</p>
        <p className="news__fine">Amazon sells each book on its own page, so the bag gives one Amazon button per book.</p>
        <div className="news__actions">
          <button className="news__go" onClick={getAll} data-track="Paperback news: Get them all">
            Get {COUNT[out.length]} · ${total.toFixed(2)}
          </button>
          <button className="news__later" onClick={browse} data-track="Paperback news: Browse all books">
            Browse all books
          </button>
        </div>
      </div>
    </div>
  );
}
