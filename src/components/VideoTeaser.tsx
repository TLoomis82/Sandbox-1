import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "../lib/analytics";
import { ArrowIcon, CloseIcon, PlayIcon } from "./icons";

/**
 * A concept teaser that was cut as a film, in the same player as The UnWritten
 * Path: one big play button, a rail to scrub, and an end card with the logline.
 * The picture, the words on it and the music all live in one video file.
 */
export type Film = {
  title: string;
  kicker: string;
  tag?: string;
  credit: string;
  logline: string;
  comps?: React.ReactNode;
  /** The video, and the frame shown before it plays. */
  src: string;
  still: string;
  /** Poster art for the end card. */
  poster: string;
  posterAlt: string;
  /** Running time in seconds. */
  length: number;
  /** What a reader is asking about: "the script" or "the series". */
  ask: string;
};

export const STORY_MAKER: Film = {
  title: "The Story Maker",
  kicker: "An original screenplay",
  credit: "Written by Tyler Grant Loomis",
  logline:
    "An imaginative young boy, reeling from the loss of his father, finds solace in a giant wolf that stalks the woods beside his home.",
  comps: (
    <>
      <em>Pete's Dragon</em> meets <em>Bridge to Terabithia</em>.
    </>
  ),
  src: "/side/story/story-maker-teaser.mp4",
  still: "/side/story/teaser-poster.webp",
  poster: "/side/story-maker-poster.webp",
  posterAlt: "The Story Maker poster: a boy facing a giant wolf made of trees.",
  length: 98,
  ask: "the script",
};

