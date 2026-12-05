import { useRef } from "react";
import { ArrowIcon, PlayIcon } from "./icons";
import { StoryPoster } from "./StoryPoster";
import { ComaBanner } from "./ComaBanner";
import { tilt, useBannerParallax } from "../lib/useBannerParallax";

type Props = { email: string; onOpenStory: () => void; onOpenComa: () => void; onBack: () => void; onOpenBooks: () => void };

/** Scripts still being readied for the page. Only what has been said out loud about each. */
const IN_DEVELOPMENT = [
  {
    title: "The UnWritten Path",
    format: "Sci-fi romance · Feature film",
    tagline: "Love finds a way.",
    line: "A couple, thrown apart by tragedy and failure, attempt to find their way back to one another after one of them enters into a strange experiment.",
    by: "Written by Tyler Grant Loomis & Jaclyn Whitt",
    poster: "/side/unwritten-path-poster.jpg",
    alt: "The UnWritten Path poster: a man and a woman lean toward a glass of water on a table, the water tilted up toward her side. Love Finds A Way. Written by Tyler Grant Loomis and Jaclyn Whitt.",
  },
];

const scriptMailto = (email: string, title: string) =>
  `mailto:${email}?subject=${encodeURIComponent(`Script request: ${title}`)}&body=${encodeURIComponent(
    `Hi Tyler,\n\nI'd like to read ${title}.\n\nName:\nCompany:\n\n`,
  )}`;

/** Screenplays: a poster wall for the scripts, starting with The Story Maker. */
export function ScreenplaysPage({ email, onOpenStory, onOpenComa, onBack, onOpenBooks }: Props) {
  const scroller = useRef<HTMLElement>(null);
  useBannerParallax(scroller);

  return (
    <main className="side" ref={scroller}>
      <header className="side__head">
        <button className="side__back" onClick={onBack} data-track="Screenplays: back to Side projects">
          <ArrowIcon /> Side projects
        </button>
        <p className="eyebrow">Screenplays</p>
        <h1>Stories for the screen.</h1>
        <p className="muted">Original scripts from Tyler Grant Loomis. Scroll a teaser, then ask for the script.</p>
      </header>

      <section className="sp-banner sp-banner--story" {...tilt}>
        <div className="sp-banner__bg" style={{ backgroundImage: "url(/side/story-maker-poster.jpg)" }} aria-hidden />
        <div className="sp-banner__rays" aria-hidden />
        <div className="sp-banner__motes" aria-hidden>
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
        <div className="sp-banner__inner">
          <button className="sp-poster" onClick={onOpenStory} aria-label="Open The Story Maker" data-track="Story Maker: poster">
            <StoryPoster />
          </button>
          <div className="sp-banner__text">
            <p className="sp-banner__kicker">Original screenplay · Feature film</p>
            <h2>The Story Maker</h2>
            <p>
              An imaginative young boy, reeling from the loss of his father, finds solace in a giant wolf that stalks
              the woods beside his home.
            </p>
            <p className="sp-banner__comps">
              <em>Pete's Dragon</em> meets <em>Bridge to Terabithia</em>.
            </p>
            <div className="sp-book__actions">
              <button className="btn btn--primary btn--large" onClick={onOpenStory} data-track="Story Maker: Enter the story">
                <PlayIcon /> Enter the story
              </button>
              <a className="btn btn--large sc-request" href={scriptMailto(email, "The Story Maker")} data-track="Story Maker: Request the script">
                Request the script
              </a>
            </div>
            <p className="sp-banner__note">A scroll-driven trailer. Best with sound off and the lights low.</p>
          </div>
        </div>
      </section>

      <ComaBanner onOpen={onOpenComa} />

      <div className="side__section">
        <h2>In development</h2>
      </div>

      <div className="sc-wall">
        {IN_DEVELOPMENT.map((s) => (
          <article key={s.title} className="sc-card">
            <img className="sc-card__poster" src={s.poster} alt={s.alt} width={800} height={1200} loading="lazy" />
            <div className="sc-card__text">
              <p className="sp-banner__kicker">{s.format}</p>
              <h3>{s.title}</h3>
              <p className="sc-card__tag">{s.tagline}</p>
              {s.line && <p className="sc-card__line">{s.line}</p>}
              <p className="sc-card__by">{s.by}</p>
              <p className="sc-card__soon">Teaser coming soon</p>
            </div>
          </article>
        ))}
      </div>

      <footer className="side__foot">
        <button className="side__cross" onClick={onOpenBooks} data-track="Screenplays: to Children's Books">
          Reading to little ones? See the children&rsquo;s books <ArrowIcon />
        </button>
      </footer>
    </main>
  );
}
