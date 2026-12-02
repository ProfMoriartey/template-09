/**
 * Shape morphing between two SVG outlines that may have different numbers of
 * contours and points. Used by the hero wordmark (glyph to glyph).
 *
 * 1. Split an outline into contours and flatten curves into points.
 * 2. Resample each contour evenly, about one point per SAMPLE_STEP units.
 * 3. Make every contour wind the same way and sort contours by area.
 * 4. Pair contours by size; a contour without a partner grows from (or
 *    shrinks into) its partner's centre.
 * 5. Rotate the target's start point to the offset with the least travel so
 *    shapes do not twist mid-morph, then interpolate point by point.
 */

export type Contour = { pts: number[]; area: number; cx: number; cy: number };
export type MorphPlan = [from: number[], to: number[]][];

const SAMPLE_STEP = 9;
const MIN_POINTS = 24;
const MAX_POINTS = 220;
const CUBIC_STEPS = 10;
const QUAD_STEPS = 8;

/** Flattens one subpath (M…Z) into a flat [x0, y0, x1, y1, …] polyline. */
function flatten(sub: string): number[] {
  const tokens = sub.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  const out: number[] = [];
  let cmd = "M";
  let x = 0;
  let y = 0;
  let i = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const t = tokens[i]!;
    if (/[MLCQZ]/i.test(t)) {
      cmd = t.toUpperCase();
      i++;
      if (cmd === "Z") continue;
    }
    if (cmd === "M" || cmd === "L") {
      x = num();
      y = num();
      out.push(x, y);
    } else if (cmd === "C") {
      const [x1, y1, x2, y2, x3, y3] = [
        num(),
        num(),
        num(),
        num(),
        num(),
        num(),
      ];
      for (let s = 1; s <= CUBIC_STEPS; s++) {
        const t1 = s / CUBIC_STEPS;
        const u = 1 - t1;
        out.push(
          u * u * u * x +
            3 * u * u * t1 * x1 +
            3 * u * t1 * t1 * x2 +
            t1 * t1 * t1 * x3,
          u * u * u * y +
            3 * u * u * t1 * y1 +
            3 * u * t1 * t1 * y2 +
            t1 * t1 * t1 * y3,
        );
      }
      x = x3;
      y = y3;
    } else if (cmd === "Q") {
      const [x1, y1, x2, y2] = [num(), num(), num(), num()];
      for (let s = 1; s <= QUAD_STEPS; s++) {
        const t1 = s / QUAD_STEPS;
        const u = 1 - t1;
        out.push(
          u * u * x + 2 * u * t1 * x1 + t1 * t1 * x2,
          u * u * y + 2 * u * t1 * y1 + t1 * t1 * y2,
        );
      }
      x = x2;
      y = y2;
    } else {
      i++; // unknown token: skip
    }
  }
  return out;
}

function signedArea(p: number[]): number {
  let a = 0;
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length;
    a += p[i]! * p[j + 1]! - p[j]! * p[i + 1]!;
  }
  return a / 2;
}

/** Evenly resamples a closed polyline to `count` points. */
function resample(p: number[], count: number): number[] {
  const n = p.length / 2;
  const cum = [0];
  let total = 0;
  for (let k = 1; k <= n; k++) {
    const a = (k - 1) * 2;
    const b = (k % n) * 2;
    total += Math.hypot(p[b]! - p[a]!, p[b + 1]! - p[a + 1]!);
    cum.push(total);
  }
  const out: number[] = [];
  let seg = 0;
  for (let c = 0; c < count; c++) {
    const target = (total * c) / count;
    while (seg < n - 1 && cum[seg + 1]! < target) seg++;
    const len = cum[seg + 1]! - cum[seg]! || 1;
    const f = (target - cum[seg]!) / len;
    const a = seg * 2;
    const b = ((seg + 1) % n) * 2;
    out.push(
      p[a]! + (p[b]! - p[a]!) * f,
      p[a + 1]! + (p[b + 1]! - p[a + 1]!) * f,
    );
  }
  return out;
}

function perimeter(p: number[]): number {
  let total = 0;
  const n = p.length / 2;
  for (let k = 0; k < n; k++) {
    const a = k * 2;
    const b = ((k + 1) % n) * 2;
    total += Math.hypot(p[b]! - p[a]!, p[b + 1]! - p[a + 1]!);
  }
  return total;
}

