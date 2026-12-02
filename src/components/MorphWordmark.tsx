"use client";

import { useEffect, useRef } from "react";
import glyphs from "~/content/glyphs.json";
import type { Tone } from "~/content/site";
import { reducedMotion, watchVisible } from "~/lib/frame";
import { easeInOutCubic, frame, plan } from "~/lib/morph";
import { ease, motion } from "~/lib/motion";

type Glyphs = {
  word: string;
  top: number;
  height: number;
  letters: Record<string, { width: number; glyphs: string[] }>;
};
const data = glyphs as Glyphs;
const GAP = 0.012; // em of space either side of a letter

type Props = {
  text: string;
  autoMorph: number[];
  hoverTones: Tone[];
  /** What screen readers hear. */ label?: string;
};

/**
 * The hero wordmark. Each letter is an SVG outline with several alternates from
 * other typefaces. Letters listed in `autoMorph` morph between alternates on
 * their own; the rest flick through alternates and colours while hovered.
 */
export function MorphWordmark({ text, autoMorph, hoverTones, label }: Props) {
  const root = useRef<HTMLSpanElement>(null);
  const chars = text.toLowerCase().split("");
  const widthEm = chars.reduce(
    (sum, c) => sum + (data.letters[c]?.width ?? 500) / 1000 + GAP * 2,
    0,
  );

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;
    const spans = Array.from(
      el.querySelectorAll<HTMLSpanElement>(".wm-letter"),
    );
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const cleanups: (() => void)[] = [];
    const m = motion.wordmark;

    const letters = spans.map((span) => {
      const c = span.dataset.char ?? "";
      const outlines = data.letters[c]?.glyphs ?? [];
      const path = span.querySelector("path")!;
      return { span, path, outlines, current: 0, raf: 0 };
    });
    type Letter = (typeof letters)[number];
    const pick = (l: Letter) => {
      if (l.outlines.length < 2) return 0;
      let k = l.current;
      while (k === l.current)
        k = 1 + Math.floor(Math.random() * (l.outlines.length - 1));
      return k;
    };
    const set = (l: Letter, k: number) => {
      cancelAnimationFrame(l.raf);
      l.current = k;
      l.path.setAttribute("d", l.outlines[k] ?? "");
    };
    const morph = (l: Letter, k: number) => {
      const from = l.path.getAttribute("d") ?? l.outlines[l.current]!;
      const to = l.outlines[k]!;
      let pairs;
      try {
        pairs = plan(from, to);
      } catch {
        return set(l, k);
      }
      cancelAnimationFrame(l.raf);
      l.current = k;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / m.morphDuration);
        l.path.setAttribute("d", t < 1 ? frame(pairs, easeInOutCubic(t)) : to);
        if (t < 1) l.raf = requestAnimationFrame(step);
      };
      l.raf = requestAnimationFrame(step);
    };

    // Entrance: letters rise in one after another.
    letters.forEach(({ span }, i) =>
      span.animate(
        [
          { opacity: 0, transform: "translateY(.3em)" },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: m.enterDuration,
          delay: m.enterDelay + m.enterStagger * i,
          easing: ease.out,
          fill: "backwards",
        },
      ),
    );

    const auto = letters.filter((_, i) => autoMorph.includes(i + 1));
    const hover = letters.filter((_, i) => !autoMorph.includes(i + 1));

    // Hover letters: a new typeface and colour every tick while the pointer is on them.
    hover.forEach((l) => {
      let tick: ReturnType<typeof setInterval> | 0 = 0;
      const swap = () => {
        set(l, pick(l));
        const tone = hoverTones[Math.floor(Math.random() * hoverTones.length)];
        l.span.style.color = tone ? `var(--color-${tone})` : "";
      };
      const start = () => {
        if (tick) return;
        swap();
        tick = setInterval(swap, m.hoverTick);
      };
      const stop = () => {
        if (tick) clearInterval(tick);
        tick = 0;
        set(l, 0);
        l.span.style.color = "";
      };
      const touch = () => {
        start();
        const t = setTimeout(stop, m.touchHold);
        timers.add(t);
      };
      l.span.addEventListener("mouseenter", start);
      l.span.addEventListener("mouseleave", stop);
      l.span.addEventListener("touchstart", touch, { passive: true });
      cleanups.push(() => {
        stop();
        l.span.removeEventListener("mouseenter", start);
        l.span.removeEventListener("mouseleave", stop);
        l.span.removeEventListener("touchstart", touch);
      });
    });

    // Auto letters: start on an alternate, then morph one at a time while on screen.
    auto.forEach((l) => set(l, pick(l)));
    let visible = true;
    const loop = () => {
      if (visible && !document.hidden && auto.length) {
        const l = auto[Math.floor(Math.random() * auto.length)]!;
        morph(l, pick(l));
      }
      const t = setTimeout(
        loop,
        m.morphGapMin + m.morphGapRandom * Math.random(),
      );
      timers.add(t);
    };
    const first = setTimeout(loop, m.morphGapMin);
    timers.add(first);
    cleanups.push(watchVisible(el, (v) => (visible = v)));

    return () => {
      timers.forEach(clearTimeout);
      cleanups.forEach((fn) => fn());
      letters.forEach((l) => {
        cancelAnimationFrame(l.raf);
        l.path.setAttribute("d", l.outlines[0] ?? "");
      });
    };
  }, [autoMorph, hoverTones]);

  return (
    <span
      ref={root}
      className="wordmark"
      style={{ "--wm-em": widthEm.toFixed(3) } as React.CSSProperties}
    >
      <span className="sr-only">{label ?? text}</span>
      {chars.map((c, i) => {
        const letter = data.letters[c];
        const width = letter?.width ?? 500;
        return (
          <span
            key={i}
            className="wm-letter"
            data-char={c}
            aria-hidden="true"
            style={{ width: `${width / 1000}em`, margin: `0 ${GAP}em` }}
          >
            <svg
              viewBox={`0 ${data.top} ${width} ${data.height}`}
              preserveAspectRatio="none"
              focusable="false"
            >
              <path
                d={letter?.glyphs[0] ?? ""}
                fill="currentColor"
                fillRule="evenodd"
              />
            </svg>
          </span>
        );
      })}
    </span>
  );
}
