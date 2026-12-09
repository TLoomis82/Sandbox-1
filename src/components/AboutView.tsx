import type { Profile } from "../data/types";
import { NavLink } from "./NavLink";
import { ArrowIcon } from "./icons";

type Props = { profile: Profile; onGo: (view: "map" | "resume" | "screenplays" | "books") => void };

/** About: who Tyler is, in his own words. The bridge between the career side of the site and the stories. */
export function AboutView({ profile, onGo }: Props) {
  return (
    <main className="about">
      <article className="about__page">
        <img className="about__photo" src="/profile.webp" alt={profile.name} width={576} height={720} />
        <p className="eyebrow">About</p>
        <h1>
          <span>A curious mind.</span> <span>A creative heart.</span> <span>A greater purpose.</span>
        </h1>
        <p className="about__lead">I&rsquo;m {profile.name}: a husband, father, creator and storyteller.</p>

        <p>
          I&rsquo;ve always been fascinated by what could be. For 20 years that has meant building digital products, from
          the Apple Online Store in Cupertino to enterprise data platforms today. Outside the day job it means writing:
          three stories for the screen and four picture books written with my wife, Kiera.
        </p>
        <p>
          To me, creativity is more than imagining something new. It&rsquo;s the chance to make someone feel something,
          see things differently or discover a possibility they never knew existed. I&rsquo;m drawn to the place where
          imagination, technology and humanity meet, and to ideas that seem impossible at first.
        </p>
        <p>
          My faith grounds me. My children inspire my imagination. And Kiera is my greatest inspiration for
          understanding the beauty and power of love.
        </p>
        <p>
          Above all, I want what I create to leave people a little more hopeful than before. Because no matter what
          I&rsquo;m building, designing or writing, one belief remains at the heart of it all:
        </p>
        <p className="about__line">Love is greater.</p>

        <nav className="about__next" aria-label="Keep exploring">
          <NavLink to="map" onGo={() => onGo("map")} data-track="About: Career map">
            <span>The work</span>
            <strong>
              Career map <ArrowIcon />
            </strong>
          </NavLink>
          <NavLink to="resume" onGo={() => onGo("resume")} data-track="About: Resume">
            <span>The details</span>
            <strong>
              Resume <ArrowIcon />
            </strong>
          </NavLink>
          <NavLink to="screenplays" onGo={() => onGo("screenplays")} data-track="About: Screenplays">
            <span>For the screen</span>
            <strong>
              Screenplays <ArrowIcon />
            </strong>
          </NavLink>
          <NavLink to="books" onGo={() => onGo("books")} data-track="About: Children's Books">
            <span>For story time</span>
            <strong>
              Children&rsquo;s books <ArrowIcon />
            </strong>
          </NavLink>
        </nav>
      </article>
    </main>
  );
}
