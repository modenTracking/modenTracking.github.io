import { Image, Platform, StyleSheet, View } from "react-native";

const viewStill = require("../../assets/hero-journey-pov.jpg");

function webClass(name: string) {
  return Platform.OS === "web" ? name : undefined;
}

/** Full-bleed journey still only — no overlays, no animated pin. */
export function AcornHero() {
  return (
    <View style={styles.fill} pointerEvents="none">
      <View
        // @ts-expect-error web className
        className={webClass("mh-hero-video mh-hero-expedition mh-hero-journey")}
        style={styles.pan}
      >
        <Image source={viewStill} style={styles.image} resizeMode="cover" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    backgroundColor: "#2A2A2A",
    zIndex: 0,
  },
  pan: {
    ...StyleSheet.absoluteFillObject,
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
