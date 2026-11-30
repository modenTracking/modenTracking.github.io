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
import { colors, fonts, radii } from "@/theme/tokens";

type Props = {
  label: string;
  bg: string;
  onPress?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  size?: number;
};

/** Circular NookPhone-style app icon with label. */
export function NookAppIcon({
  label,
  bg,
  onPress,
  children,
  style,
  size = 72,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.wrap,
        pressed && styles.pressed,
        style,
      ]}
    >
      <View
        style={[
          styles.icon,
          {
            width: size,
            height: size,
            borderRadius: size * 0.28,
            backgroundColor: bg,
          },
        ]}
      >
        {children}
      </View>
      <Text style={styles.label} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: 8,
    width: 96,
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as ViewStyle) : null),
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(62,44,34,0.18)",
    shadowColor: "#3E2C22",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ translateY: 2 }],
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.paper,
    textAlign: "center",
  },
});

export function NookPhoneShell({
  title,
  children,
  style,
}: {
  title: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes().toString().padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = ((h + 11) % 12) + 1;

  return (
    <View style={[shell.phone, style]}>
      <View style={shell.status}>
        <Text style={shell.leaf}>◎</Text>
        <Text style={shell.clock}>
          {ampm} {hour12}:{m}
        </Text>
        <Text style={shell.pin}>⌂</Text>
      </View>
      <Text style={shell.title}>{title}</Text>
      <View style={shell.grid}>{children}</View>
      <View style={shell.dots}>
        <View style={[shell.dot, shell.dotOn]} />
        <View style={shell.dot} />
      </View>
    </View>
  );
}

const shell = StyleSheet.create({
  phone: {
    backgroundColor: "#FFFDF2",
    borderRadius: 40,
    borderWidth: 4,
    borderColor: "rgba(62,44,34,0.2)",
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 18,
    maxWidth: 360,
    width: "100%",
    alignSelf: "center",
    shadowColor: "#3E2C22",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  leaf: {
    fontSize: 14,
    color: colors.brandDeep,
  },
  clock: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.paper,
  },
  pin: {
    fontSize: 14,
    color: colors.mist,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.paper,
    textAlign: "center",
    marginBottom: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 14,
    rowGap: 18,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 18,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(92,64,51,0.2)",
  },
  dotOn: {
    backgroundColor: "#5EC4D6",
  },
});
