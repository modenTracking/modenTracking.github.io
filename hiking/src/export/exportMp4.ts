import { Platform } from "react-native";
import type { Story } from "@/core/types";
import { createCaptureMap, settleMap } from "./mapCapture";
import {
  compositeReliveFrame,
  mapProgressForTimeline,
  preloadPhotoImages,
} from "./renderStory";
import {
  EXPORT_DURATION_SEC,
  EXPORT_FPS,
  EXPORT_HEIGHT,
  EXPORT_WIDTH,
} from "./reliveStyle";

export type ExportResult = {
  blob: Blob;
  fileName: string;
  mimeType: string;
};

const AVC_CANDIDATES = [
  "avc1.640028",
  "avc1.64001f",
  "avc1.4d0028",
  "avc1.4d001f",
  "avc1.42E01E",
] as const;

/** High bitrate — hardware AVC on a strong GPU eats this easily. */
const BITRATE = 14_000_000;

async function pickAvcCodec(): Promise<{
  codec: string;
  hardwareAcceleration: "prefer-hardware" | "no-preference" | "prefer-software";
} | null> {
  if (typeof VideoEncoder === "undefined" || !VideoEncoder.isConfigSupported) {
    return null;
  }
  for (const codec of AVC_CANDIDATES) {
    for (const hardwareAcceleration of [
      "prefer-hardware",
      "no-preference",
      "prefer-software",
    ] as const) {
      try {
        const check = await VideoEncoder.isConfigSupported({
          codec,
          width: EXPORT_WIDTH,
          height: EXPORT_HEIGHT,
          bitrate: BITRATE,
          framerate: EXPORT_FPS,
          hardwareAcceleration,
        });
        if (check.supported) return { codec, hardwareAcceleration };
      } catch {
        // next
      }
    }
  }
  return null;
}

function waitForEncoderQueue(encoder: VideoEncoder, maxSize: number) {
  if (encoder.encodeQueueSize <= maxSize) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (encoder.state === "closed") {
        reject(new Error("인코더가 중간에 닫혔습니다. 다시 시도해 주세요."));
        return;
      }
      if (encoder.encodeQueueSize <= maxSize) {
        resolve();
        return;
      }
      if (Date.now() - started > 30_000) {
        reject(new Error("인코더 대기 시간이 너무 깁니다."));
        return;
      }
      setTimeout(tick, 8);
    };
    tick();
  });
}

function safeName(story: Story) {
  return story.name.replace(/[^\w\-]+/g, "_").slice(0, 40) || "moden-hiking";
}

