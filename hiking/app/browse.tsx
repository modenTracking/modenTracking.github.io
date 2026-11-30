import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COURSE_KIND_LABEL } from "@/brand";
import { AcBackLink } from "@/components/ac/AcBackLink";
import { RealStickerMapThumb } from "@/components/ac/RealStickerMapThumb";
import { buildStoryFromFiles } from "@/core/story";
import type { CourseKind } from "@/core/types";
import { SAMPLE_COURSES, type SampleCourse } from "@/samples/courses";
import { useStoryStore } from "@/store/storyStore";
import { fonts, spacing } from "@/theme/tokens";

export default function BrowseScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const setStory = useStoryStore((s) => s.setStory);
  const [kind, setKind] = useState<CourseKind | "all">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cols = width >= 900 ? 3 : width >= 560 ? 2 : 1;
  const thumb = cols === 1 ? Math.min(width - 56, 280) : 180;

  const filtered = useMemo(
    () =>
      kind === "all"
        ? SAMPLE_COURSES
        : SAMPLE_COURSES.filter((c) => c.kind === kind),
    [kind],
  );

  const openCourse = async (course: SampleCourse) => {
    setError(null);
    setBusyId(course.id);
    try {
      const story = await buildStoryFromFiles({
        gpxText: course.gpxText,
        photos: course.photos,
        kind: course.kind,
        name: course.title,
        id: course.id,
      });
      setStory(story);
      router.push("/preview");
    } catch (e) {
      setError(e instanceof Error ? e.message : "코스를 열지 못했습니다.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <AcBackLink onPress={() => router.back()} />
          <Text style={styles.title}>살펴보기</Text>

          <View style={styles.tabs}>
            {(
              [
                ["all", "전체"],
                ["hiking", COURSE_KIND_LABEL.hiking],
                ["drive", COURSE_KIND_LABEL.drive],
              ] as const
            ).map(([value, label]) => {
              const active = kind === value;
              return (
                <Pressable
                  key={value}
                  onPress={() => setKind(value)}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <Text
                    style={[styles.tabLabel, active && styles.tabLabelActive]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.grid}>
            {filtered.map((course) => (
              <Pressable
                key={course.id}
                onPress={() => openCourse(course)}
                disabled={busyId !== null}
                style={({ pressed }) => [
                  styles.item,
                  cols > 1 && { width: `${100 / cols - 1.5}%` as unknown as number },
                  pressed && styles.itemPressed,
                ]}
              >
                <View style={styles.mapFrame}>
                  <RealStickerMapThumb
                    seed={course.id}
                    gpxText={course.gpxText}
                    size={thumb}
                  />
                  {busyId === course.id ? (
                    <View style={styles.busy}>
                      <ActivityIndicator color="#1A2430" />
                    </View>
                  ) : null}
                </View>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {course.title}
                </Text>
              </Pressable>
            ))}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF" },
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
    backgroundColor: "#FFFFFF",
  },
  title: {
    fontFamily: fonts.logo,
    fontSize: 42,
    color: "#1A2430",
    letterSpacing: 0.5,
  },
  tabs: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: "#1A2430",
  },
  tabLabel: {
    fontFamily: fonts.logo,
    color: "rgba(26,36,48,0.4)",
    fontSize: 16,
  },
  tabLabelActive: {
    color: "#1A2430",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 18,
    justifyContent: "center",
    marginTop: 8,
  },
  item: {
    alignItems: "center",
    gap: 8,
    minWidth: 160,
  },
  itemPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  mapFrame: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  busy: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.18)",
    borderRadius: 28,
  },
  cardTitle: {
    fontFamily: fonts.logo,
    fontSize: 16,
    color: "#1A2430",
    textAlign: "center",
    maxWidth: 200,
  },
  error: {
    fontFamily: fonts.body,
    color: "#E57373",
    fontSize: 14,
  },
});
