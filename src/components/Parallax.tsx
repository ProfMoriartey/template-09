"use client";

import { useEffect, useRef } from "react";
import { Slot } from "./Slot";
import type { ImageSlot } from "~/content/site";
import { cx } from "~/lib/cx";
import { onScrollFrame, reducedMotion } from "~/lib/frame";
import { motion } from "~/lib/motion";

/** An image slot that drifts inside its frame as it crosses the screen (+6% to −6%). */
export function Parallax({
  slot,
  className,
  sizes,
}: {
  slot: ImageSlot;
  className?: string;
  sizes?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = frame.current;
    const inner = el?.querySelector<HTMLElement>(".slot");
    if (!el || !inner || reducedMotion()) return;
    const m = motion.parallax;
    return onScrollFrame(() => {
      const vh = innerHeight;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const n = (vh - r.top) / (vh + r.height);
      inner.style.transform = `scale(${m.scale}) translateY(${(m.range - 2 * m.range * n).toFixed(2)}%)`;
    });
  }, []);

  return (
    <div ref={frame} className={cx("parallax", className)}>
      <Slot slot={slot} sizes={sizes} />
    </div>
  );
}
