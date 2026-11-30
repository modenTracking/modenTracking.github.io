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
  label: string;
  sub?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  accent?: "yellow" | "blue" | "coral";
  icon?: ReactNode;
};

const ACCENT = {
  yellow: {
    bg: "rgba(20, 20, 20, 0.62)",
    border: "rgba(255, 255, 255, 0.28)",
    ink: "#FFFFFF",
    glow: "rgba(0, 0, 0, 0.35)",
  },
  blue: {
    bg: "rgba(20, 20, 20, 0.62)",
    border: "rgba(255, 255, 255, 0.28)",
    ink: "#FFFFFF",
    glow: "rgba(0, 0, 0, 0.35)",
  },
  coral: {
    bg: "rgba(20, 20, 20, 0.62)",
    border: "rgba(255, 255, 255, 0.28)",
    ink: "#FFFFFF",
    glow: "rgba(0, 0, 0, 0.35)",
  },
} as const;

/** Dark glass CTA with trail-poster icons. */
export function AcYellowButton({
  label,
  sub,
  onPress,
  style,
  accent = "yellow",
  icon,
}: Props) {
  const a = ACCENT[accent];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: a.bg,
          borderColor: a.border,
          shadowColor: a.glow,
        },
        pressed && styles.pressed,
        style,
      ]}
      // @ts-expect-error web className
      className={Platform.OS === "web" ? "mh-glass-cta" : undefined}
    >
      <View style={styles.iconWrap}>{icon}</View>
      <View style={styles.copy}>
        <Text style={[styles.label, { color: a.ink }]}>{label}</Text>
        {sub ? <Text style={[styles.sub, { color: a.ink }]}>{sub}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 16,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
    ...(Platform.OS === "web"
      ? ({
          cursor: "pointer",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        } as object)
      : null),
  },
  pressed: {
    transform: [{ translateY: 2 }, { scale: 0.985 }],
    opacity: 0.92,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: fonts.logo,
    fontSize: 20,
    letterSpacing: 0.6,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 13,
    opacity: 0.78,
    letterSpacing: 0.4,
  },
});
