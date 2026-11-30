import { ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

type Props = {
  children: ReactNode;
  /** slight sticker tilt in degrees */
  tilt?: number;
};

/** Torn-paper white sticker frame around live map content. */
export function StickerMapFrame({ children, tilt = -1.2 }: Props) {
  return (
    <View
      style={[
        styles.wrap,
        Platform.OS === "web"
          ? ({ transform: [{ rotate: `${tilt}deg` }] } as object)
          : { transform: [{ rotate: `${tilt}deg` }] },
      ]}
    >
      <View style={styles.shadow} />
      <View style={styles.sticker}>
        <View style={styles.mapClip}>{children}</View>
        {/* torn-paper edge overlay (white border look) */}
        <View pointerEvents="none" style={styles.edgeOverlay}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            <Path
              d="M2 6
                 C8 2, 16 5, 24 3
                 C36 1, 48 4, 60 2
                 C72 1, 84 4, 94 7
                 C98 18, 96 32, 97 46
                 C98 60, 96 74, 97 86
                 C94 94, 80 97, 68 96
                 C52 98, 36 95, 22 97
                 C10 95, 4 88, 3 76
                 C1 60, 4 44, 2 30
                 C1 18, 0 10, 2 6 Z"
              fill="none"
              stroke="#FFFDF8"
              strokeWidth={3.2}
            />
          </Svg>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    marginHorizontal: 14,
    marginTop: 8,
    marginBottom: 8,
  },
  shadow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    backgroundColor: "rgba(0,0,0,0.12)",
    transform: [{ translateY: 6 }, { translateX: 3 }, { scale: 0.985 }],
  },
  sticker: {
    flex: 1,
    borderRadius: 26,
    borderWidth: 10,
    borderColor: "#FFFDF8",
    backgroundColor: "#FFFDF8",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  mapClip: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  edgeOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
});
