import { useEffect, useRef } from "react";
import { ArrowIcon, CloseIcon } from "./icons";
import { track } from "../lib/analytics";

/**
 * Man in Coma, told in scroll. Unlike The Story Maker, the stills are not
 * stacked and faded: each one is its own stretch of the page. A still scrolls
 * in, pins while its lines travel over it, then scrolls away, and it always
 * moves slower than the page so the lines and the next still slide past it.
 */
type Shot = {
  src: string;
  alt: string;
  lines: string[];
  /** The point the slow push-in aims at, in percent. */
  origin: [number, number];
  /**
   * Portrait phones see about a quarter of each wide frame. These are the
   * horizontal framings (object-position, in percent) to pan through over the shot.
   */
  focus: number[];
  /**
   * Stills that fade in over the first, in order, while the shot is pinned
   * (the hand opening, then the scar). from/to are points in the shot, 0 to 1.
   */
  reveals?: { src: string; from: number; to: number }[];
};

const DIR = "/side/coma/";

const SHOTS: Shot[] = [
  {
    src: "1-stage.webp",
    alt: "A dark-haired author in a wheelchair faces a packed auditorium, hands resting on the armrests, unsmiling.",
    lines: [
      "Another sold-out crowd for Pieter Zollinger. Two thousand readers rise to applaud him.",
      "Pieter waits for the applause to die. “The body,” he tells them, “is dead weight.”",
    ],
    origin: [28, 26],
    focus: [22, 24, 40],
  },
  {
    src: "2-gangway.webp",
    alt: "A crewman wheels Pieter up a lit gangway onto a yacht at dusk.",
    lines: ["That evening, he boards his yacht. Out on the water, nobody needs a word from him."],
    origin: [52, 30],
    focus: [50, 54],
  },
  {
    src: "3-blast.webp",
    alt: "Fire tears through the yacht. Pieter and his wheelchair are thrown through the air, apart.",
    lines: ["The explosion throws him clear of the deck."],
    origin: [60, 45],
    focus: [26, 80],
  },
  {
    src: "4-sinking.webp",
    alt: "Pieter sinks with his eyes closed as the burning hull breaks up above. His wheelchair drops into the dark below.",
    lines: ["Above him, the hull comes apart. The only place he ever felt at peace is about to bury him."],
    origin: [36, 40],
    focus: [30, 66],
  },
  {
    src: "5-coma.webp",
    alt: "Pieter lies unconscious in a hospital bed.",
    lines: ["He survives. Doctors place him in a coma."],
    origin: [50, 36],
    focus: [50, 52],
  },
  {
    src: "6-ward.webp",
    alt: "A doctor and two nurses watch over Pieter. By the door, his wife checks her watch, still in her coat.",
    lines: ["Seven days. Cassie keeps her coat on."],
    origin: [86, 40],
    focus: [8, 92],
  },
  {
    // One hand, three stills taken from the same spot: curled, open, then scarred.
    src: "7-fingers.webp",
    reveals: [
      { src: "8-palm.webp", from: 0.26, to: 0.48 },
      { src: "8-palm-gold.webp", from: 0.62, to: 0.9 },
    ],
    alt: "A hand on a blanket. The curled fingers slowly open, and a scar of textured gold surfaces across the palm.",
    lines: ["Under the blanket, a finger stirs.", "His palm opens. A gold scar surfaces in the skin."],
    origin: [50, 52],
    focus: [62, 54, 48],
  },
  {
    src: "9-eyes.webp",
    alt: "Pieter's eyes, open. A distant horizon catches in one of them.",
    lines: ["Pieter opens his eyes. He remembers seventy-seven years."],
    origin: [57, 36],
    focus: [44, 56],
  },
  {
    src: "10-standing.webp",
    alt: "Pieter pushes off the mattress, bare feet on the floor. A doctor and a nurse freeze. An empty wheelchair sits in the foreground.",
    lines: [
      "His bare feet find the floor. For the first time in twenty years, they take his weight.",
      "“Where’s the girl?!”",
    ],
    origin: [72, 56],
    focus: [80, 80, 76, 22],
  },
];

const LAST = SHOTS.length - 1;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
/** Walks evenly spaced stops: at(0) is the first, at(1) the last. */
const at = (stops: number[], t: number) => {
  const f = clamp01(t) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(f));
  return stops[i] + (stops[i + 1] - stops[i]) * smooth(f - i);
};

type Props = { email: string; onClose: () => void };

