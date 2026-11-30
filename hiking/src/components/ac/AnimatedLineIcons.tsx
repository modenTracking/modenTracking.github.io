import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  size?: number;
  color?: string;
  /** darker for white backgrounds */
  dark?: boolean;
};

function stroke(dark?: boolean, color?: string) {
  return color ?? (dark ? "#1A2430" : "#FFFFFF");
}

/** Original minimal doodle-line animated icons (not from Pinterest pack). */

export function AnimPin({ size = 28, color, dark }: Props) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(
      withSequence(
        withTiming(-3, { duration: 500, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 500, easing: Easing.in(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const c = stroke(dark, color);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <Path
          d="M24 40c0 0-12-11-12-20a12 12 0 1 1 24 0c0 9-12 20-12 20Z"
          stroke={c}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <Circle cx={24} cy={20} r={4.2} stroke={c} strokeWidth={2.2} />
      </Svg>
    </Animated.View>
  );
}

export function AnimCompass({ size = 28, color, dark }: Props) {
  const rot = useSharedValue(0);
  useEffect(() => {
    rot.value = withRepeat(
      withTiming(360, { duration: 3200, easing: Easing.linear }),
      -1,
      false,
    );
  }, [rot]);
  const needleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rot.value}deg` }],
  }));
  const c = stroke(dark, color);
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={StyleSheet.absoluteFill}>
        <Circle cx={24} cy={24} r={14} stroke={c} strokeWidth={2.3} />
        <Circle cx={24} cy={24} r={2} fill={c} />
      </Svg>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          needleStyle,
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Path d="M24 12 L27 24 L24 36 L21 24 Z" fill={c} opacity={0.95} />
          <Path d="M24 12 L27 24 L24 22 Z" fill="#E03131" />
        </Svg>
      </Animated.View>
    </View>
  );
}

export function AnimSearch({ size = 28, color, dark }: Props) {
  const s = useSharedValue(1);
  useEffect(() => {
    s.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 700 }),
        withTiming(1, { duration: 700 }),
      ),
      -1,
      false,
    );
  }, [s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const c = stroke(dark, color);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <Circle cx={22} cy={22} r={10} stroke={c} strokeWidth={2.4} />
        <Path d="M30 30 L38 38" stroke={c} strokeWidth={2.6} strokeLinecap="round" />
        <Path d="M19 22 H25 M22 19 V25" stroke={c} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}

export function AnimPlay({ size = 28, color, dark }: Props) {
  const p = useSharedValue(0.85);
  useEffect(() => {
    p.value = withRepeat(
      withSequence(withTiming(1, { duration: 600 }), withTiming(0.85, { duration: 600 })),
      -1,
      false,
    );
  }, [p]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: p.value }] }));
  const c = stroke(dark, color);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <Circle cx={24} cy={24} r={15} stroke={c} strokeWidth={2.3} />
        <Path d="M20 16 L34 24 L20 32 Z" stroke={c} strokeWidth={2.2} strokeLinejoin="round" fill={c} />
      </Svg>
    </Animated.View>
  );
}

export function AnimShare({ size = 28, color, dark }: Props) {
  const a = useSharedValue(0);
  useEffect(() => {
    a.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 700 }),
        withTiming(0, { duration: 700 }),
      ),
      -1,
      false,
    );
  }, [a]);
  const n1 = useAnimatedStyle(() => ({
    transform: [{ translateX: a.value * 2 }, { translateY: a.value * -2 }],
    opacity: 0.55 + a.value * 0.45,
  }));
  const c = stroke(dark, color);
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={StyleSheet.absoluteFill}>
        <Circle cx={14} cy={24} r={4.5} stroke={c} strokeWidth={2.2} />
        <Path d="M18 22 L28 16 M18 26 L28 32" stroke={c} strokeWidth={2.2} strokeLinecap="round" />
      </Svg>
      <Animated.View style={[{ position: "absolute", left: 0, top: 0 }, n1]}>
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Circle cx={34} cy={12} r={4.5} stroke={c} strokeWidth={2.2} />
          <Circle cx={34} cy={36} r={4.5} stroke={c} strokeWidth={2.2} />
        </Svg>
      </Animated.View>
    </View>
  );
}

export function AnimHeart({ size = 28, color, dark }: Props) {
  const s = useSharedValue(1);
  useEffect(() => {
    s.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 420 }),
        withTiming(1, { duration: 420 }),
        withDelay(500, withTiming(1, { duration: 1 })),
      ),
      -1,
      false,
    );
  }, [s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const c = stroke(dark, color);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <Path
          d="M24 38s-14-9-14-18a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 9-14 18-14 18Z"
          stroke={c}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
}

export function AnimHome({ size = 28, color, dark }: Props) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(
      withSequence(withTiming(-2, { duration: 800 }), withTiming(0, { duration: 800 })),
      -1,
      false,
    );
  }, [y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const c = stroke(dark, color);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <Path
          d="M8 22 L24 8 L40 22 V38 A4 4 0 0 1 36 42 H12 A4 4 0 0 1 8 38 Z"
          stroke={c}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <Path d="M20 42 V28 H28 V42" stroke={c} strokeWidth={2.2} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

export function AnimCamera({ size = 28, color, dark }: Props) {
  const o = useSharedValue(0.3);
  useEffect(() => {
    o.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 200 }),
        withTiming(0.25, { duration: 500 }),
        withDelay(900, withTiming(0.25, { duration: 1 })),
      ),
      -1,
      false,
    );
  }, [o]);
  const flashProps = useAnimatedProps(() => ({ opacity: o.value }));
  const c = stroke(dark, color);
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Rect x={8} y={16} width={32} height={22} rx={5} stroke={c} strokeWidth={2.3} />
      <Path d="M16 16 L19 11 H29 L32 16" stroke={c} strokeWidth={2.2} strokeLinejoin="round" />
      <Circle cx={24} cy={27} r={7} stroke={c} strokeWidth={2.2} />
      <AnimatedCircle cx={24} cy={27} r={3} fill={c} animatedProps={flashProps} />
    </Svg>
  );
}

export function AnimTrail({ size = 28, color, dark }: Props) {
  const dash = useSharedValue(0);
  useEffect(() => {
    dash.value = withRepeat(withTiming(24, { duration: 1200, easing: Easing.linear }), -1, false);
  }, [dash]);
  const pathProps = useAnimatedProps(() => ({
    strokeDashoffset: -dash.value,
  }));
  const c = stroke(dark, color);
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <AnimatedPath
        d="M8 34 C16 22, 20 14, 24 10 C28 18, 34 26, 40 34"
        stroke={c}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeDasharray="6 6"
        animatedProps={pathProps}
      />
      <Circle cx={12} cy={36} r={3.2} stroke={c} strokeWidth={2} />
      <Circle cx={36} cy={34} r={3.2} stroke={c} strokeWidth={2} />
    </Svg>
  );
}

export function AnimDownload({ size = 28, color, dark }: Props) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(
      withSequence(
        withTiming(4, { duration: 550 }),
        withTiming(0, { duration: 550 }),
      ),
      -1,
      false,
    );
  }, [y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const c = stroke(dark, color);
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={StyleSheet.absoluteFill}>
        <Path d="M10 34 V38 H38 V34" stroke={c} strokeWidth={2.4} strokeLinecap="round" />
      </Svg>
      <Animated.View style={[{ position: "absolute", left: 0, top: 0 }, style]}>
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Path d="M24 10 V28" stroke={c} strokeWidth={2.5} strokeLinecap="round" />
          <Path d="M16 22 L24 30 L32 22" stroke={c} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Animated.View>
    </View>
  );
}

export function AnimCheck({ size = 28, color, dark }: Props) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 700 }),
        withDelay(800, withTiming(0, { duration: 1 })),
      ),
      -1,
      false,
    );
  }, [p]);
  const pathProps = useAnimatedProps(() => ({
    strokeDashoffset: 28 * (1 - p.value),
  }));
  const c = stroke(dark, color);
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Rect x={10} y={10} width={28} height={28} rx={6} stroke={c} strokeWidth={2.3} />
      <AnimatedPath
        d="M16 24 L22 30 L34 16"
        stroke={c}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={28}
        animatedProps={pathProps}
      />
    </Svg>
  );
}

export function AnimBack({ size = 28, color, dark }: Props) {
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = withRepeat(
      withSequence(withTiming(-3, { duration: 550 }), withTiming(0, { duration: 550 })),
      -1,
      false,
    );
  }, [x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const c = stroke(dark, color);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <Path d="M28 12 L16 24 L28 36" stroke={c} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M16 24 H36" stroke={c} strokeWidth={2.4} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}
