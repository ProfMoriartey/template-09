"use client";

import { useEffect, useRef } from "react";
import { canHover } from "~/lib/frame";

const INTERACTIVE =
  'a,button,input,textarea,select,summary,label,[role="button"],.track,.marquee.is-draggable';

/** A dot that follows the mouse and swells over anything you can click. Mouse only. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = dot.current;
    if (!el || !canHover()) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");
    const move = (e: MouseEvent) => {
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      el.classList.add("is-on");
    };
    const leave = () => el.classList.remove("is-on");
    const over = (e: MouseEvent) => {
      const t = e.target as Element | null;
      el.classList.toggle("is-active", Boolean(t?.closest?.(INTERACTIVE)));
    };
    addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseover", over);
    return () => {
      root.classList.remove("has-cursor");
      removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseover", over);
    };
  }, []);
  return (
    <div ref={dot} className="cursor" aria-hidden="true">
      <span />
    </div>
  );
}
