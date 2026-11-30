import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Atlas relief + crimson route — MapRecap reel feel. */
const ROUTE =
  "M70 210 C 140 180, 190 150, 250 145 C 320 138, 360 170, 420 150 C 480 130, 530 110, 590 95";

export function HeroPath() {
  const draw = useSharedValue(0);
  const travel = useSharedValue(0);

  useEffect(() => {
    draw.value = withDelay(
      200,
      withTiming(1, { duration: 2200, easing: Easing.out(Easing.cubic) }),
    );
    travel.value = withDelay(
      900,
      withRepeat(
        withTiming(1, { duration: 5200, easing: Easing.inOut(Easing.cubic) }),
        -1,
        false,
      ),
    );
  }, [draw, travel]);

  const routeProps = useAnimatedProps(() => ({
    strokeDashoffset: 920 * (1 - draw.value),
  }));

  const markerOuterProps = useAnimatedProps(() => {
    const t = travel.value;
    return {
      cx: interpolate(t, [0, 0.25, 0.5, 0.75, 1], [70, 250, 420, 530, 590]),
      cy: interpolate(t, [0, 0.25, 0.5, 0.75, 1], [210, 145, 150, 110, 95]),
    };
  });
  const markerInnerProps = useAnimatedProps(() => {
    const t = travel.value;
    return {
      cx: interpolate(t, [0, 0.25, 0.5, 0.75, 1], [70, 250, 420, 530, 590]),
      cy: interpolate(t, [0, 0.25, 0.5, 0.75, 1], [210, 145, 150, 110, 95]),
    };
  });

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 640 280"
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <LinearGradient id="atlasSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#C5D5DC" />
            <Stop offset="0.45" stopColor="#E4DDD0" />
            <Stop offset="1" stopColor="#D6CFC0" />
          </LinearGradient>
          <LinearGradient id="reliefA" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#A8B892" />
            <Stop offset="1" stopColor="#7E9170" />
          </LinearGradient>
          <LinearGradient id="reliefB" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#8FA07A" />
            <Stop offset="1" stopColor="#5E6F52" />
          </LinearGradient>
        </Defs>

        <Path d="M0 0 H640 V280 H0 Z" fill="url(#atlasSky)" />

        {/* soft water */}
        <Ellipse cx="520" cy="200" rx="110" ry="36" fill="#A8BFC8" opacity={0.55} />
        <Ellipse cx="90" cy="230" rx="80" ry="28" fill="#A8BFC8" opacity={0.4} />

        {/* shaded relief ridges */}
        <Path
          d="M0 160 C 90 120, 160 145, 240 110 C 320 75, 400 130, 500 90 C 560 65, 610 95, 640 80 L640 280 L0 280 Z"
          fill="url(#reliefA)"
          opacity={0.85}
        />
        <Path
          d="M0 195 C 110 160, 190 185, 280 155 C 370 125, 450 175, 540 145 C 590 130, 620 150, 640 145 L640 280 L0 280 Z"
          fill="url(#reliefB)"
          opacity={0.9}
        />
        <Path
          d="M0 230 C 120 210, 220 235, 330 210 C 430 185, 520 225, 640 205 L640 280 L0 280 Z"
          fill="#6B7C5F"
          opacity={0.75}
        />

        {/* city dots + labels */}
        <Circle cx="250" cy="145" r="3.5" fill="#2F5B8A" />
        <SvgText x="258" y="142" fill="#2A332A" fontSize="11" fontFamily="system-ui">
          Busan
        </SvgText>
        <Circle cx="420" cy="150" r="3.5" fill="#2F5B8A" />
        <SvgText x="428" y="147" fill="#2A332A" fontSize="11" fontFamily="system-ui">
          Gyeongju
        </SvgText>
        <Circle cx="590" cy="95" r="3.5" fill="#2F5B8A" />
        <SvgText x="520" y="88" fill="#2A332A" fontSize="11" fontFamily="system-ui">
          Seoul
        </SvgText>

        {/* compass */}
        <G transform="translate(560, 36)">
          <Circle cx="0" cy="0" r="16" fill="rgba(247,244,238,0.9)" stroke="#8A8376" strokeWidth={1} />
          <Path d="M0 -10 L3 2 L0 0 L-3 2 Z" fill="#D94B3D" />
          <Path d="M0 10 L3 -2 L0 0 L-3 -2 Z" fill="#2A332A" />
        </G>

        {/* route underglow + crimson line */}
        <Path
          d={ROUTE}
          stroke="rgba(217,75,61,0.25)"
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
        />
        <AnimatedPath
          d={ROUTE}
          stroke="#D94B3D"
          strokeWidth={3.5}
          fill="none"
          strokeLinecap="round"
          strokeDasharray="920"
          animatedProps={routeProps}
        />

        <AnimatedCircle
          r={9}
          fill="#fff"
          animatedProps={markerOuterProps}
        />
        <AnimatedCircle
          r={5.5}
          fill="#D94B3D"
          animatedProps={markerInnerProps}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
  },
});