const sampleCache = new Map<string, Contour[]>();

/** Splits an outline into evenly sampled contours, largest first. */
export function sample(d: string): Contour[] {
  const hit = sampleCache.get(d);
  if (hit) return hit;
  const contours: Contour[] = [];
  for (const sub of d.match(/M[^M]*/gi) ?? [d]) {
    const raw = flatten(sub);
    if (raw.length < 6) continue;
    const len = perimeter(raw);
    if (len <= 0) continue;
    const count = Math.max(
      MIN_POINTS,
      Math.min(MAX_POINTS, Math.round(len / SAMPLE_STEP)),
    );
    let pts = resample(raw, count);
    const area = signedArea(pts);
    if (area < 0) {
      const rev: number[] = [];
      for (let k = pts.length - 2; k >= 0; k -= 2)
        rev.push(pts[k]!, pts[k + 1]!);
      pts = rev;
    }
    let cx = 0;
    let cy = 0;
    for (let k = 0; k < pts.length; k += 2) {
      cx += pts[k]!;
      cy += pts[k + 1]!;
    }
    contours.push({
      pts,
      area: Math.abs(area),
      cx: cx / count,
      cy: cy / count,
    });
  }
  contours.sort((a, b) => b.area - a.area);
  sampleCache.set(d, contours);
  return contours;
}

/** Resamples by index (cheap) so two contours have the same point count. */
function stretch(p: number[], count: number): number[] {
  const n = p.length / 2;
  const out: number[] = [];
  for (let k = 0; k < count; k++) {
    const pos = (k * n) / count;
    const a = Math.floor(pos);
    const f = pos - a;
    const i = (a % n) * 2;
    const j = ((a + 1) % n) * 2;
    out.push(
      p[i]! + (p[j]! - p[i]!) * f,
      p[i + 1]! + (p[j + 1]! - p[i + 1]!) * f,
    );
  }
  return out;
}

function point(x: number, y: number, count: number): number[] {
  const out: number[] = [];
  for (let k = 0; k < count; k++) out.push(x, y);
  return out;
}

/** Rotates `to` so its points sit closest to `from` overall. */
function align(from: number[], to: number[]): number[] {
  const n = from.length / 2;
  const step = Math.max(1, Math.floor(n / 48));
  let best = 0;
  let bestCost = Infinity;
  for (let off = 0; off < n; off += step) {
    let cost = 0;
    for (let k = 0; k < n; k += 3) {
      const j = (k + off) % n;
      const dx = from[k * 2]! - to[j * 2]!;
      const dy = from[k * 2 + 1]! - to[j * 2 + 1]!;
      cost += dx * dx + dy * dy;
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = off;
    }
  }
  return best ? to.slice(best * 2).concat(to.slice(0, best * 2)) : to;
}

const planCache = new Map<string, MorphPlan>();

/** Pairs up the contours of two outlines, ready for `frame`. */
export function plan(fromD: string, toD: string): MorphPlan {
  const key = `${fromD}>${toD}`;
  const hit = planCache.get(key);
  if (hit) return hit;
  const a = sample(fromD);
  const b = sample(toD);
  const pairs: MorphPlan = [];
  for (let k = 0; k < Math.max(a.length, b.length); k++) {
    const ca = a[k];
    const cb = b[k];
    const count = Math.max(
      ca ? ca.pts.length / 2 : 0,
      cb ? cb.pts.length / 2 : 0,
    );
    const from = ca ? stretch(ca.pts, count) : point(cb!.cx, cb!.cy, count);
    let to = cb ? stretch(cb.pts, count) : point(ca!.cx, ca!.cy, count);
    if (ca && cb) to = align(from, to);
    pairs.push([from, to]);
  }
  planCache.set(key, pairs);
  return pairs;
}

/** Path data for progress `t` (0 to 1) through a plan. */
export function frame(pairs: MorphPlan, t: number): string {
  let d = "";
  for (const [from, to] of pairs) {
    d += "M";
    for (let k = 0; k < from.length; k += 2) {
      if (k) d += "L";
      d += `${(from[k]! + (to[k]! - from[k]!) * t).toFixed(1)} ${(from[k + 1]! + (to[k + 1]! - from[k + 1]!) * t).toFixed(1)}`;
    }
    d += "Z";
  }
  return d;
}

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
