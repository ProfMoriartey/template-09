/**
 * One shared scroll/resize scheduler: every scroll-driven effect subscribes here
 * and runs at most once per animation frame.
 */

type Job = () => void;

const jobs = new Set<Job>();
let queued = false;

function run() {
  queued = false;
  jobs.forEach((job) => job());
}

function request() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(run);
}

/** Runs `job` now and on every scroll or resize frame. Returns an unsubscribe. */
export function onScrollFrame(job: Job): () => void {
  if (jobs.size === 0) {
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
  }
  jobs.add(job);
  job();
  return () => {
    jobs.delete(job);
    if (jobs.size === 0) {
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
    }
  };
}

export const reducedMotion = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export const canHover = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(hover: hover) and (pointer: fine)").matches;

export const clamp = (v: number, lo = 0, hi = 1) =>
  Math.max(lo, Math.min(hi, v));

/** Calls `cb` whenever `el` enters or leaves the viewport (with margin). */
export function watchVisible(
  el: Element,
  cb: (visible: boolean) => void,
  rootMargin = "0px",
) {
  const io = new IntersectionObserver(
    (entries) => cb(entries[0]?.isIntersecting ?? false),
    { rootMargin },
  );
  io.observe(el);
  return () => io.disconnect();
}

/** Reads a colour token from the colour block in globals.css. */
export function token(name: string): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(`--color-${name}`)
    .trim();
}
