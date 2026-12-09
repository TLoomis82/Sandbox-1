import { useState } from "react";
import { PlayIcon } from "./icons";
import { BuyBook, BuyNote } from "./BuyBook";
import { BOOK_BYLINE, REMYA_SAY } from "../data/books";
import type { StrandDef } from "../lib/hair";
import { useHair } from "../lib/useHair";

/** Curls hanging in from the edges of the banner, like bangs. */
const STRANDS: StrandDef[] = [
  { ax: 0.05, ay: -0.06, rx: 0.08, ry: 0.2, width: 13, depth: 0.9 },
  { ax: 0.19, ay: -0.06, rx: 0.17, ry: 0.12, width: 10, depth: 0.45 },
  { ax: 0.35, ay: -0.06, rx: 0.38, ry: 0.16, width: 12, depth: 0.75 },
  { ax: 0.51, ay: -0.06, rx: 0.5, ry: 0.11, width: 9, depth: 0.4 },
  { ax: 0.67, ay: -0.06, rx: 0.7, ry: 0.15, width: 12, depth: 0.85 },
  { ax: 0.83, ay: -0.06, rx: 0.81, ry: 0.11, width: 10, depth: 0.5 },
  { ax: 0.96, ay: -0.06, rx: 0.93, ry: 0.21, width: 13, depth: 0.95 },
  { ax: 1.05, ay: 0.58, rx: 0.94, ry: 0.66, width: 12, depth: 0.8 },
  { ax: -0.05, ay: 0.72, rx: 0.05, ry: 0.8, width: 12, depth: 0.8 },
  { ax: 0.42, ay: 1.06, rx: 0.45, ry: 0.92, width: 11, depth: 0.6 },
];

type Props = { onOpen: () => void };

/**
 * Side Projects banner for Remya and The Curious Case of Peculiar Hair. Her
 * curls hang in from the edges, chase the pointer and spring back on a tap.
 */
export function RemyaBanner({ onOpen }: Props) {
  const { canvas, hair } = useHair({ strands: STRANDS, grabbers: 3, reach: 3.4 });
  const [boings, setBoings] = useState(0);

  const at = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    hair.current?.pointer(e.clientX - r.left, e.clientY - r.top);
  };

  return (
    <section
      className="sp-banner sp-banner--book sp-banner--paper sp-banner--remya"
      data-theme="remya"
      onPointerMove={at}
      onPointerDown={(e) => {
        at(e);
        hair.current?.kick(0.5);
        setBoings((b) => b + 1);
      }}
      onPointerLeave={() => hair.current?.pointer(null)}
    >
      <canvas className="sp-remya__hair" ref={canvas} aria-hidden />
      <div className="sp-banner__inner">
        <button className="sp-poster sp-poster--tall" onClick={onOpen} aria-label="Open Remya and The Curious Case of Peculiar Hair" data-track="Remya: poster">
          <img
            src="/side/books/remya-poster.webp"
            alt="Remya and The Curious Case of Peculiar Hair, Book One, written by Tyler Grant Loomis and Kiera Loomis. A little girl with a big head of golden curls smiles up at one curl looping above her"
            width={1080}
            height={1360}
            loading="lazy"
          />
        </button>
        <div className="sp-banner__text">
          <p className="sp-banner__kicker">Picture book · Ages 1 to 8 · Book One</p>
          <h2>
            <b className="sp-remya__name">
              Remya
              <small className="sp-remya__say">
                say it <i>{REMYA_SAY}</i>
              </small>
            </b>
            <span>and The Curious Case of</span>
            <em>Peculiar Hair</em>
          </h2>
          <p>
            Remya was born with ten tiny fingers, ten tiny toes and one little curl with ideas of its own. It grabs the
            toothbrush. It spots the cookie. A giggly story about how “my turn” becomes “our turn”, all the way to the
            first day of preschool.
          </p>
          <div className="sp-book__by">{BOOK_BYLINE}</div>
          <div className="sp-book__actions">
            <button className="btn btn--primary btn--large" onClick={onOpen} data-track="Remya: View the story">
              <PlayIcon /> View the story
            </button>
            <BuyBook book="remya" className="btn btn--large sp-book__buy" track="Remya banner" />
          </div>
          <p className="sp-banner__note sp-remya__hint" aria-live="polite">
            {boings === 0 ? "Psst. The curls follow your finger. Give one a tap." : boings < 4 ? "Boing!" : "Boing! They never get tired."}
          </p>
          <BuyNote book="remya" className="sp-banner__note" />
        </div>
      </div>
    </section>
  );
}
