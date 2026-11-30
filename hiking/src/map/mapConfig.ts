import { colors } from "@/theme/tokens";
import { MAP_STYLE_ACORN } from "./acornStyle";

/** 모동숲 자연풍 맵 (초원·물·모래 + DEM) */
export const MAP_STYLE_3D = MAP_STYLE_ACORN;

/** @deprecated alias kept for older imports */
export const MAP_RASTER_STYLE = MAP_STYLE_3D;

export const MAP_ROUTE_PAINT = {
  glow: {
    "line-color": colors.brand,
    "line-width": 12,
    "line-opacity": 0.2,
  },
  line: {
    "line-color": colors.brand,
    "line-width": 4,
    "line-opacity": 0.95,
  },
} as const;

export function bearingBetween(
  from: [number, number],
  to: [number, number],
): number {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}

export type GradeKind = "up" | "flat" | "down";

export function gradeColor(kind: GradeKind): string {
  if (kind === "up") return colors.gradeUp;
  if (kind === "down") return colors.gradeDown;
  return colors.gradeFlat;
}

/** Build grade-colored route with consecutive same-grade segments merged. */
export function buildGradeRouteGeoJSON(
  points: { lng: number; lat: number; ele?: number; distanceM: number }[],
) {
  const features: GeoJSON.Feature[] = [];
  let currentGrade: GradeKind | null = null;
  let coords: [number, number][] = [];

  const flush = () => {
    if (!currentGrade || coords.length < 2) return;
    features.push({
      type: "Feature",
      properties: { grade: currentGrade },
      geometry: { type: "LineString", coordinates: coords },
    });
  };

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dist = Math.max(1, b.distanceM - a.distanceM);
    const dEle =
      a.ele !== undefined && b.ele !== undefined ? b.ele - a.ele : 0;
    const slope = dEle / dist;
    let grade: GradeKind = "flat";
    if (slope > 0.05) grade = "up";
    else if (slope < -0.05) grade = "down";

    if (grade !== currentGrade) {
      flush();
      currentGrade = grade;
      coords = [
        [a.lng, a.lat],
        [b.lng, b.lat],
      ];
    } else {
      coords.push([b.lng, b.lat]);
    }
  }
  flush();
  return { type: "FeatureCollection" as const, features };
}
