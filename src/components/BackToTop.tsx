"use client";

import { useEffect, useState } from "react";
import { Arrow } from "./Arrow";
import { onScrollFrame, reducedMotion } from "~/lib/frame";
import { cx } from "~/lib/cx";

/** Appears after one screen of scrolling. */
export function BackToTop({ label }: { label: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => onScrollFrame(() => setShown(scrollY > innerHeight)), []);
  return (
    <button
      type="button"
      className={cx("to-top", shown && "is-visible")}
      aria-label={label}
      tabIndex={shown ? 0 : -1}
      onClick={(e) => {
        scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
        e.currentTarget.blur();
      }}
    >
      <Arrow />
    </button>
  );
}
