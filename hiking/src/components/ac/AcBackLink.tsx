import { Pressable, StyleSheet, Text, View } from "react-native";
import { AnimBack } from "@/components/ac/AnimatedLineIcons";
import { fonts } from "@/theme/tokens";

type Props = {
  onPress: () => void;
  label?: string;
};

export function AcBackLink({ onPress, label = "뒤로" }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.wrap} accessibilityRole="button">
      <View style={styles.row}>
        <AnimBack size={16} dark />
        <Text style={styles.text}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.12)",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  text: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: "#1A2430",
    letterSpacing: 0.4,
  },
});
