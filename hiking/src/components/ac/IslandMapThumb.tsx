import { Platform, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

type Props = {
  seed?: string;
  kind?: "hiking" | "drive";
  size?: number;
};

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Torn-paper Google-Maps sticker thumb for browse cards. */
export function IslandMapThumb({
  seed = "island",
  kind = "hiking",
  size = 160,
}: Props) {
  const h = hash(seed);
  const tilt = ((h % 9) - 4) * 0.9;
  const hueShift = h % 3;
  const land =
    hueShift === 0 ? "#7CB85A" : hueShift === 1 ? "#6BAF4E" : "#8BC34A";
  const landDeep =
    hueShift === 0 ? "#4E8F3A" : hueShift === 1 ? "#3F7A32" : "#558B2F";
  const water = kind === "drive" ? "#5BA8D4" : "#4FA3C8";

  const start = { x: 58 + (h % 10), y: 48 + ((h >> 2) % 8) };
  const mid = { x: 108 + ((h >> 3) % 12), y: 96 + ((h >> 1) % 10) };
  const end = { x: 148 - (h % 8), y: 152 - ((h >> 4) % 10) };
  const route = `M${start.x} ${start.y} Q${mid.x} ${mid.y} ${end.x} ${end.y}`;

  return (
    <View
      style={[
        styles.wrap,
        { width: size, height: size },
        Platform.OS === "web"
          ? ({ transform: [{ rotate: `${tilt}deg` }] } as object)
          : { transform: [{ rotate: `${tilt}deg` }] },
      ]}
    >
      {/* soft shadow card */}
      <View style={styles.shadow} />
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Defs>
          <LinearGradient id={`stickerSky-${seed}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E8F0E4" />
            <Stop offset="1" stopColor="#D5E4CC" />
          </LinearGradient>
        </Defs>

        {/* white sticker border / torn paper */}
        <Path
          d="M14 22
             C28 10, 52 16, 70 12
             C92 7, 118 14, 140 10
             C160 7, 178 16, 186 28
             C192 48, 188 70, 190 92
             C192 118, 186 142, 188 162
             C190 178, 172 190, 152 188
             C128 186, 104 192, 80 188
             C56 184, 34 190, 20 176
             C8 160, 12 136, 10 112
             C8 86, 14 60, 12 40
             C10 30, 10 26, 14 22 Z"
          fill="#FFFDF8"
        />

        {/* map face */}
        <Path
          d="M24 30
             C40 20, 64 26, 84 22
             C108 17, 130 24, 150 20
             C168 17, 178 28, 180 40
             C186 62, 182 86, 184 108
             C186 132, 180 152, 182 168
             C168 180, 140 176, 118 178
             C94 180, 70 176, 48 178
             C32 174, 24 160, 22 144
             C18 118, 24 92, 22 68
             C20 48, 18 38, 24 30 Z"
          fill={`url(#stickerSky-${seed})`}
        />

        {/* land mass */}
        <Path
          d={`M36 70
              C52 ${58 + (h % 6)}, 78 62, 98 ${54 + (h % 5)}
              C122 48, 148 58, 166 72
              C172 96, 168 124, 160 146
              C140 168, 108 172, 82 166
              C56 158, 40 136, 36 112
              C34 96, 30 82, 36 70 Z`}
          fill={land}
        />
        <Path
          d={`M58 88
              C72 78, 96 82, 118 76
              C138 88, 146 112, 140 132
              C122 148, 90 150, 70 138
              C56 124, 52 104, 58 88 Z`}
          fill={landDeep}
          opacity={0.55}
        />

        {/* water */}
        <Ellipse
          cx={150 + (h % 6)}
          cy={128 + ((h >> 2) % 5)}
          rx={22}
          ry={14}
          fill={water}
          opacity={0.9}
        />
        <Ellipse
          cx={64}
          cy={150}
          rx={16}
          ry={9}
          fill={water}
          opacity={0.55}
        />

        {/* topo scratches */}
        <Path
          d="M52 100 c18 -6 36 -4 52 4"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={1.4}
          fill="none"
        />
        <Path
          d="M70 120 c20 -5 34 0 48 8"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={1.2}
          fill="none"
        />

        {/* blue route */}
        <Path
          d={route}
          stroke="#2F7BFF"
          strokeWidth={5.5}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={route}
          stroke="#7EB6FF"
          strokeWidth={2.2}
          strokeLinecap="round"
          fill="none"
          opacity={0.85}
        />

        {/* start pin */}
        <Path
          d={`M${start.x} ${start.y}
              C${start.x} ${start.y - 14}, ${start.x - 9} ${start.y - 22}, ${start.x} ${start.y - 22}
              C${start.x + 9} ${start.y - 22}, ${start.x} ${start.y - 14}, ${start.x} ${start.y} Z`}
          fill="#E03131"
        />
        <Circle cx={start.x} cy={start.y - 16} r={3.2} fill="#FFF8F0" />

        {/* end pin */}
        <Circle
          cx={end.x}
          cy={end.y}
          r={7}
          fill="#FFFFFF"
          stroke="#E03131"
          strokeWidth={2.4}
        />
        <Circle cx={end.x} cy={end.y} r={3.2} fill="#E03131" />

        {/* duration chip */}
        <Rect
          x={mid.x - 4}
          y={mid.y - 28}
          width={46}
          height={16}
          rx={8}
          fill="#FFFFFF"
          opacity={0.95}
        />
        <Path
          d={`M${mid.x + 8} ${mid.y - 12} L${mid.x + 12} ${mid.y - 6} L${mid.x + 16} ${mid.y - 12}`}
          fill="#FFFFFF"
        />

        {/* compass + zoom chips */}
        <Circle cx={168} cy={56} r={11} fill="#FFFFFF" opacity={0.95} />
        <Path
          d="M168 48 L171 56 L168 64 L165 56 Z"
          fill="#E03131"
        />
        <Path d="M168 52 L168 60" stroke="#222" strokeWidth={1.2} />
        <Circle cx={168} cy={84} r={11} fill="#FFFFFF" opacity={0.95} />
        <Path d="M163 84 H173 M168 79 V89" stroke="#333" strokeWidth={1.8} />
      </Svg>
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
    borderRadius: 28,
    backgroundColor: "rgba(0,0,0,0.18)",
    transform: [{ translateY: 4 }, { scale: 0.92 }],
  },
});
