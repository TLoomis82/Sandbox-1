import { useRef } from "react";
import { ArrowIcon, PlayIcon } from "./icons";
import { StoryPoster } from "./StoryPoster";
import { useStoryTeaser } from "./ComaTrailer";
import { ComaBanner } from "./ComaBanner";
import { UnwrittenBanner } from "./UnwrittenBanner";
import { tilt, useBannerParallax } from "../lib/useBannerParallax";

type Props = { email: string; onOpenStory: () => void; onOpenComa: () => void; onOpenPath: () => void; onBack: () => void; onOpenBooks: () => void };

const scriptMailto = (email: string, title: string) =>
  `mailto:${email}?subject=${encodeURIComponent(`Script request: ${title}`)}&body=${encodeURIComponent(
    `Hi Tyler,\n\nI'd like to read ${title}.\n\nName:\nCompany:\n\n`,
  )}`;

/** Screenplays: a poster wall for the scripts, starting with The Story Maker. */
export function ScreenplaysPage({ email, onOpenStory, onOpenComa, onOpenPath, onBack, onOpenBooks }: Props) {
  const scroller = useRef<HTMLElement>(null);
  useBannerParallax(scroller);
  const teaser = useStoryTeaser("banner");

  return (
    <main className="side" ref={scroller}>
      <header className="side__head">
        <button className="side__back" onClick={onBack} data-track="Screenplays: back to Side projects">
          <ArrowIcon /> Side projects
        </button>
        <p className="eyebrow">Screenplays</p>
        <h1>Stories for the screen.</h1>
        <p className="muted">Original scripts from Tyler Grant Loomis. Watch a teaser, then ask for the script.</p>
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
              <button className="btn btn--primary btn--large" onClick={teaser.watch} data-track="Story Maker: Watch the concept teaser">
                <PlayIcon /> Watch the concept teaser · 1:38
              </button>
              <button className="btn btn--large sc-request" onClick={onOpenStory} data-track="Story Maker: Enter the story">
                Enter the story
              </button>
              <a className="btn btn--large sc-request" href={scriptMailto(email, "The Story Maker")} data-track="Story Maker: Request the script">
                Request the script
              </a>
            </div>
            <p className="sp-banner__note">Watch the teaser with sound on, or scroll the story with the lights low.</p>
          </div>
        </div>
      </section>

      {teaser.dialog}

      <ComaBanner onOpen={onOpenComa} />

      <UnwrittenBanner onOpen={onOpenPath} />

      <footer className="side__foot">
        <button className="side__cross" onClick={onOpenBooks} data-track="Screenplays: to Children's Books">
          Reading to little ones? See the children&rsquo;s books <ArrowIcon />
        </button>
      </footer>
    </main>
  );
}
