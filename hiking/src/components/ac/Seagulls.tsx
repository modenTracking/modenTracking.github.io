import { Platform, StyleSheet, View } from "react-native";

function webClass(name: string) {
  return Platform.OS === "web" ? name : undefined;
}

/** Soft SVG seagulls drifting across the hero sky. */
export function Seagulls() {
  if (Platform.OS !== "web") return null;

  return (
    <View style={styles.wrap} pointerEvents="none">
      <View
        // @ts-expect-error web className
        className={webClass("mh-gull mh-gull-a")}
        style={[styles.gull, styles.a]}
      />
      <View
        // @ts-expect-error web className
        className={webClass("mh-gull mh-gull-b")}
        style={[styles.gull, styles.b]}
      />
      <View
        // @ts-expect-error web className
        className={webClass("mh-gull mh-gull-c")}
        style={[styles.gull, styles.c]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
    overflow: "hidden",
  },
  gull: {
    position: "absolute",
    width: 36,
    height: 18,
  },
  a: { top: "12%", left: "-8%" },
  b: { top: "22%", left: "-12%" },
  c: { top: "8%", left: "-10%" },
});
