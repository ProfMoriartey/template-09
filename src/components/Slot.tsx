"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ImageSlot } from "~/content/site";
import { cx } from "~/lib/cx";
import { token } from "~/lib/frame";
import { paint } from "~/lib/paint";

type Props = {
  slot: ImageSlot;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Hide from assistive tech when the slot is decorative or duplicated. */
  decorative?: boolean;
};

/** An image slot: a real photo when `slot.src` is set, otherwise a painted placeholder. */
export function Slot({
  slot,
  className,
  sizes = "100vw",
  priority,
  decorative,
}: Props) {
  const cls = cx("slot", className);
  if (slot.src) {
    return (
      <div className={cls}>
        <Image
          src={slot.src}
          alt={decorative ? "" : slot.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="slot-photo"
        />
      </div>
    );
  }
  return <Painted slot={slot} className={cls} decorative={decorative} />;
}

/** Paints once when it first scrolls near the screen, and again only if resized while visible. */
function Painted({
  slot,
  className,
  decorative,
}: {
  slot: ImageSlot;
  className: string;
  decorative?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let visible = false;
    let size = "";
    let raf = 0;
    const draw = () => {
      raf = 0;
      const next = `${canvas.clientWidth}x${canvas.clientHeight}`;
      if (!visible || next === size) return;
      size = next;
      paint(canvas, slot.art, token(slot.backdrop), slot.alt);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) queue();
      },
      { rootMargin: "200px" },
    );
    const ro = new ResizeObserver(queue);
    io.observe(canvas);
    ro.observe(canvas);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      // Release the bitmap.
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [slot.art, slot.backdrop, slot.alt]);

  return (
    <div
      className={className}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : slot.alt}
      aria-hidden={decorative ? true : undefined}
    >
      <canvas ref={ref} className="slot-canvas" />
    </div>
  );
}
