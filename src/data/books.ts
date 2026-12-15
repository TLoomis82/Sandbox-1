/** Children's books on the Side Projects page. Each opens a teaser themed like the book itself. */
export type BookId = "gobbledygook" | "vitamemes" | "remya" | "sir-talks-a-lot";

export const BOOK_IDS: BookId[] = ["gobbledygook", "vitamemes", "remya", "sir-talks-a-lot"];

export const isBookId = (v: string): v is BookId => (BOOK_IDS as string[]).includes(v);

/**
 * Selling the books. Each book can be sold three ways: a hardcover (hardcover,
 * the id from its Lulu buy button), a PDF (buyUrl, the checkout link) and a
 * paperback (paperbackUrl, the book's Amazon page). Fill one in and its button
 * appears. While a book has none, it is "Coming soon". Until the paperback is
 * out the waitlist button stays. The PDFs themselves must never be added to this
 * repo: it is public.
 */
export type BookSale = { price: string; buyUrl: string; paperbackUrl: string; paperbackPrice: string; hardcover: string; hardcoverPrice: string };
export const BOOK_SALES: Record<BookId, BookSale> = {
  gobbledygook: { price: "$4.99", buyUrl: "https://tyler-loomis.kit.com/products/gobbledygook-pdf", paperbackUrl: "https://www.amazon.com/dp/B0HW6Z5NQC", paperbackPrice: "$16.99", hardcover: "3c159a13-4cbd-4807-84e5-e7519d7fbd51", hardcoverPrice: "$26.99" },
  vitamemes: { price: "$4.99", buyUrl: "https://tyler-loomis.kit.com/products/vitamemes-pdf", paperbackUrl: "https://www.amazon.com/dp/B0HVYBQQ8C", paperbackPrice: "$15.99", hardcover: "b9f8e70b-1793-44d1-bf4b-4dd3b4901c1a", hardcoverPrice: "$24.99" },
  remya: { price: "$4.99", buyUrl: "https://tyler-loomis.kit.com/products/remya-pdf", paperbackUrl: "https://www.amazon.com/dp/B0HVNL84WC", paperbackPrice: "$16.99", hardcover: "70899ea7-95f7-4351-9747-c20e88fe980b", hardcoverPrice: "$26.99" },
  "sir-talks-a-lot": { price: "$4.99", buyUrl: "https://tyler-loomis.kit.com/products/sir-talks-pdf", paperbackUrl: "https://www.amazon.com/dp/B0HW1JB1F8", paperbackPrice: "$16.99", hardcover: "a15ee9c4-bf0c-4f72-82db-68910d62921c", hardcoverPrice: "$25.99" },
};

/** All four PDFs sold as one Kit product. Leave url empty to hide the offer. */
export const PDF_BUNDLE = {
  name: "The Snuggle Time Collection",
  price: "$14.99",
  saves: "$4.97",
  url: "https://tyler-loomis.kit.com/products/cuddlebundle-pdf",
};

/** What a book's waitlist is still for: "PDF and paperback", "PDF", "Paperback", or "" once both are out. */
export const waitingFor = (book: BookId) => {
  const { buyUrl, paperbackUrl } = BOOK_SALES[book];
  return !buyUrl && !paperbackUrl ? "PDF and paperback" : !buyUrl ? "PDF" : !paperbackUrl ? "Paperback" : "";
};

/** The "coming soon" line for a book that is partly out, or "" when nothing or everything is out. */
export const moreSoon = (book: BookId) => {
  const { buyUrl, paperbackUrl, hardcover } = BOOK_SALES[book];
  return (hardcover || buyUrl || paperbackUrl) && waitingFor(book) ? `${waitingFor(book)} coming soon` : "";
};

/** Every friend in the bowl, in book order. Art lives in /side/books/vita/<id>.webp. */
export const VITA_FRIENDS = [
  "apple",
  "orange",
  "pineapple",
  "cherries",
  "kiwi",
  "banana",
  "blueberries",
  "strawberry",
  "kale",
  "walnut",
  "carrot",
  "avocado",
  "turmeric",
  "asparagus",
  "pumpkin",
  "beet",
  "lettuce",
  "broccoli",
  "pea",
  "mango",
  "onion",
] as const;

export const vitaArt = (id: string) => `/side/books/vita/${id}.webp`;

/** A VitaMemes friend: its lines from the book, its "bite" of nutrition and its page color. */
export type VitaFriend = { name: string; color: string; lines: string[]; bite: string };

