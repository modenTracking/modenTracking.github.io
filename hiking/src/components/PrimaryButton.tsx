import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { fonts, radii } from "@/theme/tokens";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "amber" | "ghost";
  size?: "nav" | "md" | "lg";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Cinematic glass / gold buttons. */
export function PrimaryButton({
  label,
  onPress,
  variant = "amber",
  size = "md",
  disabled,
  style,
}: Props) {
  const solid = variant === "amber";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      // @ts-expect-error web className
      className={`mh-btn mh-glass-cta ${solid ? "mh-btn-solid" : "mh-btn-ghost"}`}
      style={({ pressed }) => [
        styles.base,
        size === "nav" && styles.nav,
        size === "lg" && styles.lg,
        solid ? styles.solid : styles.ghost,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          size === "nav" && styles.labelNav,
          size === "lg" && styles.labelLg,
          solid ? styles.labelSolid : styles.labelGhost,
        ]}
      >
        {solid ? `${label}` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as ViewStyle) : null),
  },
  nav: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    minHeight: 32,
  },
  lg: {
    paddingVertical: 15,
    paddingHorizontal: 26,
    minHeight: 52,
  },
  solid: {
    backgroundColor: "rgba(232, 197, 106, 0.92)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 232, 170, 0.7)",
  },
  ghost: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.28)",
  },
  pressed: {
    opacity: 0.9,
    transform: [{ translateY: 2 }],
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    letterSpacing: 0.4,
    fontWeight: "700",
  },
  labelNav: {
    fontSize: 13,
  },
  labelLg: {
    fontSize: 16,
  },
  labelSolid: {
    color: "#1A2430",
  },
  labelGhost: {
    color: "#F4F7FA",
  },
});
