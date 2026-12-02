"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow } from "./Arrow";
import { Slot } from "./Slot";
import { site } from "~/content/site";
import { reducedMotion } from "~/lib/frame";
import { motion } from "~/lib/motion";
import { cx } from "~/lib/cx";

/**
 * One review at a time. Loops by showing a copy of the first review after the
 * last, autoplays every 6 s (paused while hovered or focused), and swipes on touch.
 */
export function Reviews() {
  const { reviews } = site;
  const items = reviews.items;
  const viewport = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const index = useRef(0);
  const [current, setCurrent] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const last = items.length;

  const place = useCallback((x: number, seconds = 0) => {
    const l = list.current;
    if (!l) return;
    l.style.transition =
      seconds && !reducedMotion()
        ? `transform ${seconds}s cubic-bezier(.22,1,.36,1)`
        : "none";
    l.style.transform = `translateX(${Math.round(x)}px)`;
  }, []);

  const width = () => viewport.current?.getBoundingClientRect().width ?? 1;

  const go = useCallback(
    (next: number, seconds = 0.45) => {
      const w = width();
      if (next < 0) {
        place(-last * w);
        void list.current?.offsetWidth;
        next = last - 1;
      } else if (next > last) {
        place(0);
        void list.current?.offsetWidth;
        next = 1;
      }
      index.current = next;
      place(-next * w, seconds);
      setCurrent(next % last);
      setExpanded(null);
      if (next === last)
        setTimeout(
          () => {
            if (index.current === last) {
              index.current = 0;
              place(0);
            }
          },
          seconds * 1000 + 30,
        );
    },
    [last, place],
  );

  useEffect(() => {
    const v = viewport.current;
    if (!v || last < 2) return;
    let paused = false;
    let timer = setInterval(
      () => !paused && !document.hidden && go(index.current + 1),
      motion.reviews.autoplay,
    );
    const restart = () => {
      clearInterval(timer);
      timer = setInterval(
        () => !paused && !document.hidden && go(index.current + 1),
        motion.reviews.autoplay,
      );
    };
    const pause = () => (paused = true);
    const resume = () => (paused = false);
    const resize = () => place(-index.current * width());

    // Touch swipe with an axis lock.
    let x0 = 0;
    let y0 = 0;
    let lastX = 0;
    let lastT = 0;
    let dx = 0;
    let speed = 0;
    let axis: "x" | "y" | null = null;
    const start = (e: TouchEvent) => {
      const p = e.touches[0]!;
      x0 = lastX = p.clientX;
      y0 = p.clientY;
      lastT = Date.now();
      dx = speed = 0;
      axis = null;
      pause();
    };
    const move = (e: TouchEvent) => {
      const p = e.touches[0]!;
      const mx = p.clientX - x0;
      const my = p.clientY - y0;
      if (!axis) {
        if (Math.abs(mx) < 5 && Math.abs(my) < 5) return;
        axis = Math.abs(mx) >= 0.6 * Math.abs(my) ? "x" : "y";
      }
      if (axis !== "x") return;
      if (e.cancelable) e.preventDefault();
      const now = Date.now();
      if (now > lastT) speed = (p.clientX - lastX) / (now - lastT);
      lastX = p.clientX;
      lastT = now;
      dx = mx;
      place(-index.current * width() + dx);
    };
    const end = () => {
      if (axis === "x") {
        const w = width();
        const dir =
          Math.abs(dx) > motion.reviews.swipeShare * w ||
          Math.abs(speed) > motion.reviews.swipeSpeed
            ? dx < 0
              ? 1
              : -1
            : 0;
        const left = dir ? w - Math.abs(dx) : Math.abs(dx);
        go(
          index.current + dir,
          Math.max(0.25, Math.min(0.45, (left / w) * 0.6)),
        );
      }
      axis = null;
      resume();
      restart();
    };
    v.addEventListener("touchstart", start, { passive: true });
    v.addEventListener("touchmove", move, { passive: false });
    v.addEventListener("touchend", end);
    v.addEventListener("touchcancel", end);
    v.addEventListener("mouseenter", pause);
    v.addEventListener("mouseleave", resume);
    v.addEventListener("focusin", pause);
    v.addEventListener("focusout", resume);
    addEventListener("resize", resize);
    return () => {
      clearInterval(timer);
      v.removeEventListener("touchstart", start);
      v.removeEventListener("touchmove", move);
      v.removeEventListener("touchend", end);
      v.removeEventListener("touchcancel", end);
      v.removeEventListener("mouseenter", pause);
      v.removeEventListener("mouseleave", resume);
      v.removeEventListener("focusin", pause);
      v.removeEventListener("focusout", resume);
      removeEventListener("resize", resize);
    };
  }, [go, last, place]);

  // Phones: the viewport follows the height of the current review.
  useEffect(() => {
    const v = viewport.current;
    const l = list.current;
    if (!v || !l) return;
    const fit = () => {
      if (!matchMedia("(max-width: 991px)").matches) {
        v.style.height = "";
        return;
      }
      const item = l.children[index.current] as HTMLElement | undefined;
      if (item) v.style.height = `${item.offsetHeight}px`;
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [current, expanded]);

  const slides = [...items, items[0]!];
  return (
    <section
      className="reviews gutter"
      aria-roledescription="carousel"
      aria-label={reviews.eyebrow}
    >
      <p className="eyebrow" data-fade>
        {reviews.eyebrow}
      </p>
      <div className="reviews-frame" data-fade>
        <button
          type="button"
          className="rv-arrow rv-prev"
          onClick={() => go(index.current - 1)}
          aria-label={reviews.previous}
        >
          <Arrow />
        </button>
        <div ref={viewport} className="rv-viewport">
          <ul ref={list} className="rv-list" aria-live="polite">
            {slides.map((r, i) => {
              const clone = i === last;
              const open = expanded === i;
              return (
                <li
                  key={i}
                  className="review"
                  aria-hidden={clone || i !== index.current || undefined}
                  inert={clone || undefined}
                >
                  <Slot
                    slot={r.image}
                    className="rv-image"
                    decorative
                    sizes="(max-width: 767px) 60vw, 14rem"
                  />
                  <div className="rv-body">
                    <p className="eyebrow rv-role">({r.role})</p>
                    <p className="rv-stars" aria-label={`${r.rating} out of 5`}>
                      {"★".repeat(r.rating)}
                    </p>
                    <blockquote className={cx("rv-quote", open && "is-open")}>
                      <p>{r.quote}</p>
                    </blockquote>
                    {r.quote.length > 140 && (
                      <button
                        type="button"
                        className="rv-more"
                        aria-expanded={open}
                        onClick={() => setExpanded(open ? null : i)}
                      >
                        {open ? reviews.readLess : reviews.readMore}
                      </button>
                    )}
                    <p className="rv-name accent">{r.name}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <button
          type="button"
          className="rv-arrow rv-next"
          onClick={() => go(index.current + 1)}
          aria-label={reviews.next}
        >
          <Arrow />
        </button>
      </div>
    </section>
  );
}
