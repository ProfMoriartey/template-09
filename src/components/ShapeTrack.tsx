"use client";

import { useEffect, useRef, useState } from "react";
import { Bird } from "./Bird";
import { site } from "~/content/site";
import { shapes } from "~/content/shapes";
import { clamp, reducedMotion, watchVisible } from "~/lib/frame";
import { motion } from "~/lib/motion";

type Pt = [number, number];

/**
 * The order shelf. Outline shapes stand on a dashed line. A filled shape
 * travels along it as you scroll (or follows the pointer / your finger),
 * becomes each outline it reaches, takes its colour and lights up its label,
 * with a small squash-and-stretch on arrival.
 */
export function ShapeTrack() {
  const { order } = site;
  const track = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLAnchorElement>(null);
  const shape = useRef<SVGPathElement>(null);
  const bird = useRef<HTMLDivElement>(null);
  const [touch, setTouch] = useState(false);

  useEffect(() => setTouch(matchMedia("(hover: none)").matches), []);

  useEffect(() => {
    const t = track.current;
    const b = button.current;
    const path = shape.current;
    if (!t || !b || !path) return;
    const m = motion.track;
    const reduced = reducedMotion();
    const ghosts = Array.from(t.querySelectorAll<HTMLElement>(".ghost"));
    const names = Array.from(t.querySelectorAll<HTMLElement>(".ghost-name"));
    const N = m.points;

    // Sample each outline at N points, starting from its topmost point so morphs never spin.
    const sampled: { pts: Pt[]; rgb: number[] }[] = ghosts.map((g) => {
      const p = g.querySelector("path")!;
      const len = p.getTotalLength();
      const pts: Pt[] = [];
      for (let i = 0; i < N; i++) {
        const q = p.getPointAtLength((len * i) / N);
        pts.push([q.x, q.y]);
      }
      let top = 0;
      pts.forEach((q, i) => {
        const best = pts[top]!;
        if (
          q[1] < best[1] - 0.01 ||
          (Math.abs(q[1] - best[1]) < 0.01 &&
            Math.abs(q[0] - 60) < Math.abs(best[0] - 60))
        )
          top = i;
      });
      const rgb = (
        getComputedStyle(g).color.match(/[\d.]+/g) ?? ["0", "0", "0"]
      )
        .slice(0, 3)
        .map(Number);
      return { pts: pts.slice(top).concat(pts.slice(0, top)), rgb };
    });

    let W = 0;
    let half = 0;
    let centers: number[] = [];
    const measure = () => {
      W = t.clientWidth;
      half = b.offsetWidth / 2;
      centers = ghosts.map((g) => {
        const r = g.getBoundingClientRect();
        const tr = t.getBoundingClientRect();
        return r.left - tr.left + r.width / 2;
      });
    };
    measure();

    let pos = half;
    let target = half;
    let pointer = false;
    let vel = 0;
    let last: number | null = null;
    let squash = 0;
    let spring = 0;
    let lit = -2;
    let hopping = false;
    let hopTimer: ReturnType<typeof setTimeout> | undefined;
    let hop: Animation | null = null;
    let raf = 0;
    let visible = false;

    const draw = (u: number) => {
      const n = sampled.length;
      const tt = clamp(u, 0, 1) * (n - 1);
      const k = Math.min(Math.floor(tt), n - 2);
      const c = clamp(m.morphWindow * (tt - k) - (m.morphWindow - 1) / 2);
      const s = c * c * (3 - 2 * c);
      const A = sampled[k]!;
      const B = sampled[k + 1]!;
      let d = "M";
      for (let i = 0; i < N; i++) {
        const a = A.pts[i]!;
        const z = B.pts[i]!;
        d += `${(a[0] + (z[0] - a[0]) * s).toFixed(2)} ${(a[1] + (z[1] - a[1]) * s).toFixed(2)}${i < N - 1 ? "L" : "Z"}`;
      }
      path.setAttribute("d", d);
      path.style.fill = `rgb(${A.rgb.map((v, i) => Math.round(v + (B.rgb[i]! - v) * s)).join(",")})`;
    };

    const startHop = (ghost: HTMLElement) => {
      const el = bird.current;
      if (!el || hopping || reduced) return;
      hopping = true;
      const r = ghost.getBoundingClientRect();
      const tr = t.getBoundingClientRect();
      el.style.left = `${r.left - tr.left + r.width * 0.7}px`;
      el.style.top = `${r.bottom - tr.top}px`;
      const f = (x: number, y: number, sx: number, o: number) => ({
        transform: `translate(${x}%, ${y - 100}%) scaleX(${sx})`,
        opacity: o,
      });
      hop = el.animate(
        [
          f(0, 0, 1, 0),
          f(60, -55, 1, 1),
          f(120, 0, 1, 1),
          f(180, -55, 1, 1),
          f(240, 0, 1, 1),
          f(240, 0, 1, 1),
          f(240, 0, -1, 1),
          f(180, -55, -1, 1),
          f(120, 0, -1, 1),
          f(60, -55, -1, 1),
          f(0, 0, -1, 0),
        ],
        { duration: m.hopDuration, easing: "ease-in-out" },
      );
      hop.onfinish = () => {
        hopTimer = setTimeout(() => (hopping = false), m.hopCooldown);
      };
    };

    const fromScroll = () => {
      const top = t.getBoundingClientRect().top;
      return (
        half +
        (W - 2 * half) *
          clamp(
            (m.scrollStart * innerHeight - top) / (m.scrollSpan * innerHeight),
          )
      );
    };

    const tick = () => {
      raf = 0;
      if (!pointer) target = fromScroll();
      pos += reduced ? target - pos : m.follow * (target - pos);
      b.style.left = `${pos.toFixed(2)}px`;
      draw((pos - half) / (W - 2 * half || 1));

      // Which outline is the shape standing on?
      let near = 0;
      let dist = Infinity;
      centers.forEach((c, i) => {
        const dd = Math.abs(c - pos);
        if (dd < dist) {
          dist = dd;
          near = i;
        }
      });
      const now =
        dist < m.highlight * (ghosts[near]?.offsetWidth ?? 0) ? near : -1;
      if (now !== lit) {
        lit = now;
        ghosts.forEach((g, i) => g.classList.toggle("is-lit", i === lit));
        names.forEach((g, i) => g.classList.toggle("is-lit", i === lit));
        if (lit > -1 && !reduced) {
          spring -= m.kick;
          const g = ghosts[lit];
          if (g?.dataset.bird) startHop(g);
        }
      }

      if (!reduced) {
        if (last !== null) vel += m.velocity * (pos - last - vel);
        last = pos;
        spring += -m.spring * squash - m.damping * spring;
        squash += spring;
        const skew = clamp(m.skewGain * vel, -m.skewMax, m.skewMax);
        b.style.transform = `translate(-50%,-100%) skewX(${skew.toFixed(2)}deg) scale(${(1 - squash / 2).toFixed(3)},${(1 + squash).toFixed(3)})`;
      }
      if (visible) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = t.getBoundingClientRect();
      target = clamp(e.clientX - r.left, half, W - half);
      pointer = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer = false;
    };
    const onScroll = () => (pointer = false);
    const onResize = () => {
      measure();
      if (!raf) tick();
    };
    t.addEventListener("pointermove", onMove);
    t.addEventListener("pointerleave", onLeave);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    const unwatch = watchVisible(
      t,
      (v) => {
        visible = v;
        if (v) {
          measure();
          if (!raf) raf = requestAnimationFrame(tick);
        }
      },
      "100px",
    );
    pos = target = fromScroll();
    tick();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hopTimer);
      hop?.cancel();
      unwatch();
      t.removeEventListener("pointermove", onMove);
      t.removeEventListener("pointerleave", onLeave);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section id="order" className="order gutter">
      <div className="order-head">
        <p className="eyebrow" data-fade>
          {order.eyebrow}
        </p>
        <h2 className="h2" data-fade>
          {order.headingBefore}{" "}
          <em className="accent">{order.headingAccent}</em>
        </h2>
        <p data-fade>{order.body}</p>
      </div>
      <div ref={track} className="track">
        <div className="track-steam" aria-hidden="true">
          <span className="puff" />
          <span className="puff puff-2" />
        </div>
        <div className="track-line" aria-hidden="true" />
        <div className="track-ghosts" aria-hidden="true">
          {order.items.map((it, i) => (
            <div
              key={it.label}
              className="ghost"
              data-bird={i === 2 || undefined}
              style={{ color: `var(--color-${it.tone})` }}
            >
              <svg viewBox="-4 -4 128 84" preserveAspectRatio="xMidYMax meet">
                <path d={shapes[it.shape]} />
              </svg>
            </div>
          ))}
        </div>
        <ul className="track-names">
          {order.items.map((it) => (
            <li key={it.label} className="ghost-name eyebrow">
              ({it.label})
            </li>
          ))}
        </ul>
        <a ref={button} className="track-button" href={order.button.href}>
          <svg
            viewBox="-4 -4 128 84"
            preserveAspectRatio="xMidYMax meet"
            aria-hidden="true"
          >
            <path ref={shape} d={shapes[order.items[0]?.shape ?? "boule"]} />
          </svg>
          <span className="track-label">{order.button.label}</span>
        </a>
        <div ref={bird} className="track-bird" aria-hidden="true">
          <Bird />
        </div>
      </div>
      <p className="track-hint eyebrow" aria-hidden="true">
        ← {touch ? order.hintTouch : order.hintMouse} →
      </p>
    </section>
  );
}
