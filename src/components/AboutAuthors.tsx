/**
 * "About the Authors", word for word from the back of the books, with the
 * authors' photo. It closes every children's book teaser and takes its colors
 * from the teaser it sits in.
 */
export function AboutAuthors() {
  return (
    <section className="bk-page bk-authors" data-page>
      <div className="bk-authors__inner">
        <img
          className="bk-authors__photo rise"
          src="/side/books/authors.webp"
          alt="Tyler Grant Loomis and Kiera Loomis standing together outdoors, smiling"
          width={520}
          height={1129}
          loading="lazy"
          draggable={false}
        />
        <div className="bk-authors__text">
          <h2 className="rise">About the Authors</h2>
          <p className="rise" style={{ "--d": 1 } as React.CSSProperties}>
            <strong>Tyler Grant Loomis</strong> grew up in Livermore, California. He’s been a kid since the day he was born, and so far he sees no
            reason to stop. He loves dreaming up stories about the people he’s met along the way. And if a new story gives him an excuse to pull up a
            chair beside his beautiful wife, Kiera? Well, that’s his favorite part.
          </p>
          <p className="rise" style={{ "--d": 2 } as React.CSSProperties}>
            <strong>Kiera Loomis</strong> grew up in Alamo, California, and has spent years teaching children. She has a gift for finding the question
            that gets a quiet child talking or the silly little idea that makes everyone want a turn. Tyler would tell you she brings beauty to
            whatever she puts her mind to. Pick up one of their books, and you’ll find a little of her there.
          </p>
          <p className="rise" style={{ "--d": 3 } as React.CSSProperties}>
            Together, Tyler and Kiera have four children who supply much of the inspiration and a fair amount of the craziness. Their hope is that
            somewhere in these pages, a child you love scoots a little closer, points to a favorite part, and says, “Read that one again.” That extra
            minute together is what they wrote it for.
          </p>
          <p className="bk-authors__sign rise" style={{ "--d": 4 } as React.CSSProperties}>
            <em>With love from our family to yours,</em>
            <strong>Tyler &amp; Kiera</strong>
            <span>John 3:16</span>
          </p>
        </div>
      </div>
    </section>
  );
}
