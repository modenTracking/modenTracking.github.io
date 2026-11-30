import { useRouter } from "expo-router";
import {
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AcornHero } from "@/components/AcornHero";
import {
  IconFacebook,
  IconInstagram,
  IconTwitter,
} from "@/components/ac/SnsIcons";
import { useStoryStore } from "@/store/storyStore";

/**
 * Landing = photo as UI.
 * No floating calendar overlay (removed).
 * SNS icons redrawn like the photo strip, raised to that spot.
 * Map sticker hit → browse.
 */
export default function LandingScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const story = useStoryStore((s) => s.story);
  const goShare = () => router.push(story ? "/preview" : "/browse");

  return (
    <View style={[styles.root, { height }]}>
      <AcornHero />

      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        {/* Photo-style solid white SNS — same place as collage strip */}
        <View style={styles.sns} pointerEvents="box-none">
          <Pressable
            accessibilityLabel="X로 공유"
            onPress={goShare}
            style={({ pressed }) => [styles.snsHit, pressed && styles.pressed]}
          >
            <IconTwitter size={26} />
          </Pressable>
          <Pressable
            accessibilityLabel="페이스북으로 공유"
            onPress={goShare}
            style={({ pressed }) => [styles.snsHit, pressed && styles.pressed]}
          >
            <IconFacebook size={26} />
          </Pressable>
          <Pressable
            accessibilityLabel="인스타로 공유"
            onPress={goShare}
            style={({ pressed }) => [styles.snsHit, pressed && styles.pressed]}
          >
            <IconInstagram size={26} />
          </Pressable>
        </View>

        {/* Map sticker → tracking list */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="트래킹 리스트 살펴보기"
          onPress={() => router.push("/browse")}
          style={({ pressed }) => [
            styles.mapStickerHit,
            pressed && styles.mapPressed,
          ]}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="코스 등록하기"
          onPress={() => router.push("/import")}
          style={styles.journeyHit}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#2A2A2A",
    overflow: "hidden",
  },
  safe: {
    flex: 1,
    zIndex: 1,
  },
  sns: {
    position: "absolute",
    // Align with photo SNS strip (on jeans / above torn edge)
    right: "8%",
    bottom: "22%",
    zIndex: 3,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  snsHit: {
    padding: 4,
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as object) : null),
  },
  pressed: {
    opacity: 0.75,
  },
  mapStickerHit: {
    position: "absolute",
    left: "28%",
    top: "32%",
    width: "44%",
    height: "28%",
    zIndex: 2,
    borderRadius: 24,
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as object) : null),
  },
  mapPressed: {
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  journeyHit: {
    position: "absolute",
    left: "8%",
    top: "18%",
    width: "50%",
    height: "10%",
    zIndex: 2,
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as object) : null),
  },
});
