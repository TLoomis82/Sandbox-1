import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { pathFor } from "../lib/routes";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick"> & {
  /** The view this leads to: "resume", "books", "story", a book id... (see share-pages.ts). */
  to: string;
  onGo: () => void;
};

/**
 * A real link to one of the site's pages. A plain click or tap changes the view in place,
 * as the buttons did; search engines can follow it, and it can be opened in a new tab or copied.
 * Styled like the button it replaces (a.navlink in styles.css).
 */
export function NavLink({ to, onGo, className, ...rest }: Props) {
  const go = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onGo();
  };
  return <a {...rest} className={`navlink ${className ?? ""}`} href={pathFor(to)} onClick={go} draggable={false} />;
}
