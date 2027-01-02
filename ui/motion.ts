// Time in seconds except for intent timers, which use window.setTimeout.
function settle(ms: number) {
  return { type: "spring" as const, visualDuration: ms / 1000, bounce: 0 };
}
function physical(stiffness: number, damping: number) {
  return { type: "spring" as const, stiffness, damping };
}
export const effortSpring = /* @__PURE__ */ physical(460, 34);
export const presets = {
  snappy: settle(160),
  smooth: settle(240),
  morph: settle(240),
  responsive: physical(520, 44),
  gentle: physical(340, 34),
};
export const springs = {
  grow: { ...physical(220, 24), mass: 0.95 },
  shrink: { ...physical(340, 36), mass: 0.95 },
  marker: presets.morph,
  composer: presets.smooth,
  card: presets.gentle,
  rating: presets.responsive,
};
export const pressScale = 0.97;
export const instant = { duration: 0 };
export const durations = {
  undoWindow: 5,
  memoryPulse: 1.05,
  swap: 0.2,
  instant: 0.1,
  spin: 0.8,
  snappy: 0.16,
  attachment: 1.1,
  waveStep: 0.045,
  exit: 0.14,
  fast: 0.14,
  standard: 0.18,
  considered: 0.28,
};
export const timing = {
  control: 0.14,
  exit: 0.14,
  enter: 0.18,
  fade: 0.1,
  unfold: 0.38,
  fold: 0.32,
  stagger: 0.035,
  sourceStagger: 0.02,
  maxDelay: 0.16,
  count: 0.6,
  transaction: 0.04,
};
export const travel = { panel: 28, exit: 24, blur: 4 };
export const blur = { soft: 4 };
export const intentMs = { enter: 60, leave: 180, link: 100 };
export const fade = { duration: timing.fade };
export const easeOut: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const motionTokens = {
  spring: presets,
  duration: durations,
  ease: { standard: easeOut },
};
export function reveal(position: number, reduced: boolean | null, open = true) {
  const end = { opacity: 1, y: 0, filter: "none" };
  const start = {
    opacity: 0,
    y: reduced ? 0 : 12,
    filter: reduced ? "none" : "blur(4px)",
  };
  const delay =
    open && !reduced
      ? Math.min(timing.maxDelay, 0.055 + timing.stagger * position)
      : 0;
  return {
    initial: start,
    animate: open ? end : start,
    exit: { ...start, transition: fade },
    transition: reduced
      ? fade
      : { duration: open ? timing.enter : timing.exit, delay, ease: easeOut },
  };
}


// Card orientation settles before the slower traveling light.
export const foilMotion = {
  tilt: { type: "spring" as const, stiffness: 160, damping: 22, mass: 0.7 },
  light: { type: "spring" as const, stiffness: 120, damping: 22 },
};