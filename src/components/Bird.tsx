import { bird } from "~/content/shapes";

/** The small sparrow that hops across the hero and the order shelf. */
export function Bird({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="-1 0 42 33"
      aria-hidden="true"
      focusable="false"
    >
      <path d={bird.tail} fill="currentColor" />
      <path d={bird.body} fill="currentColor" />
      <path
        d={bird.wing}
        style={{ fill: "var(--bird-wing, rgba(255,255,255,.35))" }}
      />
      <circle
        cx={bird.eye.cx}
        cy={bird.eye.cy}
        r={bird.eye.r}
        style={{ fill: "var(--bird-eye, #fff)" }}
      />
      <path
        d={bird.legs}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/** SVG markup for a bird created outside React (the hero run). */
export function birdMarkup() {
  return `<svg viewBox="-1 0 42 33" aria-hidden="true"><path d="${bird.tail}" fill="currentColor"/><path d="${bird.body}" fill="currentColor"/><path d="${bird.wing}" fill="rgba(255,255,255,.35)"/><circle cx="${bird.eye.cx}" cy="${bird.eye.cy}" r="${bird.eye.r}" fill="#fff"/><path d="${bird.legs}" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>`;
}
