import { useState } from "react";
import { PlayIcon } from "./icons";
import { BuyBook, BuyNote } from "./BuyBook";
import { BOOK_BYLINE, VITA_CAST, vitaArt } from "../data/books";

/** The friends lined up on the shelf, ready to be poked. */
const SHELF = ["apple", "orange", "kale", "walnut", "avocado", "beet"];

type Props = { onOpen: () => void };

/**
 * Side Projects banner for VitaMemes: Fruit Bowl Picture Day. A shelf of
 * friends leans toward the pointer; poke one and it hops, says its line from
 * the book and puts its "bite" in the bar. Pea keeps popping up in the corner.
 */
export function VitaBanner({ onOpen }: Props) {
  const [who, setWho] = useState<string | null>(null);
  const [line, setLine] = useState(0);
  const [pokes, setPokes] = useState(0);
  const friend = who ? VITA_CAST[who] : null;

  const poke = (id: string) => {
    // Poking the same friend again moves on to its next line.
    setLine(who === id ? (line + 1) % VITA_CAST[id].lines.length : VITA_CAST[id].lines.length - 1);
    setWho(id);
    setPokes((n) => n + 1);
  };
  const lean = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width).toFixed(3));
  };

  return (
    <section className="sp-banner sp-banner--book sp-banner--vita" onPointerMove={lean}>
      <div className="sp-vita__peek" aria-hidden>
        <span>Psst! Down here!</span>
        <img src={vitaArt("pea")} alt="" draggable={false} />
      </div>
      <div className="sp-banner__inner">
        <button className="sp-poster sp-poster--wide" onClick={onOpen} aria-label="Open Fruit Bowl Picture Day" data-track="Fruit Bowl: poster">
          <img
            src="/side/books/vitamemes-poster.webp"
            alt="VitaMemes: Fruit Bowl Picture Day, written by Tyler Grant Loomis and Kiera Loomis. An apple, a carrot, cherries, a beet and broccoli, each with a little drawn-on face"
            width={1440}
            height={1008}
          />
        </button>
        <div className="sp-banner__text">
          <p className="sp-banner__kicker">VitaMemes · Picture book · Ages 1 to 8</p>
          <h2>
            Fruit Bowl
            <br />
            Picture Day
          </h2>
          <p>
            It&rsquo;s picture day, and everybody wants in the bowl. Twenty-one friends from the kitchen squeeze into the
            frame, each with a joke and a bite of what that food does for a growing body.
          </p>

          <div className="sp-vita__shelf">
            {SHELF.map((id, i) => (
              <button
                key={id}
                className="sp-vita__friend"
                style={{ "--fx": (i + 0.5) / SHELF.length, "--i": i } as React.CSSProperties}
                data-on={who === id || undefined}
                onClick={() => poke(id)}
                aria-label={`Poke ${VITA_CAST[id].name}`}
                data-track={`Fruit Bowl: poke ${id}`}
              >
                <img src={vitaArt(id)} alt="" key={who === id ? pokes : 0} draggable={false} />
              </button>
            ))}
          </div>
          <div className="sp-book__bite" style={{ "--c": friend?.color } as React.CSSProperties} aria-live="polite" key={pokes}>
            {friend ? (
              <>
                <strong className="sp-vita__said">“{friend.lines[line]}”</strong>
                <span>A bite of {friend.name}</span>
                {friend.bite}
              </>
            ) : (
              <>
                <span>Go on</span>
                Poke a fruit. Each one has something to say.
              </>
            )}
          </div>

          <div className="sp-book__by">{BOOK_BYLINE}</div>
          <div className="sp-book__actions">
            <button className="btn btn--primary btn--large" onClick={onOpen} data-track="Fruit Bowl: View the story">
              <PlayIcon /> View the story
            </button>
            <BuyBook book="vitamemes" className="btn btn--large sp-book__buy" track="Fruit Bowl banner" />
          </div>
          <p className="sp-banner__note">Squeeze Orange in, find Pea, drop the beat, then take the picture.</p>
          <BuyNote book="vitamemes" className="sp-banner__note" />
        </div>
      </div>
    </section>
  );
}
