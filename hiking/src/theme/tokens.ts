/**
 * Cinematic 3D diorama-map aesthetic
 * (Argentina / Animatrix living-map vibe)
 */
export const colors = {
  pine: "#0B1C2C",
  pineMid: "#12263A",
  pineLift: "#1A3348",
  moss: "#3D8B6E",
  mist: "#8AA4B8",
  paper: "#F4F7FA",
  amber: "#E8C56A",
  amberHot: "#F0D48A",
  ink: "#F4F7FA",
  danger: "#E57373",
  sky: "#4E9FD4",
  skySoft: "#7EB8DE",
  sun: "#FFE08A",
  blush: "#D4A574",
  acYellow: "#E8C56A",
  acYellowDeep: "#C9A84A",
  acPink: "#E89A9A",
  acMeadow: "#1A3348",
  acCream: "#12263A",
  brand: "#5EC4A8",
  brandDeep: "#3D8B6E",
  shadow: "rgba(0, 0, 0, 0.35)",
  ridge: "#3D8B6E",
  ridgeMid: "#5EC4A8",
  fog: "rgba(11, 28, 44, 0.72)",
  gradeUp: "#E8C56A",
  gradeFlat: "#5EC4D6",
  gradeDown: "#5EC4A8",
  line: "rgba(244, 247, 250, 0.18)",
  lineSoft: "rgba(244, 247, 250, 0.08)",
  mute: "rgba(170, 190, 205, 0.85)",
  ghost: "rgba(244, 247, 250, 0.08)",
  newBadge: "#5EC4D6",
  pastelLavender: "#A8B8D8",
  pastelMint: "#7EC4A8",
  pastelPeach: "#D4A574",
  pastelSky: "#7EB8DE",
  pastelYellow: "#E8C56A",
  pastelPink: "#E89A9A",
  glass: "rgba(255, 255, 255, 0.1)",
  glassBorder: "rgba(255, 255, 255, 0.28)",
  ocean: "#0E2A3F",
} as const;

export const fonts = {
  /** Hi Melody = 필기체 로고·슬로건 */
  display: "Hi Melody",
  displaySoft: "Hi Melody",
  body: "M PLUS Rounded 1c",
  bodyMedium: "M PLUS Rounded 1c",
  bodyBold: "M PLUS Rounded 1c",
  logo: "Hi Melody",
  logoSoft: "Hi Melody",
  hand: "Hi Melody",
  /** Journey collage calendar (FEB , 22) */
  calendar: "Oswald",
} as const;

export const type = {
  heroLead: 40,
  heroSub: 22,
  section: 32,
  sectionSub: 16,
  cardTitle: 18,
  nav: 14,
  body: 15,
  small: 13,
} as const;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 40,
  xxl: 72,
  huge: 120,
} as const;

export const radii = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const motion = {
  heroFast: 350,
  hero: 550,
  heroSlow: 750,
  reveal: 700,
  easeOut: "cubic-bezier(0.22, 1, 0.36, 1)",
  easeKling: "cubic-bezier(0.44, 0, 0.56, 1)",
} as const;
