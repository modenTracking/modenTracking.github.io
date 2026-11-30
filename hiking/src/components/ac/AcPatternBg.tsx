import { Image, Platform, StyleSheet, View } from "react-native";

type Variant = "meadow" | "cream" | "sea";

type Props = {
  variant?: Variant;
};

const atmosphere = require("../../../assets/hero-poly-mountains.jpg");

/**
 * Soft-blurred polygonal mountain atmosphere for diorama-tone pages.
 */
export function AcPatternBg({ variant = "meadow" }: Props) {
  return (
    <View pointerEvents="none" style={styles.base}>
      <Image source={atmosphere} style={styles.image} resizeMode="cover" />
      <View
        style={[
          styles.tint,
          variant === "sea"
            ? styles.tintSea
            : variant === "cream"
              ? styles.tintCream
              : styles.tintMeadow,
        ]}
      />
      {Platform.OS === "web" ? (
        <View
          // @ts-expect-error web className
          className="mh-diorama-blur"
          style={styles.blur}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    backgroundColor: "#0B1C2C",
    overflow: "hidden",
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
    opacity: 0.42,
    transform: [{ scale: 1.06 }],
  },
  tint: {
    ...StyleSheet.absoluteFillObject,
  },
  tintMeadow: {
    backgroundColor: "rgba(18, 42, 24, 0.72)",
  },
  tintCream: {
    backgroundColor: "rgba(14, 36, 22, 0.76)",
  },
  tintSea: {
    backgroundColor: "rgba(12, 40, 28, 0.7)",
  },
  blur: {
    ...StyleSheet.absoluteFillObject,
  },
});
