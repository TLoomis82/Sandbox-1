import { ArrowIcon } from "./icons";
import { BOOK_SHELF } from "../data/books";
import { NavLink } from "./NavLink";

type Props = { onOpenScreenplays: () => void; onOpenBooks: () => void };

/** Side projects: two doors, one to the screenplays and one to the children's books. */
export function SideProjectsView({ onOpenScreenplays, onOpenBooks }: Props) {
  return (
    <main className="side side--doors">
      <header className="side__head">
        <p className="eyebrow">Side projects</p>
        <h1>Stories, outside the day job.</h1>
        <p className="muted">Creative work that has nothing to do with data, and everything to do with how I like to build an experience.</p>
      </header>

      <div className="doors">
        <NavLink to="screenplays" onGo={onOpenScreenplays} className="door door--screen" data-track="Side projects: Screenplays door">
          <span className="door__bg" style={{ backgroundImage: "url(/side/story-maker-poster.webp)" }} aria-hidden />
          <span className="door__art door__art--poster" aria-hidden>
            <img src="/side/unwritten-path-poster.webp" alt="" width={800} height={1200} style={{ "--i": 0 } as React.CSSProperties} />
            <img src="/side/story-maker-poster.webp" alt="" width={878} height={1536} style={{ "--i": 1 } as React.CSSProperties} />
            <img src="/side/man-in-coma-poster.webp" alt="" width={800} height={1200} style={{ "--i": 2 } as React.CSSProperties} />
          </span>
          <span className="door__text">
            <span className="door__kicker">For the screen</span>
            <span className="door__title">Screenplays</span>
            <span className="door__line">The Story Maker, The UnWritten Path and Man in Coma, each with a concept teaser to watch.</span>
            <span className="door__go">
              Step inside <ArrowIcon />
            </span>
          </span>
        </NavLink>

        <NavLink to="books" onGo={onOpenBooks} className="door door--books" data-track="Side projects: Children's Books door">
          <span className="door__art door__art--fan" aria-hidden>
            {BOOK_SHELF.map((b, i) => (
              <img key={b.id} src={b.poster} alt="" width={b.width} height={b.height} style={{ "--i": i } as React.CSSProperties} />
            ))}
          </span>
          <span className="door__text">
            <span className="door__kicker">For story time</span>
            <span className="door__title">Children&rsquo;s Books</span>
            <span className="door__line">Four picture books made for snuggling up and reading out loud, each with a peek inside to play with.</span>
            <span className="door__go">
              Open the shelf <ArrowIcon />
            </span>
          </span>
        </NavLink>
      </div>
    </main>
  );
}
