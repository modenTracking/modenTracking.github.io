/**
 * Green diorama topo MapLibre style:
 * dark forest mountains, lime valleys, white roads + DEM.
 */
export const MAP_STYLE_ACORN = {
  version: 8 as const,
  name: "moden-diorama",
  sources: {
    openmaptiles: {
      type: "vector" as const,
      url: "https://tiles.openfreemap.org/planet",
    },
    terrainSource: {
      type: "raster-dem" as const,
      tiles: [
        "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
      ],
      encoding: "terrarium" as const,
      tileSize: 256,
      maxzoom: 15,
    },
  },
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  layers: [
    {
      id: "background",
      type: "background" as const,
      paint: { "background-color": "#7CB85A" },
    },
    {
      id: "landcover-grass",
      type: "fill" as const,
      source: "openmaptiles",
      "source-layer": "landcover",
      filter: ["==", ["get", "class"], "grass"],
      paint: { "fill-color": "#9FD46A", "fill-opacity": 0.95 },
    },
    {
      id: "landcover-wood",
      type: "fill" as const,
      source: "openmaptiles",
      "source-layer": "landcover",
      filter: ["==", ["get", "class"], "wood"],
      paint: { "fill-color": "#3F7A3A", "fill-opacity": 0.95 },
    },
    {
      id: "landcover-scrub",
      type: "fill" as const,
      source: "openmaptiles",
      "source-layer": "landcover",
      filter: ["in", ["get", "class"], ["literal", ["scrub", "farmland"]]],
      paint: { "fill-color": "#6FA84A", "fill-opacity": 0.9 },
    },
    {
      id: "landcover-sand",
      type: "fill" as const,
      source: "openmaptiles",
      "source-layer": "landcover",
      filter: ["==", ["get", "class"], "sand"],
      paint: { "fill-color": "#C8D98A", "fill-opacity": 1 },
    },
    {
      id: "landuse-park",
      type: "fill" as const,
      source: "openmaptiles",
      "source-layer": "landuse",
      filter: ["in", ["get", "class"], ["literal", ["park", "grass", "cemetery"]]],
      paint: { "fill-color": "#8BC85A", "fill-opacity": 0.85 },
    },
    {
      id: "landuse-residential",
      type: "fill" as const,
      source: "openmaptiles",
      "source-layer": "landuse",
      filter: ["==", ["get", "class"], "residential"],
      paint: { "fill-color": "#B8D478", "fill-opacity": 0.75 },
    },
    {
      id: "water",
      type: "fill" as const,
      source: "openmaptiles",
      "source-layer": "water",
      paint: { "fill-color": "#5AA8C8", "fill-opacity": 1 },
    },
    {
      id: "waterway",
      type: "line" as const,
      source: "openmaptiles",
      "source-layer": "waterway",
      paint: {
        "line-color": "#5AA8C8",
        "line-width": 2.2,
        "line-opacity": 0.9,
      },
    },
    {
      id: "building",
      type: "fill" as const,
      source: "openmaptiles",
      "source-layer": "building",
      paint: {
        "fill-color": "#D2E090",
        "fill-opacity": 0.88,
        "fill-outline-color": "#A8C060",
      },
    },
    {
      id: "road-path",
      type: "line" as const,
      source: "openmaptiles",
      "source-layer": "transportation",
      filter: [
        "in",
        ["get", "class"],
        ["literal", ["path", "track", "footway", "cycleway"]],
      ],
      paint: {
        "line-color": "#E8F0D0",
        "line-width": 1.6,
        "line-opacity": 0.75,
      },
      layout: { "line-cap": "round", "line-join": "round" },
    },
    {
      id: "road-minor",
      type: "line" as const,
      source: "openmaptiles",
      "source-layer": "transportation",
      filter: [
        "in",
        ["get", "class"],
        ["literal", ["minor", "service", "tertiary"]],
      ],
      paint: {
        "line-color": "#F4F8E8",
        "line-width": 2.4,
        "line-opacity": 0.95,
      },
      layout: { "line-cap": "round", "line-join": "round" },
    },
    {
      id: "road-major",
      type: "line" as const,
      source: "openmaptiles",
      "source-layer": "transportation",
      filter: [
        "in",
        ["get", "class"],
        ["literal", ["primary", "secondary", "trunk", "motorway"]],
      ],
      paint: {
        "line-color": "#FFFFFF",
        "line-width": 3.6,
        "line-opacity": 1,
      },
      layout: { "line-cap": "round", "line-join": "round" },
    },
  ],
  terrain: {
    source: "terrainSource",
    exaggeration: 1.55,
  },
};
