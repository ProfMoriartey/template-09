/**
 * Every timing and distance used by the effects, in one place.
 * Values match the measurements in the reference teardown unless noted.
 */

export const ease = {
  out: "cubic-bezier(.22,1,.36,1)",
  inOut: "cubic-bezier(.77,0,.18,1)",
  grow: "cubic-bezier(.7,0,.2,1)",
  spring: "cubic-bezier(.2,1.6,.4,1)",
  stretch: "cubic-bezier(.55,0,.75,.2)",
};

export const motion = {
  preloader: {
    shapeDraw: 230,
    shapeStagger: 130,
    shapePop: 180,
    markDraw: 420,
    markFill: 260,
    slide: 620,
    failsafe: 5000,
  },
  wordmark: {
    enterDuration: 900,
    enterDelay: 200,
    enterStagger: 60,
    morphDuration: 620,
    morphGapMin: 520,
    morphGapRandom: 320,
    hoverTick: 170,
    touchHold: 1600,
  },
  heroTone: { flipAt: 0.35, recheck: 1500 },
  stretch: {
    scaleMin: 2.2,
    scaleRange: 2.2,
    dropMin: 2,
    dropRange: 8,
    skew: 16,
    delayMax: 0.35,
    out: 1.1,
    back: 0.9,
  },
  birdRun: {
    hopsDesktop: 6,
    hopsPhone: 4,
    durationDesktop: 1700,
    durationPhone: 1300,
    cooldown: 600,
  },
  marquee: { stockists: 50, flash: 40, services: 40, dragThreshold: 5 },
  flash: { interval: 2000 },
  typewriter: { start: 2200, erase: 60, type: 90, hold: 1800 },
  tint: { threshold: 0.6 },
  stamp: { swings: 9, reach: 0.6, turn: 420, turnStart: -20, follow: 0.15 },
  reveal: {
    threshold: 0.92,
    rise: "1.5rem",
    duration: 800,
    stagger: 90,
    maxStagger: 5,
  },
  inlineGrow: { duration: 900, delay: 280, stagger: 480 },
  parallax: { scale: 1.15, range: 6 },
  manifesto: { start: 0.85, tail: 0.35, dim: 0.18 },
  track: {
    points: 120,
    scrollStart: 0.9,
    scrollSpan: 0.6,
    follow: 0.12,
    morphWindow: 5, // the morph happens in the middle 1/5 of each gap
    highlight: 0.3,
    skewGain: 0.8,
    skewMax: 12,
    velocity: 0.3,
    kick: 0.06,
    spring: 0.15,
    damping: 0.18,
    hopDuration: 3200,
    hopCooldown: 8000,
  },
  reviews: { autoplay: 6000, swipeShare: 0.15, swipeSpeed: 0.35 },
  falling: { gravity: 1.4, stagger: 24, holdTop: 0.3, restMs: 2500 },
  confetti: { count: 90, countReduced: 40, gravity: 0.32, drag: 0.986 },
};
