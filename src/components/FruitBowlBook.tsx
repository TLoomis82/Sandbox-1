import { useEffect, useRef, useState } from "react";
import { ArrowIcon, CloseIcon } from "./icons";
import { AboutAuthors } from "./AboutAuthors";
import { BookReasons } from "./BookReasons";
import { BuyBook, BuyNote } from "./BuyBook";
import { BOOK_BYLINE, BOOK_SALES, VITAMEMES_REASONS, VITA_CAST, VITA_FRIENDS, vitaArt } from "../data/books";
import { bookMailto, useBookOverlay } from "../lib/useBookOverlay";

const d = (n: number) => ({ "--d": n }) as React.CSSProperties;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/**
 * Friends drifting past in the margins. depth 0 is far away (small, pale,
 * slow); depth 1 is close (big, fast). That difference is the parallax.
 */
const FLOATERS = [
  { id: "cherries", x: 4, y: 12, depth: 0.25, spin: -14 },
  { id: "banana", x: 90, y: 30, depth: 0.2, spin: 12 },
  { id: "carrot", x: 7, y: 58, depth: 0.9, spin: 16 },
  { id: "kiwi", x: 93, y: 72, depth: 1, spin: -10 },
  { id: "blueberries", x: 3, y: 88, depth: 0.5, spin: 8 },
  { id: "lettuce", x: 88, y: 5, depth: 0.6, spin: -8 },
  { id: "asparagus", x: 95, y: 50, depth: 0.4, spin: 20 },
  { id: "turmeric", x: 10, y: 34, depth: 0.15, spin: -20 },
];

const RUNNERS = ["blueberries", "carrot", "kiwi", "cherries", "banana", "asparagus", "lettuce", "turmeric", "walnut"];

/** What went wrong in each photo. Every retake blames somebody new. */
const BLOOPERS = [
  { id: "kiwi", text: "Kiwi was counting freckles and moved." },
  { id: "banana", text: "Banana slept through the whole thing." },
  { id: "cherries", text: "The cherries faced three different ways." },
  { id: "beet", text: "Beet would not hold still." },
  { id: "pea", text: "Nobody can find Pea." },
  { id: "lettuce", text: "Lettuce was still under six blankets." },
  { id: "walnut", text: "Walnut did a thing." },
  { id: "pumpkin", text: "Pumpkin needed a pumpkin-sized smidge more room." },
];

/** A speech bubble over a friend. Give it a key that changes with the line and it pops each time. */
function Bubble({ text, color }: { text: string; color?: string }) {
  return (
    <span className="vm-bubble" style={{ "--c": color } as React.CSSProperties}>
      {text}
    </span>
  );
}

/** The pale green bar from the bottom of every page. Covered until someone takes a bite. */
function Bite({ id, delay = 0 }: { id: string; delay?: number }) {
  const [open, setOpen] = useState(false);
  const f = VITA_CAST[id];
  return (
    <div className="vm-bite rise" style={{ "--d": delay, "--c": f.color } as React.CSSProperties}>
      <p className="vm-bite__label">A bite of {f.name}</p>
      {open ? (
        <p className="vm-bite__text">{f.bite}</p>
      ) : (
        <button className="vm-bite__btn" onClick={() => setOpen(true)} data-track={`Fruit Bowl: bite of ${id}`}>
          Take a bite <span aria-hidden>→</span>
        </button>
      )}
    </div>
  );
}

type Props = { email: string; onClose: () => void };

/**
 * VitaMemes: Fruit Bowl Picture Day, as a picture day you can play with.
 * Friends drift past in the margins at different depths while the page
 * scrolls. Apple calls everybody in, Orange has to be squeezed into the row,
 * somebody is hiding in Broccoli's hair, Beet will not hold still, and then
 * the reader takes the picture. Something goes wrong in every shot.
 */
