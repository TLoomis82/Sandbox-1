import { useState } from "react";
import { ArrowIcon, CloseIcon } from "./icons";
import { BuyBook, BuyNote } from "./BuyBook";
import { BOOK_BYLINE, BOOK_SALES, GOBBLEDYGOOK_REASONS } from "../data/books";
import { AboutAuthors } from "./AboutAuthors";
import { BookReasons } from "./BookReasons";
import { bookMailto, useBookOverlay } from "../lib/useBookOverlay";

type Line = { text: string; size?: "xl" | "l" | "s" | "xs"; accent?: boolean };

/** One spread from the book: the secret cue on the left, the nonsense to read on the right. */
type Voice = {
  id: string;
  title: string;
  cue: string;
  alt: string;
  /** Which of the book's typefaces the page is set in. */
  face: "serif" | "mono" | "sans";
  deep: string;
  tint: string;
  lines: Line[];
};

const VOICES: Voice[] = [
  {
    id: "pirate",
    title: "A pirate.",
    cue: "Squint at the horizon. Growl the first word until you spot land.",
    alt: "A sea captain calling through thick fog.",
    face: "serif",
    deep: "#b63328",
    tint: "#ffe6ca",
    lines: [
      { text: "Arrrogg", size: "xl", accent: true },
      { text: "b’flarbindy barrabin!" },
      { text: "Eembo Skibidy bribs!" },
      { text: "Tartenny Bartenny", size: "s", accent: true },
      { text: "shmirgedy brezz!" },
    ],
  },
];

/** The rest of the cast: named, not shown. */
const MORE_VOICES = [
  "The queen",
  "A robot",
  "A tiny mouse",
  "A monster",
  "Your favorite TV or movie character",
  "A talking baby",
  "An opera singer",
  "A very serious teacher",
  "A very big secret",
  "A sleepy giant",
  "A cartoon character",
  "Your kid picks",
];

const CHIP_COLORS = ["#b63328", "#284c9b", "#006650", "#22213d"];

/**
 * Letters that sit a little crooked, like the book's lettering. The offsets
 * are fixed per position, so the wobble is the same on every render.
 */
