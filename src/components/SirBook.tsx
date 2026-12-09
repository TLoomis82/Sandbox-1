import { useEffect, useState } from "react";
import { ArrowIcon, CloseIcon } from "./icons";
import { AboutAuthors } from "./AboutAuthors";
import { BookReasons } from "./BookReasons";
import { BuyBook, BuyNote } from "./BuyBook";
import { Bunting, Feather, Kingdom } from "./SirScenery";
import { BOOK_SALES, BOOK_BYLINE, SIR_REASONS } from "../data/books";
import { bookMailto, useBookOverlay } from "../lib/useBookOverlay";

const art = (name: string) => `/side/books/sir/${name}.webp`;
const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

/** Who you can tap on the first page, placed over the picture in percent. */
const TRIO = [
  { id: "finny", name: "Finny", says: "Snarl!", x: 33, y: 70 },
  { id: "knight", name: "The little knight", says: "I have a story to tell!", x: 48, y: 59 },
  { id: "steve", name: "Steve", says: "Neigh!", x: 64, y: 68 },
] as const;

/** Things to try on the king. None of them work, which is the story. */
const CHEERS = [
  { id: "joke", label: "Tell a joke", result: "Not a word." },
  { id: "dance", label: "Do a silly dance", result: "Not a sound." },
  { id: "wave", label: "Wave both arms", result: "His lips would not move." },
] as const;

const SHOUTS = ["Oh no!", "Our poor king!", "Do something!", "What a mess!", "Somebody help!", "Not a peep!"];

type SceneProps = {
  img: string;
  alt: string;
  lines: string[];
  flip?: boolean;
  shake?: number;
  /** Buttons and bubbles laid over the picture. */
  over?: React.ReactNode;
  children?: React.ReactNode;
};

/**
 * One page of the book: a framed, full-bleed picture with the rhyme set in
 * its sky. The picture drifts inside its frame as the page scrolls (--p).
 */