async function exportReliveMp4(
  story: Story,
  avc: Awaited<ReturnType<typeof pickAvcCodec>>,
  onProgress?: (t: number) => void,
): Promise<ExportResult> {
  const canvas = document.createElement("canvas");
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
  if (!ctx) throw new Error("2D 컨텍스트를 만들 수 없습니다.");

  const photos = await preloadPhotoImages(story);
  onProgress?.(0.01);

  const capture = await createCaptureMap(story);
  try {
    await capture.warm();
    onProgress?.(0.04);

    const totalFrames = EXPORT_DURATION_SEC * EXPORT_FPS;

    if (avc && typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined") {
      const { Muxer, ArrayBufferTarget } = await import("mp4-muxer");
      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: { codec: "avc", width: EXPORT_WIDTH, height: EXPORT_HEIGHT },
        fastStart: "in-memory",
      });

      let encoderError: Error | null = null;
      const encoder = new VideoEncoder({
        output: (chunk, meta) => {
          try {
            muxer.addVideoChunk(chunk, meta);
          } catch (e) {
            encoderError =
              e instanceof Error ? e : new Error("muxer addVideoChunk failed");
          }
        },
        error: (e) => {
          encoderError = e instanceof Error ? e : new Error(String(e));
        },
      });

      encoder.configure({
        codec: avc.codec,
        width: EXPORT_WIDTH,
        height: EXPORT_HEIGHT,
        bitrate: BITRATE,
        framerate: EXPORT_FPS,
        latencyMode: "quality",
        hardwareAcceleration: avc.hardwareAcceleration,
      });

      try {
        for (let i = 0; i < totalFrames; i++) {
          if (encoderError) throw encoderError;
          // Keep GPU encoder fed — allow a deeper queue on strong cards.
          await waitForEncoderQueue(encoder, 16);

          const t = totalFrames <= 1 ? 0 : i / (totalFrames - 1);
          const mapT = mapProgressForTimeline(t);
          capture.setProgress(mapT);
          // Paint every frame; deeper tile settle every ~250ms.
          await settleMap(capture.map, i % 8 === 0);

          const labels = capture.projectLabels(mapT);
          try {
            compositeReliveFrame(ctx, story, t, photos, capture.canvas(), labels);
          } catch {
            compositeReliveFrame(ctx, story, t, photos, null, labels);
          }

          const frame = new VideoFrame(canvas, {
            timestamp: Math.round((i * 1_000_000) / EXPORT_FPS),
            duration: Math.round(1_000_000 / EXPORT_FPS),
          });
          try {
            encoder.encode(frame, { keyFrame: i % EXPORT_FPS === 0 });
          } finally {
            frame.close();
          }

          onProgress?.(0.04 + t * 0.95);
          if (i % 20 === 0) await new Promise((r) => setTimeout(r, 0));
        }

        if (encoderError) throw encoderError;
        await encoder.flush();
        if (encoderError) throw encoderError;
        muxer.finalize();
      } finally {
        if (encoder.state !== "closed") {
          try {
            encoder.close();
          } catch {
            // ignore
          }
        }
      }

      return {
        blob: new Blob([target.buffer], { type: "video/mp4" }),
        fileName: `${safeName(story)}.mp4`,
        mimeType: "video/mp4",
      };
    }

    // MediaRecorder fallback
    if (typeof MediaRecorder === "undefined") {
      throw new Error("이 브라우저는 영상 저장을 지원하지 않습니다.");
    }
    const stream = canvas.captureStream(EXPORT_FPS);
    const mimeType = MediaRecorder.isTypeSupported("video/mp4")
      ? "video/mp4"
      : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: BITRATE,
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    const stopped = new Promise<void>((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = () => reject(new Error("MediaRecorder 오류"));
    });
    recorder.start(250);

    // MediaRecorder needs wall-clock pacing; keep delays but minimize map waits.
    const frameMs = 1000 / EXPORT_FPS;
    const started = performance.now();
    for (let i = 0; i < totalFrames; i++) {
      const t = totalFrames <= 1 ? 0 : i / (totalFrames - 1);
      const mapT = mapProgressForTimeline(t);
      capture.setProgress(mapT);
      await settleMap(capture.map, i % 12 === 0);
      const labels = capture.projectLabels(mapT);
      try {
        compositeReliveFrame(ctx, story, t, photos, capture.canvas(), labels);
      } catch {
        compositeReliveFrame(ctx, story, t, photos, null, labels);
      }
      onProgress?.(0.04 + t * 0.95);
      const delay = started + (i + 1) * frameMs - performance.now();
      await new Promise((r) => setTimeout(r, Math.max(0, delay)));
    }
    recorder.stop();
    stream.getTracks().forEach((tr) => tr.stop());
    await stopped;

    const blob = new Blob(chunks, { type: recorder.mimeType || mimeType });
    const ext = blob.type.includes("mp4") ? "mp4" : "webm";
    return {
      blob,
      fileName: `${safeName(story)}.${ext}`,
      mimeType: blob.type || mimeType,
    };
  } finally {
    capture.destroy();
  }
}

/**
 * Relive-style vertical story: satellite 3D map flythrough + HUD.
 */
export async function exportStoryMp4(
  story: Story,
  onProgress?: (t: number) => void,
): Promise<ExportResult> {
  if (Platform.OS !== "web") {
    throw new Error("네이티브에서는 웹 내보내기 브리지를 사용하세요.");
  }
  if (typeof document === "undefined") {
    throw new Error("Canvas를 사용할 수 없습니다.");
  }

  return exportReliveMp4(story, await pickAvcCodec(), onProgress);
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
