/** 모동숲 cozy export palette & timeline. */
export const RELIVE = {
  route: "#F4A261",
  routeDim: "rgba(244,162,97,0.35)",
  routeGlow: "rgba(255,200,120,0.5)",
  head: "#F4A261",
  headRing: "#FFF9E8",
  hudBg: "rgba(255,249,232,0.92)",
  hudText: "#5C4033",
  hudMuted: "#7A6554",
  brand: "#88C057",
  ink: "#3E2C22",
} as const;

export const EXPORT_WIDTH = 1080;
export const EXPORT_HEIGHT = 1920;
/** GPU path: full 30fps for smooth flythrough. */
export const EXPORT_FPS = 30;
/** Compact story length — quality comes from GPU encode + sharp map. */
export const EXPORT_DURATION_SEC = 18;
/** Longer dialogue intro/outro — Animal Crossing pacing. */
export const INTRO_END = 0.1;
export const OUTRO_START = 0.86;

/** Export uses same acorn map as preview */
export { MAP_STYLE_ACORN as SAT_MAP_STYLE } from "@/map/acornStyle";
