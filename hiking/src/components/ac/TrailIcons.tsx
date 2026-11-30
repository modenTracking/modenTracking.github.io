import Svg, { Circle, Path } from "react-native-svg";

type IconProps = {
  size?: number;
  color?: string;
};

/** Eiger-poster style icons (original strokes, white on dark). */

export function IconPin({ size = 22, color = "#FFF" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s7-7.2 7-12.2A7 7 0 0 0 5 9.8C5 14.8 12 22 12 22Z"
        fill={color}
      />
      <Circle cx="12" cy="9.5" r="2.6" fill="#1A1A1A" />
    </Svg>
  );
}

export function IconNav({ size = 22, color = "#FFF" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 3L3.5 11.2l7.1 2.2L12.8 20.5 21 3Z"
        fill={color}
      />
      <Path d="M10.6 13.4L21 3" stroke="#1A1A1A" strokeWidth="1.4" />
    </Svg>
  );
}

export function IconTrail({ size = 22, color = "#FFF" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="4.2" cy="16.5" r="1.6" fill={color} />
      <Path
        d="M5.8 16.2c2.2-1.2 3.6-3.8 5.2-5.6 1.8-2 3.8-3.2 6.4-3.8"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="0.2 4.2"
      />
      <Path d="M17.2 4.2v7.2" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <Path d="M17.2 4.2h5.2l-1.4 2.2 1.4 2.2H17.2" fill={color} />
    </Svg>
  );
}

export function IconPeaks({ size = 22, color = "#FFF" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M2.5 19.5L9.2 6.2l3.4 6.2 2.2-3.6L21.5 19.5H2.5Z" fill={color} />
      <Path d="M11.5 19.5l4.2-7.4 4.8 7.4H11.5Z" fill={color} opacity={0.92} />
    </Svg>
  );
}

export function IconTicket({ size = 22, color = "#FFF" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.2 8.2c0-.9.7-1.6 1.6-1.6h12.4c.9 0 1.6.7 1.6 1.6v2.1a1.7 1.7 0 0 0 0 3.4v2.1c0 .9-.7 1.6-1.6 1.6H5.8c-.9 0-1.6-.7-1.6-1.6v-2.1a1.7 1.7 0 0 0 0-3.4V8.2Z"
        fill={color}
      />
      <Path
        d="M12 7.2v9.6"
        stroke="#1A1A1A"
        strokeWidth="1.6"
        strokeDasharray="2 2.2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconClock({ size = 22, color = "#FFF" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="8.2" fill={color} />
      <Circle cx="12" cy="12" r="6.2" fill="#1A1A1A" />
      <Path
        d="M12 8.2v4.2l3.1 1.8"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
