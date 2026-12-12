import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons";
import { BOOK_SHELF, IPAD_INTEREST_FORM, WAITLIST_FORMS, moreSoon, waitingFor, type BookId } from "../data/books";
import { track } from "../lib/analytics";

/**
 * The book waitlist. Sign-ups go to the book's form in Kit (kit.com), which
 * keeps the list, counts the interest per book and sends the launch email.
 * The forms auto-confirm, so nobody has to click a link in an email first.
 */
const kitUrl = (form: string) => `https://app.kit.com/forms/${form}/subscriptions`;

/**
 * Posts the sign-up to Kit. If the browser will not let the page read Kit's
 * answer, the same form is sent through a hidden frame instead, which needs no
 * answer back.
 */
async function join(formId: string, title: string, email: string): Promise<boolean> {
  const fields = { email_address: email, "fields[book]": title };
  try {
    const body = new FormData();
    Object.entries(fields).forEach(([k, v]) => body.append(k, v));
    const res = await fetch(kitUrl(formId), { method: "POST", body, headers: { Accept: "application/json" } });
    if (!res.ok) return false;
    const json = (await res.json().catch(() => null)) as { status?: string } | null;
    return json?.status !== "failed";
  } catch {
    const frame = document.createElement("iframe");
    frame.name = `kit-${Date.now()}`;
    frame.hidden = true;
    const form = document.createElement("form");
    form.method = "post";
    form.action = kitUrl(formId);
    form.target = frame.name;
    form.hidden = true;
    Object.entries(fields).forEach(([k, v]) => {
      const i = document.createElement("input");
      i.name = k;
      i.value = v;
      form.appendChild(i);
    });
    document.body.append(frame, form);
    form.submit();
    setTimeout(() => {
      frame.remove();
      form.remove();
    }, 15000);
    return true;
  }
}

const EVENT = "waitlist:open";

/** Opens the waitlist dialog for a book, from anywhere. */
export const openWaitlist = (book: BookId) => window.dispatchEvent(new CustomEvent<BookId>(EVENT, { detail: book }));

type State = "idle" | "sending" | "done" | "error";

export function Waitlist({ email: contact }: { email: string }) {
  const [book, setBook] = useState<BookId | null>(null);
  const [state, setState] = useState<State>("idle");
  const [joined, setJoined] = useState<BookId[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      setBook((e as CustomEvent<BookId>).detail);
      setState("idle");
    };
    window.addEventListener(EVENT, onOpen);
    return () => window.removeEventListener(EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!book) return;
    input.current?.focus();
    // Capture, so Escape closes this dialog and not the book teaser underneath it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setBook(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [book]);

  if (!book) return null;
  const info = BOOK_SHELF.find((b) => b.id === book)!;
  const done = state === "done" || joined.includes(book);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    // The hidden field is a trap: people never see it, so only bots fill it in.
    if (data.get("website")) return setState("done");
    setState("sending");
    const email = String(data.get("email"));
    const ipad = data.get("ipad") === "on";
    if (await join(WAITLIST_FORMS[book], info.title, email)) {
      setJoined((j) => [...j, book]);
      setState("done");
      track("waitlist_join", { book: info.title, ipad_interest: ipad ? "yes" : "no" });
      // Would they want an interactive iPad version? Counted on its own list, so it can be answered per book later.
      if (ipad && IPAD_INTEREST_FORM) void join(IPAD_INTEREST_FORM, info.title, email);
    } else {
      setState("error");
    }
  };

  return (
    <div className="wl" role="dialog" aria-modal="true" aria-labelledby="wl-title" onClick={() => setBook(null)}>
      <div className="wl__card" onClick={(e) => e.stopPropagation()}>
        <button className="wl__close" onClick={() => setBook(null)} aria-label="Close">
          <CloseIcon />
        </button>
        <img className="wl__cover" src={info.poster} alt="" width={info.width} height={info.height} />
        {done ? (
          <div className="wl__body" role="status">
            <p className="wl__kicker">You are on the list</p>
            <h2 id="wl-title">See you on launch day.</h2>
            <p>
              An email will arrive the day <em>{info.title}</em> goes live. Until then, the peek inside is free to
              read as many times as the kids ask.
            </p>
            <button className="wl__btn" onClick={() => setBook(null)}>
              Back to the book
            </button>
          </div>
        ) : (
          <form className="wl__body" onSubmit={submit}>
            <p className="wl__kicker">{moreSoon(book) || "Coming soon"}</p>
            <h2 id="wl-title">Be first to read it.</h2>
            <p>
              Leave an email and get one message the day <em>{info.title}</em> goes live {waitingFor(book) === "Paperback" ? "as a paperback" : waitingFor(book) === "PDF" ? "as a PDF" : "as a PDF and a paperback"}.
            </p>
            <p className="wl__trap" aria-hidden>
              <label>
                Leave this empty <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </p>
            <label className="wl__label" htmlFor="wl-email">
              Email
            </label>
            <div className="wl__row">
              <input
                ref={input}
                id="wl-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
              />
              <button className="wl__btn" type="submit" disabled={state === "sending"} data-track={`${info.track}: waitlist submit`}>
                {state === "sending" ? "Adding…" : "Join the waitlist"}
              </button>
            </div>
            <label className="wl__check">
              <input type="checkbox" name="ipad" />
              <span>I would also love an interactive iPad version of this book</span>
            </label>
            {state === "error" ? (
              <p className="wl__fine wl__fine--error" role="alert">
                That did not go through. Try again, or email <a href={`mailto:${contact}?subject=${encodeURIComponent(`Waitlist: ${info.title}`)}`}>{contact}</a>.
              </p>
            ) : (
              <p className="wl__fine">Only used to announce this book. No spam, no sharing.</p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
