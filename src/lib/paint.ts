/**
 * Painted placeholders for image slots: small still lifes with one key light
 * (upper left), soft falloff, a contact shadow, a cast shadow and surface
 * texture, so they read like lit photos rather than flat shapes.
 * Colours for the scene come from the slot's backdrop token.
 */
import type { Art } from "~/content/site";

type RGB = [number, number, number];
type Ctx = CanvasRenderingContext2D;
type Light = { x: number; y: number }; // light position inside an object's box, 0–1

const KEY: Light = { x: 0.28, y: 0.18 };

/* ---------- colour helpers ---------- */

export function parseColor(c: string): RGB {
  const s = c.trim();
  if (s.startsWith("#")) {
    const h =
      s.length === 4 ? s.slice(1).replace(/./g, (m) => m + m) : s.slice(1, 7);
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }
  const m = s.match(/[\d.]+/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [200, 190, 180];
}

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const lighten = (c: RGB, t: number) => mix(c, [255, 250, 240], t);
const darken = (c: RGB, t: number) => mix(c, [20, 10, 6], t);
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const hex = (h: string) => parseColor(h);

/* ---------- deterministic randomness, so a repaint looks the same ---------- */

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++)
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- lighting primitives ---------- */

/** Soft elliptical shadow. */
function shadow(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(25,12,6,${alpha})`);
  g.addColorStop(0.55, `rgba(25,12,6,${alpha * 0.45})`);
  g.addColorStop(1, "rgba(25,12,6,0)");
  ctx.fillStyle = g;
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  ctx.restore();
}

/** Contact shadow plus a longer cast shadow falling away from the key light. */
function grounded(ctx: Ctx, cx: number, by: number, w: number, strength = 1) {
  shadow(
    ctx,
    cx + w * 0.35,
    by + w * 0.02,
    w * 0.95,
    w * 0.16,
    0.28 * strength,
  );
  shadow(ctx, cx + w * 0.04, by, w * 0.56, w * 0.07, 0.55 * strength);
}

/**
 * Fills `path` with `base`, then models it: a broad highlight toward the light,
 * a core shadow on the far side, darker contact edge at the bottom, and a faint
 * bounce light from the surface.
 */
function model(
  ctx: Ctx,
  path: Path2D,
  box: [number, number, number, number],
  base: RGB,
  opts: { light?: Light; gloss?: number; bounce?: RGB } = {},
) {
  const [x, y, w, h] = box;
  const L = opts.light ?? KEY;
  const lx = x + w * L.x;
  const ly = y + h * L.y;
  ctx.save();
  ctx.fillStyle = css(base);
  ctx.fill(path);
  ctx.clip(path);
  const r = Math.max(w, h) * 1.15;
  const hi = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
  hi.addColorStop(0, css(lighten(base, 0.55), 0.95));
  hi.addColorStop(0.28, css(lighten(base, 0.22), 0.55));
  hi.addColorStop(0.6, css(base, 0));
  ctx.fillStyle = hi;
  ctx.fillRect(x - w, y - h, w * 3, h * 3);
  const core = ctx.createLinearGradient(
    lx,
    ly,
    x + w * (1.1 - L.x * 0.4),
    y + h * (1.15 - L.y * 0.3),
  );
  core.addColorStop(0.35, css(darken(base, 0.6), 0));
  core.addColorStop(1, css(darken(base, 0.65), 0.85));
  ctx.fillStyle = core;
  ctx.fillRect(x - w, y - h, w * 3, h * 3);
  if (opts.bounce) {
    const b = ctx.createRadialGradient(
      x + w * 0.75,
      y + h * 1.05,
      0,
      x + w * 0.75,
      y + h * 1.05,
      w * 0.5,
    );
    b.addColorStop(0, css(opts.bounce, 0.28));
    b.addColorStop(1, css(opts.bounce, 0));
    ctx.fillStyle = b;
    ctx.fillRect(x - w, y - h, w * 3, h * 3);
  }
  const ao = ctx.createLinearGradient(0, y + h * 0.78, 0, y + h);
  ao.addColorStop(0, "rgba(20,10,5,0)");
  ao.addColorStop(1, "rgba(20,10,5,0.45)");
  ctx.fillStyle = ao;
  ctx.fillRect(x - w, y, w * 3, h * 1.2);
  if (opts.gloss) {
    const gx = x + w * (L.x + 0.08);
    const gy = y + h * (L.y + 0.1);
    const g = ctx.createRadialGradient(
      gx,
      gy,
      0,
      gx,
      gy,
      Math.min(w, h) * 0.22,
    );
    g.addColorStop(0, `rgba(255,252,245,${opts.gloss})`);
    g.addColorStop(1, "rgba(255,252,245,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - w, y - h, w * 3, h * 3);
  }
  ctx.restore();
}

/** Speckles: flour, sugar, seeds. Bigger and denser toward `bias` (0 top … 1 bottom). */
function speckle(
  ctx: Ctx,
  path: Path2D,
  box: [number, number, number, number],
  rand: () => number,
  color: string,
  count: number,
  size: [number, number],
  bias = 0,
) {
  const [x, y, w, h] = box;
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const v = Math.pow(rand(), bias ? 1.8 : 1);
    const py = bias ? y + h * (bias > 0.5 ? 1 - v : v) : y + h * rand();
    const px = x + w * rand();
    const s = size[0] + (size[1] - size[0]) * rand();
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.beginPath();
    ctx.ellipse(
      px,
      py,
      s,
      s * (0.6 + rand() * 0.5),
      rand() * 3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

/** A score in a crust: a dark cut with a pale, lit lip on the light side. */
function score(ctx: Ctx, pts: number[], width: number, crust: RGB) {
  const line = (dx: number, dy: number, color: string, wd: number) => {
    ctx.beginPath();
    ctx.moveTo(pts[0]! + dx, pts[1]! + dy);
    if (pts.length === 8)
      ctx.bezierCurveTo(
        pts[2]! + dx,
        pts[3]! + dy,
        pts[4]! + dx,
        pts[5]! + dy,
        pts[6]! + dx,
        pts[7]! + dy,
      );
    else
      ctx.quadraticCurveTo(
        pts[2]! + dx,
        pts[3]! + dy,
        pts[4]! + dx,
        pts[5]! + dy,
      );
    ctx.strokeStyle = color;
    ctx.lineWidth = wd;
    ctx.lineCap = "round";
    ctx.stroke();
  };
  line(0, 0, css(darken(crust, 0.55)), width);
  line(
    -width * 0.35,
    -width * 0.45,
    css(lighten(crust, 0.6), 0.9),
    width * 0.5,
  );
}

/* ---------- backdrops ---------- */

function room(ctx: Ctx, W: number, H: number, bg: RGB, horizon: number) {
  const wall = ctx.createLinearGradient(0, 0, 0, horizon);
  wall.addColorStop(0, css(lighten(bg, 0.16)));
  wall.addColorStop(1, css(darken(bg, 0.06)));
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, horizon);
  const table = ctx.createLinearGradient(0, horizon, 0, H);
  table.addColorStop(0, css(darken(bg, 0.16)));
  table.addColorStop(1, css(darken(bg, 0.34)));
  ctx.fillStyle = table;
  ctx.fillRect(0, horizon, W, H - horizon);
  ctx.fillStyle = css(lighten(bg, 0.25), 0.5);
  ctx.fillRect(0, horizon, W, Math.max(1, H * 0.004));
  pool(ctx, W, H);
}

/** Light pool from the window at upper left, plus a vignette. */
function pool(ctx: Ctx, W: number, H: number) {
  const p = ctx.createRadialGradient(
    W * 0.22,
    H * 0.1,
    0,
    W * 0.22,
    H * 0.1,
    Math.max(W, H) * 0.95,
  );
  p.addColorStop(0, "rgba(255,248,230,0.32)");
  p.addColorStop(0.5, "rgba(255,248,230,0.06)");
  p.addColorStop(1, "rgba(255,248,230,0)");
  ctx.fillStyle = p;
  ctx.fillRect(0, 0, W, H);
  const v = ctx.createRadialGradient(
    W / 2,
    H / 2,
    Math.min(W, H) * 0.35,
    W / 2,
    H / 2,
    Math.max(W, H) * 0.8,
  );
  v.addColorStop(0, "rgba(15,8,4,0)");
  v.addColorStop(1, "rgba(15,8,4,0.32)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

/* ---------- objects ---------- */

/** An opened cut: pale crumb showing through, a dark shadow edge below, a lit lip above. */
function cut(ctx: Ctx, pts: number[], width: number, crust: RGB) {
  const line = (dx: number, dy: number, color: string, wd: number) => {
    ctx.beginPath();
    ctx.moveTo(pts[0]! + dx, pts[1]! + dy);
    ctx.quadraticCurveTo(
      pts[2]! + dx,
      pts[3]! + dy,
      pts[4]! + dx,
      pts[5]! + dy,
    );
    ctx.strokeStyle = color;
    ctx.lineWidth = wd;
    ctx.lineCap = "round";
    ctx.stroke();
  };
  line(0, 0, css(hex("#ecd3a2")), width);
  line(0, width * 0.28, css(darken(crust, 0.55), 0.85), width * 0.32);
  line(0, -width * 0.42, css(lighten(crust, 0.5), 0.8), width * 0.22);
}

function boule(
  ctx: Ctx,
  cx: number,
  by: number,
  R: number,
  rand: () => number,
  opts: { crust?: RGB; light?: Light; plain?: boolean; bounce?: RGB } = {},
) {
  const crust = opts.crust ?? hex("#b8763a");
  const H = 0.95 * R;
  const p = new Path2D();
  p.moveTo(cx - 0.9 * R, by);
  p.bezierCurveTo(
    cx - 1.08 * R,
    by - 0.5 * H,
    cx - 0.72 * R,
    by - H,
    cx,
    by - H,
  );
  p.bezierCurveTo(
    cx + 0.72 * R,
    by - H,
    cx + 1.08 * R,
    by - 0.5 * H,
    cx + 0.9 * R,
    by,
  );
  p.quadraticCurveTo(cx, by + 0.05 * R, cx - 0.9 * R, by);
  const box: [number, number, number, number] = [
    cx - R,
    by - H,
    2 * R,
    H + 0.05 * R,
  ];
  grounded(ctx, cx, by, R);
  model(ctx, p, box, crust, { light: opts.light, bounce: opts.bounce });
  if (opts.plain) {
    speckle(
      ctx,
      p,
      box,
      rand,
      "rgba(255,250,240,1)",
      120,
      [R * 0.003, R * 0.01],
      0.1,
    );
    return;
  }
  speckle(ctx, p, box, rand, "rgba(110,50,20,1)", 140, [R * 0.003, R * 0.01]);
  ctx.save();
  ctx.clip(p);
  // A square of four scores, curved over the dome.
  const w = R * 0.07;
  cut(
    ctx,
    [
      cx - 0.3 * R,
      by - 0.9 * H,
      cx - 0.36 * R,
      by - 0.55 * H,
      cx - 0.32 * R,
      by - 0.18 * H,
    ],
    w,
    crust,
  );
  cut(
    ctx,
    [
      cx + 0.3 * R,
      by - 0.9 * H,
      cx + 0.36 * R,
      by - 0.55 * H,
      cx + 0.32 * R,
      by - 0.18 * H,
    ],
    w,
    crust,
  );
  cut(
    ctx,
    [
      cx - 0.62 * R,
      by - 0.68 * H,
      cx,
      by - 0.82 * H,
      cx + 0.62 * R,
      by - 0.68 * H,
    ],
    w,
    crust,
  );
  cut(
    ctx,
    [
      cx - 0.68 * R,
      by - 0.36 * H,
      cx,
      by - 0.48 * H,
      cx + 0.68 * R,
      by - 0.36 * H,
    ],
    w,
    crust,
  );
  ctx.restore();
  speckle(
    ctx,
    p,
    box,
    rand,
    "rgba(250,245,235,1)",
    420,
    [R * 0.003, R * 0.012],
    0.1,
  );
}

function baguette(
  ctx: Ctx,
  cx: number,
  cy: number,
  R: number,
  rand: () => number,
) {
  const crust = hex("#c8843f");
  const L = R * 1.45;
  const T = R * 0.32;
  const ang = -0.16;
  grounded(ctx, cx, cy + T * 0.9, L * 0.9);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const p = new Path2D();
  p.moveTo(-L, 0);
  p.bezierCurveTo(-L * 0.9, -T * 1.1, -L * 0.6, -T * 1.25, 0, -T * 1.25);
  p.bezierCurveTo(L * 0.6, -T * 1.25, L * 0.9, -T * 1.1, L, 0);
  p.bezierCurveTo(L * 0.9, T * 0.9, L * 0.5, T, 0, T);
  p.bezierCurveTo(-L * 0.5, T, -L * 0.9, T * 0.9, -L, 0);
  const box: [number, number, number, number] = [
    -L,
    -T * 1.25,
    2 * L,
    T * 2.25,
  ];
  model(ctx, p, box, crust, { light: { x: 0.3, y: 0.05 } });
  speckle(ctx, p, box, rand, "rgba(110,48,18,1)", 120, [R * 0.006, R * 0.016]);
  for (let i = -2; i <= 2; i++) {
    const x = i * L * 0.36;
    ctx.save();
    ctx.clip(p);
    ctx.beginPath();
    ctx.ellipse(x, -T * 0.35, L * 0.15, T * 0.26, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = css(lighten(crust, 0.45));
    ctx.fill();
    ctx.restore();
    score(
      ctx,
      [x - L * 0.15, -T * 0.15, x, -T * 0.75, x + L * 0.15, -T * 0.55],
      R * 0.03,
      crust,
    );
  }
  speckle(
    ctx,
    p,
    box,
    rand,
    "rgba(250,244,232,1)",
    70,
    [R * 0.006, R * 0.016],
    0.1,
  );
  ctx.restore();
}

function croissant(ctx: Ctx, cx: number, by: number, R: number) {
  const base = hex("#c4772a");
  const W = 1.25 * R; // half-width, tip to tip
  const Hc = 0.9 * R; // height of the belly
  const top = (x: number) =>
    by - Hc * Math.pow(Math.max(0, 1 - (x / W) ** 2), 0.8);
  grounded(ctx, cx, by, R * 1.15);

  // One crescent body: a domed top and a slightly hollow underside, horns drooping.
  const p = new Path2D();
  p.moveTo(cx - W, by - 0.02 * R);
  for (let t = -1; t <= 1.0001; t += 0.05)
    p.lineTo(cx + t * W, top(t * W) + (Math.abs(t) > 0.92 ? 0.04 * R : 0));
  p.quadraticCurveTo(cx + 0.7 * W, by + 0.02 * R, cx, by - 0.06 * R);
  p.quadraticCurveTo(cx - 0.7 * W, by + 0.02 * R, cx - W, by - 0.02 * R);
  const box: [number, number, number, number] = [cx - W, by - Hc, 2 * W, Hc];
  model(ctx, p, box, base, { gloss: 0.5 });

  ctx.save();
  ctx.clip(p);
  // Each rolled segment gets its own soft highlight so the body reads as ridges.
  const edges = [-1, -0.72, -0.46, -0.22, 0, 0.22, 0.46, 0.72, 1].map(
    (e) => e * W,
  );
  for (let k = 0; k < edges.length - 1; k++) {
    const mx = cx + (edges[k]! + edges[k + 1]!) / 2;
    const my = (top(mx - cx) + by) / 2 - 0.12 * R;
    const r = (edges[k + 1]! - edges[k]!) * 0.9;
    const g = ctx.createRadialGradient(
      mx - r * 0.2,
      my - r * 0.3,
      0,
      mx,
      my,
      r,
    );
    g.addColorStop(0, "rgba(255,226,170,0.45)");
    g.addColorStop(1, "rgba(255,226,170,0)");
    ctx.fillStyle = g;
    ctx.fillRect(mx - r * 1.2, my - r * 1.4, r * 2.4, r * 2.8);
  }
  // Creases between segments, leaning in toward the middle like a rolled dough.
  for (let k = 1; k < edges.length - 1; k++) {
    const xt = edges[k]!;
    const xb = xt * 0.72;
    const y0 = top(xt) + 0.02 * R;
    const ctrlX = cx + (xt + xb) / 2 + Math.sign(xt) * 0.08 * R;
    for (const [dx, color, wd] of [
      [0, css(darken(base, 0.55), 0.75), 0.035],
      [-0.025, css(lighten(base, 0.5), 0.55), 0.018],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(cx + xt + dx * R, y0);
      ctx.quadraticCurveTo(
        ctrlX + dx * R,
        (y0 + by) / 2,
        cx + xb + dx * R,
        by + 0.02 * R,
      );
      ctx.strokeStyle = color;
      ctx.lineWidth = R * wd;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }
  ctx.restore();
}

function plate(ctx: Ctx, cx: number, by: number, rx: number) {
  shadow(ctx, cx + rx * 0.2, by + rx * 0.05, rx * 1.15, rx * 0.22, 0.35);
  const p = new Path2D();
  p.ellipse(cx, by, rx, rx * 0.2, 0, 0, Math.PI * 2);
  model(ctx, p, [cx - rx, by - rx * 0.2, rx * 2, rx * 0.4], hex("#ebe6de"), {
    light: { x: 0.3, y: 0.2 },
  });
  const rim = new Path2D();
  rim.ellipse(cx, by - rx * 0.015, rx * 0.78, rx * 0.15, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fill(rim);
}

function cake(ctx: Ctx, cx: number, by: number, R: number, rand: () => number) {
  plate(ctx, cx, by, R * 1.35);
  const top = by - 1.15 * R;
  const ry = 0.2 * R;
  const side = new Path2D();
  side.moveTo(cx - R, top);
  side.lineTo(cx - R, by - 0.05 * R);
  side.ellipse(cx, by - 0.05 * R, R, ry, 0, Math.PI, 0, true);
  side.lineTo(cx + R, top);
  side.closePath();
  ctx.save();
  ctx.clip(side);
  const bands = [
    hex("#e1b47a"),
    hex("#f7eedf"),
    hex("#d9a96c"),
    hex("#f7eedf"),
    hex("#e1b47a"),
  ];
  const bh = (by - top) / bands.length;
  bands.forEach((c, i) => {
    ctx.fillStyle = css(c);
    ctx.fillRect(cx - R, top + i * bh, 2 * R, bh + 1);
  });
  speckle(
    ctx,
    side,
    [cx - R, top, 2 * R, by - top],
    rand,
    "rgba(255,255,255,1)",
    160,
    [R * 0.006, R * 0.02],
  );
  const cyl = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
  cyl.addColorStop(0, "rgba(255,250,240,0.35)");
  cyl.addColorStop(0.3, "rgba(255,250,240,0.05)");
  cyl.addColorStop(0.62, "rgba(40,20,10,0)");
  cyl.addColorStop(1, "rgba(40,20,10,0.55)");
  ctx.fillStyle = cyl;
  ctx.fillRect(cx - R, top, 2 * R, by - top + ry);
  ctx.restore();
  const lid = new Path2D();
  lid.ellipse(cx, top, R, ry, 0, 0, Math.PI * 2);
  model(ctx, lid, [cx - R, top - ry, 2 * R, ry * 2], hex("#f8f1e4"), {
    light: { x: 0.3, y: 0.3 },
  });
  // drips
  ctx.fillStyle = css(hex("#f6eddd"));
  for (let k = 0; k < 7; k++) {
    const a = Math.PI * (0.12 + k * 0.12);
    const dx = cx - Math.cos(a) * R * 0.98;
    const dy = top + Math.sin(a) * ry;
    const len = R * (0.06 + rand() * 0.12);
    ctx.beginPath();
    ctx.ellipse(dx, dy + len / 2, R * 0.035, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // raspberry
  const bx = cx + R * 0.05;
  const bR = R * 0.2;
  shadow(ctx, bx + bR * 0.4, top + bR * 0.15, bR * 1.1, bR * 0.3, 0.4);
  const berry = new Path2D();
  berry.ellipse(bx, top - bR * 0.75, bR, bR * 0.95, 0, 0, Math.PI * 2);
  model(
    ctx,
    berry,
    [bx - bR, top - bR * 1.7, bR * 2, bR * 1.9],
    hex("#c22c48"),
    { gloss: 0.7 },
  );
  speckle(
    ctx,
    berry,
    [bx - bR, top - bR * 1.7, bR * 2, bR * 1.9],
    rand,
    "rgba(255,200,210,1)",
    40,
    [bR * 0.04, bR * 0.08],
  );
}

function tart(ctx: Ctx, cx: number, by: number, R: number) {
  plate(ctx, cx, by + R * 0.04, R * 1.55);
  const rx = 1.25 * R;
  const ry = 0.42 * R;
  const top = by - 0.32 * R;
  const crust = hex("#d69a52");
  const side = new Path2D();
  side.moveTo(cx - rx, top);
  side.lineTo(cx - rx * 0.96, by - ry * 0.9);
  side.ellipse(cx, by - ry * 0.9, rx * 0.96, ry * 0.96, 0, Math.PI, 0, true);
  side.lineTo(cx + rx, top);
  side.ellipse(cx, top, rx, ry, 0, 0, Math.PI, false);
  model(ctx, side, [cx - rx, top - ry, rx * 2, by - top + ry], crust);
  ctx.save();
  ctx.clip(side);
  for (let k = 0; k < 26; k++) {
    const x = cx - rx + (k / 25) * rx * 2;
    ctx.fillStyle = k % 2 ? "rgba(255,240,210,0.18)" : "rgba(70,30,10,0.16)";
    ctx.fillRect(x, top - ry, (rx * 2) / 25, by - top + ry * 2);
  }
  ctx.restore();
  const rim = new Path2D();
  rim.ellipse(cx, top, rx, ry, 0, 0, Math.PI * 2);
  model(ctx, rim, [cx - rx, top - ry, rx * 2, ry * 2], lighten(crust, 0.1), {
    light: { x: 0.25, y: 0.1 },
  });
  const fill = new Path2D();
  fill.ellipse(cx, top + ry * 0.04, rx * 0.86, ry * 0.8, 0, 0, Math.PI * 2);
  model(
    ctx,
    fill,
    [cx - rx * 0.86, top - ry * 0.76, rx * 1.72, ry * 1.6],
    hex("#f1c93d"),
    { light: { x: 0.3, y: 0.25 }, gloss: 0.9 },
  );
  ctx.save();
  ctx.clip(fill);
  ctx.strokeStyle = "rgba(255,255,250,0.55)";
  ctx.lineWidth = R * 0.03;
  ctx.beginPath();
  ctx.ellipse(
    cx - rx * 0.1,
    top - ry * 0.1,
    rx * 0.55,
    ry * 0.42,
    0,
    Math.PI * 1.1,
    Math.PI * 1.55,
  );
  ctx.stroke();
  ctx.restore();
}

function bun(ctx: Ctx, cx: number, by: number, R: number, rand: () => number) {
  const crust = hex("#b66a2e");
  const p = new Path2D();
  p.moveTo(cx - R, by - 0.05 * R);
  p.bezierCurveTo(
    cx - R * 1.02,
    by - 0.75 * R,
    cx - 0.5 * R,
    by - 0.95 * R,
    cx,
    by - 0.95 * R,
  );
  p.bezierCurveTo(
    cx + 0.5 * R,
    by - 0.95 * R,
    cx + R * 1.02,
    by - 0.75 * R,
    cx + R,
    by - 0.05 * R,
  );
  p.quadraticCurveTo(cx, by + 0.06 * R, cx - R, by - 0.05 * R);
  const box: [number, number, number, number] = [
    cx - R,
    by - 0.95 * R,
    2 * R,
    R,
  ];
  grounded(ctx, cx, by, R * 1.05);
  model(ctx, p, box, crust, { gloss: 0.4 });
  // the knot: a spiral groove
  ctx.save();
  ctx.clip(p);
  const sx = cx - R * 0.05;
  const sy = by - 0.5 * R;
  for (const [dx, dy, color, wd] of [
    [0, 0, css(darken(crust, 0.55)), 0.07],
    [-0.025, -0.03, css(lighten(crust, 0.45), 0.8), 0.03],
  ] as const) {
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4.2; a += 0.08) {
      const rr = R * (0.08 + a * 0.06);
      const x = sx + dx * R + Math.cos(a) * rr;
      const y = sy + dy * R + Math.sin(a) * rr * 0.55;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = R * wd;
    ctx.stroke();
  }
  ctx.restore();
  speckle(
    ctx,
    p,
    box,
    rand,
    "rgba(255,255,255,1)",
    60,
    [R * 0.014, R * 0.03],
    0.1,
  );
}

/* ---------- scenes ---------- */

function shelfScene(
  ctx: Ctx,
  W: number,
  H: number,
  bg: RGB,
  rand: () => number,
) {
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, css(lighten(bg, 0.12)));
  wall.addColorStop(1, css(darken(bg, 0.12)));
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  const wood = hex("#8a5a34");
  const R = Math.min(W / 9, H / 4.6);
  const rows = [H * 0.47, H * 0.92];
  rows.forEach((y, row) => {
    for (let i = 0; i < 4; i++) {
      const x = W * (0.15 + i * 0.235) + (row ? R * 0.4 : 0);
      if ((i + row) % 3 === 2) baguette(ctx, x, y - R * 0.38, R * 0.62, rand);
      else
        boule(ctx, x, y - R * 0.04, R * (0.8 + rand() * 0.18), rand, {
          crust: mix(hex("#b8763a"), hex("#7a4420"), rand() * 0.6),
        });
    }
    const plank = new Path2D();
    plank.rect(0, y, W, R * 0.2);
    model(ctx, plank, [0, y, W, R * 0.2], wood, { light: { x: 0.2, y: 0 } });
    shadow(ctx, W / 2, y + R * 0.3, W * 0.6, R * 0.12, 0.4);
  });
  pool(ctx, W, H);
}

function ovenScene(
  ctx: Ctx,
  W: number,
  H: number,
  bg: RGB,
  rand: () => number,
) {
  ctx.fillStyle = css(darken(bg, 0.3));
  ctx.fillRect(0, 0, W, H);
  // brick courses on the oven face
  ctx.strokeStyle = css(lighten(bg, 0.08), 0.5);
  ctx.lineWidth = Math.max(1, H * 0.004);
  const bh = H / 14;
  for (let r = 0; r < 14; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * bh);
    ctx.lineTo(W, r * bh);
    ctx.stroke();
    for (let c = 0; c < 10; c++) {
      const x = (c + (r % 2) * 0.5) * (W / 8);
      ctx.beginPath();
      ctx.moveTo(x, r * bh);
      ctx.lineTo(x, (r + 1) * bh);
      ctx.stroke();
    }
  }
  // the mouth of the oven
  const mx = W * 0.1;
  const mw = W * 0.8;
  const mt = H * 0.2;
  const mb = H * 0.86;
  const mouth = new Path2D();
  mouth.moveTo(mx, mb);
  mouth.lineTo(mx, mt + mw * 0.22);
  mouth.quadraticCurveTo(mx + mw / 2, mt - mw * 0.1, mx + mw, mt + mw * 0.22);
  mouth.lineTo(mx + mw, mb);
  mouth.closePath();
  ctx.save();
  ctx.clip(mouth);
  ctx.fillStyle = "#1a0d07";
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, mb, 0, W / 2, mb, mw * 0.75);
  glow.addColorStop(0, "rgba(255,170,80,0.95)");
  glow.addColorStop(0.35, "rgba(240,100,30,0.6)");
  glow.addColorStop(1, "rgba(120,30,10,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const R = mw * 0.13;
  const under: Light = { x: 0.5, y: 0.95 };
  [0.24, 0.5, 0.76].forEach((t, i) =>
    boule(ctx, mx + mw * t, mb - H * 0.03, R * (i === 1 ? 1.1 : 0.95), rand, {
      crust: hex("#a8622c"),
      light: under,
      bounce: hex("#ffb060"),
    }),
  );
  ctx.restore();
  ctx.strokeStyle = "rgba(255,150,70,0.35)";
  ctx.lineWidth = H * 0.012;
  ctx.stroke(mouth);
  pool(ctx, W, H);
}

function benchScene(
  ctx: Ctx,
  W: number,
  H: number,
  bg: RGB,
  rand: () => number,
) {
  const wood = mix(bg, hex("#a87a4c"), 0.55);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const y = (H / n) * i;
    const g = ctx.createLinearGradient(0, y, W, y);
    const c = mix(wood, hex("#6e4527"), (i % 2) * 0.12 + rand() * 0.06);
    g.addColorStop(0, css(lighten(c, 0.12)));
    g.addColorStop(1, css(darken(c, 0.15)));
    ctx.fillStyle = g;
    ctx.fillRect(0, y, W, H / n + 1);
    ctx.fillStyle = "rgba(40,20,8,0.3)";
    ctx.fillRect(0, y, W, Math.max(1, H * 0.004));
    ctx.strokeStyle = "rgba(60,30,12,0.12)";
    ctx.lineWidth = 1;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      const gy = y + (H / n) * rand();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(
        W * 0.3,
        gy + H * 0.02 * (rand() - 0.5),
        W * 0.6,
        gy + H * 0.03 * (rand() - 0.5),
        W,
        gy,
      );
      ctx.stroke();
    }
  }
  // flour drifts
  for (let k = 0; k < 4; k++) {
    const x = W * (0.2 + rand() * 0.6);
    const y = H * (0.25 + rand() * 0.55);
    const r = Math.min(W, H) * (0.15 + rand() * 0.2);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(252,248,240,0.55)");
    g.addColorStop(1, "rgba(252,248,240,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  const all = new Path2D();
  all.rect(0, 0, W, H);
  speckle(ctx, all, [0, 0, W, H], rand, "rgba(252,248,240,1)", 500, [
    0.5,
    Math.min(W, H) * 0.006,
  ]);
  const R = Math.min(W * 0.26, H * 0.36);
  boule(ctx, W * 0.5, H * 0.66, R, rand, {
    crust: hex("#eddcc0"),
    plain: true,
  });
  pool(ctx, W, H);
}

/** Paints `art` into `canvas` at its current CSS size. */
export function paint(
  canvas: HTMLCanvasElement,
  art: Art,
  backdrop: string,
  seed: string,
) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  if (!W || !H) return;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = parseColor(backdrop);
  const rand = rng(seed);
  if (art === "shelf") return shelfScene(ctx, W, H, bg, rand);
  if (art === "oven") return ovenScene(ctx, W, H, bg, rand);
  if (art === "bench") return benchScene(ctx, W, H, bg, rand);
  const horizon = H * 0.62;
  room(ctx, W, H, bg, horizon);
  const R = Math.min(W * 0.3, H * 0.4);
  const by = horizon + (H - horizon) * 0.55;
  if (art === "boule") boule(ctx, W / 2, by, R, rand);
  else if (art === "baguette") baguette(ctx, W / 2, by - R * 0.3, R, rand);
  else if (art === "croissant") croissant(ctx, W / 2, by, R * 0.95);
  else if (art === "cake") cake(ctx, W / 2, by, R * 0.85, rand);
  else if (art === "tart") tart(ctx, W / 2, by, R * 0.85);
  else if (art === "bun") bun(ctx, W / 2, by, R * 0.95, rand);
}
