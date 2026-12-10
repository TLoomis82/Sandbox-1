import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowIcon, CloseIcon, PlayIcon } from "./icons";
import { track } from "../lib/analytics";

/**
 * The UnWritten Path, as a teaser you press play on. Nothing scrolls: the
 * score is the clock. Every frame reads how far into the music we are and
 * lays out the stills, captions and crossfades for that moment, so pause,
 * replay and jumping along the rail all come from one number.
 */
type Shot = {
  /** File name in /side/path/, without the extension. */
  src: string;
  alt: string;
  speaker: string;
  lines: string[];
  /** Seconds on screen. */
  dur: number;
  /** Where to hold the frame when it has to be cropped, in percent from the left. */
  focus: number;
  /** The crop used on tall screens, as width over height. */
  ratio: number;
  /** Cut straight to the next shot, no dissolve. */
  cut?: boolean;
  /** Hold still: no slow push-in. */
  flat?: boolean;
  /** Seconds into the shot when the second line lands. Defaults to partway through. */
  delay?: number;
};

const DIR = "/side/path/";
const SCORE = DIR + "score.m4a";
/** Length of the score. The end card arrives before it and the music plays out under it. */
const LENGTH = 104.625;
/** Seconds each dissolve takes. */
const FADE = 1.15;

const SHOTS: Shot[] = [
  {
    src: "1",
    alt: "A trail of fallen dominoes stops just short of a single upright tile.",
    speaker: "Toby",
    lines: ["We lost just about everything.", "I kept saying, “At least we have each other.”"],
    dur: 6.8,
    focus: 53,
    ratio: 1.32,
  },
  {
    src: "2",
    alt: "Toby looks at Kate across the table. Water climbs one side of a glass between them.",
    speaker: "Toby",
    lines: ["That’s my wife, Kate.", "We’ve never been further apart."],
    dur: 5.3,
    focus: 50,
    ratio: 1.59,
  },
  {
    src: "3",
    alt: "Toby reaches toward Kate in the kitchen. He stops just short of her cheek.",
    speaker: "Toby",
    lines: ["Every time I reach for her,", "it’s like I’m pushing her away."],
    dur: 5.6,
    focus: 50,
    ratio: 1.63,
  },
  {
    src: "4",
    alt: "Kate pauses over the dishes and looks at the empty space beside her. A dish towel lies on the counter.",
    speaker: "Kate",
    lines: ["We don’t even sing anymore."],
    dur: 4.5,
    focus: 73,
    ratio: 1.5,
  },
  {
    src: "5",
    alt: "Kate lays her ringed hand against the door he closed.",
    speaker: "Kate",
    lines: ["I told my husband to leave.", "And then he’s gone an hour and I can’t breathe."],
    dur: 7.4,
    focus: 51,
    ratio: 1.34,
  },
  {
    src: "6",
    alt: "Toby rests his wedding hand on the pile of pale blue envelopes.",
    speaker: "Toby",
    lines: ["I’d lost my fourth job.", "We couldn’t even pay the gas bill."],
    dur: 5.6,
    focus: 43,
    ratio: 1.26,
  },
  {
    src: "7",
    alt: "The silver card lies on the pavement. A few steps away, Toby has stopped walking.",
    speaker: "Toby",
    lines: ["Three hundred thousand dollars to participate in an experiment?", "I figured it was a scam."],
    dur: 6.25,
    delay: 3.38,
    focus: 59,
    ratio: 1.51,
  },
  {
    src: "8",
    alt: "Toby has the card back in his hand. Behind him, a steel door stands ajar.",
    speaker: "Toby",
    lines: ["But God, I needed it to be real."],
    dur: 3.70833333,
    focus: 46,
    ratio: 1.18,
  },
  {
    src: "9",
    alt: "Toby stops, pen poised above the form.",
    speaker: "Toby",
    lines: ["Just once, I wanted to come home and say,", "“Kate, I took care of it.”"],
    dur: 5.54166667,
    delay: 2.96,
    focus: 34,
    ratio: 1.08,
  },
  {
    src: "bracelet",
    alt: "A slim bracelet on Toby’s wrist has two liquid chambers, one blood red and one clear.",
    speaker: "Trial application",
    lines: ["“Would anyone look for you?”", "No."],
    dur: 3.95833333,
    delay: 2.22,
    focus: 50,
    ratio: 1.1,
  },
  {
    src: "10",
    alt: "Toby closes his eyes beneath the fogged lid of a clear capsule.",
    speaker: "Dr. Murphy",
    lines: ["I need you to think of something that hurts.", "The thing you don’t think about."],
    dur: 6.8,
    focus: 57,
    ratio: 1.24,
  },
  {
    src: "11",
    alt: "Toby wakes in a hospital gown on the vast green lawn of Highland Park.",
    speaker: "",
    lines: [],
    dur: 3.3,
    focus: 50,
    ratio: 1.4,
  },
  {
    src: "12",
    alt: "From the doorway, Toby looks into the empty apartment. The kitchen has been stripped bare.",
    speaker: "Toby",
    lines: ["Kate! It’s only a start, but—"],
    dur: 4.6,
    focus: 49,
    ratio: 1.54,
  },
  {
    src: "13",
    alt: "Toby sits on the left side of the top step, his head in his hands. Gold light fills the landing.",
    speaker: "",
    lines: [],
    dur: 2.5,
    focus: 50,
    ratio: 1.67,
    cut: true,
    flat: true,
  },
  {
    src: "14",
    alt: "In the same place on the same step, Kate sits alone, head in her hands, in the grey light.",
    speaker: "",
    lines: [],
    dur: 2.25,
    focus: 50,
    ratio: 1.67,
    cut: true,
    flat: true,
  },
  {
    src: "15",
    alt: "Kate shifts over to the right. She rests her palm on the empty step beside her.",
    speaker: "Kate",
    lines: ["It wasn’t always like this."],
    dur: 4.2,
    focus: 50,
    ratio: 1.67,
    flat: true,
  },
  {
    src: "16",
    alt: "In a sunlit kitchen, Toby throws himself into a song. Kate laughs as she sings along.",
    speaker: "Toby",
    lines: ["Remember how we’d sing while we did the dishes?"],
    dur: 4.65,
    focus: 50,
    ratio: 1.61,
    cut: true,
  },
  {
    src: "17",
    alt: "Toby holds the receiver to his ear, a sunlit brick wall behind him.",
    speaker: "Toby, into a dead line",
    lines: ["I’d give anything to be back at that sink with you."],
    dur: 5.0,
    focus: 32,
    ratio: 1.11,
  },
  {
    src: "18",
    alt: "Alone on the sidewalk, Toby presses his hand to his chest and looks up.",
    speaker: "Toby",
    lines: ["I think I’m very far away."],
    dur: 4.7,
    focus: 22,
    ratio: 1.1,
  },
  {
    src: "19",
    alt: "On the other side of the glass, rain trails sideways toward Kate’s palm.",
    speaker: "Kate",
    lines: ["Then how can I feel you?"],
    dur: 6.0,
    focus: 67,
    ratio: 1.3,
  },
];

