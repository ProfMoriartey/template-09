"use client";

import { useEffect, useRef } from "react";
import { site } from "~/content/site";
import { clamp, onScrollFrame, reducedMotion } from "~/lib/frame";
import { motion } from "~/lib/motion";

/** A statement that lights up word by word as it scrolls through the screen. */
export function Manifesto() {
  const { manifesto } = site;
  const body = useRef<HTMLParagraphElement>(null);
  const words = manifesto.body.split(/\s+/);

  useEffect(() => {
    const el = body.current;
    if (!el || reducedMotion()) return;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>(".mw"));
    const m = motion.manifesto;
    let shown = -1;
    const stop = onScrollFrame(() => {
      const vh = innerHeight;
      const r = el.getBoundingClientRect();
      const n = Math.round(
        clamp((m.start * vh - r.top) / (r.height + m.tail * vh)) * spans.length,
      );
      if (n === shown) return;
      shown = n;
      spans.forEach((s, i) => (s.style.opacity = i < n ? "1" : String(m.dim)));
    });
    return () => {
      stop();
      spans.forEach((s) => (s.style.opacity = ""));
    };
  }, []);

  return (
    <section className="manifesto gutter">
      <div className="manifesto-top">
        <p className="eyebrow">{manifesto.eyebrow}</p>
        <p className="eyebrow">{manifesto.place}</p>
      </div>
      <h2 className="h2" data-fade>
        {manifesto.headingBefore}{" "}
        <em className="accent">{manifesto.headingAccent}</em>
      </h2>
      <p ref={body} className="manifesto-body">
        {words.map((w, i) => (
          <span key={i} className="mw">
            {w}{" "}
          </span>
        ))}
      </p>
      <div className="manifesto-cols">
        {manifesto.columns.map((c) => (
          <div key={c.title} data-fade>
            <p className="eyebrow">({c.title})</p>
            <p>{c.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
