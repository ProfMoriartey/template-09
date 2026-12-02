"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { onScrollFrame } from "~/lib/frame";
import { motion } from "~/lib/motion";

/**
 * Dark page while the hero is mostly on screen, light once you scroll past
 * 35% of it. Sets data-tone on <html>; every colour follows through CSS variables.
 */
export function ToneSwitch({ heroId }: { heroId: string }) {
  // Re-run on every page: the layout stays mounted between pages.
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    const hero = document.getElementById(heroId);
    if (!hero) return;
    let tone = "";
    const update = () => {
      const next =
        scrollY < motion.heroTone.flipAt * hero.offsetHeight ? "dark" : "light";
      if (next !== tone) {
        tone = next;
        root.dataset.tone = next;
      }
    };
    const stop = onScrollFrame(update);
    // Turn transitions on after the first paint so the initial state does not animate.
    const raf = requestAnimationFrame(() =>
      root.setAttribute("data-tone-ready", ""),
    );
    const recheck = setTimeout(() => {
      tone = "";
      update();
    }, motion.heroTone.recheck);
    return () => {
      stop();
      cancelAnimationFrame(raf);
      clearTimeout(recheck);
    };
  }, [heroId, path]);
  return null;
}
