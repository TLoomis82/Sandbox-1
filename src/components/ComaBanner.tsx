import { useRef, useState } from "react";
import { PlayIcon } from "./icons";
import { reducedMotion, tilt } from "../lib/useBannerParallax";
import { useComaTrailer } from "./ComaTrailer";

type Props = { onOpen: () => void };

const DAYS = [1, 2, 3, 4, 5, 6, 7];
/** What Cassie would find on his palm each day. The teaser only says there was none at first, and that by day six it was years old. */
const SCAR = ["No scar.", "A mark in the palm.", "The mark is longer.", "It is healing already.", "It has healed.", "The scar is years old.", "The scar is years old."];

/**
 * Banner for Man in Coma: underwater, like the poster. Air trails the pointer
 * and bursts up from a tap, and the week in the hospital bed can be scrubbed:
 * the scar draws itself across his palm, and the water gets darker each day.
 */
export function ComaBanner({ onOpen }: Props) {
  const air = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const [day, setDay] = useState(1);
  const trailer = useComaTrailer("banner");

  const bubble = (x: number, y: number, n: number) => {
    const box = air.current;
    if (!box || reducedMotion()) return;
    for (let i = 0; i < n && box.childElementCount < 60; i++) {
      const b = document.createElement("span");
      const size = 4 + Math.random() * (n > 1 ? 16 : 9);
      b.style.cssText = `left:${x + (Math.random() - 0.5) * (n > 1 ? 70 : 14)}px;top:${y + (Math.random() - 0.5) * (n > 1 ? 30 : 8)}px;width:${size}px;height:${size}px;--drift:${((Math.random() - 0.5) * 80).toFixed(0)}px;--rise:${(1.6 + Math.random() * 1.8).toFixed(2)}s`;
      b.addEventListener("animationend", () => b.remove());
      box.appendChild(b);
    }
  };
  const at = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <section
      className="sp-banner sp-banner--coma"
      style={{ "--deep": (day - 1) / 6 } as React.CSSProperties}
      data-day={day}
      onPointerMove={(e) => {
        tilt.onPointerMove(e);
        if (e.pointerType !== "mouse" || e.timeStamp - last.current < 70) return;
        last.current = e.timeStamp;
        bubble(...at(e), 1);
      }}
      onPointerLeave={tilt.onPointerLeave}
      onPointerDown={(e) => bubble(...at(e), 9)}
    >
      <div className="sp-banner__bg" style={{ backgroundImage: "url(/side/man-in-coma-poster.jpg)" }} aria-hidden />
      <div className="sp-coma__rays" aria-hidden />
      <div className="sp-coma__depth" aria-hidden />
      <div className="sp-coma__air" aria-hidden>
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 37 + 5) % 96}%`,
              width: 5 + ((i * 7) % 11),
              animationDuration: `${7 + ((i * 3) % 7)}s`,
              animationDelay: `${i * -1.3}s`,
            }}
          />
        ))}
      </div>
      <div className="sp-coma__air sp-coma__air--live" ref={air} aria-hidden />

      <div className="sp-banner__inner">
        <button className="sp-poster sp-coma__poster" onClick={onOpen} aria-label="Open Man in Coma" data-track="Man in Coma: poster">
          <img
            src="/side/man-in-coma-poster.jpg"
            alt="Man in Coma poster: a man in a dark suit floats underwater beneath a hospital ceiling, a wheelchair sinking below. Seven days asleep. Seventy-seven years gone. Written by Tyler Grant Loomis."
            width={800}
            height={1200}
            loading="lazy"
          />
        </button>
        <div className="sp-banner__text">
          <p className="sp-banner__kicker">A mystery series · TV miniseries</p>
          <h2>Man in Coma</h2>
          <p className="sp-coma__tag">How long was he really gone?</p>
          <p>
            A bitter quadriplegic author slips into a coma for seven days. He wakes up walking, fluent in languages he
            never learned, and remembering every one of the seventy-seven years he lived while he was gone.
          </p>

          <div className="sp-coma__week" onPointerDown={(e) => e.stopPropagation()}>
            <svg className="sp-coma__scar" viewBox="0 0 300 22" aria-hidden>
              <path d="M4 17 C 70 15, 110 12, 150 9 S 250 4, 296 3" pathLength={100} />
            </svg>
            <p className="sp-coma__count" aria-live="polite">
              <b>Day {day} in a hospital bed.</b> <span key={day}>{SCAR[day - 1]}</span>
            </p>
            <div className="sp-coma__days" role="group" aria-label="Days asleep">
              {DAYS.map((d) => (
                <button
                  key={d}
                  aria-label={`Day ${d}`}
                  aria-pressed={d === day}
                  data-on={d <= day}
                  onClick={() => setDay(d)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setDay(d)}
                  data-track={`Man in Coma: day ${d}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="sp-book__actions" onPointerDown={(e) => e.stopPropagation()}>
            <button className="btn btn--primary btn--large" onClick={trailer.watch} data-track="Man in Coma: Watch the concept teaser">
              <PlayIcon /> Watch the concept teaser · 1:28
            </button>
            <button className="btn btn--large sp-coma__enter" onClick={onOpen} data-track="Man in Coma: Enter the story">
              Enter the story
            </button>
          </div>
          <p className="sp-banner__note">Slide through the week, or tap the water. Then watch, or scroll the story.</p>
        </div>
      </div>
      {trailer.dialog}
    </section>
  );
}
