import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

const STROKE = "#3E2C22";

type Props = { size?: number; color?: string };

/** Flat silhouette icons — Animal Crossing NookPhone vibe. */
export function IconLeaf({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M12 34c8-2 16-10 22-22 2 14-2 24-10 30-6 4-14 2-12-8Z"
        fill={color}
        opacity={0.9}
      />
      <Path
        d="M22 18c2 6 6 12 12 16"
        stroke="#FFF9E8"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconMap({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M8 12l11-4 10 4 11-4v28l-11 4-10-4-11 4V12Z"
        fill="#FFF9E8"
        stroke={color}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path d="M19 8v28M29 12v28" stroke={color} strokeWidth={2} />
      <Circle cx={24} cy={22} r={4} fill="#E57373" />
    </Svg>
  );
}

export function IconCamera({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Rect
        x={8}
        y={16}
        width={32}
        height={22}
        rx={6}
        fill="#FFF9E8"
        stroke={color}
        strokeWidth={2.5}
      />
      <Path
        d="M16 16l3-5h10l3 5"
        fill="#FFF9E8"
        stroke={color}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Circle cx={24} cy={27} r={7} fill="#5EC4D6" stroke={color} strokeWidth={2} />
      <Circle cx={24} cy={27} r={3} fill="#FFF9E8" />
    </Svg>
  );
}

export function IconTrail({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M10 34c6-8 8-12 10-18 2 8 6 14 12 18"
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Circle cx={14} cy={36} r={4} fill="#F4A261" stroke={color} strokeWidth={2} />
      <Circle cx={34} cy={34} r={4} fill="#88C057" stroke={color} strokeWidth={2} />
      <Path d="M18 14h4M28 20h5" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

export function IconShare({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Circle cx={34} cy={12} r={5} fill="#F5C6D0" stroke={color} strokeWidth={2} />
      <Circle cx={14} cy={24} r={5} fill="#B0D8F8" stroke={color} strokeWidth={2} />
      <Circle cx={34} cy={36} r={5} fill="#FFE9A8" stroke={color} strokeWidth={2} />
      <Path
        d="M18.5 21.5L29.5 14.5M18.5 26.5L29.5 33.5"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconHouse({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M8 22L24 8l16 14v16a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V22Z"
        fill="#FFF9E8"
        stroke={color}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Rect x={20} y={28} width={8} height={14} rx={1.5} fill="#F4A261" stroke={color} strokeWidth={2} />
      <Path d="M10 22L24 10l14 12" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

export function IconPlay({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Circle cx={24} cy={24} r={16} fill="#FFF9E8" stroke={color} strokeWidth={2.5} />
      <Path d="M20 16l14 8-14 8V16Z" fill="#88C057" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

export function IconTent({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M8 36L24 10l16 26H8Z"
        fill="#FFF9E8"
        stroke={color}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path d="M24 10v26M16 36l8-12 8 12" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

export function IconFish({ size = 28, color = STROKE }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Ellipse cx={22} cy={24} rx={14} ry={9} fill="#5EC4D6" stroke={color} strokeWidth={2.5} />
      <Path d="M34 24l10-7v14l-10-7Z" fill="#B0D8F8" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Circle cx={16} cy={22} r={2.2} fill={color} />
    </Svg>
  );
}
