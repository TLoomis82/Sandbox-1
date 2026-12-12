import { useSyncExternalStore } from "react";
import { BOOK_SALES, type BookId } from "../data/books";

/**
 * The book bag. It holds what the visitor picked (a book in a format) and the
 * format they picked last, so the next book takes one tap. It is kept in the
 * browser for a week. Nothing here takes payment: each seller has its own
 * checkout (Lulu for hardcovers, Kit for PDFs, Amazon for paperbacks) and the
 * bag hands each group to the right one.
 */
export type Format = "hardcover" | "pdf" | "paperback";
export type BagItem = { book: BookId; format: Format };
type Bag = { items: BagItem[]; pref: Format | null };

const KEY = "tl-bag";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const EMPTY: Bag = { items: [], pref: null };

export const FORMAT_NAME: Record<Format, string> = { hardcover: "Hardcover", pdf: "PDF", paperback: "Paperback" };

/** A book's formats: its price, and whether it is on sale yet. A format with nothing planned is left out. */
export function formatsFor(book: BookId): { format: Format; price: string; out: boolean }[] {
  const s = BOOK_SALES[book];
  return [
    { format: "hardcover" as const, price: s.hardcoverPrice, out: Boolean(s.hardcover) },
    { format: "paperback" as const, price: s.paperbackPrice, out: Boolean(s.paperbackUrl) },
    { format: "pdf" as const, price: s.price, out: Boolean(s.buyUrl) },
  ].filter((f) => f.out || f.format === "paperback");
}

export const priceOf = (item: BagItem) => formatsFor(item.book).find((f) => f.format === item.format)?.price ?? "";
export const dollars = (price: string) => Number(price.replace(/[^0-9.]/g, "")) || 0;

function load(): Bag {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as (Bag & { at?: number }) | null;
    if (!raw || !Array.isArray(raw.items) || Date.now() - (raw.at ?? 0) > WEEK) return EMPTY;
    // Keep only what is still on sale.
    const items = raw.items.filter((i) => BOOK_SALES[i.book] && formatsFor(i.book).some((f) => f.format === i.format && f.out));
    return items.length ? { items, pref: raw.pref ?? null } : EMPTY;
  } catch {
    return EMPTY;
  }
}

let bag: Bag = typeof window === "undefined" ? EMPTY : load();
const listeners = new Set<() => void>();

function set(next: Bag) {
  // An empty bag forgets the last format, so every book goes back to plain "Add to bag".
  if (!next.items.length) next = EMPTY;
  bag = next;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...next, at: Date.now() }));
  } catch {
    /* Private mode: the bag still works until the page is closed. */
  }
  listeners.forEach((l) => l());
}

const same = (a: BagItem, b: BagItem) => a.book === b.book && a.format === b.format;

export const inBag = (item: BagItem) => bag.items.some((i) => same(i, item));
export const addToBag = (item: BagItem) => set({ items: inBag(item) ? bag.items : [...bag.items, item], pref: item.format });
export const removeFromBag = (item: BagItem) => set({ ...bag, items: bag.items.filter((i) => !same(i, item)) });
export const removeFormat = (format: Format) => set({ ...bag, items: bag.items.filter((i) => i.format !== format) });

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useBag = () => useSyncExternalStore(subscribe, () => bag, () => EMPTY);

/** Sent when a book lands in the bag, so the bag can say something. */
export const BAG_FED = "bag:fed";

/** What the bag says when a book lands in it. One line per book, said the first time, then the general ones in turn. */
const BOOK_LINES: Record<BookId, string> = {
  remya: "Hehe, her hair tickles!",
  "sir-talks-a-lot": "Shh. He is still talking in here.",
  vitamemes: "Mmm, I love fruits and veggies.",
  gobbledygook: "Frompity tompity! That means yum.",
};
const LINES = [
  "Yummy!",
  "I could eat these all day.",
  "Mmm, a good one.",
  "More, please!",
  "Nom nom nom.",
  "Ooh, I love this one.",
  "Room for one more?",
  "Bedtime just got better.",
  "This one is a keeper.",
  "Snuggle time, sorted.",
];
const said = new Set<BookId>();
let saidFull = false;
let turn = Math.floor(Math.random() * LINES.length);
export function bagLine(book: BookId): string {
  if (!saidFull && new Set(bag.items.map((i) => i.book)).size === Object.keys(BOOK_LINES).length) {
    saidFull = true;
    return "A full bag! Best day ever.";
  }
  if (!said.has(book)) {
    said.add(book);
    return BOOK_LINES[book];
  }
  turn = (turn + 1) % LINES.length;
  return LINES[turn];
}

/** Opens the bag panel, from anywhere. */
export const BAG_OPEN = "bag:open";
export const openBag = () => window.dispatchEvent(new Event(BAG_OPEN));

/**
 * Flies a small copy of the book's cover from where it was picked to the bag
 * button. Skipped when the visitor asks for less motion.
 */
export function flyToBag(from: Element, poster: string, book: BookId) {
  const target = document.getElementById("bag-button");
  const landed = () => window.dispatchEvent(new CustomEvent<BookId>(BAG_FED, { detail: book }));
  if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return landed();
  // On the shelf the cover itself lifts off; elsewhere a small cover leaves the button.
  const cover = from.closest(".shelf__book")?.querySelector<HTMLElement>(".shelf__cover img");
  const a = (cover ?? from).getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const w = cover ? a.width : 64;
  const h = cover ? a.height : 82;
  const img = document.createElement("img");
  img.src = poster;
  img.alt = "";
  img.className = "bag-fly";
  img.style.cssText = `left:${a.left + a.width / 2 - w / 2}px;top:${a.top + a.height / 2 - h / 2}px;width:${w}px;height:${h}px`;
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const end = Math.min(1, 34 / w);
  const fly = img.animate(
    [
      { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1 },
      { transform: "translate(0, -28px) rotate(-6deg) scale(1.06)", opacity: 1, offset: 0.18 },
      { transform: `translate(${dx * 0.55}px, ${Math.min(dy * 0.3, 0) - 60}px) rotate(12deg) scale(${(1 + end) / 2})`, opacity: 1, offset: 0.62 },
      { transform: `translate(${dx}px, ${dy}px) rotate(6deg) scale(${end})`, opacity: 0.9 },
    ],
    { duration: 820, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
  );
  fly.onfinish = () => {
    img.remove();
    landed();
  };
}
