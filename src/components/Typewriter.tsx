"use client";

import { useEffect, useRef } from "react";
import type { Tone } from "~/content/site";
import { reducedMotion } from "~/lib/frame";
import { motion } from "~/lib/motion";

/** Erases and types a cycle of words in place, each in its own colour. */
export function Typewriter({
  words,
  tones,
}: {
  words: string[];
  tones: Tone[];
}) {
  const word = useRef<HTMLSpanElement>(null);
  const caret = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const w = word.current;
    const c = caret.current;
    if (!w || !c || reducedMotion() || words.length < 2) return;
    const m = motion.typewriter;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const t = setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
    };
    const blink = c.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 1000,
      iterations: Infinity,
      easing: "steps(1)",
    });
    let i = 0;
    const paint = () => {
      const tone = tones[i % tones.length];
      w.style.color = c.style.color = tone ? `var(--color-${tone})` : "";
    };
    const type = (n: number) => {
      paint();
      const target = words[i]!;
      w.textContent = target.slice(0, n);
      if (n < target.length) later(() => type(n + 1), m.type);
      else later(erase, m.hold);
    };
    const erase = () => {
      const t = w.textContent ?? "";
      if (t.length) {
        w.textContent = t.slice(0, -1);
        later(erase, m.erase);
      } else {
        i = (i + 1) % words.length;
        type(0);
      }
    };
    paint();
    later(erase, m.start);
    return () => {
      timers.forEach(clearTimeout);
      blink.cancel();
      w.textContent = words[0] ?? "";
    };
  }, [words, tones]);

  return (
    <span className="typewriter" aria-hidden="true">
      <span ref={word} className="tw-word">
        {words[0]}
      </span>
      <span ref={caret} className="tw-caret" />
    </span>
  );
}
