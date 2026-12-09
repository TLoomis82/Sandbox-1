import { useEffect, useRef } from "react";
import { PlayIcon } from "./icons";
import { reducedMotion, tilt } from "../lib/useBannerParallax";

type Props = { onOpen: () => void };

/**
 * Banner for The UnWritten Path: his warm side and her cool side, like the
 * poster, with the glass of water between them. Reach toward the glass and
 * the water leans away from you, the way Toby says it does with Kate.
 */
export function UnwrittenBanner({ onOpen }: Props) {
  const banner = useRef<HTMLElement>(null);
  const water = useRef<SVGPathElement>(null);
  const shine = useRef<SVGPathElement>(null);
  const aim = useRef(0.55);

  useEffect(() => {
    const el = banner.current;
    if (!el) return;
    let lean = 0.55;
    let speed = 0;
    let raf = 0;
    const frame = () => {
      // A soft spring, so the water overshoots and settles like water.
      speed = speed * 0.9 + (aim.current - lean) * 0.035;
      lean += speed;
      const l = 118 + lean * 34;
      const r = 118 - lean * 34;
      const top = `M34 ${l.toFixed(1)} C 70 ${(l + lean * 10).toFixed(1)}, 110 ${(r + lean * 10).toFixed(1)}, 146 ${r.toFixed(1)}`;
      water.current?.setAttribute("d", `${top} L146 196 Q146 206 136 206 L44 206 Q34 206 34 196 Z`);
      shine.current?.setAttribute("d", top);
      el.style.setProperty("--lean", lean.toFixed(3));
      raf = requestAnimationFrame(frame);
    };
    if (reducedMotion()) frame(), cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  /** The water leans away from wherever the pointer is, relative to the glass. */
  const reach = (e: React.PointerEvent<HTMLElement>) => {
    const glass = e.currentTarget.querySelector(".sp-path__glass")!.getBoundingClientRect();
    const dx = (e.clientX - (glass.left + glass.width / 2)) / (e.currentTarget.clientWidth / 2);
    aim.current = Math.max(-1, Math.min(1, dx * 1.6));
  };

  return (
    <section
      className="sp-banner sp-banner--path"
      ref={banner}
      onPointerMove={(e) => {
        tilt.onPointerMove(e);
        reach(e);
      }}
      onPointerDown={reach}
      onPointerLeave={(e) => {
        tilt.onPointerLeave(e);
        aim.current = 0.55;
      }}
    >
      <div className="sp-path__warm" aria-hidden />
      <div className="sp-path__cool" aria-hidden />

      <div className="sp-banner__inner">
        <button className="sp-poster" onClick={onOpen} aria-label="Watch The UnWritten Path concept teaser" data-track="UnWritten Path: poster">
          <img
            src="/side/unwritten-path-poster.webp"
            alt="The UnWritten Path poster: a man and a woman lean toward a glass of water on a table, the water tilted up toward her side. Love Finds A Way. Written by Tyler Grant Loomis and Jaclyn Whitt."
            width={800}
            height={1200}
            loading="lazy"
          />
        </button>
        <div className="sp-banner__text">
          <p className="sp-banner__kicker">Original screenplay · Romantic sci-fi drama</p>
          <h2>The UnWritten Path</h2>
          <p className="sp-path__tag">Love finds a way.</p>
          <p>
            A couple, thrown apart by tragedy and failure, attempt to find their way back to one another after one of them enters into a strange experiment.
          </p>
          <p className="sp-banner__comps">
            <em>Eternal Sunshine of the Spotless Mind</em> meets <em>The Adjustment Bureau</em>.
          </p>
          <p className="sp-path__by">
            Story by Tyler Grant Loomis
            <br />
            Written by Tyler Grant Loomis &amp; Jaclyn Whitt
          </p>
          <div className="sp-book__actions">
            <button className="btn btn--primary btn--large" onClick={onOpen} data-track="UnWritten Path: Play the teaser">
              <PlayIcon /> Watch the concept teaser · 1:45
            </button>
          </div>
          <p className="sp-banner__note">Best with sound on. Reach for the glass and see what the water does.</p>
        </div>

        <svg className="sp-path__glass" viewBox="0 0 180 220" aria-hidden>
          <defs>
            <linearGradient id="path-water" x1="0" x2="1">
              <stop offset="0" stopColor="#f4c98a" stopOpacity="0.5" />
              <stop offset="1" stopColor="#bcd3de" stopOpacity="0.5" />
            </linearGradient>
          </defs>
          <path ref={water} fill="url(#path-water)" />
          <path ref={shine} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2" strokeLinecap="round" />
          <path d="M28 14 L28 196 Q28 212 44 212 L136 212 Q152 212 152 196 L152 14" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 30 L40 150" stroke="rgba(255,255,255,0.28)" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="90" cy="14" rx="62" ry="6" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        </svg>
      </div>
    </section>
  );
}
