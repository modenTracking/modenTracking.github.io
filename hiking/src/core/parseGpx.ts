export type GpxPoint = { lat: number; lng: number };

/** Minimal GPX track point parse for sticker thumbs. */
export function parseGpxPoints(gpxText: string): GpxPoint[] {
  const points: GpxPoint[] = [];
  const re = /<trkpt\s+lat="([^"]+)"\s+lon="([^"]+)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(gpxText))) {
    const lat = Number(m[1]);
    const lng = Number(m[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      points.push({ lat, lng });
    }
  }
  return points;
}

export function boundsOf(points: GpxPoint[], padRatio = 0.16) {
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const p of points) {
    minLat = Math.min(minLat, p.lat);
    maxLat = Math.max(maxLat, p.lat);
    minLng = Math.min(minLng, p.lng);
    maxLng = Math.max(maxLng, p.lng);
  }
  if (!Number.isFinite(minLat)) {
    return { minLat: 0, maxLat: 1, minLng: 0, maxLng: 1 };
  }
  const dLat = Math.max(0.002, (maxLat - minLat) * padRatio);
  const dLng = Math.max(0.002, (maxLng - minLng) * padRatio);
  return {
    minLat: minLat - dLat,
    maxLat: maxLat + dLat,
    minLng: minLng - dLng,
    maxLng: maxLng + dLng,
  };
}

/** Esri World Imagery static export (no API key). */
export function satelliteUrl(
  bounds: ReturnType<typeof boundsOf>,
  size = 400,
): string {
  const { minLng, minLat, maxLng, maxLat } = bounds;
  const params = new URLSearchParams({
    bbox: `${minLng},${minLat},${maxLng},${maxLat}`,
    bboxSR: "4326",
    imageSR: "4326",
    size: `${size},${size}`,
    format: "jpg",
    f: "image",
  });
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?${params}`;
}