export function ManInComa({ email, onClose }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shots = Array.from(el.querySelectorAll<HTMLElement>(".mc-shot"));
    const parts = shots.map((s) => ({
      s,
      img: s.querySelector<HTMLElement>(".mc-still")!,
      reveals: Array.from(s.querySelectorAll<HTMLElement>(".mc-still--reveal")),
      shade: s.querySelector<HTMLElement>(".mc-shade"),
      caps: Array.from(s.querySelectorAll<HTMLElement>(".mc-cap > *")),
    }));
    const hint = el.querySelector<HTMLElement>(".mc-hint");
    const seen = new Set<number>();
    let raf = 0;

    const frame = () => {
      const H = el.clientHeight;
      const portrait = el.clientWidth < H;
      if (hint) hint.style.opacity = clamp01(1 - el.scrollTop / (H * 0.2)).toFixed(3);
      if (bar.current) bar.current.style.transform = `scaleX(${clamp01(el.scrollTop / (el.scrollHeight - H))})`;

      parts.forEach(({ s, img, reveals, shade, caps }, i) => {
        const r = s.getBoundingClientRect();
        if (r.bottom < -H * 0.2 || r.top > H * 1.2) return;
        if (r.top < H * 0.5 && !seen.has(i)) {
          seen.add(i);
          track("story_progress", { scene_number: i + 1, scene_name: `Man in Coma: ${SHOTS[i].src.replace(/^\d+-|\.webp$/g, "")}` });
        }
        // p: 0 as the still pins, 1 as it lets go. enter/exit: how far it still has to travel in or out.
        const p = clamp01(-r.top / Math.max(1, r.height - H));
        const enter = clamp01(r.top / H);
        const exit = clamp01((H - r.bottom) / H);
        if (!still) {
          // The still travels at 70% of the page's speed on the way in and out, and pushes in slowly while pinned.
          const y = (exit - enter) * 0.3 * H;
          const t = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${(1.03 + 0.09 * p + 0.03 * (1 - enter)).toFixed(4)})`;
          const pos = portrait ? `${at(SHOTS[i].focus, p).toFixed(2)}% 50%` : "";
          [img, ...reveals].forEach((n) => {
            n.style.transform = t;
            n.style.objectPosition = pos;
          });
        }
        reveals.forEach((n, k) => {
          const { from, to } = SHOTS[i].reveals![k];
          n.style.opacity = still ? "1" : smooth(clamp01((p - from) / (to - from))).toFixed(3);
        });
        if (shade && i === LAST) shade.style.opacity = (0.2 + 0.52 * smooth(clamp01((p - 0.62) / 0.3))).toFixed(3);
        // Lines fade as they near the top, so they never run under the header.
        caps.forEach((c) => {
          const cr = c.getBoundingClientRect();
          c.style.opacity = still ? "1" : clamp01((cr.top + cr.height / 2 - H * 0.1) / (H * 0.16)).toFixed(3);
        });
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };
    frame();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [onClose]);

  return (
    <div className="mc" role="dialog" aria-label="Man in Coma">
      <div className="mc__scroll" ref={scroller} tabIndex={-1}>
        {SHOTS.map((shot, i) => (
          <section
            key={shot.src}
            className="mc-shot"
            // One screen per line, plus a hold so the still stays put after its last line. The final shot ends on the title.
            style={{ height: `${(shot.lines.length + (i === LAST ? 1 : 0.7)) * 100}svh` }}
          >
            <div className="mc-stage">
              <img
                className="mc-still"
                src={DIR + shot.src}
                alt={shot.alt}
                width={1672}
                height={941}
                loading={i < 2 ? "eager" : "lazy"}
                style={{ transformOrigin: `${shot.origin[0]}% ${shot.origin[1]}%`, objectPosition: `${shot.focus[0]}% 50%` }}
              />
              {shot.reveals?.map((r) => (
                <img
                  key={r.src}
                  className="mc-still mc-still--reveal"
                  src={DIR + r.src}
                  alt=""
                  width={1672}
                  height={941}
                  loading="lazy"
                  style={{ transformOrigin: `${shot.origin[0]}% ${shot.origin[1]}%`, objectPosition: `${shot.focus[0]}% 50%` }}
                />
              ))}
              <div className="mc-shade" aria-hidden />
            </div>

            <div className="mc-lines">
              {shot.lines.map((line, n) => (
                <div className="mc-cap" key={n}>
                  <p>{line}</p>
                </div>
              ))}

              {i === 0 && (
                <div className="mc-hint" aria-hidden>
                  Scroll to continue
                  <span />
                </div>
              )}

              {i === LAST && (
                <div className="mc-cap mc-cap--end">
                  <div className="mc-end">
                    <p className="mc-end__kicker">A limited series by Tyler Grant Loomis</p>
                    <h2>Man in Coma</h2>
                    <p className="mc-end__tag">Seven days asleep. Seventy-seven years gone.</p>
                    <p className="mc-end__logline">
                      A bitter quadriplegic author wakes from a seven-day coma able to walk, fluent in languages he never
                      learned, and remembering a seventy-seven-year life no one else can see.
                    </p>
                    <div className="mc-end__actions">
                      <a
                        className="btn btn--large mc-end__mail"
                        href={`mailto:${email}?subject=${encodeURIComponent("Man in Coma")}&body=${encodeURIComponent(
                          "Hi Tyler,\n\nI just watched the Man in Coma teaser and would like to know more about the series.\n\n",
                        )}`}
                        data-track="Man in Coma: Want to know more about the series"
                      >
                        Want to know more about the series? <ArrowIcon />
                      </a>
                      <button className="btn btn--large mc-end__back" onClick={onClose} data-track="Man in Coma: Back to screenplays">
                        Back to screenplays
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      <div className="mc__top" aria-hidden>
        <span>Man in Coma</span>
        <i>Series teaser</i>
      </div>
      <div className="mc__bar" aria-hidden>
        <div ref={bar} />
      </div>
      <button className="icon-btn mc__close" data-track="Man in Coma: close" onClick={onClose} aria-label="Close Man in Coma">
        <CloseIcon />
      </button>
    </div>
  );
}
