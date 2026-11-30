import { interpolateAlongTrack } from "@/core/geo";
import type { Story } from "@/core/types";
import { INTRO_END, OUTRO_START, RELIVE } from "./reliveStyle";

export {
  EXPORT_DURATION_SEC,
  EXPORT_FPS,
  EXPORT_HEIGHT,
  EXPORT_WIDTH,
} from "./reliveStyle";

export type DistLabel = {
  x: number;
  y: number;
  label: string;
  live?: boolean;
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

async function loadImage(uri: string): Promise<HTMLImageElement | null> {
  if (typeof Image === "undefined") return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = uri;
  });
}

function drawLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#88C057";
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.bezierCurveTo(-14, 4, -8, -16, 2, -18);
  ctx.bezierCurveTo(14, -8, 12, 8, 0, 18);
  ctx.fill();
  ctx.strokeStyle = "#3E2C22";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(4, 0, 6, -10);
  ctx.strokeStyle = "#FFF9E8";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawNameTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fill = "#C48A5A",
) {
  ctx.font = "700 22px DM Sans, sans-serif";
  const tw = ctx.measureText(text).width;
  roundRect(ctx, x, y, tw + 36, 40, 999);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "#FFFDF5";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#FFF9E8";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 18, y + 21);
  ctx.textBaseline = "alphabetic";
}

/** Opening — meadow + dialogue card (Timmy/Tommy vibe). */
function drawIntro(ctx: CanvasRenderingContext2D, story: Story, alpha: number) {
  const { width, height } = ctx.canvas;
  ctx.save();
  ctx.globalAlpha = alpha;

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#8ED0F5");
  sky.addColorStop(0.42, "#B8E068");
  sky.addColorStop(1, "#88C057");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // soft clouds
  ctx.fillStyle = "rgba(255,253,245,0.85)";
  roundRect(ctx, 80, 120, 220, 70, 999);
  ctx.fill();
  roundRect(ctx, 700, 160, 280, 80, 999);
  ctx.fill();

  // dialogue panel
  const panelW = width - 120;
  const panelH = 480;
  const px = 60;
  const py = height * 0.32;
  roundRect(ctx, px, py, panelW, panelH, 48);
  ctx.fillStyle = "#FFFDF5";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 10;
  ctx.stroke();

  drawNameTag(ctx, "모던", px + 36, py - 22);
  drawLeaf(ctx, px + panelW - 70, py + 70, 2.2);

  ctx.fillStyle = "#88C057";
  ctx.font = "800 36px 'M PLUS Rounded 1c', sans-serif";
  ctx.fillText("모두함께걸어요", px + 48, py + 100);

  ctx.fillStyle = RELIVE.hudText;
  ctx.font = "800 40px 'M PLUS Rounded 1c', sans-serif";
  ctx.fillText(story.name, px + 48, py + 160);

  ctx.fillStyle = RELIVE.hudMuted;
  ctx.font = "600 26px DM Sans, sans-serif";
  ctx.fillText("섬 산책을 시작할까요?", px + 48, py + 220);

  // mint footer strip
  roundRect(ctx, px + 8, py + panelH - 120, panelW - 16, 100, 36);
  ctx.fillStyle = "rgba(200,235,216,0.9)";
  ctx.fill();
  ctx.fillStyle = "#3E2C22";
  ctx.font = "700 30px DM Sans, sans-serif";
  ctx.fillText(
    `${story.stats.distanceKm.toFixed(2)} km  ·  ↑ ${Math.round(story.stats.elevGainM)} m`,
    px + 48,
    py + panelH - 58,
  );

  ctx.restore();
}

