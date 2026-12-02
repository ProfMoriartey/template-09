"use client";

import { useEffect, useRef } from "react";
import { birdMarkup } from "./Bird";
import { cx } from "~/lib/cx";
import { reducedMotion } from "~/lib/frame";
import { ease, motion } from "~/lib/motion";

/**
 * Text with an accent phrase whose letters stretch down when hovered or tapped,
 * while a bird hops across the screen. Springs back when the pointer leaves.
 */
export function StretchText({
  before,
  accent,
  as: Tag = "p",
  className,
}: {
  before: string;
  accent: string;
  /** The element to render: a paragraph by default, or a page heading. */
  as?: "p" | "h1";
  className?: string;
}) {
  const root = useRef<HTMLParagraphElement & HTMLHeadingElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;
    const letters = Array.from(
      el.querySelectorAll<HTMLSpanElement>(".stretch-letter"),
    );
    const s = motion.stretch;
    let running = false;
    let cooldown: ReturnType<typeof setTimeout> | undefined;
    let leaveTimer: ReturnType<typeof setTimeout> | undefined;
    let runner: Animation | null = null;
    let birdEl: HTMLDivElement | null = null;

    const stretch = () =>
      letters.forEach((l) => {
        l.style.transition = `transform ${s.out}s ${ease.stretch} ${(s.delayMax * Math.random()).toFixed(2)}s`;
        l.style.transform = `translateY(${(s.dropMin + s.dropRange * Math.random()).toFixed(1)}px) scaleY(${(s.scaleMin + s.scaleRange * Math.random()).toFixed(2)}) skewX(${(s.skew * (Math.random() - 0.5)).toFixed(1)}deg)`;
      });
    const release = () =>
      letters.forEach((l) => {
        l.style.transition = `transform ${s.back}s ${ease.spring}`;
        l.style.transform = "";
      });
    const run = () => {
      if (running) return;
      running = true;
      const b = motion.birdRun;
      const phone = innerWidth < 768;
      birdEl = document.createElement("div");
      birdEl.className = "bird-run";
      birdEl.innerHTML = birdMarkup();
      document.body.appendChild(birdEl);
      const w = innerWidth;
      const y = innerHeight * (0.45 + 0.3 * Math.random());
      const hops = phone ? b.hopsPhone : b.hopsDesktop;
      const frames: Keyframe[] = [];
      for (let i = 0; i <= hops * 2; i++) {
        const t = i / (hops * 2);
        frames.push({
          transform: `translate(${t * (w + 240) - 120}px, ${y - (i % 2 ? 38 : 0)}px) rotate(${i % 2 ? -8 : 6}deg)`,
          offset: t,
        });
      }
      runner = birdEl.animate(frames, {
        duration: phone ? b.durationPhone : b.durationDesktop,
      });
      runner.onfinish = () => {
        birdEl?.remove();
        birdEl = null;
        cooldown = setTimeout(() => (running = false), b.cooldown);
      };
    };
    const enter = () => {
      stretch();
      run();
    };
    const click = () => {
      enter();
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(release, 1600);
    };
    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", release);
    el.addEventListener("click", click);
    return () => {
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", release);
      el.removeEventListener("click", click);
      clearTimeout(cooldown);
      clearTimeout(leaveTimer);
      runner?.cancel();
      birdEl?.remove();
    };
  }, []);

  return (
    <Tag ref={root} className={cx("stretch", className)}>
      {before}{" "}
      <span className="accent">
        <span className="sr-only">{accent}</span>
        {accent.split("").map((ch, i) => (
          <span key={i} className="stretch-letter" aria-hidden="true">
            {ch}
          </span>
        ))}
      </span>
    </Tag>
  );
}
