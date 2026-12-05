import { useEffect, useRef } from "react";

/**
 * Shared behavior for the full-screen book teasers: Esc closes, the scroller
 * takes focus so arrow keys and space scroll it, and each page marks itself
 * with data-in the first time it scrolls into view (CSS animates from that).
 */
export function useBookOverlay(onClose: () => void) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);

    const pages = el.querySelectorAll<HTMLElement>("[data-page]");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          (en.target as HTMLElement).dataset.in = "true";
          io.unobserve(en.target);
        }),
      { root: el, threshold: 0.15 },
    );
    pages.forEach((p) => io.observe(p));

    return () => {
      window.removeEventListener("keydown", onKey);
      io.disconnect();
    };
  }, [onClose]);

  return scroller;
}

/** Pre-filled email asking about a book. */
export const bookMailto = (email: string, title: string) =>
  `mailto:${email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(
    `Hi Tyler,\n\nI'd like to know more about ${title}.\n\n`,
  )}`;
