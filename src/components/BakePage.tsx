import Link from "next/link";
import { Arrow } from "./Arrow";
import { BakeCard } from "./BakeCard";
import { Parallax } from "./Parallax";
import { Slot } from "./Slot";
import { StretchText } from "./StretchText";
import { SwingStamp } from "./SwingStamp";
import { type Bake, site } from "~/content/site";
import { cx } from "~/lib/cx";
import { lightTones } from "~/lib/tones";

/** The top of a bake's page: dark like the home hero, so the page flips light as you scroll. */
export function BakeHero({ bake }: { bake: Bake }) {
  const { bakePage } = site;
  const words = bake.name.split(" ");
  const last = words.pop() ?? "";
  return (
    <section id="top" className="bake-hero gutter">
      <nav className="crumbs eyebrow" aria-label="Breadcrumb">
        <a href={bakePage.backHref}>
          <Arrow className="crumbs-back" /> {bakePage.back}
        </a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">({bake.category})</span>
      </nav>
      <div className="bake-hero-grid">
        <div className="bake-hero-text">
          <StretchText
            as="h1"
            className="bake-title"
            before={words.join(" ")}
            accent={last}
          />
          <p className="lead">{bake.summary}</p>
          <div className="bake-buy">
            <p>
              <span className="eyebrow">{bakePage.priceLabel}</span>
              <span className="bake-price">{bake.price}</span>
            </p>
            <a className="btn" href={bakePage.order.href}>
              {bakePage.order.label} <Arrow />
            </a>
          </div>
        </div>
        <div className="bake-hero-image">
          <Slot
            slot={bake.image}
            priority
            sizes="(max-width: 767px) 100vw, 50vw"
          />
          <span className="price-sticker" aria-hidden="true">
            {bake.price}
          </span>
        </div>
      </div>
    </section>
  );
}

/** Description, facts, ingredients and allergens on the bake's own colour. */
export function BakeDetails({ bake }: { bake: Bake }) {
  const { bakePage } = site;
  return (
    <section
      className={cx("bake-details", !lightTones.has(bake.tint) && "is-inverse")}
      style={{ backgroundColor: `var(--color-${bake.tint})` }}
    >
      <div className="gutter bake-details-grid">
        <div className="bake-desc">
          <p className="eyebrow" data-fade>
            {bakePage.detailsEyebrow}
          </p>
          <p className="bake-desc-text" data-fade>
            {bake.description}
          </p>
        </div>
        <dl className="facts" data-fade>
          {bake.facts.map((f) => (
            <div key={f.label}>
              <dt className="eyebrow">{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
        <div className="bake-notes" data-fade>
          <h2 className="eyebrow">{bakePage.ingredientsLabel}</h2>
          <p>{bake.ingredients}</p>
          <h2 className="eyebrow">{bakePage.allergensLabel}</h2>
          <p>{bake.allergens}</p>
        </div>
      </div>
    </section>
  );
}

/** Two more photos, offset, each with a gentle parallax. */
export function BakeGallery({ bake }: { bake: Bake }) {
  if (!bake.gallery.length) return null;
  return (
    <section
      className="bake-gallery gutter"
      aria-label={site.bakePage.galleryLabel}
    >
      {bake.gallery.map((img, i) => (
        <Parallax
          key={img.alt}
          slot={img}
          className={`gallery-${(i % 2) + 1}`}
          sizes="(max-width: 767px) 100vw, 50vw"
        />
      ))}
    </section>
  );
}

/** Other bakes on a small scrapbook, with the swinging stamp, plus previous / next. */
export function MoreBakes({ bake }: { bake: Bake }) {
  const { bakes, bakePage } = site;
  const all = bakes.items;
  const at = all.findIndex((b) => b.slug === bake.slug);
  const pick = (offset: number) =>
    all[(at + offset + all.length) % all.length]!;
  const more = Array.from(
    { length: Math.min(bakePage.moreCount, all.length - 1) },
    (_, i) => pick(i + 1),
  );
  const prev = pick(-1);
  const next = pick(1);
  return (
    <section className="more-bakes">
      <SwingStamp text={bakes.stamp} />
      <div className="gutter more-inner">
        <p className="eyebrow" data-fade>
          {bakePage.moreEyebrow}
        </p>
        <h2 className="h2" data-fade>
          {bakePage.moreHeadingBefore}{" "}
          <em className="accent">{bakePage.moreHeadingAccent}</em>
        </h2>
        <ul className="more-grid">
          {more.map((b, i) => (
            <li key={b.slug} className={`more-${i + 1}`}>
              <BakeCard
                item={b}
                viewLabel={bakes.viewLabel}
                sizes="(max-width: 767px) 100vw, 33vw"
              />
            </li>
          ))}
        </ul>
        <nav className="pager" aria-label="More bakes">
          <Link href={`/bakes/${prev.slug}`} className="pager-link">
            <Arrow className="pager-prev" />
            <span>
              <span className="eyebrow">{bakePage.previous}</span>
              <span className="pager-name">{prev.name}</span>
            </span>
          </Link>
          <Link href={`/bakes/${next.slug}`} className="pager-link is-next">
            <span>
              <span className="eyebrow">{bakePage.next}</span>
              <span className="pager-name">{next.name}</span>
            </span>
            <Arrow />
          </Link>
        </nav>
      </div>
    </section>
  );
}