function Wobble({ text, amount = 1 }: { text: string; amount?: number }) {
  let n = 0;
  return (
    <span className="wob" aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span className="wob__word" key={w} aria-hidden>
          {[...word].map((ch, i) => {
            n += 1;
            const r = (((n * 37) % 7) - 3) * 1.5 * amount;
            const y = (((n * 53) % 5) - 2) * 0.028 * amount;
            return (
              <span key={i} style={{ "--r": `${r}deg`, "--y": `${y}em` } as React.CSSProperties}>
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

function Spread({ voice }: { voice: Voice }) {
  const [open, setOpen] = useState(false);
  return (
    <section
      className="gb-spread"
      data-page
      data-face={voice.face}
      style={{ "--deep": voice.deep, "--tint": voice.tint } as React.CSSProperties}
    >
      <div className="gb-cue">
        <div className="gb-cue__inner">
          <p className="gb-mono rise">Secret voice cue</p>
          <h3 className="rise" style={{ "--d": 1 } as React.CSSProperties}>
            {voice.title}
          </h3>
          <p className="gb-cue__how rise" style={{ "--d": 2 } as React.CSSProperties}>
            {voice.cue}
          </p>
          <p className="gb-mono gb-mono--small rise" style={{ "--d": 3 } as React.CSSProperties}>
            Another voice to try
          </p>
          <p className="gb-cue__alt rise" style={{ "--d": 3 } as React.CSSProperties}>
            {voice.alt}
          </p>
        </div>
      </div>

      <div className="gb-words" data-open={open || undefined}>
        <div className="gb-lines">
          {voice.lines.map((l, i) => (
            <p
              key={l.text}
              className="gb-line"
              data-size={l.size}
              data-accent={l.accent || undefined}
              style={{ "--n": i } as React.CSSProperties}
            >
              {voice.face === "mono" ? l.text : <Wobble text={l.text} />}
            </p>
          ))}
        </div>
        {!open && (
          <div className="gb-flap">
            <p className="gb-mono">Got the voice?</p>
            <button className="gb-btn" onClick={() => setOpen(true)} data-track={`Gobbledygook: read ${voice.id}`}>
              Now read it out loud
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

type Props = { email: string; onClose: () => void };

/**
 * The Gobbledygook Book teaser: the book's own color-block pages, one secret
 * voice cue to try out loud (the pirate), and the names of the twelve it keeps back.
 */
export function GobbledygookBook({ email, onClose }: Props) {
  const scroller = useBookOverlay(onClose);

  return (
    <div className="bk gb" role="dialog" aria-label="The Gobbledygook Book" ref={scroller} tabIndex={-1}>
      <section className="bk-page gb-cover" data-page>
        <div>
          <h1 className="gb-title">
            <span className="gb-title__the rise">The</span>
            <span className="gb-title__gook rise" style={{ "--d": 1 } as React.CSSProperties}>
              <Wobble text="Gobbledygook" />
            </span>
            <span className="gb-title__book rise" style={{ "--d": 2 } as React.CSSProperties}>
              Book
            </span>
          </h1>
          <p className="gb-cover__sub rise" style={{ "--d": 3 } as React.CSSProperties}>
            A book of silly words and even sillier voices
          </p>
          <p className="gb-cover__by rise" style={{ "--d": 4 } as React.CSSProperties}>
            {BOOK_BYLINE}
          </p>
        </div>
        <div className="bk-hint" aria-hidden>
          <span>Scroll to peek inside</span>
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>

      <section className="bk-page gb-psst" data-page>
        <div>
          <p className="gb-mono rise">For the grown-up</p>
          <h2 className="gb-psst__word rise" style={{ "--d": 1 } as React.CSSProperties}>
            Psst.
          </h2>
          <p className="gb-body rise" style={{ "--d": 2 } as React.CSSProperties}>
            Peek at each voice cue in secret.
            <br />
            Then read the next page out loud.
          </p>
          <p className="gb-body gb-body--small rise" style={{ "--d": 3 } as React.CSSProperties}>
            If a word trips you up,
            <br />
            that might be the best noise of all.
          </p>
        </div>
      </section>

      <section className="bk-page gb-face" data-page>
        <div>
          <h2 className="rise">
            Can you keep
            <br />a straight face?
          </h2>
          <p className="gb-body rise" style={{ "--d": 2 } as React.CSSProperties}>
            Good. Look right at me.
            <br />I have something very serious to say.
          </p>
        </div>
      </section>

      {VOICES.map((v) => (
        <Spread key={v.id} voice={v} />
      ))}

      <section className="bk-page gb-more" data-page>
        <div>
          <p className="gb-mono rise">Still hiding in the book</p>
          <h2 className="rise" style={{ "--d": 1 } as React.CSSProperties}>
            Twelve more voices.
          </h2>
          <ul className="gb-chips">
            {MORE_VOICES.map((name, i) => (
              <li
                key={name}
                className="rise"
                style={{ "--d": 2 + i * 0.5, "--chip": CHIP_COLORS[i % CHIP_COLORS.length], "--tilt": `${((i * 5) % 7) - 3}deg` } as React.CSSProperties}
              >
                {name}
              </li>
            ))}
          </ul>
          <p className="gb-body rise" style={{ "--d": 9 } as React.CSSProperties}>
            Thirteen silly voices in all. The last one belongs to your kid.
          </p>
        </div>
      </section>

      <BookReasons title="Four reasons this one gets read again" reasons={GOBBLEDYGOOK_REASONS} />

      <section className="bk-page gb-end" data-page>
        <div>
          <h2 className="rise">One more?</h2>
          <p className="gb-end__dare rise" style={{ "--d": 1 } as React.CSSProperties}>
            Make up a word.
            <br />
            <em>I’ll say it exactly how you say it.</em>
          </p>
          <div className="bk-actions rise" style={{ "--d": 2 } as React.CSSProperties}>
            <BuyBook book="gobbledygook" className="gb-btn gb-btn--gold" track="Gobbledygook" />
            <a className={BOOK_SALES.gobbledygook.buyUrl ? "gb-btn gb-btn--ghost" : "gb-btn gb-btn--gold"} href={bookMailto(email, "The Gobbledygook Book")} data-track="Gobbledygook: Ask about the book">
              Ask about the book <ArrowIcon />
            </a>
            <button className="gb-btn gb-btn--ghost" onClick={onClose} data-track="Gobbledygook: Back to side projects">
              Back to side projects
            </button>
          </div>
          <BuyNote book="gobbledygook" className="bk-buynote rise" />
          <p className="gb-cover__by rise" style={{ "--d": 3 } as React.CSSProperties}>
            {BOOK_BYLINE}
          </p>
        </div>
      </section>

      <AboutAuthors />

      <button className="icon-btn bk__close" data-track="Gobbledygook: close" onClick={onClose} aria-label="Close The Gobbledygook Book">
        <CloseIcon />
      </button>
    </div>
  );
}