/** The friends the site lets visitors play with. The rest stay in the book. */
export const VITA_CAST: Record<string, VitaFriend> = {
  apple: {
    name: "Apple",
    color: "#56742a",
    lines: ["Hi. I’m Apple. Remember me?", "It’s picture day! Everybody in the picture!"],
    bite: "Crunch first, jelly later! My pectin is a fiber that mixes with water to make a soft gel. It slows the trip your snack takes through your tummy.",
  },
  orange: {
    name: "Orange",
    color: "#b34e04",
    lines: ["Exsqueeze me!", "Is there room for one more round guy?"],
    bite: "Scraped knee? My vitamin C helps your skin make collagen. Think of it as the thread your body uses to stitch a scrape back together.",
  },
  pumpkin: {
    name: "Pumpkin",
    color: "#aa5018",
    lines: ["Pardon me! Scooch a smidge?", "Maybe a pumpkin-sized smidge?"],
    bite: "My beta-carotene turns into vitamin A. It helps keep the soft lining inside your nose healthy. Give that little nose a wiggle!",
  },
  strawberry: {
    name: "Strawberry",
    color: "#a13041",
    lines: ["I wore my very best hat.", "Kale, who did your hair?"],
    bite: "Who’s on germ patrol? Your white blood cells! My vitamin C helps those tiny guards do their job. Hats off to the crew!",
  },
  kale: {
    name: "Kale",
    color: "#457032",
    lines: ["These curls?", "I woke up like this."],
    bite: "My curly leaves carry lutein. It settles at the back of your eyes and filters some of the blue light that comes in. A leafy little light filter!",
  },
  broccoli: {
    name: "Broccoli",
    color: "#456e32",
    lines: ["I love my new do.", "Wait. Is there a PEA in my hair?"],
    bite: "My tiny treetops hold calcium. It helps make the hard outside of your teeth. Give me a great big dinosaur CHOMP!",
  },
  pea: {
    name: "Pea",
    color: "#42762b",
    lines: ["Psst! Down here!", "Can I stand on somebody’s toe... peeaas?"],
    bite: "For such a little pea, I pack protein! Your legs use its building blocks to grow muscle. What will those legs hop over next?",
  },
  beet: {
    name: "Beet",
    color: "#912447",
    lines: ["Hold still?", "With THIS beat?", "Bum ba-da BUM!"],
    bite: "My nitrates help your body tell its blood vessels to relax a little wider. Whoosh! More room for blood to flow.",
  },
  walnut: {
    name: "Walnut",
    color: "#795236",
    lines: ["Hi. It’s Walnut.", "I did a thing."],
    bite: "My omega-3 fats help build the thin coat around each brain cell. Now imagine a brain cell in a polka-dot coat. What would you draw on yours?",
  },
  avocado: {
    name: "Avocado",
    color: "#546922",
    lines: ["Ah-fah-cado about me."],
    bite: "Mash me on toast! My vitamin B5 helps your cells turn food into energy. Even your littlest pinky needs some for a wiggle.",
  },
};

/** A short list of honest reasons to bring the book home. Shown near the end of every teaser. */
export type Reason = { title: string; text: string };

export const GOBBLEDYGOOK_REASONS: Reason[] = [
  {
    title: "The grown-up does the silly part",
    text: "A secret cue tells the reader which voice to put on. The page of nonsense does the rest. Kids get a show, not a lesson.",
  },
  {
    title: "Thirteen voices, never the same twice",
    text: "A pirate, a queen, a robot, a sleepy giant. Many cues come with a second voice to try, so the next read sounds different.",
  },
  {
    title: "There is no wrong way to read it",
    text: "None of the words are real. If one trips the reader up, that might be the best noise of all.",
  },
  {
    title: "The last voice belongs to your kid",
    text: "The book ends by handing over the job: pick a voice, make up a word, and the grown-up has to say it exactly that way.",
  },
];

export const VITAMEMES_REASONS: Reason[] = [
  {
    title: "Twenty-one funny faces",
    text: "Every fruit, veggie and one proud walnut gets a joke of its own. Kids pick a favorite fast, and then they want to do the voice.",
  },
  {
    title: "One true bite on every page",
    text: "Under each joke is one small fact about what that food does for a growing body, in words a kid would use, from your tummy to your toes.",
  },
  {
    title: "It ends in the kitchen",
    text: "The last page invites readers to pick one friend to meet in the kitchen. Give it a sniff. Take a little bite if you feel like it.",
  },
  {
    title: "Made to be read out loud",
    text: "Short lines, big voices and one group shout at the end. Everybody say FRUUUUIT.",
  },
];

