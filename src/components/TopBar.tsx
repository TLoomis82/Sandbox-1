import type { Profile } from "../data/types";
import { OPEN_FOR_WORK } from "../../share-pages";
import { NavLink } from "./NavLink";

/** "screenplays" and "books" are the two pages inside Side Projects. */
export type View = "map" | "resume" | "services" | "side" | "screenplays" | "books" | "about";

const TABS: { view: View; label: string }[] = [
  { view: "map", label: "Map" },
  { view: "resume", label: "Resume" },
  { view: "services", label: OPEN_FOR_WORK ? "Services" : "What I Do" },
  { view: "side", label: "Side Projects" },
];

/** "Side Projects" drops its second word on narrow phones. */
function TabLabel({ label }: { label: string }) {
  const [first, ...rest] = label.split(" ");
  // "What I Do" stays whole: "What" on its own says nothing.
  if (!rest.length || label === "What I Do") return <>{label}</>;
  return (
    <>
      {first}
      <span className="tab-long"> {rest.join(" ")}</span>
    </>
  );
}

type Props = {
  profile: Profile;
  view: View;
  onViewChange: (v: View) => void;
  onHome: () => void;
};

export function TopBar({ profile, view, onViewChange, onHome }: Props) {
  const tab: View = view === "screenplays" || view === "books" ? "side" : view;
  const index = TABS.findIndex((t) => t.view === tab);
  return (
    <header className="topbar">
      <NavLink to="map" onGo={onHome} className="topbar__id glass" data-track="Top bar: name (home)" aria-label="Home" title="Home">
        <img className="topbar__avatar" src="/profile.webp" alt="" />
        <span className="topbar__name">{profile.name}</span>
      </NavLink>

      <nav
        className="segmented glass"
        aria-label="Pages"
        style={{ "--tabs": TABS.length } as React.CSSProperties}
      >
        <span className="segmented__thumb" data-off={index < 0 ? "" : undefined} style={{ transform: `translateX(${Math.max(index, 0) * 100}%)` }} />
        {TABS.map((t) => (
          <NavLink key={t.view} to={t.view} onGo={() => onViewChange(t.view)} aria-current={tab === t.view ? "page" : undefined}>
            <TabLabel label={t.label} />
          </NavLink>
        ))}
      </nav>

      <a className="btn btn--primary topbar__contact" data-track="Top bar: Get in touch" href={`mailto:${profile.email}`}>
        Get in touch
      </a>
    </header>
  );
}
