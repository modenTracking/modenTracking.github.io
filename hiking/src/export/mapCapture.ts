import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  buildDistanceMarkers,
  routeCoordsUntil,
} from "@/core/distanceMarkers";
import { interpolateAlongTrack } from "@/core/geo";
import type { Story } from "@/core/types";
import { bearingBetween } from "@/map/mapConfig";
import {
  EXPORT_HEIGHT,
  EXPORT_WIDTH,
  RELIVE,
  SAT_MAP_STYLE,
} from "./reliveStyle";

export type CaptureMap = {
  map: maplibregl.Map;
  container: HTMLDivElement;
  setProgress: (t: number) => void;
  destroy: () => void;
  canvas: () => HTMLCanvasElement;
  warm: () => Promise<void>;
  projectLabels: (
    t: number,
  ) => { x: number; y: number; label: string; live?: boolean }[];
};

function wait(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

function once(map: maplibregl.Map, event: string, ms: number) {
  return Promise.race([
    new Promise<void>((resolve) => {
      map.once(event, () => resolve());
    }),
    wait(ms),
  ]);
}

/** Offscreen acorn map for cozy 3D export. */
export async function createCaptureMap(story: Story): Promise<CaptureMap> {
  const container = document.createElement("div");
  container.style.cssText = [
    "position:fixed",
    "left:-10000px",
    "top:0",
    `width:${EXPORT_WIDTH}px`,
    `height:${EXPORT_HEIGHT}px`,
    "opacity:0",
    "pointer-events:none",
    "z-index:-1",
  ].join(";");
  document.body.appendChild(container);

  const center = story.points[Math.floor(story.points.length / 2)] ?? {
    lng: 0,
    lat: 0,
  };

  const map = new maplibregl.Map({
    container,
    style: SAT_MAP_STYLE as maplibregl.StyleSpecification,
    center: [center.lng, center.lat],
    zoom: 14.1,
    pitch: 58,
    bearing: 0,
    interactive: false,
    attributionControl: false,
    fadeDuration: 0,
    preserveDrawingBuffer: true,
    // 2x raster for sharper export when GPU can handle it
    pixelRatio: Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 2 : 2),
    maxPitch: 72,
    antialias: true,
    refreshExpiredTiles: false,
  });

  if (!map.loaded()) await once(map, "load", 15000);

  try {
    map.setTerrain({ source: "terrainSource", exaggeration: 1.45 });
  } catch {
    // flat
  }

  map.addSource("route-full", {
    type: "geojson",
    data: {
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: story.points.map((p) => [p.lng, p.lat]),
      },
    },
  });
  map.addSource("route-done", {
    type: "geojson",
    data: {
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: routeCoordsUntil(story, 0.001),
      },
    },
  });

  map.addLayer({
    id: "route-full",
    type: "line",
    source: "route-full",
    paint: {
      "line-color": RELIVE.route,
      "line-width": 6,
      "line-opacity": 0.28,
    },
    layout: { "line-cap": "round", "line-join": "round" },
  });
  map.addLayer({
    id: "route-glow",
    type: "line",
    source: "route-done",
    paint: {
      "line-color": RELIVE.routeGlow,
      "line-width": 16,
      "line-opacity": 0.4,
      "line-blur": 1.2,
    },
    layout: { "line-cap": "round", "line-join": "round" },
  });
  map.addLayer({
    id: "route-done",
    type: "line",
    source: "route-done",
    paint: {
      "line-color": RELIVE.route,
      "line-width": 7,
      "line-opacity": 1,
    },
    layout: { "line-cap": "round", "line-join": "round" },
  });

  const headEl = document.createElement("div");
  headEl.style.cssText =
    "width:22px;height:22px;border-radius:50%;background:#F4A261;border:3px solid #FFF9E8;box-shadow:0 0 16px rgba(244,162,97,0.7);";
  const marker = new maplibregl.Marker({ element: headEl })
    .setLngLat([story.points[0]?.lng ?? 0, story.points[0]?.lat ?? 0])
    .addTo(map);

  const distMarkers = buildDistanceMarkers(story);
  let lastBearing = 0;

  const setProgress = (t: number) => {
    const head = interpolateAlongTrack(story.points, t);
    const look = interpolateAlongTrack(story.points, Math.min(1, t + 0.03));
    let bearing = bearingBetween([head.lng, head.lat], [look.lng, look.lat]);
    let delta = bearing - lastBearing;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    bearing = lastBearing + delta * 0.12;
    lastBearing = bearing;

    const src = map.getSource("route-done") as maplibregl.GeoJSONSource;
    src.setData({
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: routeCoordsUntil(story, Math.max(0.0001, t)),
      },
    });
    marker.setLngLat([head.lng, head.lat]);

    map.jumpTo({
      center: [head.lng, head.lat],
      bearing,
      pitch: 55,
      zoom: 14.4 + Math.sin(t * Math.PI) * 0.25,
    });
  };

  const projectLabels = (t: number) => {
    const labels = distMarkers.map((m) => {
      const p = map.project([m.point.lng, m.point.lat]);
      return { x: p.x, y: p.y, label: m.label };
    });
    const head = interpolateAlongTrack(story.points, t);
    const hp = map.project([head.lng, head.lat]);
    labels.push({
      x: hp.x,
      y: hp.y + 36,
      label: `${(story.stats.distanceKm * t).toFixed(2)} km`,
      live: true,
    });
    return labels;
  };

  const warm = async () => {
    map.fitBounds(
      [
        [story.bounds.minLng, story.bounds.minLat],
        [story.bounds.maxLng, story.bounds.maxLat],
      ],
      { padding: 80, duration: 0, maxZoom: 15.5, pitch: 56 },
    );
    await once(map, "idle", 3500);
    // Prefetch route samples so DEM + tiles are hot on GPU.
    for (const sample of [0, 0.25, 0.5, 0.75, 1]) {
      setProgress(sample);
      map.triggerRepaint();
      await once(map, "idle", 900);
    }
    setProgress(0);
    map.triggerRepaint();
    await once(map, "idle", 600);
  };

  return {
    map,
    container,
    setProgress,
    warm,
    projectLabels,
    canvas: () => map.getCanvas(),
    destroy: () => {
      marker.remove();
      map.remove();
      container.remove();
    },
  };
}

/** One GPU paint per frame; deeper idle occasionally for fresh tiles. */
export async function settleMap(map: maplibregl.Map, deep: boolean) {
  map.triggerRepaint();
  await once(map, "render", deep ? 40 : 12);
  if (deep) await once(map, "idle", 80);
}