function Scene({ img, alt, lines, flip, shake, over, children }: SceneProps) {
  return (
    <section className="bk-page sir-scene" data-page data-flip={flip || undefined}>
      <div className="sir-scene__body">
        <div className="sir-layer sir-layer--frame">
          <div className="sir-frame rise" data-shake={shake ? "" : undefined} key={shake}>
            <div className="sir-frame__art">
              <img src={art(img)} alt={alt} loading="lazy" draggable={false} />
              {over}
            </div>
          </div>
        </div>
        <div className="sir-layer sir-layer--text">
          <div className="sir-verse rise" style={d(2)}>
            {lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

type Props = { email: string; onClose: () => void };

/**
 * Sir Talks a Lot: the first four story pages as a parallax scroll through
 * the kingdom. Pennants hang overhead, the hills and castle slide past at
 * three speeds, and a red plume drifts down the side as the reader scrolls.
 * Each page has something to do: meet the trio, try to cheer up the king,
 * stir up the village. It stops before the very loud surprise.
 */
export function SirBook({ email, onClose }: Props) {
  const scroller = useBookOverlay(onClose);
  const [met, setMet] = useState<string[]>([]);
  const [talking, setTalking] = useState<string | null>(null);
  const [tried, setTried] = useState<string[]>([]);
  const [shouts, setShouts] = useState<{ id: number; text: string; x: number; y: number; r: number }[]>([]);
  const [gagged, setGagged] = useState(0);
  const selling = Boolean(BOOK_SALES["sir-talks-a-lot"].buyUrl);

  // Parallax. --p on each page is its distance from the middle of the screen;
  // --s on the whole teaser is how many screens have scrolled by, which moves
  // the kingdom, the pennants and the falling plume.
  useEffect(() => {
    const el = scroller.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pages = [...el.querySelectorAll<HTMLElement>("[data-page]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = el.clientHeight;
      const s = el.scrollTop / vh;
      const prog = el.scrollTop / Math.max(1, el.scrollHeight - vh);
      el.style.setProperty("--s", s.toFixed(4));
      el.style.setProperty("--fy", prog.toFixed(4));
      el.style.setProperty("--fx", Math.sin(s * 2.2).toFixed(4));
      el.style.setProperty("--fr", Math.sin(s * 2.2 + 1.2).toFixed(4));
      for (const pg of pages) {
        const r = pg.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        pg.style.setProperty("--p", ((r.top + r.height / 2 - vh / 2) / vh).toFixed(4));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scroller]);

  const meet = (id: string) => {
    setTalking(id);
    setMet((m) => (m.includes(id) ? m : [...m, id]));
  };
  const stir = () =>
    setShouts((list) => {
      const n = list.length;
      return [
        ...list.slice(-5),
        { id: n ? list[n - 1].id + 1 : 0, text: SHOUTS[(n ? list[n - 1].id + 1 : 0) % SHOUTS.length], x: 5 + ((n * 41 + 9) % 56), y: 30 + ((n * 29 + 5) % 50), r: ((n * 7) % 13) - 6 },
      ];
    });
  const stirs = shouts.length ? shouts[shouts.length - 1].id + 1 : 0;

  return (
    <div className="bk sir" data-theme="sir" role="dialog" aria-label="Sir Talks a Lot" ref={scroller} tabIndex={-1}>
      <div className="sir-stage" aria-hidden>
        <Kingdom />
        <Bunting />
        <Feather className="sir-feather" />
      </div>

      <section className="bk-page sir-cover" data-page>
        <div className="sir-cover__inner">
          <h1 className="sb-sr">Sir Talks a Lot: A Knight, His Dragon, and His Horse</h1>
          <div className="sir-layer sir-layer--frame">
            <img className="sir-cover__art rise" src="/side/books/sir-talks-a-lot-poster.webp" alt="The cover of Sir Talks a Lot: a small knight with a red plume waves from a village path beside a purple dragon and a cream-colored horse" draggable={false} />
          </div>
        </div>
        <div className="bk-hint" aria-hidden>
          <span>Scroll into the kingdom</span>
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>

      <Scene
        img="trio"
        alt="A little knight with a red plume hugs Finny, a purple dragon, and Steve, a cream-colored horse, on a flowery hill with a castle far behind them"
        lines={[
          "In a far-off kingdom, way beyond the farthest hill,",
          "lived a little knight who always had a story to tell.",
          "And with him stood his dragon Finny, a fine friend indeed,",
          "and of course, what’s a knight without his noble steed, Steve!",
        ]}
        over={TRIO.map((c) => (
          <button
            key={c.id}
            className="sir-spot"
            style={{ left: `${c.x}%`, top: `${c.y}%` }}
            data-met={met.includes(c.id) || undefined}
            data-talking={talking === c.id || undefined}
            onClick={() => meet(c.id)}
            aria-label={`Say hello to ${c.name}`}
            data-track={`Sir Talks a Lot: meet ${c.id}`}
          >
            <span className="sir-spot__bubble" aria-live="polite">
              {talking === c.id && (
                <>
                  <strong>{c.says}</strong>
                  <em>{c.name}</em>
                </>
              )}
            </span>
          </button>
        ))}
      >
        <p className="sir-do rise" style={d(3)}>
          {met.length === 0 && "Tap the knight, the dragon and the horse to say hello."}
          {met.length > 0 && met.length < 3 && `${met.length} of 3 said hello. Who is left?`}
          {met.length === 3 && "That is the whole team. Now, about the king…"}
        </p>
      </Scene>

      <Scene
        img="rage"
        alt="A crowded village square. Bakers, farmers and children wave their arms in front of the throne, where the king slumps with his chin in his hand"
        flip
        lines={["Our story begins on a day unlike any other.", "The village was in a rage, for the king could not sputter!"]}
      />

      <Scene
        img="king"
        alt="The king sits slumped on his purple throne, eyes closed, chin in his hand, while worried villagers look up at him"
        shake={tried.length}
        lines={tried.length === 3 ? ["Not a word, not a sound. His lips would not move.", "It seemed as though something had put him in the saddest of moods!"] : ["Not a word, not a sound…"]}
      >
        <div className="sir-do rise" style={d(3)}>
          <p className="sir-do__ask">{tried.length === 3 ? "Nothing worked. The village will need a better idea." : "Can you cheer up the king?"}</p>
          <div className="sir-choices">
            {CHEERS.map((c) => (
              <button key={c.id} className="sir-btn" disabled={tried.includes(c.id)} onClick={() => setTried((t) => [...t, c.id])} data-track={`Sir Talks a Lot: ${c.label}`}>
                {c.label}
              </button>
            ))}
          </div>
          <p className="sir-do__result" aria-live="polite" key={tried.length}>
            {tried.length > 0 ? CHEERS.find((c) => c.id === tried[tried.length - 1])?.result : " "}
          </p>
        </div>
      </Scene>

      <Scene
        img="frenzy"
        alt="The whole village crowds the square, hands on heads and arms in the air, with the gloomy king still slumped on his throne behind them"
        flip
        shake={stirs}
        lines={["The whole village was in a frenzy! Their poor king, a mess!", "And as the day continued on, they started to stress."]}
        over={shouts.map((s) => (
          <span key={s.id} className="sir-shout" style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.r}deg` }} aria-hidden>
            {s.text}
          </span>
        ))}
      >
        <div className="sir-do rise" style={d(3)}>
          <button className="sir-btn" onClick={stir} data-track="Sir Talks a Lot: Stir up the village">
            {stirs ? "Stir them up again" : "Stir up the village"}
          </button>
        </div>
      </Scene>

      <section className="bk-page sir-cliff" data-page>
        <div className="sir-cliff__inner">
          <p className="sir-cliff__kicker rise">What could they do? How could they help?</p>
          <h2 className="rise" style={d(1)}>
            Then a tiny voice rang out from the back of the crowd.
          </h2>
          <p className="sir-cliff__text rise" style={d(2)}>
            A boy so small he needs a box to stand on. A dragon who snarls. A horse who neighs. And a king who, a few pages from now, opens his mouth, and out comes a…
          </p>
          <div className="sir-gag rise" style={d(3)}>
            <button className="sir-btn sir-btn--gold" key={gagged} data-shake={gagged > 0 || undefined} onClick={() => setGagged((g) => g + 1)} data-track="Sir Talks a Lot: Tell me">
              {gagged > 0 ? "Please?" : "A what? Tell me!"}
            </button>
            <p className="sir-gag__reply" aria-live="polite">
              {gagged === 0 && " "}
              {gagged === 1 && "Nice try. A knight never spoils the ending."}
              {gagged === 2 && "It is loud. It is royal. That is all you get."}
              {gagged > 2 && "It gets its very own holiday. The rest is in the book."}
            </p>
          </div>
        </div>
      </section>

      <BookReasons title="Four reasons families will want this one" reasons={SIR_REASONS} />

      <section className="bk-page sir-end" data-page>
        <div className="sir-end__inner">
          <span className="sir-rule rise" aria-hidden />
          <h2 className="rise">Until their next adventure…</h2>
          <p className="sir-end__text rise" style={d(1)}>
            Read the whole tale, very loud surprise included.
          </p>
          <div className="bk-actions rise" style={d(2)}>
            <BuyBook book="sir-talks-a-lot" className="sir-btn" track="Sir Talks a Lot" />
            <a className={selling ? "sir-btn sir-btn--ghost" : "sir-btn"} href={bookMailto(email, "Sir Talks a Lot")} data-track="Sir Talks a Lot: Ask about the book">
              Ask about the book <ArrowIcon />
            </a>
            <button className="sir-btn sir-btn--ghost" onClick={onClose} data-track="Sir Talks a Lot: Back to side projects">
              Back to side projects
            </button>
          </div>
          <BuyNote book="sir-talks-a-lot" className="bk-buynote rise" />
          <p className="sir-by rise" style={d(3)}>
            {BOOK_BYLINE}
          </p>
        </div>
      </section>

      <AboutAuthors />

      <button className="icon-btn bk__close" data-track="Sir Talks a Lot: close" onClick={onClose} aria-label="Close Sir Talks a Lot">
        <CloseIcon />
      </button>
    </div>
  );
}
