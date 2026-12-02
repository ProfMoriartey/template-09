"use client";

import { useEffect, useRef } from "react";
import { site } from "~/content/site";
import { mark, shapes } from "~/content/shapes";
import { ease, motion } from "~/lib/motion";

/** Runs before first paint: shows the preloader once per session (not with reduced motion). */
export const preloaderScript = `try{var d=document.documentElement;if(!sessionStorage.getItem("vkPre")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.setItem("vkPre","1");d.setAttribute("data-preload","");setTimeout(function(){d.removeAttribute("data-preload")},${motion.preloader.failsafe})}}catch(e){}`;

/**
 * Line drawings of the bakes draw themselves one by one, then the logo mark
 * draws and fills, and the panel slides up.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el || !html.hasAttribute("data-preload")) return;
    const p = motion.preloader;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
    const done = () => html.removeAttribute("data-preload");
    const strokes = (g: Element) =>
      Array.from(g.querySelectorAll<SVGPathElement>("path"));
    const draw = (g: HTMLElement, ms: number) => {
      g.style.opacity = "1";
      strokes(g).forEach((s) =>
        s.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: ms,
          easing: ease.inOut,
          fill: "forwards",
        }),
      );
    };
    const pop = (g: HTMLElement) =>
      g.animate(
        [
          { opacity: 1, transform: "scale(1)" },
          { opacity: 0, transform: "scale(.86)" },
        ],
        { duration: p.shapePop, fill: "forwards" },
      );

    const shapesEls = Array.from(
      el.querySelectorAll<HTMLElement>(".pre-shape"),
    );
    const markEl = el.querySelector<HTMLElement>(".pre-mark")!;
    const tag = el.querySelector<HTMLElement>(".pre-tag")!;
    shapesEls.forEach((g, i) => {
      const t = 120 + p.shapeStagger * i;
      at(() => draw(g, p.shapeDraw), t);
      at(() => pop(g), t + p.shapeDraw + 120);
    });
    let t = 120 + p.shapeStagger * shapesEls.length + p.shapeDraw + 200;
    at(() => draw(markEl, p.markDraw), t);
    at(
      () =>
        markEl
          .querySelector(".pre-fill")
          ?.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], {
            duration: p.markFill,
            easing: ease.out,
            fill: "forwards",
          }),
      t + p.markDraw - 40,
    );
    at(
      () =>
        tag.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: p.markFill,
          fill: "forwards",
        }),
      t + p.markDraw - 120,
    );
    t += p.markDraw + 400;
    at(() => {
      const a = el.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }],
        { duration: p.slide, easing: ease.inOut, fill: "forwards" },
      );
      a.onfinish = done;
    }, t);
    addEventListener("touchstart", done, { once: true, passive: true });
    return () => {
      timers.forEach(clearTimeout);
      removeEventListener("touchstart", done);
    };
  }, []);

  return (
    <div ref={root} className="preloader" aria-hidden="true">
      <div className="pre-stage">
        {site.preloader.shapes.map((s) => (
          <svg key={s} className="pre-shape" viewBox="-4 -4 128 84">
            <path d={shapes[s]} pathLength={1} />
          </svg>
        ))}
        <svg className="pre-mark" viewBox={mark.viewBox}>
          <path className="pre-fill" d={mark.outline} pathLength={1} />
          {mark.scores.map((d) => (
            <path key={d} d={d} pathLength={1} />
          ))}
        </svg>
      </div>
      <p className="pre-tag">{site.preloader.tag}</p>
    </div>
  );
}
