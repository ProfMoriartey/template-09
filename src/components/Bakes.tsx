"use client";

import { useEffect, useId, useRef } from "react";
import { Arrow } from "./Arrow";
import { Slot } from "./Slot";
import { Typewriter } from "./Typewriter";
import { site } from "~/content/site";
import { stampFigure } from "~/content/shapes";
import { clamp, onScrollFrame, reducedMotion } from "~/lib/frame";
import { motion } from "~/lib/motion";

/**
 * Featured bakes on an uneven "scrapbook" grid.
 * - The section takes a new background colour as each card passes 60% of the screen.
 * - A round stamp sticks at 35vh and swings from side to side past the cards.
 */
export function Bakes() {
  const { bakes } = site;
  const section = useRef<HTMLElement>(null);
  const stamp = useRef<HTMLDivElement>(null);
  const figure = useRef<SVGGElement>(null);
  const ringId = useId().replace(/:/g, "");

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

  // The swinging stamp.
  useEffect(() => {
    const el = section.current;
    const s = stamp.current;
    const f = figure.current;
    if (!el || !s || !f || reducedMotion()) return;
    const m = motion.stamp;
    let x = 0;
    let rot = 0;
    let tx = 0;
    let trot = 0;
    let first = true;
    let raf = 0;
    const animate = () => {
      x += m.follow * (tx - x);
      rot += m.follow * (trot - rot);
      const settled = Math.abs(tx - x) < 0.3 && Math.abs(trot - rot) < 0.2;
      if (settled) {
        x = tx;
        rot = trot;
      }
      s.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      f.style.transform = `rotate(${rot.toFixed(2)}deg)`;
      raf = settled ? 0 : requestAnimationFrame(animate);
    };
    const stop = onScrollFrame(() => {
      const r = el.getBoundingClientRect();
      const vh = document.documentElement.clientHeight;
      const e = clamp((vh - r.top) / (r.height + vh));
      tx = Math.sin(m.swings * e) * s.offsetWidth * m.reach;
      trot = m.turn * e + m.turnStart;
      if (first) {
        x = tx;
        rot = trot;
        first = false;
      }
      if (!raf) raf = requestAnimationFrame(animate);
    });
    return () => {
      stop();
      cancelAnimationFrame(raf);
    };
  }, []);

  // Card hover: the arrow shoots out and comes back.
  const kick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (reducedMotion()) return;
    const a = e.currentTarget.querySelector(".card-arrow");
    const r = "rotate(-45deg) ";
    a?.animate(
      [
        { transform: `${r}translateX(0)`, opacity: 1 },
        { transform: `${r}translateX(150%)`, opacity: 0, offset: 0.45 },
        { transform: `${r}translateX(-150%)`, opacity: 0, offset: 0.46 },
        { transform: `${r}translateX(0)`, opacity: 1 },
      ],
      { duration: 650, easing: "cubic-bezier(.65,0,.35,1)" },
    );
  };

  return (
    <section ref={section} id="bakes" className="bakes">
      <div className="stamp-layer" aria-hidden="true">
        <div ref={stamp} className="stamp">
          <svg viewBox="0 0 100 100">
            <defs>
              <path
                id={ringId}
                d="M50 50m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0"
              />
            </defs>
            <circle cx="50" cy="50" r="49" className="stamp-disc" />
            <g className="stamp-ring">
              <text className="stamp-text">
                <textPath href={`#${ringId}`} textLength="251">
                  {bakes.stamp}
                </textPath>
              </text>
            </g>
            <g ref={figure} className="stamp-figure">
              <path d={stampFigure} transform="translate(22 22) scale(.56)" />
            </g>
          </svg>
        </div>
      </div>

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
            <li key={item.name} className={`spot spot-${i + 1}`}>
              <a
                className="card"
                href={item.href}
                onMouseEnter={kick}
                data-fade
              >
                <span className="card-name">{item.name}</span>
                <Slot
                  slot={item.image}
                  className="card-image"
                  sizes="(max-width: 767px) 100vw, 50vw"
                />
                <span className="card-meta">
                  <span className="eyebrow">({item.category})</span>
                  <span className="card-price">{item.price}</span>
                  <span className="card-view">
                    {bakes.viewLabel} <Arrow className="card-arrow" />
                  </span>
                </span>
              </a>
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
