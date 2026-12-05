import { useEffect, type RefObject } from "react";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Parallax for the banners inside a scrolling page: each .sp-banner gets --off,
 * its distance from the middle of the screen, and its layers move from that.
 * Pass a key that changes whenever the banners on the page change.
 */
export function useBannerParallax(scroller: RefObject<HTMLElement>, key: unknown = null) {
  useEffect(() => {
    const el = scroller.current;
    if (!el || reducedMotion()) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.querySelectorAll<HTMLElement>(".sp-banner").forEach((b) => {
          const r = b.getBoundingClientRect();
          const off = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
          b.style.setProperty("--off", off.toFixed(3));
        });
      });
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scroller, key]);
}

/** Tilts a banner's poster toward the mouse (--tx, --ty). */
export const tilt = {
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || reducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--tx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--ty", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  },
  onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--tx", "0");
    e.currentTarget.style.setProperty("--ty", "0");
  },
};
