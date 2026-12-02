"use client";

import { useEffect, useRef } from "react";
import { Arrow } from "./Arrow";
import { Slot } from "./Slot";
import { site } from "~/content/site";
import { clamp, onScrollFrame, reducedMotion } from "~/lib/frame";
import { ease, motion } from "~/lib/motion";

/**
 * Heading with small photos set between its words that grow open when it
 * scrolls into view, a parallax photo, and a signature that draws as you scroll.
 */
export function About() {
  const { about } = site;
  const heading = useRef<HTMLHeadingElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const sig = useRef<HTMLDivElement>(null);

  // Inline photos grow from zero width.
  useEffect(() => {
    const h = heading.current;
    if (!h || reducedMotion()) return;
    const imgs = Array.from(h.querySelectorAll<HTMLElement>(".inline-img"));
    const widths = imgs.map((i) => getComputedStyle(i).width);
    imgs.forEach((i) => (i.style.width = "0px"));
    const anims: Animation[] = [];
    h.style.opacity = "0";
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        h.style.opacity = "";
        anims.push(
          h.animate(
            [
              { opacity: 0, transform: "translateY(1.5rem)" },
              { opacity: 1, transform: "none" },
            ],
            {
              duration: motion.reveal.duration,
              easing: ease.out,
              fill: "backwards",
            },
          ),
        );
        const m = motion.inlineGrow;
        imgs.forEach((img, i) => {
          const a = img.animate([{ width: "0px" }, { width: widths[i]! }], {
            duration: m.duration,
            delay: m.delay + m.stagger * i,
            easing: ease.grow,
            fill: "forwards",
          });
          a.onfinish = () => {
            img.style.width = "";
            a.cancel();
          };
          anims.push(a);
        });
      },
      { threshold: 0.2 },
    );
    io.observe(h);
    return () => {
      io.disconnect();
      anims.forEach((a) => a.cancel());
      imgs.forEach((i) => (i.style.width = ""));
      h.style.opacity = "";
    };
  }, []);

  // Parallax photo and signature progress.
  useEffect(() => {
    const p = photo.current;
    const s = sig.current;
    if (!p || !s) return;
    const reduced = reducedMotion();
    const inner = p.querySelector<HTMLElement>(".slot");
    const m = motion.parallax;
    return onScrollFrame(() => {
      const vh = innerHeight;
      const r = p.getBoundingClientRect();
      if (inner && !reduced && r.bottom > 0 && r.top < vh) {
        const n = (vh - r.top) / (vh + r.height);
        inner.style.transform = `scale(${m.scale}) translateY(${(m.range - 2 * m.range * n).toFixed(2)}%)`;
      }
      const sr = s.getBoundingClientRect();
      const c = (sr.top + sr.height / 2) / vh;
      s.style.setProperty(
        "--p",
        reduced ? "1" : clamp((1 - c) / 0.45).toFixed(3),
      );
    });
  }, []);

  const [img1, img2] = about.heading.images;
  return (
    <section id="about" className="about gutter">
      <div className="about-head">
        <p className="eyebrow" data-fade>
          {about.eyebrow}
        </p>
        <h2 ref={heading} className="h2 about-title">
          {about.heading.before}{" "}
          {img1 && (
            <span className="inline-img">
              <Slot slot={img1} decorative sizes="8rem" />
            </span>
          )}{" "}
          {about.heading.middle}{" "}
          {img2 && (
            <span className="inline-img">
              <Slot slot={img2} decorative sizes="8rem" />
            </span>
          )}{" "}
          <em className="accent">{about.heading.after}</em>
        </h2>
      </div>
      <div className="about-grid">
        <div ref={photo} className="about-photo" data-fade>
          <Slot slot={about.image} sizes="(max-width: 767px) 100vw, 45vw" />
        </div>
        <div className="about-copy">
          <p className="lead" data-fade>
            {about.body}
          </p>
          <div ref={sig} className="signature" data-fade>
            <svg viewBox="0 0 160 44" aria-hidden="true">
              <path
                pathLength={1}
                d="M6 34C10 18 14 8 18 10C22 12 14 34 20 34C26 34 28 16 34 16C38 16 34 30 38 30C44 30 46 18 50 18C54 18 50 30 56 29C62 28 64 8 70 8C74 8 66 34 72 34C80 34 84 22 90 22C96 22 92 32 98 31C108 30 120 24 154 26"
              />
            </svg>
            <span className="eyebrow">{about.signature}</span>
          </div>
          <a className="text-link" href={about.link.href} data-fade>
            {about.link.label} <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
