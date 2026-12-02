"use client";

import { useState } from "react";
import { Arrow } from "./Arrow";
import { site } from "~/content/site";
import { canHover } from "~/lib/frame";
import { lightTones } from "~/lib/tones";
import { cx } from "~/lib/cx";

/** Four tall tiles on a shelf. Hover, click or press Enter to open one like a book. */
export function Shelf() {
  const { rules } = site;
  const [open, setOpen] = useState(0);
  return (
    <section className="rules gutter">
      <div className="rules-head">
        <p className="eyebrow" data-fade>
          {rules.eyebrow}
        </p>
        <h2 className="h2" data-fade>
          {rules.headingBefore}{" "}
          <em className="accent">{rules.headingAccent}</em>
        </h2>
      </div>
      <div className="tiles" data-fade>
        {rules.tiles.map((t, i) => {
          const isOpen = open === i;
          const id = `tile-page-${i}`;
          return (
            <div
              key={t.title}
              className={cx(
                "tile-book",
                isOpen && "is-open",
                lightTones.has(t.tone) && "is-light",
              )}
              style={
                { "--tone": `var(--color-${t.tone})` } as React.CSSProperties
              }
              onMouseEnter={() => canHover() && setOpen(i)}
            >
              <button
                type="button"
                className="tile-spine"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(i)}
              >
                <span className="tile-title">{t.title}</span>
                <span className="tile-num">
                  ({String(i + 1).padStart(2, "0")})
                </span>
              </button>
              <div id={id} className="tile-page" hidden={!isOpen}>
                <p className="tile-sub accent">{t.subtitle}</p>
                <p>{t.body}</p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="rules-cta" data-fade>
        <a className="text-link" href={rules.cta.href}>
          {rules.cta.label} <Arrow />
        </a>
      </p>
    </section>
  );
}
