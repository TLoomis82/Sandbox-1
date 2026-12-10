import { useRef } from "react";
import { ArrowIcon, PlayIcon } from "./icons";
import { StoryPoster } from "./StoryPoster";
import { ComaBanner } from "./ComaBanner";
import { UnwrittenBanner } from "./UnwrittenBanner";
import { tilt, useBannerParallax } from "../lib/useBannerParallax";
import { NavLink } from "./NavLink";

type Props = { email: string; onOpenStory: () => void; onOpenComa: () => void; onOpenPath: () => void; onBack: () => void; onOpenBooks: () => void };

const scriptMailto = (email: string, title: string) =>
  `mailto:${email}?subject=${encodeURIComponent(`Script request: ${title}`)}&body=${encodeURIComponent(
    `Hi Tyler,\n\nI'd like to read ${title}.\n\nName:\nCompany:\n\n`,
  )}`;

/** Screenplays: a poster wall for the scripts, starting with The Story Maker. */
export function ScreenplaysPage({ email, onOpenStory, onOpenComa, onOpenPath, onBack, onOpenBooks }: Props) {
  const scroller = useRef<HTMLElement>(null);
  useBannerParallax(scroller);

  return (
    <main className="side" ref={scroller}>
      <header className="side__head">
        <NavLink to="side" onGo={onBack} className="side__back" data-track="Screenplays: back to Side projects">
          <ArrowIcon /> Side projects
        </NavLink>
        <p className="eyebrow">Screenplays</p>
        <h1>Stories for the screen.</h1>
        <p className="muted">Original scripts from Tyler Grant Loomis. Watch a teaser, then ask for the script.</p>
      </header>

      <section className="sp-banner sp-banner--story" {...tilt}>
        <div className="sp-banner__bg" style={{ backgroundImage: "url(/side/story-maker-poster.webp)" }} aria-hidden />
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
              <button className="btn btn--primary btn--large" onClick={onOpenStory} data-track="Story Maker: Watch the concept teaser">
                <PlayIcon /> Watch the concept teaser · 1:38
              </button>
              <a className="btn btn--large sc-request" href={scriptMailto(email, "The Story Maker")} data-track="Story Maker: Request the script">
                Request the script
              </a>
            </div>
            <p className="sp-banner__note">Best with sound on and the lights low.</p>
          </div>
        </div>
      </section>

      <ComaBanner onOpen={onOpenComa} />

      <UnwrittenBanner onOpen={onOpenPath} />

      <section className="sc-heart" aria-labelledby="sc-heart-title">
        <p className="eyebrow">From the writer</p>
        <h2 id="sc-heart-title">The Heart Behind My Stories</h2>
        <p>
          I’ve always had a big heart for people. I find myself drawn to the struggles we carry quietly, the
          relationships that shape us, and the moments that change who we are forever.
        </p>
        <p>
          When I write, I take something deeply human and introduce something seemingly impossible. I love exploring
          worlds that challenge what we believe about love, loss, and the very nature of our existence.
        </p>
        <p>And if you ever wonder why love finds its way into every story I write, you should meet my wife, Kiera.</p>
        <p>
          So much of what I understand about love comes from loving her and being loved by her. She is, in so many ways,
          the inspiration behind the heart of my stories. I could spend the rest of my life writing love stories and
          still fall short of capturing just how much I love that woman. But I think a little piece of that love finds
          its way onto every page.
        </p>
        <p>
          At the heart of every story I create is a desire to give people hope. To remind them that even in their
          darkest moments, there is a possibility of healing, redemption, and becoming stronger than they ever imagined.
        </p>
        <p>
          I want someone watching one of my stories to see a little of themselves in it. To think, “I know what that
          feels like,” and eventually, “Maybe I can get through this, too.”
        </p>
        <p>
          Whether it’s the love between a husband and wife, a father and son, or the love God has for each of us, there
          is a common thread woven throughout everything I write.
        </p>
        <p>Because regardless of what we face, what we lose, or how far we’ve fallen, I believe one thing remains true.</p>
        <p className="sc-heart__line">Love is greater.</p>
        <blockquote>
          <p>“Love never gives up, never loses faith, is always hopeful, and endures through every circumstance.”</p>
          <cite>1 Corinthians 13:7 (NLT)</cite>
        </blockquote>
        <p className="sc-heart__by">Tyler Grant Loomis</p>
      </section>

      <footer className="side__foot">
        <NavLink to="books" onGo={onOpenBooks} className="side__cross" data-track="Screenplays: to Children's Books">
          Reading to little ones? See the children&rsquo;s books <ArrowIcon />
        </NavLink>
      </footer>
    </main>
  );
}
