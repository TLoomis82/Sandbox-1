import { useEffect, useRef } from "react";
import { ArrowIcon, CloseIcon, PlayIcon } from "./icons";
import { useComaTrailer } from "./ComaTrailer";
import { track } from "../lib/analytics";

/**
 * Man in Coma: a trailer to watch, and the same story told in scroll. Unlike
 * The Story Maker, the stills are not stacked and faded: each one is its own stretch of the page. A still scrolls
 * in, pins while its lines travel over it, then scrolls away, and it always
 * moves slower than the page so the lines and the next still slide past it.
 */
type Line = { text: string; who?: string };
type Shot = {
  src: string;
  alt: string;
  /** Lines that travel over the still. A shot with none is a silent beat and passes quicker. */
  lines: Line[];
  /** Where the frame is held when it has to be cropped, in percent from the left. The slow push-in aims here too. */
  x: number;
  /** A second still that fades in over the first while the shot is pinned (the fist opening on the scar). */
  reveal?: { src: string; from: number; to: number };
};

const DIR = "/side/coma/";

const SHOTS: Shot[] = [
  {
    src: "stage",
    alt: "Pieter faces a packed auditorium from his wheelchair, unsmiling.",
    lines: [
      { who: "Pieter Zollinger / Author", text: "“Twenty years ago I lost the use of everything below my neck.”" },
      { text: "“Since then my net worth has tripled.”" },
    ],
    x: 26,
  },
  {
    src: "boat",
    alt: "An aide wheels Pieter up the gangway onto his yacht.",
    lines: [{ text: "“Get the boat ready. I’m going under.”" }],
    x: 53,
  },
  {
    src: "lift",
    alt: "At the stern, a lift lowers Pieter into the sea.",
    lines: [{ text: "“It’s so quiet down there, Marco. Nobody wants anything.”" }],
    x: 52,
  },
  {
    src: "peace",
    alt: "Pieter closes his eyes in the sunlight beneath the waves.",
    lines: [{ text: "“Water. It keeps us alive.”" }],
    x: 62,
  },
  { src: "blast", alt: "The yacht’s wheelhouse explodes.", lines: [], x: 40 },
  {
    src: "sinking",
    alt: "Pieter sinks beneath the burning hull. His empty wheelchair drops away.",
    lines: [{ text: "“And takes life away. No other thing is more feared and more craved than water.”" }],
    x: 43,
  },
  {
    src: "coma",
    alt: "Pieter lies unconscious in a hospital bed.",
    lines: [{ who: "Medically induced coma", text: "“This wing runs a seven-day protocol.”" }],
    x: 50,
  },
  {
    src: "cassie",
    alt: "Cassie studies him from the doorway.",
    lines: [{ who: "Cassie / His wife", text: "“I have washed that hand every day since I was twenty-two.”" }],
    x: 68,
  },
  {
    // The same hand from the same spot: curled over the scar, then open on it.
    src: "fist",
    reveal: { src: "scar", from: 0.34, to: 0.6 },
    alt: "A gold scar runs out from beneath Pieter’s curled fingers. The hand opens: the scar is long, raised and fully healed.",
    lines: [{ text: "Six days ago, there was no scar." }, { text: "The scar is years old." }],
    x: 48,
  },
  {
    src: "eyes",
    alt: "Pieter opens his eyes, already searching.",
    lines: [{ who: "Nurse / Day seven", text: "“He’s asking where she is.”" }],
    x: 50,
  },
  {
    src: "here",
    alt: "Cassie bends closer, believing he means her.",
    lines: [{ who: "Cassie", text: "“I’m here. Pieter. I’m right here.”" }],
    x: 50,
  },
  { src: "elbow", alt: "Pieter braces his elbow against the mattress and lifts his shoulders off the pillow.", lines: [], x: 44 },
  { src: "breath", alt: "Cassie meets Pieter’s eyes as he sits up. Her breath catches and tears gather along her lower eyelids.", lines: [], x: 48 },
  { src: "rise", alt: "As Pieter starts to get out of bed, Cassie gasps and covers her mouth.", lines: [], x: 63 },
  { src: "stride", alt: "Pieter takes his first unaided step in twenty years beside the empty wheelchair.", lines: [], x: 53 },
  {
    src: "question",
    alt: "Pieter searches the room for someone.",
    lines: [{ text: "“Where’s the girl?”" }],
    x: 43,
  },
];

/** How many screens tall a shot is: one per line plus a hold. Silent beats are short; the last shot ends on the title. */
const screens = (shot: Shot, last: boolean) => (shot.lines.length ? shot.lines.length + (last ? 1 : 0.7) : 1.3);

