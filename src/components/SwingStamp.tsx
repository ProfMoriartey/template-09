"use client";

import { useEffect, useId, useRef } from "react";
import { stampFigure } from "~/content/shapes";
import { clamp, onScrollFrame, reducedMotion } from "~/lib/frame";
import { motion } from "~/lib/motion";

/**
 * A round stamp that sticks at 35vh inside its parent section and swings from
 * side to side (sin(9e) × 0.6 × its width) while its figure turns
 * (420e − 20 degrees), where e is scroll progress through the section.
 * The parent needs `position: relative`.
 */
export function SwingStamp({ text }: { text: string }) {
  const layer = useRef<HTMLDivElement>(null);
  const stamp = useRef<HTMLDivElement>(null);
  const figure = useRef<SVGGElement>(null);
  const ringId = useId().replace(/:/g, "");

  useEffect(() => {
    const el = layer.current?.parentElement;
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

  return (
    <div ref={layer} className="stamp-layer" aria-hidden="true">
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
                {text}
              </textPath>
            </text>
          </g>
          <g ref={figure} className="stamp-figure">
            <path d={stampFigure} transform="translate(22 22) scale(.56)" />
          </g>
        </svg>
      </div>
    </div>
  );
}
