import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, fonts, radii, spacing } from "@/theme/tokens";

type Props = {
  name?: string;
  children: string;
  accent?: string;
  footer?: string;
  style?: StyleProp<ViewStyle>;
};

/** Timmy/Tommy style dialogue panel with name tag. */
export function DialogueBox({
  name = "모던",
  children,
  accent,
  footer,
  style,
}: Props) {
  return (
    <View style={[styles.wrap, style]}>
      <View style={[styles.nameTag, accent ? { backgroundColor: accent } : null]}>
        <Text style={styles.name}>{name}</Text>
      </View>
      <Text style={styles.body}>{children}</Text>
      {footer ? (
        <View style={styles.footer}>
          <Text style={styles.footerText}>{footer}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Mint map-label capsule from the island map UI. */
export function MintCapsule({
  children,
  style,
}: {
  children: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[mint.bar, style]}>
      <Text style={mint.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#FFFDF5",
    borderRadius: radii.xl,
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.95)",
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    shadowColor: "#3E2C22",
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
    position: "relative",
  },
  nameTag: {
    position: "absolute",
    top: -14,
    left: 22,
    backgroundColor: "#C48A5A",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 3,
    borderColor: "#FFFDF5",
  },
  name: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: "#FFF9E8",
  },
  body: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 26,
    color: "#4A3A30",
    marginTop: 4,
  },
  footer: {
    marginTop: 6,
    borderTopWidth: 2,
    borderTopColor: "rgba(136,192,87,0.35)",
    backgroundColor: "rgba(184,232,208,0.45)",
    marginHorizontal: -spacing.lg,
    marginBottom: -spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderBottomLeftRadius: radii.xl - 4,
    borderBottomRightRadius: radii.xl - 4,
  },
  footerText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.brandDeep,
  },
});

const mint = StyleSheet.create({
  bar: {
    backgroundColor: "#C8EBD8",
    borderRadius: radii.pill,
    borderWidth: 3,
    borderColor: "#6FA345",
    paddingVertical: 14,
    paddingHorizontal: 22,
    alignItems: "center",
    shadowColor: "#3E2C22",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  text: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: "#3E2C22",
    textAlign: "center",
  },
});
