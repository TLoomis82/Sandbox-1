/**
 * Addresses that exist only so a shared link shows the right preview:
 * tylerloomis.com/books, /remya and so on. Message apps read the preview from
 * the page's own HTML and ignore anything after a #, so each address gets a
 * copy of index.html with its own title, description and image. The copy is
 * the real site: a small script in index.html opens the matching view.
 * Images are 1200x630 JPEGs in public/share/, named after the address.
 */
export type SharePage = { slug: string; view: string; title: string; description: string; alt: string };

const BY = "Written by Tyler Grant Loomis & Kiera Loomis.";

export const SHARE_PAGES: SharePage[] = [
  {
    slug: "books",
    view: "books",
    title: "Children's Books by Tyler & Kiera Loomis",
    description: "Four picture books made for snuggling up and reading out loud. Peek inside each one and join the waitlist.",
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
  },
  {
    slug: "sir-talks-a-lot",
    view: "sir-talks-a-lot",
    title: "Sir Talks a Lot: A Knight, His Dragon, and His Horse",
    description: `A very small knight with a very big gift for talking. A rhyming picture book for ages 1 to 8. ${BY}`,
    alt: "Cover of Sir Talks a Lot: a small knight on a village path with a purple dragon and a cream-colored horse",
  },
  {
    slug: "fruit-bowl-picture-day",
    view: "vitamemes",
    title: "VitaMemes: Fruit Bowl Picture Day",
    description: `It is picture day, and everybody wants in the bowl. A picture book for ages 1 to 8. ${BY}`,
    alt: "Cover of VitaMemes: Fruit Bowl Picture Day, with an apple, a carrot, cherries, a beet and broccoli",
  },
  {
    slug: "gobbledygook",
    view: "gobbledygook",
    title: "The Gobbledygook Book",
    description: `Silly words and even sillier voices. A read-aloud picture book for ages 1 to 8. ${BY}`,
    alt: "Cover of The Gobbledygook Book: a book of silly words and even sillier voices",
  },
  {
    slug: "man-in-coma",
    view: "man-in-coma",
    title: "Man in Coma | A mystery series by Tyler Grant Loomis",
    description: "Seven days in a hospital bed. A scar that took years to heal. Watch the concept teaser.",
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
