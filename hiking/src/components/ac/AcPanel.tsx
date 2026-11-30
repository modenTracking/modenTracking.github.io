import type { ReactNode } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { fonts, radii, spacing } from "@/theme/tokens";

type Props = {
  label?: string;
  accent?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Glass panel for cinematic diorama UI. */
export function AcPanel({
  label,
  accent = "#5EC4A8",
  children,
  style,
}: Props) {
  return (
    <View
      style={[styles.panel, style]}
      // @ts-expect-error web className
      className={Platform.OS === "web" ? "mh-glass-panel" : undefined}
    >
      {label ? (
        <View style={[styles.tag, { backgroundColor: accent }]}>
          <Text style={styles.tagText}>{label}</Text>
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: "rgba(18, 38, 58, 0.72)",
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.18)",
    padding: spacing.md,
    paddingTop: spacing.lg,
    gap: spacing.sm,
    shadowColor: "#000",
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
    position: "relative",
    ...(Platform.OS === "web"
      ? ({
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        } as object)
      : null),
  },
  tag: {
    position: "absolute",
    top: -11,
    left: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  tagText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: "#0B1C2C",
    fontWeight: "700",
    letterSpacing: 0.6,
  },
});
