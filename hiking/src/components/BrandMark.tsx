import {
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { BRAND } from "@/brand";
import { fonts } from "@/theme/tokens";

type Size = "nav" | "hero" | "footer";

type Props = {
  size?: Size;
  style?: StyleProp<ViewStyle>;
  color?: string;
  scan?: boolean;
  withSlogan?: boolean;
};

const TOP = [
  { ch: "모", color: "#FFF56A" },
  { ch: "두", color: "#B8F07A" },
  { ch: "의", color: "#7FE0C8" },
] as const;

const BOTTOM = [
  { ch: "하", color: "#FF9EBF" },
  { ch: "이", color: "#7ED6FF" },
  { ch: "킹", color: "#FFD06A" },
] as const;

const SIZE: Record<
  Size,
  { title: number; line: number; slogan: number; gap: number; track: number }
> = {
  nav: { title: 24, line: 28, slogan: 14, gap: 2, track: 1 },
  hero: { title: 108, line: 118, slogan: 28, gap: 10, track: 4 },
  footer: { title: 18, line: 22, slogan: 13, gap: 2, track: 1 },
};

/** Hi Melody colorful logo over diorama hero. */
export function BrandMark({
  size = "nav",
  style,
  scan = false,
  withSlogan = false,
}: Props) {
  const s = SIZE[size];
  const isHero = size === "hero";

  const glyph = (
    ch: string,
    color: string,
    key: string,
    index: number,
  ) => {
    const letter = (
      <Text
        // @ts-expect-error web className
        className={
          Platform.OS === "web" ? "mh-brand-title mh-brand-3d" : undefined
        }
        style={{
          fontFamily: fonts.logo,
          fontSize: s.title,
          lineHeight: s.line,
          color,
          letterSpacing: s.track,
          textShadowColor: "rgba(0,0,0,0.35)",
          textShadowOffset: { width: 0, height: isHero ? 4 : 1 },
          textShadowRadius: isHero ? 10 : 3,
        }}
      >
        {ch}
      </Text>
    );

    if (!isHero || Platform.OS !== "web") {
      return (
        <View key={key} style={styles.glyph}>
          {letter}
        </View>
      );
    }

    return (
      <View
        key={key}
        // @ts-expect-error web className
        className="mh-glyph-bob"
        // @ts-expect-error CSS custom property for stagger
        style={[styles.glyph, { ["--mh-i"]: String(index) }]}
      >
        {letter}
      </View>
    );
  };

  return (
    <View
      style={[styles.col, { gap: s.gap }, style]}
      // @ts-expect-error web className
      className={
        Platform.OS === "web"
          ? [scan ? "mh-logo-scan" : ""].filter(Boolean).join(" ")
          : undefined
      }
    >
      <View style={styles.row}>
        {TOP.map((item, i) => glyph(item.ch, item.color, `t-${item.ch}`, i))}
      </View>
      <View style={styles.row}>
        {BOTTOM.map((item, i) =>
          glyph(item.ch, item.color, `b-${item.ch}`, i + TOP.length),
        )}
      </View>

      {withSlogan || isHero ? (
        <Text
          // @ts-expect-error web className
          className={Platform.OS === "web" ? "mh-hand" : undefined}
          style={{
            fontFamily: fonts.hand,
            fontSize: s.slogan,
            color: "#FFFDF5",
            letterSpacing: isHero ? 1.2 : 0.4,
            lineHeight: s.slogan * 1.15,
            textShadowColor: "rgba(0,0,0,0.35)",
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
            marginTop: isHero ? 4 : 0,
          }}
        >
          {BRAND.slogan}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  col: {
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  glyph: {
    marginHorizontal: 2,
  },
});
