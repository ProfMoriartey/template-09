"use client";

import { useEffect, useRef, useState } from "react";
import { Slot } from "./Slot";
import type { ImageSlot } from "~/content/site";
import { reducedMotion, watchVisible } from "~/lib/frame";
import { motion } from "~/lib/motion";
import { cx } from "~/lib/cx";

/** A full-bleed block that cuts to the next image every 2 s while on screen. */
export function ImageFlash({
  images,
  label,
}: {
  images: ImageSlot[];
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el || images.length < 2 || reducedMotion()) return;
    let visible = false;
    const unwatch = watchVisible(el, (v) => (visible = v));
    const id = setInterval(() => {
      if (visible && !document.hidden) setIndex((i) => (i + 1) % images.length);
    }, motion.flash.interval);
    return () => {
      unwatch();
      clearInterval(id);
    };
  }, [images.length]);

  return (
    <section ref={root} className="flash" role="img" aria-label={label}>
      {images.map((img, i) => (
        <Slot
          key={i}
          slot={img}
          className={cx("flash-image", i === index && "is-on")}
          decorative
          priority={i === 0}
        />
      ))}
    </section>
  );
}
