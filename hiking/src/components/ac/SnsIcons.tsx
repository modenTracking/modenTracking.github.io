import Svg, { Circle, Path, Rect } from "react-native-svg";

type Props = { size?: number; color?: string };

/** Solid white SNS glyphs matching the collage strip on the hero photo. */

export function IconTwitter({ size = 22, color = "#FFFFFF" }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21.2 6.9c-.7.3-1.45.52-2.24.62a3.7 3.7 0 0 0 1.66-2.06 7.5 7.5 0 0 1-2.4.9 3.78 3.78 0 0 0-6.53 2.6c0 .3.03.58.1.86A10.7 10.7 0 0 1 3.9 5.7a3.7 3.7 0 0 0-.52 1.9c0 1.3.67 2.46 1.7 3.14a3.75 3.75 0 0 1-1.7-.46v.05a3.78 3.78 0 0 0 3.03 3.7 3.8 3.8 0 0 1-1 .13c-.24 0-.48-.02-.71-.07a3.78 3.78 0 0 0 3.53 2.62A7.6 7.6 0 0 1 2.8 18.4a10.7 10.7 0 0 0 5.76 1.68c6.91 0 10.7-5.73 10.7-10.7v-.49c.74-.52 1.38-1.18 1.9-1.93-.68.3-1.4.5-2.16.6Z"
        fill={color}
      />
    </Svg>
  );
}

export function IconFacebook({ size = 22, color = "#FFFFFF" }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4.2" fill={color} />
      <Path
        d="M14.1 19.5v-5.9h1.98l.3-2.3H14.1V9.8c0-.66.18-1.12 1.2-1.12h1.28V6.6c-.22-.03-.98-.1-1.86-.1-1.84 0-3.1 1.12-3.1 3.18v1.78H9.4v2.3h2.22v5.9h2.48Z"
        fill="#1A1A1A"
      />
    </Svg>
  );
}

export function IconInstagram({ size = 22, color = "#FFFFFF" }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3.4"
        y="3.4"
        width="17.2"
        height="17.2"
        rx="5"
        stroke={color}
        strokeWidth="1.9"
      />
      <Circle cx="12" cy="12" r="4.1" stroke={color} strokeWidth="1.9" />
      <Circle cx="17.1" cy="7" r="1.15" fill={color} />
    </Svg>
  );
}