/** Ending — quest clear stamp. */
function drawOutro(ctx: CanvasRenderingContext2D, story: Story, alpha: number) {
  const { width, height } = ctx.canvas;
  ctx.save();
  ctx.fillStyle = `rgba(184,224,104,${0.55 * alpha})`;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = alpha;

  const panelW = width - 100;
  const panelH = 620;
  const px = 50;
  const py = height * 0.22;
  roundRect(ctx, px, py, panelW, panelH, 48);
  ctx.fillStyle = "#FFFDF5";
  ctx.fill();
  ctx.strokeStyle = "#FFFDF5";
  ctx.lineWidth = 10;
  ctx.stroke();

  drawNameTag(ctx, "완료!", px + 36, py - 22, "#88C057");

  // stamp circle
  ctx.beginPath();
  ctx.arc(px + panelW - 110, py + 110, 70, 0, Math.PI * 2);
  ctx.fillStyle = "#FFE08A";
  ctx.fill();
  ctx.strokeStyle = "#3E2C22";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#3E2C22";
  ctx.font = "700 28px DM Sans, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CLEAR", px + panelW - 110, py + 118);
  ctx.textAlign = "left";

  ctx.fillStyle = RELIVE.hudText;
  ctx.font = "700 48px DM Sans, sans-serif";
  ctx.fillText(story.name, px + 48, py + 150);

  ctx.fillStyle = RELIVE.hudMuted;
  ctx.font = "600 32px DM Sans, sans-serif";
  ctx.fillText(`${story.stats.distanceKm.toFixed(2)} km`, px + 48, py + 240);
  ctx.fillText(`↑ ${Math.round(story.stats.elevGainM)} m`, px + 48, py + 300);
  ctx.fillText(`사진 ${story.stats.photoCount}장`, px + 48, py + 360);

  ctx.fillStyle = "#88C057";
  ctx.font = "800 34px 'M PLUS Rounded 1c', sans-serif";
  ctx.fillText("모두의 하이킹", px + 48, py + 460);
  ctx.fillStyle = RELIVE.hudMuted;
  ctx.font = "500 24px 'M PLUS Rounded 1c', sans-serif";
  ctx.fillText("모두함께걸어요", px + 48, py + 510);

  ctx.restore();
}

