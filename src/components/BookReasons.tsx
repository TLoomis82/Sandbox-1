import type { Reason } from "../data/books";

type Props = { title: string; reasons: Reason[]; kicker?: string };

/** "Reasons to bring it home": a numbered card per reason, styled by the teaser it sits in. */
export function BookReasons({ title, reasons, kicker = "Why bring it home" }: Props) {
  return (
    <section className="bk-page bk-reasons" data-page>
      <div className="bk-reasons__inner">
        <p className="bk-reasons__kicker rise">{kicker}</p>
        <h2 className="rise" style={{ "--d": 1 } as React.CSSProperties}>
          {title}
        </h2>
        <ol className="bk-reasons__list">
          {reasons.map((r, i) => (
            <li key={r.title} className="rise" style={{ "--d": 2 + i } as React.CSSProperties}>
              <span className="bk-reasons__n" aria-hidden>
                {i + 1}
              </span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
