"use client";

import Link from "next/link";
import { Arrow } from "./Arrow";
import { Slot } from "./Slot";
import type { Bake } from "~/content/site";
import { reducedMotion } from "~/lib/frame";

/** A bake on the scrapbook grid, linking to its own page. The arrow kicks on hover. */
export function BakeCard({
  item,
  viewLabel,
  sizes = "(max-width: 767px) 100vw, 50vw",
}: {
  item: Bake;
  viewLabel: string;
  sizes?: string;
}) {
  const kick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (reducedMotion()) return;
    const a = e.currentTarget.querySelector(".card-arrow");
    const r = "rotate(-45deg) ";
    a?.animate(
      [
        { transform: `${r}translateX(0)`, opacity: 1 },
        { transform: `${r}translateX(150%)`, opacity: 0, offset: 0.45 },
        { transform: `${r}translateX(-150%)`, opacity: 0, offset: 0.46 },
        { transform: `${r}translateX(0)`, opacity: 1 },
      ],
      { duration: 650, easing: "cubic-bezier(.65,0,.35,1)" },
    );
  };

  return (
    <Link
      className="card"
      href={`/bakes/${item.slug}`}
      onMouseEnter={kick}
      data-fade
    >
      <span className="card-name">{item.name}</span>
      <Slot slot={item.image} className="card-image" sizes={sizes} />
      <span className="card-meta">
        <span className="eyebrow">({item.category})</span>
        <span className="card-price">{item.price}</span>
        <span className="card-view">
          {viewLabel} <Arrow className="card-arrow" />
        </span>
      </span>
    </Link>
  );
}
