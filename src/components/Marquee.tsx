"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cx } from "~/lib/cx";
import { reducedMotion, watchVisible } from "~/lib/frame";
import { motion } from "~/lib/motion";

type Props = {
  children: ReactNode;
  /** Speed in pixels per second. */
  speed: number;
  /** Let people grab and drag the row. */
  draggable?: boolean;
  className?: string;
  label?: string;
};

/**
 * An endless row. The group of items is repeated until it covers the screen,
 * then the track slides left by exactly one group width, forever, at a fixed
 * speed. Copies are inert so keyboards and screen readers meet each item once.
 */
export function Marquee({
  children,
  speed,
  draggable,
  className,
  label,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const w = wrap.current;
    const t = track.current;
    if (!w || !t) return;
    const group = t.children[0] as HTMLElement | undefined;
    if (!group) return;
    if (reducedMotion()) return;

    let anim: Animation | null = null;
    let visible = true;
    const build = () => {
      const gw = group.offsetWidth;
      if (!gw) return;
      const need = Math.ceil(Math.max(innerWidth, w.clientWidth) / gw) + 1;
      if (need !== copies) {
        setCopies(need);
        return;
      }
      const progress = anim
        ? ((anim.currentTime as number) ?? 0) /
          (anim.effect?.getTiming().duration as number)
        : 0;
      anim?.cancel();
      const duration = (gw / speed) * 1000;
      anim = t.animate(
        [{ transform: "translateX(0)" }, { transform: `translateX(-${gw}px)` }],
        {
          duration,
          iterations: Infinity,
          easing: "linear",
        },
      );
      anim.currentTime = (progress % 1) * duration;
      if (!visible) anim.pause();
    };
    build();
    addEventListener("resize", build);
    const ro = new ResizeObserver(build);
    ro.observe(group);
    const unwatch = watchVisible(w, (v) => {
      visible = v;
      if (v) anim?.play();
      else anim?.pause();
    });

    // Drag to scrub.
    let down = false;
    let moved = false;
    let x0 = 0;
    let t0 = 0;
    const onDown = (e: PointerEvent) => {
      if (!draggable || !anim) return;
      down = true;
      moved = false;
      x0 = e.clientX;
      t0 = (anim.currentTime as number) ?? 0;
      anim.pause();
    };
    const onMove = (e: PointerEvent) => {
      if (!down || !anim) return;
      const dur = anim.effect?.getTiming().duration as number;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > motion.marquee.dragThreshold) moved = true;
      let next = (t0 - (dx / speed) * 1000) % dur;
      if (next < 0) next += dur;
      anim.currentTime = next;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (visible) anim?.play();
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    const noDrag = (e: DragEvent) => e.preventDefault();
    if (draggable) {
      t.addEventListener("pointerdown", onDown);
      addEventListener("pointermove", onMove);
      addEventListener("pointerup", onUp);
      addEventListener("pointercancel", onUp);
      t.addEventListener("click", onClick, true);
      t.addEventListener("dragstart", noDrag);
    }
    return () => {
      anim?.cancel();
      removeEventListener("resize", build);
      ro.disconnect();
      unwatch();
      t.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      t.removeEventListener("click", onClick, true);
      t.removeEventListener("dragstart", noDrag);
    };
  }, [copies, speed, draggable]);

  return (
    <div
      ref={wrap}
      className={cx("marquee", className, draggable && "is-draggable")}
      aria-label={label}
      role={label ? "region" : undefined}
    >
      <div ref={track} className="marquee-track">
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            className="marquee-group"
            aria-hidden={i > 0 || undefined}
            inert={i > 0 || undefined}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
