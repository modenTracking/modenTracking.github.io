import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Image as SvgImage,
  Path,
  Rect,
} from "react-native-svg";
import { AnimCompass, AnimSearch } from "@/components/ac/AnimatedLineIcons";
import {
  boundsOf,
  parseGpxPoints,
  satelliteUrl,
  type GpxPoint,
} from "@/core/parseGpx";

type Props = {
  gpxText: string;
  seed?: string;
  size?: number;
};

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function project(
  p: GpxPoint,
  b: ReturnType<typeof boundsOf>,
  size: number,
  inset: number,
) {
  const w = size - inset * 2;
  const h = size - inset * 2;
  const x = inset + ((p.lng - b.minLng) / (b.maxLng - b.minLng || 1)) * w;
  const y = inset + ((b.maxLat - p.lat) / (b.maxLat - b.minLat || 1)) * h;
  return { x, y };
}

function dieCutPath(size: number, inset = 0) {
  const o = inset;
  return `
    M ${size * 0.08 + o} ${size * 0.14 + o}
    C ${size * 0.18} ${size * 0.05 + o}, ${size * 0.34} ${size * 0.1 + o}, ${size * 0.48} ${size * 0.07 + o}
    C ${size * 0.62} ${size * 0.04 + o}, ${size * 0.78} ${size * 0.1 + o}, ${size * 0.9 - o} ${size * 0.16 + o}
    C ${size * 0.96 - o} ${size * 0.3}, ${size * 0.94 - o} ${size * 0.48}, ${size * 0.95 - o} ${size * 0.64}
    C ${size * 0.96 - o} ${size * 0.78}, ${size * 0.9 - o} ${size * 0.9 - o}, ${size * 0.76} ${size * 0.94 - o}
    C ${size * 0.6} ${size * 0.97 - o}, ${size * 0.42} ${size * 0.93 - o}, ${size * 0.28} ${size * 0.95 - o}
    C ${size * 0.16 + o} ${size * 0.92 - o}, ${size * 0.07 + o} ${size * 0.82}, ${size * 0.05 + o} ${size * 0.66}
    C ${size * 0.03 + o} ${size * 0.48}, ${size * 0.06 + o} ${size * 0.3}, ${size * 0.08 + o} ${size * 0.14 + o} Z
  `;
}

/** Real satellite route map as a die-cut sticker thumb. */
export function RealStickerMapThumb({
  gpxText,
  seed = "route",
  size = 200,
}: Props) {
  const tilt = ((hash(seed) % 7) - 3) * 0.85;
  const paper = dieCutPath(size, 0);
  const face = dieCutPath(size, size * 0.035);
  const clipId = `sticker-cut-${seed}`;

  const { uri, pathD, start, end, mid, ok } = useMemo(() => {
    const pts = parseGpxPoints(gpxText);
    if (pts.length < 2) {
      return {
        uri: "",
        pathD: "",
        start: { x: size / 2, y: size / 2 },
        end: { x: size / 2, y: size / 2 },
        mid: { x: size / 2, y: size / 2 },
        ok: false,
      };
    }
    const b = boundsOf(pts, 0.18);
    const inset = size * 0.14;
    const projected = pts.map((p) => project(p, b, size, inset));
    const d = projected
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
    return {
      uri: satelliteUrl(b, Math.min(512, Math.round(size * 2))),
      pathD: d,
      start: projected[0],
      end: projected[projected.length - 1],
      mid: projected[Math.floor(projected.length / 2)],
      ok: true,
    };
  }, [gpxText, size]);

  if (!ok) return <View style={{ width: size, height: size }} />;

  return (
    <View
      style={[
        styles.wrap,
        { width: size, height: size },
        { transform: [{ rotate: `${tilt}deg` }] },
      ]}
    >
      <View style={styles.shadow} />
      <Svg width={size} height={size}>
        <Defs>
          <ClipPath id={clipId}>
            <Path d={face} />
          </ClipPath>
        </Defs>

        {/* white die-cut paper */}
        <Path d={paper} fill="#FFFDF8" />

        {/* satellite fill inset inside white border */}
        <SvgImage
          href={uri}
          x={0}
          y={0}
          width={size}
          height={size}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />

        {/* route white halo */}
        <Path
          d={pathD}
          stroke="#FFFFFF"
          strokeWidth={7.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          clipPath={`url(#${clipId})`}
        />
        {/* dashed black route */}
        <Path
          d={pathD}
          stroke="#111111"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="7 6"
          fill="none"
          clipPath={`url(#${clipId})`}
        />

        {/* start pin */}
        <Path
          d={`M${start.x} ${start.y}
              C${start.x} ${start.y - 16}, ${start.x - 10} ${start.y - 26}, ${start.x} ${start.y - 26}
              C${start.x + 10} ${start.y - 26}, ${start.x} ${start.y - 16}, ${start.x} ${start.y} Z`}
          fill="#E03131"
          stroke="#FFFFFF"
          strokeWidth={2}
        />
        <Circle cx={start.x} cy={start.y - 18} r={3.4} fill="#FFF8F0" />

        {/* end pin */}
        <Circle
          cx={end.x}
          cy={end.y}
          r={8}
          fill="#FFFFFF"
          stroke="#E03131"
          strokeWidth={2.6}
        />
        <Circle cx={end.x} cy={end.y} r={3.4} fill="#E03131" />

        {/* duration chip */}
        <Rect
          x={mid.x - 22}
          y={mid.y - 28}
          width={44}
          height={16}
          rx={8}
          fill="#FFFFFF"
          opacity={0.95}
        />

        {/* soft paper edge */}
        <Path
          d={paper}
          fill="none"
          stroke="rgba(0,0,0,0.06)"
          strokeWidth={1.2}
        />
      </Svg>

      {/* animated doodle chips */}
      <View style={[styles.chip, { top: size * 0.2, right: size * 0.1 }]}>
        <AnimCompass size={22} dark />
      </View>
      <View style={[styles.chip, { top: size * 0.36, right: size * 0.1 }]}>
        <AnimSearch size={22} dark />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  shadow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 40,
    backgroundColor: "rgba(0,0,0,0.14)",
    transform: [{ translateY: 5 }, { translateX: 2 }, { scale: 0.88 }],
  },
  chip: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
