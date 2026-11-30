import type { ReactNode } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { fonts } from "@/theme/tokens";

type Props = {
  eyebrow: string;
  title: string;
  cta: string;
  onPress: () => void;
  border?: "yellow" | "blue";
  style?: StyleProp<ViewStyle>;
  media?: ReactNode;
};

/** Thick-border feature strip like official AC-KR promo cards. */
export function FeatureBanner({
  eyebrow,
  title,
  cta,
  onPress,
  border = "yellow",
  style,
  media,
}: Props) {
  const borderColor = border === "yellow" ? "#FFD84D" : "#7EC8F0";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderColor },
        pressed && styles.pressed,
        style,
      ]}
      // @ts-expect-error web className
      className={Platform.OS === "web" ? "mh-feature-banner" : undefined}
    >
      <View style={styles.textCol}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title}>{title}</Text>
        <View style={[styles.miniCta, { backgroundColor: borderColor }]}>
          <Text style={styles.miniArrow}>▶</Text>
          <Text style={styles.miniLabel}>{cta}</Text>
        </View>
      </View>
      {media ? <View style={styles.media}>{media}</View> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFDF8",
    borderRadius: 28,
    borderWidth: 6,
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 14,
    shadowColor: "#3E2C22",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    overflow: "visible",
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as const) : null),
  },
  pressed: {
    transform: [{ translateY: 2 }],
    opacity: 0.96,
  },
  textCol: {
    flex: 1,
    gap: 6,
  },
  eyebrow: {
    fontFamily: fonts.logo,
    fontWeight: "700",
    fontSize: 14,
    color: "#6B5344",
  },
  title: {
    fontFamily: fonts.logo,
    fontWeight: "800",
    fontSize: 26,
    color: "#E87A8A",
    letterSpacing: 0.4,
    lineHeight: 32,
  },
  miniCta: {
    alignSelf: "flex-start",
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  miniArrow: {
    fontSize: 9,
    color: "#4A3428",
  },
  miniLabel: {
    fontFamily: fonts.logo,
    fontWeight: "700",
    fontSize: 13,
    color: "#4A3428",
  },
  media: {
    width: 110,
    height: 88,
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#B8E4FA",
    borderWidth: 3,
    borderColor: "rgba(255,253,245,0.95)",
  },
});
