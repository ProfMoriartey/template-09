import type { Shape } from "./site";

/**
 * Line art used by the preloader and the order shelf. Each shape is one closed
 * outline in a 120 × 76 box that sits on the bottom edge (y = 76).
 * Swap these for a client's own products (same box, one closed path each).
 */
export const shapes: Record<Shape, string> = {
  boule: "M4 76C4 42 28 16 60 16C92 16 116 42 116 76Z",
  baguette: "M0 76C4 62 18 50 60 50C102 50 116 62 120 76Z",
  croissant:
    "M2 74C6 58 16 46 32 44C36 32 48 24 60 24C72 24 84 32 88 44C104 46 114 58 118 74C108 70 98 67 88 66L32 66C22 67 12 70 2 74Z",
  cake: "M12 76L12 34C12 29 15 26 20 26L54 26C54 18 57 12 60 12C63 12 66 18 66 26L100 26C105 26 108 29 108 34L108 76Z",
  tart: "M8 76L2 56Q8.5 49 15 56Q21.5 49 28 56Q34.5 49 41 56Q47.5 49 54 56Q60.5 49 67 56Q73.5 49 80 56Q86.5 49 93 56Q99.5 49 106 56Q112.5 49 118 56L112 76Z",
  bun: "M28 76L22 48C10 47 10 33 22 31C22 19 34 13 45 17C51 7 69 7 75 17C86 13 98 19 98 31C110 33 110 47 98 48L92 76Z",
};

/** The logo mark: a scored loaf. `outline` fills at the end of the preloader. */
export const mark = {
  viewBox: "0 0 64 52",
  outline: "M3 49C3 24 15 6 32 6C49 6 61 24 61 49Z",
  scores: [
    "M20 20L32 38L44 20",
    "M14 34C20 31 26 31 30 34",
    "M34 34C38 31 44 31 50 34",
  ],
};

/** The figure inside the scroll-following stamp (an ear of wheat), in a 100 × 100 box. */
function wheat() {
  const grain = (y: number, side: 1 | -1) =>
    `M50 ${y}C${50 - 9 * side} ${y - 3} ${50 - 11 * side} ${y - 13} ${50 - 6 * side} ${y - 19}C${50 - 1 * side} ${y - 14} ${50 + 1 * side} ${y - 6} 50 ${y}Z`;
  let d = "M48.6 92L48.6 34L51.4 34L51.4 92Z";
  for (const y of [74, 62, 50, 38]) d += grain(y, 1) + grain(y, -1);
  d += "M50 30C45 24 46 14 50 8C54 14 55 24 50 30Z";
  return d;
}
export const stampFigure = wheat();

/** A small sparrow, in a 40 × 32 box, used by the hopping characters. */
export const bird = {
  body: "M6 20C6 12 12 7 20 7C25 7 28 9 30 12L37 12L31 15C32 23 26 28 18 28C11 28 6 25 6 20Z",
  wing: "M12 17C16 13 22 14 25 18C21 21 15 21 12 17Z",
  tail: "M7 18L0 14L1 22Z",
  eye: { cx: 26, cy: 12, r: 1.6 },
  legs: "M16 28L15 32M21 28L22 32",
};
