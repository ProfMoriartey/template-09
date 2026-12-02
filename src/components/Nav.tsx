"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mark } from "./Logo";
import { site } from "~/content/site";
import { confettiFrom } from "~/lib/confetti";
import { cx } from "~/lib/cx";

/** Top bar: logo, link tiles and the order button. Links fold into a menu on phones. */
export function Nav() {
  const [open, setOpen] = useState(false);
  const { nav, brand } = site;

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  const onCta = (e: React.MouseEvent<HTMLAnchorElement>) => {
    confettiFrom(e.currentTarget);
    const href = e.currentTarget.getAttribute("href") ?? "";
    // Real pages: let the burst play before leaving.
    if (
      !href.startsWith("#") &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      e.button === 0
    ) {
      e.preventDefault();
      setTimeout(() => (location.href = href), 700);
    }
  };

  return (
    <header className="nav">
      <a className="skip" href="#main">
        {nav.skipLabel}
      </a>
      <Link className="nav-logo tile" href="/" aria-label={brand.name}>
        <Mark className="nav-mark" />
        <span className="nav-name">{brand.short}</span>
      </Link>
      <nav className="nav-right" aria-label="Main">
        <ul className={cx("nav-links", open && "is-open")} id="nav-links">
          {nav.links.map((l) => (
            <li key={l.href + l.label}>
              <a className="tile" href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a className="tile nav-cta" href={nav.cta.href} onClick={onCta}>
          <span className="nav-cta-dot" aria-hidden="true" />
          {nav.cta.label}
        </a>
        <button
          type="button"
          className="tile nav-menu"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">{nav.menuLabel}</span>
          <span className="nav-burger" aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