function drawDistanceLabels(ctx: CanvasRenderingContext2D, labels: DistLabel[]) {
  for (const item of labels) {
    if (
      item.x < 40 ||
      item.y < 40 ||
      item.x > ctx.canvas.width - 40 ||
      item.y > ctx.canvas.height - 40
    ) {
      continue;
    }
    ctx.font = item.live
      ? "700 28px DM Sans, sans-serif"
      : "700 22px DM Sans, sans-serif";
    const padX = item.live ? 18 : 14;
    const tw = ctx.measureText(item.label).width;
    const bw = tw + padX * 2;
    const bh = item.live ? 48 : 40;
    const x = item.x - bw / 2;
    const y = item.live ? item.y : item.y - bh - 12;

    roundRect(ctx, x, y, bw, bh, 999);
    ctx.fillStyle = item.live ? "#88C057" : "#FFFDF5";
    ctx.fill();
    ctx.strokeStyle = item.live ? "#6FA345" : "rgba(136,192,87,0.55)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = item.live ? "#FFF9E8" : RELIVE.hudText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.label, item.x, y + bh / 2 + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}

function drawHud(
  ctx: CanvasRenderingContext2D,
  story: Story,
  t: number,
  photoImages: Map<string, HTMLImageElement>,
  labels?: DistLabel[],
) {
  const { width, height } = ctx.canvas;
  const head = interpolateAlongTrack(story.points, t);

  if (labels?.length) drawDistanceLabels(ctx, labels);

  // top-left course pill
  roundRect(ctx, 36, 36, Math.min(560, width * 0.58), 72, 999);
  ctx.fillStyle = "rgba(255,253,245,0.95)";
  ctx.fill();
  ctx.strokeStyle = "#FFFDF5";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = RELIVE.hudText;
  ctx.font = "700 30px DM Sans, sans-serif";
  ctx.fillText(story.name, 60, 82);

  // top-right leaf brand
  drawLeaf(ctx, width - 70, 70, 1.6);
  ctx.fillStyle = "#88C057";
  ctx.font = "800 22px 'M PLUS Rounded 1c', sans-serif";
  ctx.fillText("모두의 하이킹", width - 280, 78);

  // bottom dialogue HUD
  const boxH = 210;
  const boxY = height - boxH - 48;
  roundRect(ctx, 40, boxY, width - 80, boxH, 40);
  ctx.fillStyle = "rgba(255,253,245,0.96)";
  ctx.fill();
  ctx.strokeStyle = "#FFFDF5";
  ctx.lineWidth = 8;
  ctx.stroke();
  drawNameTag(ctx, "산책", 68, boxY - 20);

  const distNow = (story.stats.distanceKm * t).toFixed(2);
  ctx.fillStyle = RELIVE.hudText;
  ctx.font = "700 48px DM Sans, sans-serif";
  ctx.fillText(`${distNow} km`, 72, boxY + 78);

  ctx.fillStyle = RELIVE.hudMuted;
  ctx.font = "600 26px DM Sans, sans-serif";
  const ele =
    head.ele !== undefined
      ? `${Math.round(head.ele)} m`
      : `↑ ${Math.round(story.stats.elevGainM)} m`;
  ctx.fillText(ele, 340, boxY + 78);
  ctx.fillText(`사진 ${story.stats.photoCount}장`, 520, boxY + 78);

  // mint progress capsule
  const barX = 72;
  const barY = boxY + 120;
  const barW = width - 144;
  roundRect(ctx, barX, barY, barW, 28, 999);
  ctx.fillStyle = "#C8EBD8";
  ctx.fill();
  roundRect(ctx, barX, barY, Math.max(28, barW * t), 28, 999);
  ctx.fillStyle = "#F4A261";
  ctx.fill();

  // photo polaroid pop
  for (const photo of story.photos) {
    const near = Math.abs(photo.t - t) < 0.05;
    if (!near) continue;
    const img = photoImages.get(photo.id);
    const size = 300;
    const x = width / 2 - size / 2;
    const y = height * 0.22;
    const pop = 1 - Math.min(1, Math.abs(photo.t - t) / 0.05);
    ctx.save();
    ctx.globalAlpha = 0.25 + pop * 0.75;
    ctx.translate(width / 2, y + size / 2);
    ctx.rotate((-6 + pop * 6) * (Math.PI / 180));
    ctx.scale(0.88 + pop * 0.12, 0.88 + pop * 0.12);
    ctx.translate(-width / 2, -(y + size / 2));
    roundRect(ctx, x - 18, y - 18, size + 36, size + 70, 28);
    ctx.fillStyle = "#FFFDF5";
    ctx.fill();
    ctx.strokeStyle = "rgba(62,44,34,0.12)";
    ctx.lineWidth = 4;
    ctx.stroke();
    roundRect(ctx, x, y, size, size, 18);
    ctx.save();
    ctx.clip();
    if (img) ctx.drawImage(img, x, y, size, size);
    else {
      ctx.fillStyle = "#E8F5C8";
      ctx.fillRect(x, y, size, size);
    }
    ctx.restore();
    ctx.fillStyle = RELIVE.hudMuted;
    ctx.font = "700 22px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("추억 한 장", width / 2, y + size + 36);
    ctx.textAlign = "left";
    ctx.restore();
  }
}

export function compositeReliveFrame(
  ctx: CanvasRenderingContext2D,
  story: Story,
  t: number,
  photoImages: Map<string, HTMLImageElement>,
  mapCanvas: HTMLCanvasElement | null,
  labels?: DistLabel[],
) {
  const { width, height } = ctx.canvas;

  if (t < INTRO_END) {
    const a = 1 - t / INTRO_END;
    if (mapCanvas) {
      ctx.drawImage(mapCanvas, 0, 0, width, height);
      ctx.fillStyle = `rgba(142,208,245,${0.25 + a * 0.45})`;
      ctx.fillRect(0, 0, width, height);
    }
    drawIntro(ctx, story, Math.min(1, a * 1.25));
    return;
  }

  if (mapCanvas) {
    ctx.drawImage(mapCanvas, 0, 0, width, height);
  } else {
    ctx.fillStyle = "#B8E068";
    ctx.fillRect(0, 0, width, height);
  }

  const mapT = Math.min(
    1,
    Math.max(0, (t - INTRO_END) / (OUTRO_START - INTRO_END)),
  );
  drawHud(ctx, story, mapT, photoImages, labels);

  if (t > OUTRO_START) {
    const a = (t - OUTRO_START) / (1 - OUTRO_START);
    drawOutro(ctx, story, Math.min(1, a * 1.15));
  }
}

export async function renderStoryFrame(
  ctx: CanvasRenderingContext2D,
  story: Story,
  t: number,
  photoImages: Map<string, HTMLImageElement>,
) {
  compositeReliveFrame(ctx, story, t, photoImages, null);
}

export async function preloadPhotoImages(
  story: Story,
): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>();
  await Promise.all(
    story.photos.map(async (p) => {
      const img = await loadImage(p.uri);
      if (img) map.set(p.id, img);
    }),
  );
  return map;
}

export function mapProgressForTimeline(t: number) {
  if (t <= INTRO_END) return 0;
  if (t >= OUTRO_START) return 1;
  return (t - INTRO_END) / (OUTRO_START - INTRO_END);
}
