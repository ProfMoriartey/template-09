"use client";

import { useEffect, useRef } from "react";
import { Arrow } from "./Arrow";
import { BakeCard } from "./BakeCard";
import { SwingStamp } from "./SwingStamp";
import { Typewriter } from "./Typewriter";
import { site } from "~/content/site";
import { onScrollFrame } from "~/lib/frame";
import { motion } from "~/lib/motion";

/**
 * Featured bakes on an uneven "scrapbook" grid.
 * - The section takes a new background colour as each card passes 60% of the screen.
 * - A round stamp sticks at 35vh and swings from side to side past the cards.
 * - Each card links to the bake's own page.
 */
export function Bakes() {
  const { bakes } = site;
  const section = useRef<HTMLElement>(null);

  // Background tint per card.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".card"));
    let current: string | null = null;
    return onScrollFrame(() => {
      const line = motion.tint.threshold * innerHeight;
      let index = -1;
      cards.forEach((c, i) => {
        if (c.getBoundingClientRect().top < line) index = i;
      });
      const tone =
        index < 0
          ? ""
          : (bakes.items[Math.min(index, bakes.items.length - 1)]?.tint ?? "");
      if (tone === current) return;
      current = tone;
      el.style.backgroundColor = tone ? `var(--color-${tone})` : "";
      el.classList.toggle("is-tinted", Boolean(tone));
      el.classList.toggle(
        "is-inverse",
        (bakes.darkTints as string[]).includes(tone),
      );
    });
  }, [bakes.items, bakes.darkTints]);

  return (
    <section ref={section} id="bakes" className="bakes">
      <SwingStamp text={bakes.stamp} />

      <div className="gutter bakes-inner">
        <header className="bakes-head">
          <p className="eyebrow" data-fade>
            {bakes.eyebrow}
          </p>
          <h2 className="h2" data-fade>
            <span className="sr-only">
              {bakes.headingBefore} {bakes.words.join(", ")}{" "}
              {bakes.headingAfter} {bakes.headingAccent}
            </span>
            <span aria-hidden="true">
              {bakes.headingBefore}{" "}
              <Typewriter words={bakes.words} tones={bakes.wordTones} />
              <br />
              {bakes.headingAfter}{" "}
              <em className="accent">{bakes.headingAccent}</em>
            </span>
          </h2>
        </header>

        <ul className="scrapbook">
          {bakes.items.map((item, i) => (
            <li key={item.slug} className={`spot spot-${i + 1}`}>
              <BakeCard item={item} viewLabel={bakes.viewLabel} />
            </li>
          ))}
        </ul>
        <p className="bakes-more" data-fade>
          <a className="text-link" href={bakes.more.href}>
            {bakes.more.label} <Arrow />
          </a>
        </p>
      </div>
    </section>
  );
}
