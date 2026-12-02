"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { reducedMotion } from "~/lib/frame";
import { ease, motion } from "~/lib/motion";

/**
 * Elements marked `data-fade` that start below the fold rise in as they reach
 * 92% of the screen height, a few at a time. Anything already on screen at
 * load is left alone.
 */
export function FadeIn() {
  // Re-run on every page: the layout stays mounted between pages.
  const path = usePathname();
  useEffect(() => {
    if (reducedMotion()) return;
    const m = motion.reveal;
    const vh = innerHeight;
    let waiting = Array.from(
      document.querySelectorAll<HTMLElement>("[data-fade]"),
    ).filter((el) => {
      const r = el.getBoundingClientRect();
      if (!r.height || r.top <= vh) return false;
      el.style.opacity = "0";
      return true;
    });
    let raf = 0;
    const check = () => {
      raf = 0;
      const line = m.threshold * innerHeight;
      let batch = 0;
      waiting = waiting.filter((el) => {
        if (el.getBoundingClientRect().top > line) return true;
        el.style.opacity = "";
        el.animate(
          [
            { opacity: 0, transform: `translateY(${m.rise})` },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: m.duration,
            delay: m.stagger * Math.min(batch++, m.maxStagger),
            easing: ease.out,
            fill: "backwards",
          },
        );
        return false;
      });
      if (!waiting.length) stop();
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const stop = () => {
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    check();
    return () => {
      stop();
      cancelAnimationFrame(raf);
      waiting.forEach((el) => (el.style.opacity = ""));
    };
  }, [path]);
  return null;
}
