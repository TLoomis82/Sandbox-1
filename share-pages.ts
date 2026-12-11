/**
 * Every address on the site: tylerloomis.com/resume, /books, /remya and so on.
 * Search engines and message apps read a page's own HTML, so the build writes
 * one HTML file per address with its own title, description, preview image and
 * the page's real content already in it (see vite.config.ts and
 * scripts/prerender.mjs). The app opens the matching view from the address
 * (src/lib/routes.ts).
 * Preview images are 1200x630 JPEGs in public/share/, named after the address,
 * unless `image` points somewhere else.
 */
export type SharePage = {
  slug: string;
  /** What the app opens: a tab, a teaser or a book. Old #links used the same names. */
  view: string;
  title: string;
  description: string;
  alt: string;
  /** Preview image path when it is not /share/<slug>.jpg. */
  image?: string;
  /** Children's books get Book structured data. */
  book?: boolean;
  /** Left out of sitemap.xml when false. */
  listed?: boolean;
};

/**
 * THE SWITCH. false: the Services tab reads as "What I Do", a showcase of skills
 * with no offer of contract work (no packages, no "Start a project", no inquiry
 * emails), at /what-i-do. true: the full "Work with me" page comes back exactly
 * as it was, at /services. Nothing is deleted either way. Change this one word,
 * build and push.
 */
export const OPEN_FOR_WORK = false;

export const SITE = "https://tylerloomis.com";
const HOME_IMAGE = "/og-image.jpg";
const HOME_ALT = "Tyler Grant Loomis, Senior Data Product Manager, beside an interactive career globe";

/** The home page (the career map). Its tags live in index.html; the build checks they match. */
export const HOME_PAGE: SharePage = {
  slug: "",
  view: "map",
  title: "Tyler Grant Loomis | Senior Data Product Manager",
  description:
    "I turn fragmented enterprise data into decisions people can act on, and I design the experience that gets them there.",
  alt: HOME_ALT,
  image: HOME_IMAGE,
};

const BY = "Written by Tyler Grant Loomis & Kiera Loomis.";

export const SHARE_PAGES: SharePage[] = [
  {
    slug: "resume",
    view: "resume",
    title: "Resume | Tyler Grant Loomis, Senior Data Product Manager",
    description:
      "20 years across engineering, UX and data, from the Apple Online Store in Cupertino to enterprise data platforms. Read the full resume or download the PDF.",
    alt: HOME_ALT,
    image: HOME_IMAGE,
  },
  {
    slug: "about",
    view: "about",
    title: "About Tyler Grant Loomis | Creator, storyteller and product leader",
    description:
      "A curious mind. A creative heart. A greater purpose. The person behind the products, the screenplays and the picture books.",
    alt: HOME_ALT,
    image: HOME_IMAGE,
  },
  {
    slug: OPEN_FOR_WORK ? "services" : "what-i-do",
    view: "services",
    title: OPEN_FOR_WORK
      ? "Work with Tyler Grant Loomis | Data products, prototypes and websites"
      : "What Tyler Grant Loomis does | Data products, prototypes and websites",
    description: OPEN_FOR_WORK
      ? "Coded prototypes, data products and polished websites, from idea to proof in days."
      : "Where design, data and code meet: coded prototypes, data products and polished websites.",
    alt: HOME_ALT,
    image: HOME_IMAGE,
    listed: false,
  },
  {
    slug: "side-projects",
    view: "side",
    title: "Side Projects | Screenplays and children's books by Tyler Grant Loomis",
    description: "Stories, outside the day job: original screenplays and children's picture books.",
    alt: "The Story Maker poster: a boy facing a giant wolf made of trees",
    image: "/share/screenplays.jpg",
  },
  {
    slug: "books",
    view: "books",
    title: "Children's Books by Tyler & Kiera Loomis",
    description: "Four picture books made for snuggling up and reading out loud. Peek inside each one and take one home in hardcover.",
    alt: "Four picture book covers standing on a shelf: Remya and The Curious Case of Peculiar Hair, Sir Talks a Lot, Fruit Bowl Picture Day and The Gobbledygook Book",
  },
  {
    slug: "screenplays",
    view: "screenplays",
    title: "Screenplays by Tyler Grant Loomis",
    description: "Original scripts for the screen: The Story Maker, Man in Coma and The UnWritten Path.",
    alt: "The Story Maker poster: a boy facing a giant wolf made of trees",
  },
  {
    slug: "remya",
    view: "remya",
    title: "Remya and The Curious Case of Peculiar Hair",
    description: `A little girl whose hair has a mind of its own. A picture book for ages 1 to 8. ${BY}`,
    alt: "Cover of Remya and The Curious Case of Peculiar Hair: a smiling girl with a great swirl of golden curls",
    book: true,
  },
  {
    slug: "sir-talks-a-lot",
    view: "sir-talks-a-lot",
    title: "Sir Talks a Lot: A Knight, His Dragon, and His Horse",
    description: `A very small knight with a very big gift for talking. A rhyming picture book for ages 1 to 8. ${BY}`,
    alt: "Cover of Sir Talks a Lot: a small knight on a village path with a purple dragon and a cream-colored horse",
    book: true,
  },
  {
    slug: "fruit-bowl-picture-day",
    view: "vitamemes",
    title: "VitaMemes: Fruit Bowl Picture Day",
    description: `It is picture day, and everybody wants in the bowl. A picture book for ages 1 to 8. ${BY}`,
    alt: "Cover of VitaMemes: Fruit Bowl Picture Day, with an apple, a carrot, cherries, a beet and broccoli",
    book: true,
  },
  {
    slug: "gobbledygook",
    view: "gobbledygook",
    title: "The Gobbledygook Book",
    description: `Silly words and even sillier voices. A read-aloud picture book for ages 1 to 8. ${BY}`,
    alt: "Cover of The Gobbledygook Book: a book of silly words and even sillier voices",
    book: true,
  },
  {
    slug: "story-maker",
    view: "story",
    title: "The Story Maker | A screenplay by Tyler Grant Loomis",
    description:
      "An imaginative young boy, reeling from the loss of his father, finds solace in a giant wolf that stalks the woods beside his home. Watch the concept teaser.",
    alt: "The Story Maker poster: a boy facing a giant wolf made of trees",
    image: "/share/screenplays.jpg",
  },
  {
    slug: "man-in-coma",
    view: "man-in-coma",
    title: "Man in Coma | A mystery series by Tyler Grant Loomis",
    description: "Seven days asleep. Seventy-seven years gone. Watch the concept teaser.",
    alt: "A man sinks underwater with his eyes closed as a burning hull breaks up above him. Man in Coma.",
  },
  {
    slug: "unwritten-path",
    view: "unwritten-path",
    title: "The UnWritten Path | A screenplay by Tyler Grant Loomis & Jaclyn Whitt",
    description: "Love finds a way. Press play on the teaser for a romantic sci-fi drama.",
    alt: "Toby and Kate lean toward a glass of water on a table, the water tilted up toward her side. The UnWritten Path.",
  },
];

export const ALL_PAGES: SharePage[] = [HOME_PAGE, ...SHARE_PAGES];
export const pageUrl = (p: SharePage) => (p.slug ? `${SITE}/${p.slug}` : `${SITE}/`);
export const pageImage = (p: SharePage) => SITE + (p.image ?? `/share/${p.slug}.jpg`);
