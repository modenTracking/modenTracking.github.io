import { interpolateAlongTrack } from "@/core/geo";
import type { Story, TrackPoint } from "@/core/types";

export type DistanceMarker = {
  km: number;
  label: string;
  t: number;
  point: TrackPoint;
  isStart?: boolean;
  isEnd?: boolean;
};

/** Place distance labels every `stepKm` along the route (plus start/end). */
export function buildDistanceMarkers(
  story: Story,
  stepKm = 0.5,
): DistanceMarker[] {
  const totalKm = story.stats.distanceKm;
  if (!story.points.length || totalKm <= 0) return [];

  const out: DistanceMarker[] = [];
  const push = (km: number, opts?: { isStart?: boolean; isEnd?: boolean }) => {
    const clamped = Math.min(totalKm, Math.max(0, km));
    const t = clamped / totalKm;
    const point = interpolateAlongTrack(story.points, t);
    const label =
      opts?.isStart
        ? "0.00 km"
        : opts?.isEnd
          ? `도착 ${totalKm.toFixed(2)} km`
          : `${clamped.toFixed(1)} km`;
    out.push({
      km: clamped,
      label,
      t,
      point,
      isStart: opts?.isStart,
      isEnd: opts?.isEnd,
    });
  };

  push(0, { isStart: true });
  const step = totalKm > 3 ? 1 : stepKm;
  for (let km = step; km < totalKm - 0.05; km += step) {
    push(km);
  }
  push(totalKm, { isEnd: true });
  return out;
}

/** Smooth route polyline up to progress t, ending at interpolated head. */
export function routeCoordsUntil(
  story: Story,
  t: number,
): [number, number][] {
  if (!story.points.length) return [];
  const u = Math.min(1, Math.max(0, t));
  const head = interpolateAlongTrack(story.points, u);
  const lastIdx = Math.max(
    0,
    Math.min(
      story.points.length - 1,
      Math.floor(u * (story.points.length - 1)),
    ),
  );
  const coords = story.points
    .slice(0, lastIdx + 1)
    .map((p) => [p.lng, p.lat] as [number, number]);
  const last = coords[coords.length - 1];
  if (
    !last ||
    Math.abs(last[0] - head.lng) > 1e-8 ||
    Math.abs(last[1] - head.lat) > 1e-8
  ) {
    coords.push([head.lng, head.lat]);
  }
  return coords;
}