export const MAN_IN_COMA: Film = {
  title: "Man in Coma",
  kicker: "A mystery series",
  tag: "How long was he really gone?",
  credit: "Written by Tyler Grant Loomis",
  logline:
    "After a devastating yacht explosion, a bitter, quadriplegic bestselling author awakens from a seven-day coma with the ability to walk, a mysterious golden scar, and memories of a life he couldn’t possibly have lived.",
  comps: (
    <>
      <em>Unbreakable</em> meets <em>The OA</em>.
    </>
  ),
  src: "/side/coma/man-in-coma-teaser.mp4",
  still: "/side/coma/peace.webp",
  poster: "/side/man-in-coma-poster.webp",
  posterAlt: "Man in Coma poster: a man sinking underwater with his eyes closed.",
  length: 88,
  ask: "the series",
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Phase = "idle" | "playing" | "paused" | "ended";
type Props = { film: Film; email: string; onClose: () => void };

export function VideoTeaser({ film, email, onClose }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [muted, setMuted] = useState(false);
  const [silent, setSilent] = useState(false);
  // "loading" until the first frame is on screen; "failed" if the file never arrives.
  const [feed, setFeed] = useState<"loading" | "ready" | "failed">("loading");
  const live = useRef<Phase>("idle");
  const { title, length } = film;

  const set = useCallback((p: Phase) => {
    live.current = p;
    setPhase(p);
  }, []);

  const draw = useCallback(
    (t: number) => {
      if (fill.current) fill.current.style.transform = `scaleX(${clamp01(t / length)})`;
      if (time.current) time.current.textContent = `${clock(Math.min(t, length))} / ${clock(length)}`;
    },
    [length],
  );

  const pause = useCallback(() => {
    if (live.current !== "playing") return;
    video.current?.pause();
    set("paused");
  }, [set]);

  const play = useCallback(
    (from?: number) => {
      const v = video.current;
      if (!v) return;
      if (from !== undefined || live.current === "ended") v.currentTime = from ?? 0;
      if (live.current === "idle" || live.current === "ended") track("trailer_play", { title });
      if (v.error) {
        // A failed load stays failed until the file is asked for again.
        setFeed("loading");
        v.load();
      }
      set("playing");
      // Browsers only allow sound that starts from a tap, which this is. If it is still refused, play it muted.
      v.play().catch(() => {
        v.muted = true;
        setSilent(true);
        v.play().catch(() => set("paused"));
      });
    },
    [set, title],
  );

  const toggle = useCallback(() => (live.current === "playing" ? pause() : play()), [pause, play]);

  /** Jump to a point on the rail. */
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = clamp01((e.clientX - r.left) / r.width) * length;
    if (live.current === "ended" || live.current === "idle") play(t);
    else if (video.current) {
      video.current.currentTime = t;
      draw(t);
    }
  };

  // The rail follows the film while it plays.
  useEffect(() => {
    if (phase !== "playing") {
      draw(phase === "idle" ? 0 : phase === "ended" ? length : (video.current?.currentTime ?? 0));
      return;
    }
    let raf = 0;
    const tick = () => {
      draw(video.current?.currentTime ?? 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, draw, length]);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " " && !(e.target as HTMLElement).closest("button, a")) {
        e.preventDefault();
        if (live.current !== "idle") toggle();
        else play(0);
      }
    };
    const onHide = () => document.hidden && pause();
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [onClose, pause, play, toggle]);

  const ended = phase === "ended";
  const runtime = clock(length);

  return (
    <div className="up up--film" role="dialog" aria-label={title} ref={root} tabIndex={-1} data-phase={phase}>
      <div className="up__stage" onClick={() => phase !== "idle" && !ended && toggle()}>
        <video
          ref={video}
          className="up-film"
          src={film.src}
          poster={film.still}
          playsInline
          preload="auto"
          muted={muted || silent}
          aria-label={`${title} concept teaser`}
          onPlaying={() => setFeed("ready")}
          onError={() => {
            setFeed("failed");
            track("trailer_error", { title, code: video.current?.error?.code ?? 0 });
            if (live.current === "playing") set("paused");
          }}
          onEnded={() => {
            set("ended");
            track("trailer_complete", { title });
          }}
        />

        {/* The still holds the screen until the film itself is showing. */}
        {feed !== "ready" && <img className="up-film up-film--still" src={film.still} alt="" aria-hidden />}
        {phase !== "idle" && feed === "loading" && (
          <p className="up-film__wait" role="status">
            Loading the teaser
          </p>
        )}
        {feed === "failed" && (
          <div className="up-film__wait up-film__wait--failed" role="alert" onClick={(e) => e.stopPropagation()}>
            <p>The teaser did not load.</p>
            <button className="btn btn--large up-end__again" onClick={() => play(0)} data-track={`${title}: Try again`}>
              Try again
            </button>
          </div>
        )}

        <section
          className="up-shot up-end"
          style={{ visibility: ended ? "visible" : "hidden", opacity: ended ? 1 : 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <img src={film.poster} alt={film.posterAlt} width={800} height={1200} />
          <div className="up-end__copy">
            <p className="up-end__over">{film.kicker}</p>
            {film.tag && <p className="up-end__tag">{film.tag}</p>}
            <h2>{title}</h2>
            <p className="up-end__credit">{film.credit}</p>
            <p className="up-end__logline">{film.logline}</p>
            {film.comps && <p className="up-end__comps">{film.comps}</p>}
            <div className="up-end__actions">
              <a
                className="btn btn--large up-end__mail"
                href={`mailto:${email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(
                  `Hi Tyler,\n\nI just watched the ${title} concept teaser and would like to know more about ${film.ask}.\n\n`,
                )}`}
                data-track={`${title}: Want to know more about ${film.ask}`}
              >
                Want to know more about {film.ask}? <ArrowIcon />
              </a>
              <button className="btn btn--large up-end__again" onClick={() => play(0)} data-track={`${title}: Replay`}>
                Replay the concept teaser
              </button>
            </div>
          </div>
        </section>
      </div>

      {phase === "idle" && (
        <div className="up__start">
          <p className="up-end__over">{film.kicker}</p>
          <h2>{title}</h2>
          <button className="up__play" onClick={() => play(0)} aria-label="Watch the concept teaser" data-track={`${title}: Play`}>
            <PlayIcon size={30} />
          </button>
          <p className="up__hint">Watch the concept teaser · {runtime} · Best with sound on</p>
        </div>
      )}

      <div className="up__top" aria-hidden>
        {title} <i>Concept teaser</i>
      </div>
      <button className="icon-btn up__close" data-track={`${title}: close`} onClick={onClose} aria-label={`Close ${title}`}>
        <CloseIcon />
      </button>

      {phase !== "idle" && (
        <nav className="up__bar" aria-label="Teaser controls">
          <button onClick={toggle} data-track={`${title}: Play or pause`}>
            {phase === "playing" ? "Pause" : ended ? "Replay" : "Play"}
          </button>
          <button
            className="up__mute"
            onClick={() => {
              setSilent(false);
              setMuted((m) => (silent ? false : !m));
            }}
            aria-pressed={muted || silent}
            aria-label={muted || silent ? "Turn sound on" : "Turn sound off"}
            data-track={`${title}: Mute`}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 9h4l5-4v14l-5-4H3Z" />
              {muted || silent ? <path d="m16 9 6 6m0-6-6 6" /> : <path d="M15.5 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />}
            </svg>
          </button>
          <div className="up__rail" onPointerDown={seek} role="presentation">
            <div ref={fill} />
          </div>
          <span className="up__time" ref={time} />
        </nav>
      )}
      {silent && phase === "playing" && (
        <p className="up__notice" role="status">
          Sound is off. Tap the speaker to turn it on.
        </p>
      )}
    </div>
  );
}