/** The one byline every children's book uses. */
export const BOOK_BYLINE = "Written by Tyler Grant Loomis & Kiera Loomis";

export const REMYA_TITLE = "Remya and The Curious Case of Peculiar Hair";
/** How to say her name, in plain respelling with the stressed syllable in capitals. */
export const REMYA_SAY = "rem-EYE-uh";

export const REMYA_REASONS: Reason[] = [
  {
    title: "A curl kids can’t stop watching",
    text: "It steals the toothbrush, lifts the cookie and drops two socks on the cat. Little listeners spot the trouble before Remya does.",
  },
  {
    title: "“My turn” becomes “our turn”",
    text: "Asking first. Taking a corner each. Sharing a job. The lesson lands because it is funny first, and nobody gets a lecture.",
  },
  {
    title: "First-day courage",
    text: "The story walks right up to the preschool door, names the shivery feeling, takes one slow breath and finds a brave way in.",
  },
  {
    title: "A closing note for the hard days",
    text: "The last page, “Little by Little”, reminds kids that everyone grows at their own pace. Take a breath. Ask for a hug. Try again.",
  },
];

export const SIR_REASONS: Reason[] = [
  {
    title: "Rhymes that bounce",
    text: "The whole story is told in rhyme, so it is as much fun to read out loud as it is to hear.",
  },
  {
    title: "A dragon named Finny. A horse named Steve.",
    text: "Sidekicks kids will ask for by name, in a village packed with faces to point at.",
  },
  {
    title: "Listening saves the day",
    text: "The knight who talks a lot learns that a story only works when everyone remembers to pause for another.",
  },
  {
    title: "A page-turn worth waiting for",
    text: "The whole book builds to one very loud surprise. Expect to be asked to read it again.",
  },
];

/**
 * The Kit (kit.com) form each book's waitlist signs up to. One form per book,
 * so each form's subscriber count is the interest in that book.
 */
export const WAITLIST_FORMS: Record<BookId, string> = {
  remya: "10289013",
  "sir-talks-a-lot": "10289040",
  vitamemes: "10289049",
  gobbledygook: "10289053",
};

/**
 * A separate Kit form that counts who would want an interactive iPad version.
 * Empty until that form exists; the tick is still counted in analytics.
 */
export const IPAD_INTEREST_FORM = "";

/** One book on the Children's Books shelf, in shelf order. */
export type ShelfBook = {
  id: BookId;
  title: string;
  kind: string;
  ages: string;
  hook: string;
  poster: string;
  alt: string;
  width: number;
  height: number;
  /** Color behind the cover, taken from the book. */
  color: string;
  track: string;
};

export const BOOK_SHELF: ShelfBook[] = [
  {
    id: "remya",
    title: REMYA_TITLE,
    kind: "Picture book",
    ages: "Ages 1 to 8",
    hook: "A little girl whose hair has a mind of its own.",
    poster: "/side/books/remya-poster.webp",
    alt: "Cover of Remya and The Curious Case of Peculiar Hair",
    width: 1080,
    height: 1360,
    color: "#bfe3df",
    track: "Remya",
  },
  {
    id: "sir-talks-a-lot",
    title: "Sir Talks a Lot",
    kind: "Rhyming picture book",
    ages: "Ages 1 to 8",
    hook: "A very small knight with a very big gift for talking.",
    poster: "/side/books/sir-talks-a-lot-poster.webp",
    alt: "Cover of Sir Talks a Lot: A Knight, His Dragon, and His Horse",
    width: 1205,
    height: 1205,
    color: "#f6d3b4",
    track: "Sir Talks a Lot",
  },
  {
    id: "vitamemes",
    title: "Fruit Bowl Picture Day",
    kind: "VitaMemes picture book",
    ages: "Ages 1 to 8",
    hook: "It is picture day, and everybody wants in the bowl.",
    poster: "/side/books/vitamemes-poster.webp",
    alt: "Cover of VitaMemes: Fruit Bowl Picture Day",
    width: 1440,
    height: 1008,
    color: "#dfe8c9",
    track: "VitaMemes",
  },
  {
    id: "gobbledygook",
    title: "The Gobbledygook Book",
    kind: "Read-aloud picture book",
    ages: "Ages 1 to 8",
    hook: "Silly words and even sillier voices.",
    poster: "/side/books/gobbledygook-poster.webp",
    alt: "Cover of The Gobbledygook Book",
    width: 1198,
    height: 1198,
    color: "#22213d",
    track: "Gobbledygook",
  },
];
