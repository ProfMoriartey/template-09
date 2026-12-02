/**
 * Confetti burst on a Canvas 2D overlay. The canvas is created for a burst and
 * removed as soon as the last piece has faded, so nothing runs at rest.
 */
import { motion } from "./motion";
import { reducedMotion, token } from "./frame";

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  color: string;
  life: number;
  decay: number;
};

const TONES = [
  "oven",
  "butter",
  "pistachio",
  "apricot",
  "raspberry",
  "rye",
  "cocoa",
];
let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
const pieces: Piece[] = [];
let raf = 0;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function size() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function teardown() {
  removeEventListener("resize", size);
  canvas?.remove();
  canvas = null;
  ctx = null;
  raf = 0;
}

function tick() {
  if (!ctx) return;
  const { gravity, drag } = motion.confetti;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i]!;
    p.vx *= drag;
    p.vy = p.vy * drag + gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.spin;
    p.flip += p.flipSpeed;
    if (p.vy > 0) p.life -= p.decay;
    if (p.life <= 0 || p.y - p.h > innerHeight) {
      pieces.splice(i, 1);
      continue;
    }
    const f = Math.cos(p.flip);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    ctx.fillRect((-p.w / 2) * f, -p.h / 2, p.w * f, p.h);
    ctx.restore();
  }
  if (pieces.length) raf = requestAnimationFrame(tick);
  else teardown();
}

/** Fires a burst from (x, y) in viewport coordinates. */
export function confetti(x: number, y: number, scale = 1, count?: number) {
  const reduced = reducedMotion();
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "confetti";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    size();
    addEventListener("resize", size);
  }
  const colors = TONES.map((t) => token(t)).filter(Boolean);
  const n =
    count ?? (reduced ? motion.confetti.countReduced : motion.confetti.count);
  for (let i = 0; i < n; i++) {
    const angle = rand(-0.85 * Math.PI, -0.15 * Math.PI);
    const speed = rand(6, 15) * (0.6 + 0.7 * Math.random()) * scale;
    const strip = Math.random() < 0.55;
    pieces.push({
      x: reduced ? x + rand(-60, 60) : x,
      y: reduced ? y + rand(-40, 40) : y,
      vx: reduced ? 0 : Math.cos(angle) * speed,
      vy: reduced ? 0 : Math.sin(angle) * speed,
      w: (strip ? rand(4, 6) : rand(6, 10)) * scale,
      h: (strip ? rand(9, 16) : rand(6, 10)) * scale,
      rot: rand(0, Math.PI * 2),
      spin: reduced ? 0 : rand(-0.28, 0.28),
      flip: rand(0, Math.PI * 2),
      flipSpeed: reduced ? 0 : rand(0.08, 0.2),
      color: colors[(Math.random() * colors.length) | 0] ?? "#e2571e",
      life: 1,
      decay: reduced ? 0.03 : rand(0.006, 0.012),
    });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}

/** Fires a burst from the centre of an element. */
export function confettiFrom(el: Element, scale = 1, count?: number) {
  const r = el.getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top + r.height / 2, scale, count);
}