const LAST = SHOTS.length - 1;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
type Props = { email: string; onClose: () => void };

export function ManInComa({ email, onClose }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const trailer = useComaTrailer("story");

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
          track("story_progress", { scene_number: i + 1, scene_name: `Man in Coma: ${SHOTS[i].src}` });
        }
        // p: 0 as the still pins, 1 as it lets go. enter/exit: how far it still has to travel in or out.
        const p = clamp01(-r.top / Math.max(1, r.height - H));
        const enter = clamp01(r.top / H);
        const exit = clamp01((H - r.bottom) / H);
        if (!still) {
          // The still travels at 70% of the page's speed on the way in and out, and pushes in slowly while pinned.
          const y = (exit - enter) * 0.3 * H;
          const t = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${(1.03 + 0.09 * p + 0.03 * (1 - enter)).toFixed(4)})`;
          const pos = portrait ? `${SHOTS[i].x}% 50%` : "";
          [img, ...reveals].forEach((n) => {
            n.style.transform = t;
            n.style.objectPosition = pos;
          });
        }
        reveals.forEach((n) => {
          const { from, to } = SHOTS[i].reveal!;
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
        <section className="mc-hero">
          <img src={`${DIR}peace.webp`} alt="Pieter floating in shafts of light beneath the surface." width={1672} height={941} />
          <div className="mc-hero__copy">
            <p className="mc-end__kicker">A mystery series</p>
            <h2>Man in Coma</h2>
            <p className="mc-hero__tag">How long was he really gone?</p>
            <div className="mc-end__actions">
              <button className="btn btn--large mc-end__mail" onClick={trailer.watch} data-track="Man in Coma: Watch the concept teaser (story top)">
                <PlayIcon /> Watch the concept teaser · 1:28
              </button>
            </div>
            <p className="mc-hero__by">Written by Tyler Grant Loomis</p>
          </div>
          <div className="mc-hint" aria-hidden>
            Scroll to enter the story
            <span />
          </div>
        </section>

        {SHOTS.map((shot, i) => (
          <section key={shot.src} className="mc-shot" style={{ height: `${screens(shot, i === LAST) * 100}svh` }}>
            <div className="mc-stage">
              <img
                className="mc-still"
                src={`${DIR}${shot.src}.webp`}
                alt={shot.alt}
                width={1672}
                height={941}
                loading={i < 2 ? "eager" : "lazy"}
                style={{ transformOrigin: `${shot.x}% 40%`, objectPosition: `${shot.x}% 50%` }}
              />
              {shot.reveal && (
                <img
                  className="mc-still mc-still--reveal"
                  src={`${DIR}${shot.reveal.src}.webp`}
                  alt=""
                  width={1672}
                  height={941}
                  loading="lazy"
                  style={{ transformOrigin: `${shot.x}% 40%`, objectPosition: `${shot.x}% 50%` }}
                />
              )}
              <div className="mc-shade" aria-hidden />
            </div>

            <div className="mc-lines">
              {shot.lines.map((line, n) => (
                <div className="mc-cap" key={n}>
                  <div>
                    {line.who && <small>{line.who}</small>}
                    <p>{line.text}</p>
                  </div>
                </div>
              ))}

              {i === LAST && (
                <div className="mc-cap mc-cap--end">
                  <div className="mc-end">
                    <p className="mc-end__kicker">Pilot / The Right Pen</p>
                    <h2>Man in Coma</h2>
                    <p className="mc-end__logline">
                      A bitter quadriplegic author slips into a coma for seven days. He wakes up walking, fluent in
                      languages he never learned, and remembering every one of the seventy-seven years he lived while
                      he was gone.
                    </p>
                    <p className="mc-end__credit">Written by Tyler Grant Loomis</p>
                    <div className="mc-end__actions">
                      <button className="btn btn--large mc-end__mail" onClick={trailer.watch} data-track="Man in Coma: Watch the concept teaser (story end)">
                        <PlayIcon /> Watch the concept teaser
                      </button>
                      <a
                        className="btn btn--large mc-end__back"
                        href={`mailto:${email}?subject=${encodeURIComponent("Man in Coma")}&body=${encodeURIComponent(
                          "Hi Tyler,\n\nI just went through the Man in Coma teaser and would like to know more about the series.\n\n",
                        )}`}
                        data-track="Man in Coma: Want to know more about the series"
                      >
                        Want to know more? <ArrowIcon />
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
      {trailer.dialog}
    </div>
  );
}