export function FruitBowlBook({ email, onClose }: Props) {
  const scroller = useBookOverlay(onClose);
  const floaters = useRef<HTMLDivElement>(null);
  const [calls, setCalls] = useState(0);
  const [squeeze, setSqueeze] = useState(0);
  const [hair, setHair] = useState<Record<string, number>>({});
  const [beats, setBeats] = useState(0);
  const [snaps, setSnaps] = useState(0);
  const [coverTalk, setCoverTalk] = useState<string | null>(null);
  const selling = Boolean(BOOK_SALES.vitamemes.buyUrl);
  const blooper = snaps > 0 ? BLOOPERS[(snaps - 1) % BLOOPERS.length] : null;
  const peaOut = (hair.broccoli ?? 0) >= 2;

  // Parallax. Each page gets --p (its distance from the middle of the screen)
  // and the friends in the margins slide by at their own speeds, wrapping
  // around so there is always somebody drifting past.
  useEffect(() => {
    const el = scroller.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pages = [...el.querySelectorAll<HTMLElement>("[data-page]")];
    const drift = floaters.current ? [...floaters.current.children] : [];
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = el.clientHeight;
      const top = el.scrollTop;
      drift.forEach((node, i) => {
        const f = FLOATERS[i];
        const span = vh + 260;
        const y = ((((f.y / 100) * span - top * (0.15 + f.depth * 0.75)) % span) + span) % span;
        (node as HTMLElement).style.transform = `translateY(${(y - 130).toFixed(1)}px) rotate(${(f.spin + (top / vh) * 24 * (f.depth - 0.5)).toFixed(1)}deg)`;
      });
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

  const [lastHair, setLastHair] = useState<string | null>(null);
  const talk = (id: string) => {
    setLastHair(id);
    setHair((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 }));
  };
  /** The line a hair-day friend is on, or null before its first tap. */
  const said = (id: string) => {
    const n = hair[id] ?? 0;
    return n ? VITA_CAST[id].lines[Math.min(n, VITA_CAST[id].lines.length) - 1] : null;
  };

  return (
    <div className="bk vm" role="dialog" aria-label="VitaMemes: Fruit Bowl Picture Day" ref={scroller} tabIndex={-1} data-beat={beats || undefined}>
      <div className="vm-stage" aria-hidden>
        <div ref={floaters}>
          {FLOATERS.map((f) => (
            <div key={f.id} className="vm-float" style={{ left: `${f.x}%`, "--depth": f.depth } as React.CSSProperties}>
              <img src={vitaArt(f.id)} alt="" draggable={false} key={beats} />
            </div>
          ))}
        </div>
      </div>

      {calls > 0 && (
        <div className="vm-runners" key={calls} aria-hidden>
          {RUNNERS.map((id, i) => (
            <img key={id} src={vitaArt(id)} alt="" style={{ "--i": i, "--lane": (i * 37) % 80 } as React.CSSProperties} draggable={false} />
          ))}
        </div>
      )}

      <section className="bk-page vm-cover" data-page>
        <div className="vm-cover__inner">
          <p className="vm-label rise">VitaMemes</p>
          <h1 className="rise" style={d(1)}>
            Fruit Bowl
            <br />
            Picture Day
          </h1>
          <div className="vm-layer vm-layer--art">
            <div className="vm-row rise" style={d(2)}>
              {["apple", "carrot", "cherries", "beet", "broccoli"].map((id, i) => (
                <button key={id} className="vm-poke" style={{ "--i": i } as React.CSSProperties} onClick={() => setCoverTalk(id)} aria-label={`Poke ${cap(id)}`} data-track={`Fruit Bowl: cover ${id}`}>
                  {coverTalk === id && <Bubble text={{ apple: "Everybody in the picture!", carrot: "Carrot here!", cherries: "My good side!", beet: "Bum ba-da BUM!", broccoli: "I love my new do." }[id] ?? ""} color={VITA_CAST[id]?.color} />}
                  <img src={vitaArt(id)} alt={cap(id)} draggable={false} key={coverTalk === id ? "on" : "off"} data-hop={coverTalk === id || undefined} />
                </button>
              ))}
            </div>
          </div>
          <p className="vm-by rise" style={d(3)}>
            {BOOK_BYLINE}
          </p>
        </div>
        <div className="bk-hint" aria-hidden>
          <span>Poke a fruit. Then scroll.</span>
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>

      {/* Apple calls everybody in. */}
      <section className="bk-page vm-scene" data-page style={{ "--c": VITA_CAST.apple.color } as React.CSSProperties}>
        <div className="vm-scene__body">
          <div className="vm-layer vm-layer--art vm-solo">
            {calls > 0 && <Bubble text="Everybody in the picture!" color={VITA_CAST.apple.color} key={calls} />}
            <img className="rise" src={vitaArt("apple")} alt="Apple, a green apple with a little drawn-on smile, waving" data-move="wave" loading="lazy" draggable={false} />
          </div>
          <div className="vm-layer vm-layer--text">
            <p className="vm-label rise">Apple</p>
            <p className="vm-say rise" style={d(1)}>
              Hi. I’m Apple. Remember me?
            </p>
            <p className="vm-say vm-say--punch rise" style={d(2)}>
              It’s picture day! Everybody in the picture!
            </p>
            <div className="vm-do rise" style={d(3)}>
              <button className="vm-btn" onClick={() => setCalls((c) => c + 1)} data-track="Fruit Bowl: Call everybody">
                {calls ? "Call them again" : "Call everybody"}
              </button>
              <p className="vm-note">{calls ? "Here they come. Mind your toes." : "Go on. Apple can’t do it alone."}</p>
            </div>
            <Bite id="apple" delay={4} />
          </div>
        </div>
      </section>

      {/* Orange has to be squeezed into the row. */}
      <section className="bk-page vm-scene vm-scene--wide" data-page style={{ "--c": VITA_CAST.orange.color } as React.CSSProperties}>
        <div className="vm-scene__stack">
          <p className="vm-label rise">Orange</p>
          <p className="vm-say rise" style={d(1)}>
            {squeeze < 3 ? "Exsqueeze me!" : "Exsqueeze me! Thank you."}
          </p>
          <p className="vm-say vm-say--punch rise" style={d(2)}>
            Is there room for one more round guy?
          </p>
          <div className="vm-layer vm-layer--art">
            <div className="vm-squeeze rise" style={{ "--sq": squeeze, "--d": 3 } as React.CSSProperties} data-full={squeeze === 3 || undefined}>
              <div className="vm-squeeze__in">
                {squeeze > 0 && squeeze < 3 && <Bubble key={squeeze} text={squeeze === 1 ? "Exsqueeze me!" : "Almost… one more…"} color={VITA_CAST.orange.color} />}
                <img src={vitaArt("orange")} alt="Orange, an orange with squeezed-shut eyes" loading="lazy" draggable={false} />
              </div>
              <div className="vm-squeeze__row">
                <img src={vitaArt("avocado")} alt="Avocado" loading="lazy" draggable={false} />
                <span>
                  {squeeze === 3 && <Bubble text="Pardon me! Scooch a smidge? Maybe a pumpkin-sized smidge?" color={VITA_CAST.pumpkin.color} />}
                  <img src={vitaArt("pumpkin")} alt="Pumpkin" loading="lazy" draggable={false} />
                </span>
                <img src={vitaArt("kiwi")} alt="Kiwi" loading="lazy" draggable={false} />
              </div>
            </div>
          </div>
          <div className="vm-do rise" style={d(4)}>
            <button className="vm-btn" onClick={() => setSqueeze((s) => (s + 1) % 4)} data-track="Fruit Bowl: Scooch">
              {squeeze === 0 && "Help Orange squeeze in"}
              {(squeeze === 1 || squeeze === 2) && "Scooch!"}
              {squeeze === 3 && "Give them some room"}
            </button>
            <p className="vm-note" aria-live="polite">
              {["Three friends. One row. No gaps.", "A little closer…", "Closer…", "Everybody fits. Nobody can breathe."][squeeze]}
            </p>
          </div>
        </div>
      </section>

      {/* Hair day. Somebody is hiding. */}
      <section className="bk-page vm-scene vm-scene--wide" data-page style={{ "--c": VITA_CAST.strawberry.color } as React.CSSProperties}>
        <div className="vm-scene__stack">
          <p className="vm-label rise">Hair day</p>
          <p className="vm-say rise" style={d(1)}>
            Everybody did something special for the picture.
          </p>
          <div className="vm-layer vm-layer--art">
            <div className="vm-hair rise" style={d(2)}>
              {(["strawberry", "kale", "broccoli"] as const).map((id) => (
                <button key={id} className="vm-poke" onClick={() => talk(id)} aria-label={`Ask ${VITA_CAST[id].name} about the hair`} data-track={`Fruit Bowl: hair ${id}`}>
                  {/* One bubble at a time: whoever was tapped last. Pea talks from Broccoli's hair. */}
                  {lastHair === id && said(id) && <Bubble key={said(id)} text={said(id) ?? ""} color={VITA_CAST[id].color} />}
                  {id === "broccoli" && lastHair === "pea" && <Bubble key={hair.pea} text={said("pea") ?? ""} color={VITA_CAST.pea.color} />}
                  <img src={vitaArt(id)} alt={VITA_CAST[id].name} loading="lazy" draggable={false} key={hair[id] ?? 0} data-hop={hair[id] ? "" : undefined} />
                  {id === "broccoli" && peaOut && (
                    <span className="vm-hair__pea">
                      <img
                        src={vitaArt("pea")}
                        alt="Pea, a little green pea with both arms in the air"
                        draggable={false}
                        onClick={(e) => {
                          e.stopPropagation();
                          talk("pea");
                        }}
                      />
                    </span>
                  )}
                  <em>{VITA_CAST[id].name}</em>
                </button>
              ))}
            </div>
          </div>
          <div className="vm-do rise" style={d(3)}>
            <p className="vm-note" aria-live="polite">
              {!peaOut && "Tap each friend. Then tap again. Somebody is hiding."}
              {peaOut && !hair.pea && "Found one! That is Pea, up in Broccoli’s hair. Give Pea a tap."}
              {peaOut && (hair.pea ?? 0) > 0 && "Pea has been in there all morning."}
            </p>
          </div>
          {peaOut && <Bite id="pea" />}
        </div>
      </section>

      {/* Beet will not hold still. */}
      <section className="bk-page vm-scene" data-page style={{ "--c": VITA_CAST.beet.color } as React.CSSProperties}>
        <div className="vm-scene__body vm-scene__body--flip">
          <div className="vm-layer vm-layer--art vm-solo">
            {beats > 0 && (
              <span className="vm-beats" key={beats} aria-hidden>
                <b>Bum</b>
                <b>ba-da</b>
                <b>BUM!</b>
              </span>
            )}
            <img className="rise" src={vitaArt("beet")} alt="Beet, a little beet mid-dance with one leg kicked out" data-move="dance" loading="lazy" draggable={false} />
          </div>
          <div className="vm-layer vm-layer--text">
            <p className="vm-label rise">Beet</p>
            <p className="vm-say rise" style={d(1)}>
              Hold still? With THIS beat?
            </p>
            <p className="vm-say vm-say--punch rise" style={d(2)}>
              Bum ba-da BUM!
            </p>
            <div className="vm-do rise" style={d(3)}>
              <button className="vm-btn" onClick={() => setBeats((b) => b + 1)} data-track="Fruit Bowl: Drop the beat">
                {beats ? "Again!" : "Drop the beat"}
              </button>
              <p className="vm-note" aria-live="polite">
                {beats === 0 && "Watch the fruit in the corners."}
                {beats > 0 && beats < 4 && "Everybody felt that."}
                {beats >= 4 && `${beats} beats. Beet is never holding still now.`}
              </p>
            </div>
            <Bite id="beet" delay={4} />
          </div>
        </div>
      </section>

      {/* Picture time. */}
      <section className="bk-page vm-snap" data-page data-snapped={snaps > 0 || undefined}>
        <div className="vm-snap__inner">
          <p className="vm-label rise">Twenty-one friends. One bowl.</p>
          <h2 className="rise" style={d(1)}>
            Everybody say…
          </h2>
          <div className="vm-bowl" key={snaps}>
            {VITA_FRIENDS.map((id, i) => (
              <img
                key={id}
                src={vitaArt(id)}
                alt={cap(id)}
                style={{ "--i": i, "--dir": i % 2 ? 1 : -1, "--lean": `${((i % 3) - 1) * 8}deg` } as React.CSSProperties}
                data-culprit={blooper?.id === id || undefined}
                loading="lazy"
                draggable={false}
              />
            ))}
          </div>
          <div className="vm-snap__say" aria-live="polite">
            {blooper ? (
              <div key={snaps} className="vm-photo">
                <p className="vm-fruit">“FRUUUUIT!”</p>
                <p className="vm-click">
                  <strong>Click!</strong> {blooper.text}
                </p>
              </div>
            ) : (
              <p className="vm-click vm-click--wait">Ready? Big smiles. Hold still, Beet.</p>
            )}
          </div>
          <button className="vm-btn vm-shutter" onClick={() => setSnaps((s) => s + 1)} data-track="Fruit Bowl: Take the picture">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
              <path d="M4 8.5h3.2l1.4-2h6.8l1.4 2H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="12" cy="13.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            {snaps > 0 ? "Try again" : "Take the picture"}
          </button>
          {snaps > 1 && <p className="vm-note">Photo {snaps}. Still not one where everybody is looking.</p>}
        </div>
        {snaps > 0 && <div className="vm-flash" key={snaps} aria-hidden />}
      </section>

      <BookReasons title="Four reasons it belongs by the fruit bowl" reasons={VITAMEMES_REASONS} />

      <section className="bk-page vm-end" data-page>
        <div className="vm-end__inner">
          <h2 className="rise">Who’s coming to snack?</h2>
          <div className="vm-row vm-row--small rise" style={d(1)}>
            {["apple", "pea", "strawberry", "carrot", "avocado"].map((id, i) => (
              <img key={id} src={vitaArt(id)} alt={cap(id)} style={{ "--i": i } as React.CSSProperties} loading="lazy" draggable={false} />
            ))}
          </div>
          <p className="vm-end__ask rise" style={d(2)}>
            Pick one friend to meet in your kitchen.
          </p>
          <p className="vm-end__punch rise" style={d(3)}>
            Does it crunch, squish, or go POP?
          </p>
          <div className="bk-actions rise" style={d(4)}>
            <BuyBook book="vitamemes" className="vm-btn" track="Fruit Bowl" />
            <a className={selling ? "vm-btn vm-btn--ghost" : "vm-btn"} href={bookMailto(email, "VitaMemes: Fruit Bowl Picture Day")} data-track="Fruit Bowl: Ask about the book">
              Ask about the book <ArrowIcon />
            </a>
            <button className="vm-btn vm-btn--ghost" onClick={onClose} data-track="Fruit Bowl: Back to side projects">
              Back to side projects
            </button>
          </div>
          <BuyNote book="vitamemes" className="bk-buynote rise" />
          <p className="vm-by rise" style={d(5)}>
            {BOOK_BYLINE}
          </p>
        </div>
      </section>

      <AboutAuthors />

      <button className="icon-btn bk__close" data-track="Fruit Bowl: close" onClick={onClose} aria-label="Close Fruit Bowl Picture Day">
        <CloseIcon />
      </button>
    </div>
  );
}
