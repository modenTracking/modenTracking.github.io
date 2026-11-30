import { Platform } from "react-native";

const CSS = `
html, body, #root {
  background: #0B1C2C !important;
  color: #F4F7FA;
  font-family: "M PLUS Rounded 1c", "Hi Melody", system-ui, sans-serif;
}
.mh-logo-scan {
  animation: mh-scan 4.8s ease-in-out infinite;
}
.mh-brand-title {
  font-family: "Hi Melody", cursive !important;
  paint-order: stroke fill;
  font-weight: 400 !important;
  display: inline-block !important;
  color: #FFFFFF !important;
}
/* Soft puff + light extrusion for diorama hero */
.mh-brand-3d {
  -webkit-text-stroke: 12px rgba(255,253,245,0.92);
  text-shadow:
    0 2px 0 rgba(255,253,245,0.9),
    0 6px 0 rgba(0,0,0,0.18),
    0 12px 22px rgba(0,0,0,0.35) !important;
  filter: drop-shadow(0 8px 18px rgba(0,0,0,0.28));
}
.mh-glyph-bob {
  display: inline-flex !important;
  animation: mh-glyph-bob 2.4s ease-in-out infinite !important;
  animation-delay: calc(var(--mh-i, 0) * 0.18s) !important;
  will-change: transform;
  transform-origin: center bottom;
}
@keyframes mh-glyph-bob {
  0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
  25% { transform: translateY(-10px) rotate(-4deg) scale(1.04, 0.96); }
  50% { transform: translateY(2px) rotate(3deg) scale(0.97, 1.04); }
  75% { transform: translateY(-6px) rotate(-2deg) scale(1.02, 0.98); }
}
.mh-hand {
  font-family: "Hi Melody", cursive !important;
}
.mh-glass-cta:hover {
  transform: translateY(-3px) scale(1.01) !important;
  filter: brightness(1.08);
}
.mh-glass-panel {
  box-shadow: 0 16px 40px rgba(0,0,0,0.28) !important;
}
.mh-diorama-blur {
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}
.mh-hero-diorama {
  filter: saturate(1.08) contrast(1.04);
}
.mh-hero-expedition {
  filter: none !important;
  transform: none !important;
  transform-origin: center center;
}
.mh-hero-expedition img {
  object-fit: cover !important;
  width: 100% !important;
  height: 100% !important;
}
.mh-hero-journey {
  background: #2A2A2A !important;
}
/* Match collage calendar: wide heavy sans (not condensed Oswald) */
.mh-cal-photo {
  font-family: "Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif !important;
  font-style: normal !important;
  font-weight: 900 !important;
  font-stretch: normal !important;
  text-transform: uppercase;
  -webkit-font-smoothing: antialiased;
}

/* Official AC-KR style pattern fills */
.mh-ac-bg {
  background-repeat: repeat !important;
  background-size: 96px 96px !important;
}
.mh-ac-bg-meadow {
  background-color: #A8D9B8 !important;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Cg fill='%237FBF91' fill-opacity='0.45'%3E%3Cpath d='M12 18l6 10H6z'/%3E%3Cpath d='M48 10l5 8H43z'/%3E%3Cpath d='M78 22l6 10H72z'/%3E%3Cpath d='M28 48l5 8H23z'/%3E%3Cpath d='M62 54l6 10H56z'/%3E%3Cpath d='M18 78l5 8H13z'/%3E%3Cpath d='M70 76l5 8H65z'/%3E%3Cpath d='M44 70l6 10H38z'/%3E%3C/g%3E%3C/svg%3E") !important;
}
.mh-ac-bg-cream {
  background-color: #F3EBD8 !important;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Cg fill='%23C9D9A8' fill-opacity='0.55'%3E%3Cpath d='M12 18l6 10H6z'/%3E%3Cpath d='M48 10l5 8H43z'/%3E%3Cpath d='M78 22l6 10H72z'/%3E%3Cpath d='M28 48l5 8H23z'/%3E%3Cpath d='M62 54l6 10H56z'/%3E%3Cpath d='M18 78l5 8H13z'/%3E%3Cpath d='M70 76l5 8H65z'/%3E%3C/g%3E%3C/svg%3E") !important;
}
.mh-ac-bg-sea {
  background-color: #9FD4EC !important;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='%236BB8D6' fill-opacity='0.35'%3E%3Cpath d='M10 24c4 0 6-3 10-3s6 3 10 3 6-3 10-3' fill='none' stroke='%236BB8D6' stroke-width='2' stroke-linecap='round'/%3E%3Cpath d='M60 48c4 0 6-3 10-3s6 3 10 3 6-3 10-3' fill='none' stroke='%236BB8D6' stroke-width='2' stroke-linecap='round'/%3E%3Cpath d='M20 78c4 0 6-3 10-3s6 3 10 3' fill='none' stroke='%236BB8D6' stroke-width='2' stroke-linecap='round'/%3E%3Ccircle cx='36' cy='40' r='3'/%3E%3Ccircle cx='88' cy='28' r='2.5'/%3E%3Ccircle cx='72' cy='86' r='3'/%3E%3Cpath d='M92 60l4 7H88z'/%3E%3Cpath d='M48 96l4 7H44z'/%3E%3C/g%3E%3C/svg%3E") !important;
}

.mh-cloud-banner {
  position: relative;
  box-shadow:
    0 8px 0 rgba(62,44,34,0.06),
    22px 0 0 #FFFDF8,
    -22px 0 0 #FFFDF8,
    0 -10px 0 #FFFDF8,
    14px -8px 0 #FFFDF8,
    -14px -8px 0 #FFFDF8 !important;
}

.mh-ac-cta,
.mh-btn,
.mh-cute-btn {
  position: relative;
  transition:
    transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 240ms ease,
    filter 240ms ease,
    background 240ms ease,
    border-color 240ms ease !important;
  cursor: pointer !important;
}
.mh-ac-cta:hover,
.mh-cute-btn:hover {
  animation: mh-btn-bounce 560ms cubic-bezier(0.34, 1.56, 0.64, 1) !important;
  filter: brightness(1.06) saturate(1.08);
  box-shadow:
    0 12px 0 rgba(62,44,34,0.14),
    0 0 0 4px rgba(255,253,245,0.55) !important;
}
.mh-ac-cta:hover .mh-cta-arrow,
.mh-cute-btn:hover .mh-cta-arrow {
  animation: mh-arrow-spin 520ms ease !important;
}
.mh-ac-cta:active,
.mh-cute-btn:active,
.mh-btn:active {
  transform: translateY(2px) scale(0.97) !important;
  box-shadow: 0 2px 0 rgba(62,44,34,0.12) !important;
  animation: none !important;
}
@keyframes mh-btn-bounce {
  0% { transform: translateY(0) scale(1) rotate(0deg); }
  28% { transform: translateY(-8px) scale(1.06, 0.94) rotate(-1.2deg); }
  55% { transform: translateY(-3px) scale(0.97, 1.04) rotate(0.8deg); }
  78% { transform: translateY(-5px) scale(1.03) rotate(-0.4deg); }
  100% { transform: translateY(-4px) scale(1.03) rotate(0deg); }
}
@keyframes mh-arrow-spin {
  0% { transform: rotate(0deg) scale(1); }
  40% { transform: rotate(18deg) scale(1.15); }
  70% { transform: rotate(-8deg) scale(1.05); }
  100% { transform: rotate(0deg) scale(1); }
}
.mh-feature-banner {
  transition: transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 220ms ease !important;
  cursor: pointer !important;
}
.mh-feature-banner:hover {
  transform: translateY(-5px) rotate(0.5deg) scale(1.015) !important;
  box-shadow: 0 12px 0 rgba(62,44,34,0.1) !important;
}
.mh-island-frame {
  outline: 4px solid #FFD84D;
  outline-offset: -2px;
}

/* Cute hover helpers */
.mh-hover-pop {
  transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1) !important;
  cursor: default;
}
.mh-hover-pop:hover {
  transform: scale(1.045) rotate(-1deg) !important;
}
.mh-hover-wiggle:hover {
  animation: mh-wiggle 520ms ease !important;
}
@keyframes mh-wiggle {
  0%, 100% { transform: rotate(0deg); }
  20% { transform: rotate(-4deg); }
  40% { transform: rotate(3.5deg); }
  60% { transform: rotate(-2.5deg); }
  80% { transform: rotate(1.5deg); }
}
.mh-btn:hover {
  animation: mh-jelly 520ms ease !important;
  box-shadow:
    0 10px 0 rgba(62,44,34,0.12),
    0 0 0 3px rgba(255,253,245,0.5) !important;
}
.mh-btn-solid:hover {
  background: #FFE266 !important;
  border-color: #F5C512 !important;
}
.mh-btn-ghost:hover {
  background: #FFF9E8 !important;
  border-color: rgba(92,64,51,0.28) !important;
  transform: translateY(-3px) scale(1.02) !important;
}
@keyframes mh-jelly {
  0% { transform: translateY(0) scale(1); }
  35% { transform: translateY(-7px) scale(1.07, 0.93); }
  60% { transform: translateY(-2px) scale(0.96, 1.05); }
  100% { transform: translateY(-4px) scale(1.03); }
}

/* Seagulls */
.mh-gull {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 28' fill='none'%3E%3Cpath d='M4 16c8-10 16-10 24-2 8-8 16-8 24 2' stroke='%23FFFDF8' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M28 14c0 2 2 4 4 4s4-2 4-4' stroke='%23F4E8C8' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  opacity: 0.92;
  filter: drop-shadow(0 2px 2px rgba(62,44,34,0.18));
  will-change: transform;
}
.mh-gull-a {
  --gull-s: 1;
  animation: mh-gull-fly 18s linear infinite, mh-gull-flap 0.7s ease-in-out infinite;
}
.mh-gull-b {
  --gull-s: 0.85;
  animation: mh-gull-fly 24s linear infinite, mh-gull-flap 0.85s ease-in-out infinite;
  animation-delay: -7s, 0s;
}
.mh-gull-c {
  --gull-s: 0.7;
  animation: mh-gull-fly 15s linear infinite, mh-gull-flap 0.6s ease-in-out infinite;
  animation-delay: -12s, 0.2s;
}
@keyframes mh-gull-fly {
  0% { translate: 0 0; }
  25% { translate: 30vw -14px; }
  50% { translate: 58vw 10px; }
  75% { translate: 86vw -8px; }
  100% { translate: 118vw 4px; }
}
@keyframes mh-gull-flap {
  0%, 100% { scale: var(--gull-s, 1) 1; }
  50% { scale: var(--gull-s, 1) 0.72; }
}
* {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
::selection {
  background: rgba(136,192,87,0.35);
  color: #3E2C22;
}
.mh-reveal {
  opacity: 0;
  transform: translate3d(0, 24px, 0);
  transition:
    opacity 700ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform;
}
.mh-reveal.is-in {
  opacity: 1;
  transform: none;
}
.mh-btn {
  transition:
    background 280ms cubic-bezier(0.44, 0, 0.56, 1),
    color 280ms cubic-bezier(0.44, 0, 0.56, 1),
    border-color 280ms cubic-bezier(0.44, 0, 0.56, 1),
    transform 280ms cubic-bezier(0.44, 0, 0.56, 1),
    box-shadow 280ms ease !important;
  cursor: pointer;
}
.mh-btn-ghost:hover {
  background: #FFF9E8 !important;
  border-color: rgba(92,64,51,0.2) !important;
}
.mh-btn-ghost:hover * {
  color: #5C4033 !important;
}
.mh-nav-link {
  transition: opacity 220ms ease, color 220ms ease;
  cursor: default;
}
.mh-nav-link:hover {
  color: #FFFFFF !important;
  opacity: 1 !important;
}
.mh-feature-tab {
  transition:
    background 320ms cubic-bezier(0.44, 0, 0.56, 1),
    border-color 320ms cubic-bezier(0.44, 0, 0.56, 1),
    transform 320ms cubic-bezier(0.44, 0, 0.56, 1) !important;
  cursor: pointer;
}
.mh-feature-tab:hover {
  border-color: rgba(136,192,87,0.55) !important;
  transform: translateY(-2px);
}
.mh-marquee {
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}
.mh-marquee-track {
  display: flex;
  width: max-content;
  gap: 48px;
  animation: mh-marquee 32s linear infinite;
}
@keyframes mh-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@keyframes mh-hero-fade {
  from { opacity: 0; transform: translate3d(0, 12px, 0); }
  to { opacity: 1; transform: none; }
}
.mh-hero-fade {
  animation: mh-hero-fade 750ms ease both;
}
.mh-hero-fade-delay {
  animation: mh-hero-fade 550ms ease 200ms both;
}
.mh-hero-fade-late {
  animation: mh-hero-fade 700ms ease 420ms both;
}
@keyframes mh-scan {
  0%, 100% { opacity: 0.95; }
  50% { opacity: 1; }
}

/* —— Acorn island hero motion —— */
@keyframes mh-cloud-drift {
  from { transform: translate3d(-20vw, 0, 0); }
  to { transform: translate3d(110vw, 0, 0); }
}
.mh-cloud {
  will-change: transform;
  box-shadow:
    28px 8px 0 rgba(255,253,245,0.92),
    -24px 6px 0 rgba(255,253,245,0.85);
}
.mh-cloud-a { animation: mh-cloud-drift 42s linear infinite; }
.mh-cloud-b { animation: mh-cloud-drift 56s linear infinite reverse; animation-delay: -12s; }
.mh-cloud-c { animation: mh-cloud-drift 68s linear infinite; animation-delay: -28s; }

@keyframes mh-sun-pulse {
  0%, 100% { transform: scale(1); opacity: 0.95; }
  50% { transform: scale(1.06); opacity: 1; }
}
.mh-sun {
  animation: mh-sun-pulse 6s ease-in-out infinite;
  box-shadow: 0 0 40px rgba(255,224,138,0.55);
}

@keyframes mh-wave {
  0% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(4%, -3px, 0); }
  100% { transform: translate3d(0, 0, 0); }
}
.mh-wave { will-change: transform; }
.mh-wave-1 { animation: mh-wave 3.2s ease-in-out infinite; }
.mh-wave-2 { animation: mh-wave 4.1s ease-in-out infinite reverse; }

@keyframes mh-sway {
  0%, 100% { transform: rotate(-2.5deg); }
  50% { transform: rotate(2.5deg); }
}
.mh-tree {
  transform-origin: 50% 100%;
  will-change: transform;
  animation: mh-sway 3.4s ease-in-out infinite;
}
.mh-tree-1 { animation-duration: 3.8s; animation-delay: -0.4s; }
.mh-tree-2 { animation-duration: 3.1s; animation-delay: -1.1s; }
.mh-tree-3 { animation-duration: 4.2s; animation-delay: -0.7s; }
.mh-tree-4 { animation-duration: 3.6s; animation-delay: -1.6s; }

@keyframes mh-leaf-fall {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0.9; }
  100% { transform: translate3d(40px, 120px, 0) rotate(160deg); opacity: 0.15; }
}
.mh-leaf { will-change: transform, opacity; }
.mh-leaf-1 { animation: mh-leaf-fall 7s ease-in-out infinite; }
.mh-leaf-2 { animation: mh-leaf-fall 9s ease-in-out infinite; animation-delay: -2.5s; }
.mh-leaf-3 { animation: mh-leaf-fall 8s ease-in-out infinite; animation-delay: -5s; }

/* Expedition map stays locked to screen size — path draws separately */
.mh-island-pan {
  transform: none !important;
  animation: none !important;
}
@keyframes mh-trail-dot-pulse {
  0%, 100% { opacity: 0.85; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.25); }
}
.mh-trail-dot {
  transform-box: fill-box;
  transform-origin: center;
  animation: mh-trail-dot-pulse 1.8s ease-in-out infinite;
}
@keyframes mh-spark-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.mh-spark-spin {
  transform-box: fill-box;
  transform-origin: center;
  animation: mh-spark-spin 2.4s linear infinite;
}

/* Soft-3D rooftop game trailer hero */
.mh-hero-video {
  filter: contrast(1.06) saturate(1.08) brightness(1.02) !important;
  image-rendering: auto;
  transform: scale(1.02);
  transform-origin: center center;
}
.mh-hero-video.mh-hero-expedition {
  transform: none !important;
  filter: none !important;
}
.mh-hero-busan {
  filter: contrast(1.07) saturate(1.08) brightness(1.03) !important;
}

@keyframes mh-cloud-veil {
  from { transform: translate3d(-8%, 0, 0); }
  to { transform: translate3d(35%, 0, 0); }
}
.mh-cloud-veil { will-change: transform; pointer-events: none; }
.mh-cloud-veil-a { animation: mh-cloud-veil 48s linear infinite; }
.mh-cloud-veil-b { animation: mh-cloud-veil 62s linear infinite reverse; animation-delay: -18s; }

@keyframes mh-sea-shimmer {
  0%, 100% { opacity: 0.25; transform: translate3d(0, 0, 0); }
  50% { opacity: 0.55; transform: translate3d(0, -4px, 0); }
}
.mh-sea-shimmer {
  will-change: opacity, transform;
  animation: mh-sea-shimmer 4.5s ease-in-out infinite;
  pointer-events: none;
}
`;

export function ensureWebStyles() {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  document.getElementById("moden-hiking-kling-css")?.remove();
  const id = "moden-hiking-acorn-css";
  let style = document.getElementById(id) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = id;
    document.head.appendChild(style);
  }
  style.textContent = CSS;
}
