import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COURSE_KIND_LABEL } from "@/brand";
import { AcBackLink } from "@/components/ac/AcBackLink";
import { AcPanel } from "@/components/ac/AcPanel";
import { AcPatternBg } from "@/components/ac/AcPatternBg";
import { PrimaryButton } from "@/components/PrimaryButton";
import { buildStoryFromFiles } from "@/core/story";
import type { CourseKind, PhotoInput } from "@/core/types";
import { isOsHealthAvailable, osHealthLabel } from "@/health";
import { useStoryStore } from "@/store/storyStore";
import { fonts, radii, spacing } from "@/theme/tokens";

async function readTextFromUri(uri: string): Promise<string> {
  if (Platform.OS === "web" && uri.startsWith("blob:")) {
    const res = await fetch(uri);
    return res.text();
  }
  const FileSystem = await import("expo-file-system/legacy");
  return FileSystem.readAsStringAsync(uri);
}

export default function ImportScreen() {
  const router = useRouter();
  const setStory = useStoryStore((s) => s.setStory);
  const [kind, setKind] = useState<CourseKind>("hiking");
  const [gpxName, setGpxName] = useState<string | null>(null);
  const [gpxText, setGpxText] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PhotoInput[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const showOsHealth = isOsHealthAvailable();

  const pickGpx = async () => {
    setError(null);
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/gpx+xml", "text/xml", "application/xml", "*/*"],
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    try {
      const text = await readTextFromUri(asset.uri);
      if (!text.includes("<gpx") && !text.includes("<GPX")) {
        throw new Error("GPX 형식이 아닙니다.");
      }
      setGpxText(text);
      setGpxName(asset.name ?? "route.gpx");
    } catch (e) {
      setError(e instanceof Error ? e.message : "GPX를 읽지 못했습니다.");
    }
  };

  const pickPhotos = async () => {
    setError(null);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.85,
      exif: true,
    });
    if (result.canceled) return;
    const next: PhotoInput[] = result.assets.map((asset, index) => {
      const exifTime = asset.exif?.DateTimeOriginal as string | undefined;
      let takenAt: number | undefined;
      if (exifTime && /^\d{4}:\d{2}:\d{2}/.test(exifTime)) {
        const normalized = exifTime.replace(
          /^(\d{4}):(\d{2}):(\d{2})/,
          "$1-$2-$3",
        );
        const ms = Date.parse(normalized);
        takenAt = Number.isFinite(ms) ? ms : undefined;
      }
      return {
        id: `photo-${Date.now()}-${index}`,
        uri: asset.uri,
        name: asset.fileName ?? `photo-${index + 1}.jpg`,
        takenAt,
      };
    });
    setPhotos(next);
  };

  const loadSample = async () => {
    setError(null);
    setBusy(true);
    try {
      const sample = await import("@/samples/sampleStory");
      setGpxText(sample.SAMPLE_GPX);
      setGpxName("sample-trail.gpx");
      setPhotos(sample.SAMPLE_PHOTOS);
    } catch (e) {
      setError(e instanceof Error ? e.message : "샘플을 불러오지 못했습니다.");
    } finally {
      setBusy(false);
    }
  };

  const build = async () => {
    if (!gpxText) {
      setError("먼저 GPX를 선택하세요.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const story = await buildStoryFromFiles({ gpxText, photos, kind });
      setStory(story);
      router.push("/preview");
    } catch (e) {
      setError(e instanceof Error ? e.message : "코스를 만들지 못했습니다.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <AcPatternBg variant="cream" />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <AcBackLink onPress={() => router.back()} />
          <Text style={styles.title}>코스 등록하기</Text>
          <Text style={styles.copy}>
            Strava·GPX·사진으로 코스를 등록하면 살펴보고 공유할 수 있어요.
          </Text>

          <AcPanel label="연동" accent="#88C057">
            <PrimaryButton
              label="Strava에서 가져오기"
              onPress={() =>
                router.push({
                  pathname: "/import-health",
                  params: { provider: "strava" },
                })
              }
            />
            {showOsHealth ? (
              <PrimaryButton
                label={`${osHealthLabel()}에서 가져오기`}
                onPress={() =>
                  router.push({
                    pathname: "/import-health",
                    params: { provider: "os_health" },
                  })
                }
                variant="ghost"
              />
            ) : (
              <Text style={styles.hint}>
                애플 건강 / Health Connect는 앱에서 쓸 수 있어요. 웹에서는
                Strava 또는 GPX를 이용해 주세요.
              </Text>
            )}
          </AcPanel>

          <AcPanel label="종류" accent="#5EC4D6">
            <View style={styles.kindRow}>
              {(["hiking", "drive"] as const).map((value) => {
                const active = kind === value;
                return (
                  <Pressable
                    key={value}
                    onPress={() => setKind(value)}
                    style={[styles.kindChip, active && styles.kindChipActive]}
                    // @ts-expect-error web className
                    className="mh-cute-btn"
                  >
                    <Text
                      style={[
                        styles.kindChipLabel,
                        active && styles.kindChipLabelActive,
                      ]}
                    >
                      {COURSE_KIND_LABEL[value]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </AcPanel>

          <AcPanel label="GPX" accent="#F4A261">
            <Text style={styles.panelValue}>{gpxName ?? "선택되지 않음"}</Text>
            <PrimaryButton label="GPX 선택" onPress={pickGpx} variant="ghost" />
          </AcPanel>

          <AcPanel label="사진" accent="#E57373">
            <Text style={styles.panelValue}>
              {photos.length > 0 ? `${photos.length}장` : "선택되지 않음"}
            </Text>
            <PrimaryButton
              label="사진 선택"
              onPress={pickPhotos}
              variant="ghost"
            />
          </AcPanel>

          <PrimaryButton
            label="샘플로 시작"
            onPress={loadSample}
            variant="ghost"
          />
          <PrimaryButton
            label="살펴보기"
            onPress={() => router.push("/browse")}
            variant="ghost"
          />
          <PrimaryButton
            label={busy ? "등록 중…" : "등록하고 공유하기"}
            onPress={build}
            disabled={busy || !gpxText}
            size="lg"
          />
          {busy ? <ActivityIndicator color="#E8C56A" /> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0B1C2C" },
  safe: { flex: 1, zIndex: 1 },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontFamily: fonts.logo,
    fontSize: 36,
    color: "#FFFFFF",
    letterSpacing: 0.8,
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 8,
  },
  copy: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: "rgba(244,247,250,0.82)",
    marginBottom: spacing.sm,
  },
  panelValue: {
    fontFamily: fonts.bodyBold,
    color: "#F4F7FA",
    fontSize: 15,
  },
  hint: {
    fontFamily: fonts.body,
    color: "rgba(170,190,205,0.9)",
    fontSize: 13,
    lineHeight: 20,
  },
  kindRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  kindChip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.2)",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  kindChipActive: {
    backgroundColor: "rgba(232,197,106,0.28)",
    borderColor: "rgba(232,197,106,0.7)",
  },
  kindChipLabel: {
    fontFamily: fonts.bodyBold,
    color: "rgba(244,247,250,0.8)",
    fontSize: 14,
  },
  kindChipLabelActive: {
    color: "#FFF4D0",
  },
  error: {
    fontFamily: fonts.body,
    color: "#E57373",
    fontSize: 14,
  },
});
