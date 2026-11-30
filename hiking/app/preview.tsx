import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { BRAND, SNS_TARGETS, type SnsTargetId } from "@/brand";
import {
  AnimDownload,
  AnimPlay,
  AnimShare,
} from "@/components/ac/AnimatedLineIcons";
import { StickerMapFrame } from "@/components/ac/StickerMapFrame";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ShareTips } from "@/components/ShareTips";
import { StoryMap } from "@/map/StoryMap";
import { downloadBlob, exportStoryMp4 } from "@/export/exportMp4";
import { buildNativeExportHtml } from "@/export/nativeExportHtml";
import { usePlayback } from "@/hooks/usePlayback";
import { useStoryStore } from "@/store/storyStore";
import { colors, fonts, radii, spacing } from "@/theme/tokens";

type ExportReady = {
  blob?: Blob;
  fileName: string;
  path?: string;
};

export default function PreviewScreen() {
  const router = useRouter();
  const story = useStoryStore((s) => s.story);
  // Coarse progress for scrubber UI — map camera uses direct store subscribe.
  const progress = useStoryStore((s) => Math.round(s.progress * 40) / 40);
  const playing = useStoryStore((s) => s.playing);
  const setPlaying = useStoryStore((s) => s.setPlaying);
  const setProgress = useStoryStore((s) => s.setProgress);
  const exportProgress = useStoryStore((s) => s.exportProgress);
  const setExportProgress = useStoryStore((s) => s.setExportProgress);
  const [exportError, setExportError] = useState<string | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [nativeHtml, setNativeHtml] = useState<string | null>(null);
  const [readyExport, setReadyExport] = useState<ExportReady | null>(null);
  const exportRef = useRef<WebView>(null);

  usePlayback();

  if (!story) {
    return (
      <View style={styles.root}>
        <SafeAreaView style={styles.safeEmpty}>
          <Text style={styles.missing}>아직 등록된 코스가 없어요.</Text>
          <Text style={styles.missingCopy}>
            코스를 등록하거나 살펴보기에서 골라 MP4를 만들 수 있어요.
          </Text>
          <PrimaryButton
            label="코스 등록하기"
            onPress={() => router.replace("/import")}
          />
          <PrimaryButton
            label="살펴보기"
            onPress={() => router.replace("/browse")}
            variant="ghost"
          />
        </SafeAreaView>
      </View>
    );
  }

  const onExport = async () => {
    setExportError(null);
    setShareNote(null);
    setReadyExport(null);
    setExportProgress(0);
    try {
      if (Platform.OS === "web") {
        const result = await exportStoryMp4(story, setExportProgress);
        downloadBlob(result.blob, result.fileName);
        setReadyExport({ blob: result.blob, fileName: result.fileName });
        setExportProgress(null);
        setShareNote("MP4가 준비됐어요. SNS로 공유해 보세요!");
        return;
      }
      setNativeHtml(buildNativeExportHtml(story));
    } catch (e) {
      setExportProgress(null);
      setExportError(e instanceof Error ? e.message : "내보내기 실패");
    }
  };

  const shareToSns = async (id: SnsTargetId) => {
    const target = SNS_TARGETS.find((t) => t.id === id);
    if (!target) return;
    if (!readyExport) {
      setShareNote("먼저 MP4를 만들어 주세요.");
      return;
    }

    const caption = `${story.name} · ${BRAND.name}`;

    try {
      if (Platform.OS === "web" && readyExport.blob) {
        const file = new File([readyExport.blob], readyExport.fileName, {
          type: "video/mp4",
        });
        const nav = navigator as Navigator & {
          canShare?: (data?: ShareData) => boolean;
        };

        // Prefer OS share sheet with the MP4 file (user can pick X / FB / IG).
        if (typeof nav.share === "function" && nav.canShare?.({ files: [file] })) {
          await nav.share({
            files: [file],
            title: story.name,
            text: caption,
          });
          setShareNote(`${target.label}로 보낼 파일을 공유 시트에 올렸어요.`);
          return;
        }

        // Fallback: download MP4, then open the SNS compose / upload page.
        downloadBlob(readyExport.blob, readyExport.fileName);
        if (id === "twitter") {
          const u = new URL(target.webUrl);
          u.searchParams.set("text", caption);
          window.open(u.toString(), "_blank", "noopener,noreferrer");
        } else if (id === "facebook") {
          window.open(
            "https://www.facebook.com/",
            "_blank",
            "noopener,noreferrer",
          );
        } else {
          window.open(target.webUrl, "_blank", "noopener,noreferrer");
        }
        setShareNote(
          `${readyExport.fileName}을 저장했어요. ${target.label}에 올려 주세요.`,
        );
        return;
      }

      if (readyExport.path && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(readyExport.path, {
          mimeType: "video/mp4",
          dialogTitle: `${target.label}로 공유`,
        });
        setShareNote(`${target.label} 공유 시트를 열었어요.`);
        return;
      }

      setShareNote("공유할 파일을 준비하지 못했어요.");
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      setExportError(e instanceof Error ? e.message : "공유 실패");
    }
  };

  const onNativeMessage = async (raw: string) => {
    try {
      const msg = JSON.parse(raw) as {
        type: string;
        t?: number;
        base64?: string;
        fileName?: string;
        message?: string;
      };
      if (msg.type === "progress" && typeof msg.t === "number") {
        setExportProgress(msg.t);
      }
      if (msg.type === "error") {
        setNativeHtml(null);
        setExportProgress(null);
        setExportError(msg.message ?? "내보내기 실패");
      }
      if (msg.type === "done" && msg.base64) {
        const fileName = msg.fileName ?? `${BRAND.fileSlug}.mp4`;
        const path = `${FileSystem.cacheDirectory}${fileName}`;
        await FileSystem.writeAsStringAsync(path, msg.base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        setNativeHtml(null);
        setExportProgress(null);
        setReadyExport({ fileName, path });
        setShareNote("영상이 준비됐어요. SNS를 골라 올려 보세요!");
      }
    } catch (e) {
      setNativeHtml(null);
      setExportProgress(null);
      setExportError(e instanceof Error ? e.message : "내보내기 실패");
    }
  };

  const playLabel = playing
    ? "일시정지"
    : progress >= 1
      ? "다시 보기"
      : "미리보기";

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.pill}>
            <Text style={styles.pillText}>뒤로</Text>
          </Pressable>
          <View style={styles.titlePill}>
            <Text style={styles.title} numberOfLines={1}>
              {story.name}
            </Text>
          </View>
        </View>

        <View style={styles.mapStage} pointerEvents="box-none">
          <StickerMapFrame>
            <StoryMap story={story} progress={progress} />
          </StickerMapFrame>
        </View>

        <View style={styles.dock}>
          <View style={styles.nameTag}>
            <Text style={styles.nameTagText}>MP4 · 미리보기</Text>
          </View>

          <View style={styles.statsRow}>
            <Text style={styles.stat}>
              {story.stats.distanceKm.toFixed(2)} km
            </Text>
            <Text style={styles.statMuted}>
              ↑ {Math.round(story.stats.elevGainM)} m · 사진{" "}
              {story.stats.photoCount}장
            </Text>
          </View>

          <View style={styles.scrubberTrack}>
            <View
              style={[styles.scrubberFill, { width: `${progress * 100}%` }]}
            />
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => {
                if (progress >= 1) setProgress(0);
                setPlaying(!playing);
              }}
              style={({ pressed }) => [
                styles.playBtn,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.playIcon}>
                <AnimPlay size={22} dark />
              </View>
              <Text style={styles.playLabel}>{playLabel}</Text>
            </Pressable>

            <Pressable
              onPress={onExport}
              disabled={exportProgress !== null}
              style={({ pressed }) => [
                styles.exportBtn,
                pressed && styles.pressed,
                exportProgress !== null && styles.disabled,
              ]}
            >
              <View style={styles.exportIcon}>
                {exportProgress !== null ? (
                  <AnimDownload size={20} dark />
                ) : (
                  <AnimShare size={20} dark />
                )}
              </View>
              <Text style={styles.exportLabel}>
                {exportProgress !== null
                  ? exportProgress < 0.05
                    ? "MP4 준비…"
                    : `MP4 ${Math.round(exportProgress * 100)}%`
                  : "MP4 만들기"}
              </Text>
            </Pressable>
          </View>

          <ShareTips ready={!!readyExport} onShareTarget={shareToSns} />
          {shareNote ? <Text style={styles.note}>{shareNote}</Text> : null}
          {exportError ? <Text style={styles.error}>{exportError}</Text> : null}
        </View>
      </SafeAreaView>

      {nativeHtml ? (
        <View style={styles.hiddenExport}>
          <WebView
            ref={exportRef}
            source={{ html: nativeHtml }}
            onMessage={(e) => onNativeMessage(e.nativeEvent.data)}
            originWhitelist={["*"]}
            style={styles.hiddenWeb}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF" },
  safeEmpty: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  missing: {
    fontFamily: fonts.logo,
    color: "#1A2430",
    fontSize: 32,
  },
  missingCopy: {
    fontFamily: fonts.body,
    color: "rgba(40, 50, 60, 0.72)",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  overlay: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: 8,
  },
  mapStage: {
    flex: 1,
    minHeight: 220,
  },
  pill: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.12)",
  },
  pillText: {
    fontFamily: fonts.logo,
    color: "#1A2430",
    fontSize: 14,
  },
  titlePill: {
    alignSelf: "flex-start",
    maxWidth: "92%",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.12)",
  },
  title: {
    fontFamily: fonts.logo,
    fontSize: 16,
    color: "#1A2430",
  },
  dock: {
    margin: spacing.md,
    padding: spacing.md,
    paddingTop: spacing.lg,
    borderRadius: radii.xl,
    backgroundColor: "#FFFFFF",
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.1)",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
    position: "relative",
  },
  nameTag: {
    position: "absolute",
    top: -12,
    left: 20,
    backgroundColor: "#88C057",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  nameTagText: {
    fontFamily: fonts.logo,
    fontSize: 13,
    color: "#1A2E18",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: spacing.sm,
    marginTop: 4,
  },
  stat: {
    fontFamily: fonts.logo,
    color: "#2F6B1F",
    fontSize: 24,
  },
  statMuted: {
    fontFamily: fonts.body,
    color: "rgba(40, 50, 40, 0.7)",
    fontSize: 13,
  },
  scrubberTrack: {
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: "rgba(0,0,0,0.08)",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },
  scrubberFill: {
    height: "100%",
    backgroundColor: "#88C057",
    borderRadius: radii.pill,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  playBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F3F5F7",
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.1)",
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  exportBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#E8C56A",
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: "rgba(180,140,40,0.35)",
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  playIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(94,196,214,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  exportIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  playLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: "#1A2430",
    flexShrink: 1,
  },
  exportLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: "#1A2430",
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ translateY: 1 }],
  },
  disabled: {
    opacity: 0.55,
  },
  note: {
    fontFamily: fonts.body,
    color: "rgba(40,50,60,0.7)",
    fontSize: 13,
    lineHeight: 18,
  },
  error: {
    fontFamily: fonts.body,
    color: colors.danger,
    fontSize: 13,
  },
  hiddenExport: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0.01,
    left: 0,
    top: 0,
  },
  hiddenWeb: { width: 1, height: 1 },
});