/** When each shot starts, in seconds, snapped to 24 frames a second like the cut it was scored to. STARTS[SHOTS.length] is the end card. */
const STARTS = SHOTS.reduce<number[]>((t, s) => [...t, t[t.length - 1] + Math.round(s.dur * 24) / 24], [0]);
const END = SHOTS.length;
const END_AT = STARTS[END];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Phase = "idle" | "playing" | "paused" | "ended";
type Props = { email: string; onClose: () => void };

export function UnwrittenPath({ email, onClose }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [muted, setMuted] = useState(false);
  const [silent, setSilent] = useState(false);

  // The clock. With sound it is the score's own position; if the browser will not play audio it is a stopwatch.
  const live = useRef({ phase: "idle" as Phase, silent: false, at: 0, since: 0, seen: new Set<number>() });
  const now = useCallback(() => {
    const c = live.current;
    if (c.silent) return c.phase === "playing" ? c.at + (performance.now() - c.since) / 1000 : c.at;
    return audio.current?.currentTime ?? 0;
  }, []);

  /** Lays out the whole frame for a moment in the score. */
  const draw = useCallback((t: number) => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const i = t >= END_AT ? END : Math.max(0, STARTS.findIndex((s) => s > t) - 1);
    const into = i === END ? 0 : t - STARTS[i];
    const dur = i === END ? 1 : STARTS[i + 1] - STARTS[i];
    // 0 until the dissolve starts, then up to 1 as the next shot takes over.
    const fade = i === END ? 0 : clamp01((into - (dur - FADE)) / FADE);
    const mix = i === END ? 0 : SHOTS[i].cut || still ? Number(fade > 0.5) : smooth(fade);
    const front = i + Number(mix >= 0.5);

    el.querySelectorAll<HTMLElement>(".up-shot").forEach((shot, k) => {
      const visible = k === i || (k === i + 1 && mix > 0);
      shot.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      shot.style.opacity = String(k === i ? 1 - mix : mix);
      shot.dataset.front = String(k === front);
      if (k === END) return;
      const own = k === i ? into : 0;
      // The second line lands partway through the shot, or on its own cue in the score.
      const beat = clamp01((own - (SHOTS[k].delay ?? SHOTS[k].dur * 0.41)) / 0.4);
      shot.style.setProperty("--beat", (k === i ? beat : 0).toFixed(3));
      if (!still && !SHOTS[k].flat) shot.style.setProperty("--push", (k === i ? into / dur : 0).toFixed(4));
    });

    if (fill.current) fill.current.style.transform = `scaleX(${clamp01(t / LENGTH)})`;
    if (time.current) time.current.textContent = `${clock(Math.min(t, LENGTH))} / ${clock(LENGTH)}`;

    const seen = live.current.seen;
    if (i < END && !seen.has(i)) {
      seen.add(i);
      track("story_progress", { scene_number: i + 1, scene_name: `The UnWritten Path: ${i + 1}` });
    }
  }, []);

  const set = useCallback((p: Phase) => {
    live.current.phase = p;
    setPhase(p);
  }, []);

  const pause = useCallback(() => {
    const c = live.current;
    if (c.phase !== "playing") return;
    if (c.silent) c.at = now();
    audio.current?.pause();
    set("paused");
  }, [now, set]);

  const play = useCallback(
    (from?: number) => {
      const c = live.current;
      const a = audio.current;
      const start = from ?? (c.phase === "ended" || c.phase === "idle" ? 0 : now());
      c.at = start;
      c.since = performance.now();
      set("playing");
      if (!a || c.silent) return;
      a.currentTime = start;
      // Browsers only allow sound that starts from a tap, which this is. If it is still refused, play the pictures without it.
      a.play().catch(() => {
        c.silent = true;
        c.since = performance.now();
        setSilent(true);
      });
    },
    [now, set],
  );

  const toggle = useCallback(() => (live.current.phase === "playing" ? pause() : play()), [pause, play]);

  /** Jump to a point on the rail. */
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = clamp01((e.clientX - r.left) / r.width) * LENGTH;
    const c = live.current;
    c.at = t;
    c.since = performance.now();
    if (audio.current && !c.silent) audio.current.currentTime = t;
    if (c.phase === "ended" || c.phase === "idle") play(t);
    else draw(t);
  };

  // The frame loop: runs while playing, and stops the film when the score is over.
  useEffect(() => {
    if (phase !== "playing") {
      draw(phase === "idle" ? 0 : phase === "ended" ? LENGTH : now());
      return;
    }
    let raf = 0;
    const tick = () => {
      const t = now();
      draw(t);
      if (t >= LENGTH || audio.current?.ended) {
        audio.current?.pause();
        live.current.at = LENGTH;
        set("ended");
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, draw, now, set]);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " " && !(e.target as HTMLElement).closest("button, a")) {
        e.preventDefault();
        toggle();
      }
    };
    const onHide = () => document.hidden && pause();
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [onClose, pause, toggle]);

  return (
    <div className="up" role="dialog" aria-label="The UnWritten Path" ref={root} tabIndex={-1} data-phase={phase}>
      <audio ref={audio} src={SCORE} preload="auto" playsInline muted={muted} />

      <div className="up__stage" onClick={() => phase !== "idle" && phase !== "ended" && toggle()}>
        {SHOTS.map((s, k) => (
          <section
            key={s.src}
            className="up-shot"
            style={{ "--focus": `${s.focus}%`, "--ratio": s.ratio } as React.CSSProperties}
            data-shot={k + 1}
          >
            <div className="up-still">
              <img src={`${DIR}${s.src}.webp`} alt={s.alt} width={1672} height={941} />
            </div>
            {s.lines.length > 0 && (
              <div className="up-cap">
                <div className="up-cap__who">{s.speaker}</div>
                <p>
                  {s.lines.map((l, n) => (
                    <span key={n}>{l}</span>
                  ))}
                </p>
              </div>
            )}
          </section>
        ))}

        <section className="up-shot up-end" onClick={(e) => e.stopPropagation()}>
          <img src="/side/unwritten-path-poster.webp" alt="Toby and Kate at a table, the water in the glass between them rising toward her." width={800} height={1200} />
          <div className="up-end__copy">
            <p className="up-end__over">A romantic sci-fi drama</p>
            <p className="up-end__tag">Love finds a way.</p>
            <h2>The UnWritten Path</h2>
            <p className="up-end__credit">
              Story by Tyler Grant Loomis
              <br />
              Written by Tyler Grant Loomis &amp; Jaclyn Whitt
            </p>
            <p className="up-end__logline">
              A couple, thrown apart by tragedy and failure, attempt to find their way back to one another after one of them enters into a strange experiment.
            </p>
            <p className="up-end__comps">
              <em>Eternal Sunshine of the Spotless Mind</em> meets <em>The Adjustment Bureau</em>.
            </p>
            <div className="up-end__actions">
              <a
                className="btn btn--large up-end__mail"
                href={`mailto:${email}?subject=${encodeURIComponent("The UnWritten Path")}&body=${encodeURIComponent(
                  "Hi Tyler,\n\nI just watched The UnWritten Path teaser and would like to know more about the script.\n\n",
                )}`}
                data-track="UnWritten Path: Want to know more about the script"
              >
                Want to know more about the script? <ArrowIcon />
              </a>
              <button className="btn btn--large up-end__again" onClick={() => play(0)} data-track="UnWritten Path: Replay">
                Replay the concept teaser
              </button>
            </div>
          </div>
        </section>
      </div>

      {phase === "idle" && (
        <div className="up__start">
          <p className="up-end__over">A romantic sci-fi drama</p>
          <h2>The UnWritten Path</h2>
          <button className="up__play" onClick={() => play(0)} aria-label="Watch the concept teaser" data-track="UnWritten Path: Play">
            <PlayIcon size={30} />
          </button>
          <p className="up__hint">Watch the concept teaser · 1:45 · Best with sound on</p>
        </div>
      )}

      <div className="up__top" aria-hidden>
        The UnWritten Path <i>Concept teaser</i>
      </div>
      <button className="icon-btn up__close" data-track="UnWritten Path: close" onClick={onClose} aria-label="Close The UnWritten Path">
        <CloseIcon />
      </button>

      {phase !== "idle" && (
        <nav className="up__bar" aria-label="Teaser controls">
          <button onClick={toggle} data-track="UnWritten Path: Play or pause">
            {phase === "playing" ? "Pause" : phase === "ended" ? "Replay" : "Play"}
          </button>
          <button
            className="up__mute"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={muted}
            aria-label={muted ? "Unmute music" : "Mute music"}
            data-track="UnWritten Path: Mute"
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
          Music is unavailable in this browser, so the teaser is playing without sound.
        </p>
      )}
    </div>
  );
}
