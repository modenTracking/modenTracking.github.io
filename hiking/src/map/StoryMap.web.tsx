import { createElement, useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { buildDistanceMarkers, routeCoordsUntil } from "@/core/distanceMarkers";
import { interpolateAlongTrack } from "@/core/geo";
import type { Story } from "@/core/types";
import { useStoryStore } from "@/store/storyStore";
import { colors } from "@/theme/tokens";
import { bearingBetween, MAP_STYLE_3D } from "./mapConfig";

type Props = {
  story: Story;
  progress: number;
};

function createDot(size: number, fill: string, border: string) {
  const el = document.createElement("div");
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.borderRadius = "50%";
  el.style.background = fill;
  el.style.border = border;
  el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.25)";
  return el;
}

function createDistanceLabel(
  text: string,
  kind: "start" | "mid" | "end" | "live" = "mid",
) {
  const el = document.createElement("div");
  el.textContent = text;
  const border =
    kind === "start"
      ? "#6BB56A"
      : kind === "end"
        ? "#5EC4D6"
        : kind === "live"
          ? "#88C057"
          : "#7EC8F0";
  const bg =
    kind === "live"
      ? "#88C057"
      : kind === "start"
        ? "#E8F8D8"
        : "#FFFFFF";
  const color = kind === "live" ? "#FFFFFF" : "#243018";
  el.style.cssText = [
    "font:700 12px 'M PLUS Rounded 1c', system-ui, sans-serif",
    `color:${color}`,
    `background:${bg}`,
    `border:2.5px solid ${border}`,
    `padding:${kind === "mid" ? "5px 10px" : "6px 12px"}`,
    "border-radius:999px",
    "white-space:nowrap",
    "box-shadow:0 6px 16px rgba(0,0,0,0.22)",
    "pointer-events:none",
    "transform:translate(-50%, -130%)",
  ].join(";");
  return el;
}

type CameraCache = { lastBearing: number };

function applyProgress(
  map: maplibregl.Map,
  marker: maplibregl.Marker,
  liveMarker: maplibregl.Marker | null,
  liveLabel: HTMLDivElement | null,
  story: Story,
  progress: number,
  cache: CameraCache,
) {
  if (story.points.length === 0) return;
  const head = interpolateAlongTrack(story.points, progress);
  const look = interpolateAlongTrack(
    story.points,
    Math.min(1, progress + 0.028),
  );
  let bearing = bearingBetween([head.lng, head.lat], [look.lng, look.lat]);
  let delta = bearing - cache.lastBearing;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  // Soft follow — heavier smoothing so jumpTo doesn't feel choppy.
  bearing = cache.lastBearing + delta * 0.14;
  cache.lastBearing = bearing;

  marker.setLngLat([head.lng, head.lat]);
  if (liveMarker) liveMarker.setLngLat([head.lng, head.lat]);
  if (liveLabel) {
    liveLabel.textContent = `${(story.stats.distanceKm * progress).toFixed(2)} km`;
  }

  const doneSrc = map.getSource("route-done") as
    | maplibregl.GeoJSONSource
    | undefined;
  if (doneSrc) {
    doneSrc.setData({
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: routeCoordsUntil(story, Math.max(0.0001, progress)),
      },
    });
  }

  // jumpTo avoids overlapping easeTo interruptions (the stutter source).
  map.jumpTo({
    center: [head.lng, head.lat],
    bearing,
    pitch: 56,
    zoom: map.getZoom(),
  });
}

