import { Platform, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { fonts } from "@/theme/tokens";

type Props = {
  children: string;
  style?: StyleProp<ViewStyle>;
  tone?: "pink" | "brown" | "teal";
};

/** Soft cloud / scalloped capsule like the official AC-KR site headers. */
export function CloudBanner({ children, style, tone = "pink" }: Props) {
  return (
    <View
      style={[styles.wrap, style]}
      // @ts-expect-error web className
      className={Platform.OS === "web" ? "mh-cloud-banner" : undefined}
    >
      <Text style={[styles.text, { color: TONE[tone] }]}>{children}</Text>
    </View>
  );
}

const TONE = {
  pink: "#E87A8A",
  brown: "#5C4033",
  teal: "#2F8F9D",
} as const;

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#FFFDF8",
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.98)",
    shadowColor: "#3E2C22",
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    maxWidth: "100%",
  },
  text: {
    fontFamily: fonts.logo,
    fontWeight: "700",
    fontSize: 17,
    textAlign: "center",
    letterSpacing: 0.4,
    lineHeight: 24,
  },
});
