"use client";

import type MatterJS from "matter-js";
import { Fragment, useEffect, useRef } from "react";
import { reducedMotion } from "~/lib/frame";
import { motion } from "~/lib/motion";
import { cx } from "~/lib/cx";

type Props = {
  text: string;
  accentWords: string[];
  floorSelector: string;
  obstacleSelector?: string;
};

/**
 * A sentence that holds still so it can be read. Once you scroll on (its top
 * passes 30% of the screen) or rest at the bottom of the page for 2.5 s, each
 * word becomes a physics body and falls onto the floor line. Words can be
 * dragged. Scrolling away puts the sentence back.
 */
export function FallingWords({
  text,
  accentWords,
  floorSelector,
  obstacleSelector,
}: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const words = text.split(/\s+/);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>(".fw"));
    const f = motion.falling;
    let Matter: typeof MatterJS | null = null;
    let state: "idle" | "loading" | "live" = "idle";
    let inView = false;
    let rest: ReturnType<typeof setTimeout> | undefined;
    let sim: null | {
      engine: MatterJS.Engine;
      runner: MatterJS.Runner;
      mouse: MatterJS.Mouse;
      timers: ReturnType<typeof setTimeout>[];
      unbind: () => void;
    } = null;

    const load = async () => {
      Matter ??= (await import("matter-js")).default;
      return Matter;
    };

    const drop = async () => {
      if (state !== "idle" || reducedMotion()) return;
      state = "loading";
      const M = await load();
      if (!inView) {
        state = "idle";
        return;
      }
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        state = "idle";
        return;
      }
      const spots = spans.map((s) => {
        const r = s.getBoundingClientRect();
        return {
          x: r.left - rect.left + r.width / 2,
          y: r.top - rect.top + r.height / 2,
          w: r.width,
          h: r.height * 0.72,
        };
      });
      const engine = M.Engine.create({ enableSleeping: true });
      engine.gravity.y = f.gravity;
      const bodies = spots.map((s) =>
        M.Bodies.rectangle(s.x, s.y, s.w + 2, s.h, {
          chamfer: { radius: Math.max(0, Math.min(6, s.h / 2 - 3)) },
          restitution: 0.18,
          friction: 0.5,
          frictionStatic: 0.8,
          frictionAir: 0.008,
        }),
      );
      const released = spots.map(() => false);
      spans.forEach((s) => (s.style.transformOrigin = "50% 50%"));

      // Walls, a floor at the divider line, and the CTA button as an obstacle.
      const T = 200;
      const floorEl = document.querySelector(floorSelector);
      let floor = rect.height;
      if (floorEl) {
        const y = floorEl.getBoundingClientRect().top - rect.top;
        if (y > 60 && y <= rect.height + 400) floor = y;
      }
      const walls = [
        M.Bodies.rectangle(
          rect.width / 2,
          floor + T / 2,
          rect.width + T * 2,
          T,
          { isStatic: true },
        ),
        M.Bodies.rectangle(
          rect.width / 2,
          -rect.height - T / 2,
          rect.width + T * 2,
          T,
          { isStatic: true },
        ),
        M.Bodies.rectangle(-T / 2, 0, T, rect.height * 4, { isStatic: true }),
        M.Bodies.rectangle(rect.width + T / 2, 0, T, rect.height * 4, {
          isStatic: true,
        }),
      ];
      const ob = obstacleSelector
        ? document.querySelector(obstacleSelector)
        : null;
      if (ob) {
        const r = ob.getBoundingClientRect();
        if (r.top < rect.bottom + 400 && r.bottom > rect.top) {
          walls.push(
            M.Bodies.rectangle(
              r.left - rect.left + r.width / 2,
              r.top - rect.top + r.height / 2,
              r.width + 24,
              r.height,
              { isStatic: true },
            ),
          );
        }
      }

      const mouse = M.Mouse.create(el);
      const m = mouse as unknown as Record<string, EventListener>;
      el.removeEventListener("wheel", m.mousewheel!);
      el.removeEventListener("mousewheel", m.mousewheel!);
      el.removeEventListener("DOMMouseScroll", m.mousewheel!);
      const grab = M.MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.2,
          damping: 0.08,
          render: { visible: false },
        },
      });
      M.Events.on(grab, "startdrag", () => el.classList.add("is-dragging"));
      M.Events.on(grab, "enddrag", () => el.classList.remove("is-dragging"));
      M.Composite.add(engine.world, [...walls, grab]);
      M.Events.on(engine, "afterUpdate", () => {
        bodies.forEach((b, i) => {
          if (!released[i]) return;
          const s = spots[i]!;
          spans[i]!.style.transform =
            `translate3d(${(b.position.x - s.x).toFixed(1)}px,${(b.position.y - s.y).toFixed(1)}px,0) rotate(${b.angle.toFixed(3)}rad)`;
        });
      });

      // Release bottom lines first, left to right, a few milliseconds apart.
      const order = bodies
        .map((_, i) => i)
        .sort((a, b) => spots[b]!.y - spots[a]!.y || spots[a]!.x - spots[b]!.x);
      const timers = order.map((ix, k) =>
        setTimeout(
          () => {
            released[ix] = true;
            M.Composite.add(engine.world, bodies[ix]!);
            M.Body.setVelocity(bodies[ix]!, {
              x: (Math.random() - 0.5) * 1.2,
              y: 0,
            });
            M.Body.setAngularVelocity(bodies[ix]!, (Math.random() - 0.5) * 0.1);
          },
          k * f.stagger + Math.random() * 60,
        ),
      );
      const runner = M.Runner.create();
      M.Runner.run(runner, engine);
      el.classList.add("is-live");
      const unbind = () => {
        el.removeEventListener("mousemove", m.mousemove!);
        el.removeEventListener("mousedown", m.mousedown!);
        el.removeEventListener("mouseup", m.mouseup!);
        el.removeEventListener("touchmove", m.mousemove!);
        el.removeEventListener("touchstart", m.mousedown!);
        el.removeEventListener("touchend", m.mouseup!);
      };
      sim = { engine, runner, mouse, timers, unbind };
      state = "live";
    };

    const reset = () => {
      clearTimeout(rest);
      rest = undefined;
      if (state !== "live" || !sim || !Matter) return;
      sim.timers.forEach(clearTimeout);
      Matter.Runner.stop(sim.runner);
      Matter.Events.off(sim.engine, "afterUpdate");
      Matter.Engine.clear(sim.engine);
      sim.unbind();
      sim = null;
      spans.forEach((s) => {
        s.style.transform = "";
        s.style.transformOrigin = "";
      });
      el.classList.remove("is-live", "is-dragging");
      state = "idle";
    };

    const check = () => {
      if (state !== "idle" || !inView) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * f.holdTop) {
        clearTimeout(rest);
        rest = undefined;
        void drop();
        return;
      }
      const atBottom =
        innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        rest ??= setTimeout(() => {
          rest = undefined;
          if (inView) void drop();
        }, f.restMs);
      } else {
        clearTimeout(rest);
        rest = undefined;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[0]!;
        inView = e.intersectionRatio >= 0.6;
        if (inView) {
          void load();
          check();
        } else if (!e.isIntersecting) reset();
      },
      { threshold: [0, 0.6] },
    );
    io.observe(el);
    addEventListener("scroll", check, { passive: true });
    return () => {
      io.disconnect();
      removeEventListener("scroll", check);
      reset();
    };
  }, [floorSelector, obstacleSelector]);

  return (
    <div ref={stage} className="falling">
      <p className="falling-text">
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className={cx("fw", accentWords.includes(w) && "accent")}>
              {w}
            </span>{" "}
          </Fragment>
        ))}
      </p>
    </div>
  );
}