/** Soft acorn map + smooth follow + distance labels. */
export function StoryMap({ story, progress }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const liveMarkerRef = useRef<maplibregl.Marker | null>(null);
  const liveLabelRef = useRef<HTMLDivElement | null>(null);
  const photoMarkersRef = useRef<maplibregl.Marker[]>([]);
  const distMarkersRef = useRef<maplibregl.Marker[]>([]);
  const progressRef = useRef(progress);
  const cameraRef = useRef<CameraCache>({ lastBearing: 0 });
  progressRef.current = progress;

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const coords = story.points.map((p) => [p.lng, p.lat] as [number, number]);
    cameraRef.current = { lastBearing: 0 };
    const center =
      coords[Math.floor(coords.length / 2)] ?? ([0, 0] as [number, number]);

    const map = new maplibregl.Map({
      container: node,
      style: MAP_STYLE_3D as maplibregl.StyleSpecification,
      center,
      zoom: 13.4,
      pitch: 56,
      bearing: 0,
      interactive: true,
      maxPitch: 72,
      fadeDuration: 0,
      antialias: true,
      refreshExpiredTiles: false,
      pixelRatio: Math.min(window.devicePixelRatio || 2, 2),
    });
    mapRef.current = map;

    const onLoad = () => {
      try {
        map.setTerrain({ source: "terrainSource", exaggeration: 1.65 });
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
            coordinates: coords,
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

      // Full trail — soft brown diorama path
      map.addLayer({
        id: "route-glow",
        type: "line",
        source: "route-full",
        paint: {
          "line-color": "#8B5A2B",
          "line-width": 14,
          "line-opacity": 0.18,
          "line-blur": 1.2,
        },
        layout: { "line-cap": "round", "line-join": "round" },
      });
      map.addLayer({
        id: "route-full",
        type: "line",
        source: "route-full",
        paint: {
          "line-color": "#A67C52",
          "line-width": 5.5,
          "line-opacity": 0.72,
        },
        layout: { "line-cap": "round", "line-join": "round" },
      });
      map.addLayer({
        id: "route-done",
        type: "line",
        source: "route-done",
        paint: {
          "line-color": "#6B4423",
          "line-width": 6.5,
          "line-opacity": 1,
        },
        layout: { "line-cap": "round", "line-join": "round" },
      });

      photoMarkersRef.current = story.photos.map((photo) => {
        const el = createDot(12, "#FFFFFF", "2.5px solid #5EC4D6");
        return new maplibregl.Marker({ element: el })
          .setLngLat([photo.lng, photo.lat])
          .addTo(map);
      });

      distMarkersRef.current = buildDistanceMarkers(story).map((m) => {
        const kind = m.isStart ? "start" : m.isEnd ? "end" : "mid";
        const el = createDistanceLabel(m.label, kind);
        return new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat([m.point.lng, m.point.lat])
          .addTo(map);
      });

      const head = document.createElement("div");
      head.style.cssText =
        "width:18px;height:18px;border-radius:50%;background:#88C057;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(0,0,0,0.28);";
      const marker = new maplibregl.Marker({ element: head })
        .setLngLat(coords[0] ?? [0, 0])
        .addTo(map);
      markerRef.current = marker;

      const live = createDistanceLabel("0.00 km", "live");
      live.style.transform = "translate(-50%, 145%)";
      liveLabelRef.current = live;
      const liveMarker = new maplibregl.Marker({
        element: live,
        anchor: "center",
      })
        .setLngLat(coords[0] ?? [0, 0])
        .addTo(map);
      liveMarkerRef.current = liveMarker;

      map.fitBounds(
        [
          [story.bounds.minLng, story.bounds.minLat],
          [story.bounds.maxLng, story.bounds.maxLat],
        ],
        { padding: 64, duration: 0, maxZoom: 15, pitch: 52 },
      );

      applyProgress(
        map,
        marker,
        liveMarker,
        live,
        story,
        progressRef.current,
        cameraRef.current,
      );
    };

    map.on("load", onLoad);

    return () => {
      photoMarkersRef.current.forEach((m) => m.remove());
      distMarkersRef.current.forEach((m) => m.remove());
      photoMarkersRef.current = [];
      distMarkersRef.current = [];
      markerRef.current?.remove();
      liveMarkerRef.current?.remove();
      markerRef.current = null;
      liveMarkerRef.current = null;
      liveLabelRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [story]);

  // Direct store subscribe → jumpTo on the same frame (no React render lag).
  useEffect(() => {
    let last = -1;
    return useStoryStore.subscribe((state) => {
      if (state.progress === last) return;
      last = state.progress;
      const map = mapRef.current;
      const marker = markerRef.current;
      if (!map || !marker || !map.isStyleLoaded()) return;
      applyProgress(
        map,
        marker,
        liveMarkerRef.current,
        liveLabelRef.current,
        story,
        state.progress,
        cameraRef.current,
      );
    });
  }, [story]);

  // Scrubber / pause seeks still arrive via prop when not playing.
  useEffect(() => {
    if (useStoryStore.getState().playing) return;
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker || !map.isStyleLoaded()) return;
    applyProgress(
      map,
      marker,
      liveMarkerRef.current,
      liveLabelRef.current,
      story,
      progress,
      cameraRef.current,
    );
  }, [progress, story]);

  return (
    <View style={styles.fill}>
      {createElement("div", {
        ref: containerRef,
        style: {
          width: "100%",
          height: "100%",
          backgroundColor: "#FFFFFF",
        },
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
});
