// Activity Map → MapLibre rendering boundary — pure unit tests (node --test).
// Guards the [lat, lng] (app / DB) → [lng, lat] (GeoJSON / MapLibre) flip,
// GeoJSON validity and the theme-swap style transform.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isValidLatLng,
  toLngLat,
  pathToLngLats,
  pathToLineFeatureCollection,
  boundsOf,
  carryOverVitalisLayers,
  darkPaintFor,
  withDarkContrast,
  DARK_ROAD_COLORS,
  DARK_BUILDING_OUTLINE,
  themeTransform,
  DARK_LABEL_TEXT,
  mapStyleUrl,
  MAP_STYLE_URLS,
  VITALIS_PREFIX,
} from "../../src/features/user/ActivityMap/utils/mapAdapter.js";

// Manila: 14.5995° N, 120.9842° E — lat and lng are clearly distinguishable.
const MANILA = [14.5995, 120.9842];

describe("toLngLat", () => {
  it("flips a known [lat, lng] point to [lng, lat]", () => {
    assert.deepEqual(toLngLat(MANILA), [120.9842, 14.5995]);
  });

  it("accepts { lat, lng } / { latitude, longitude } objects", () => {
    assert.deepEqual(toLngLat({ lat: 14.5995, lng: 120.9842 }), [120.9842, 14.5995]);
    assert.deepEqual(toLngLat({ latitude: -33.86, longitude: 151.21 }), [151.21, -33.86]);
  });

  it("accepts numeric strings from stored JSON", () => {
    assert.deepEqual(toLngLat(["14.5995", "120.9842"]), [120.9842, 14.5995]);
  });

  it("rejects null, NaN, missing and out-of-range coordinates", () => {
    for (const bad of [null, undefined, [], [NaN, 1], [1], [91, 0], [0, 181], [-90.1, 0], "x", {}]) {
      assert.equal(toLngLat(bad), null, `expected null for ${JSON.stringify(bad)}`);
      assert.equal(isValidLatLng(bad), false);
    }
  });

  it("accepts the exact range limits", () => {
    assert.deepEqual(toLngLat([90, 180]), [180, 90]);
    assert.deepEqual(toLngLat([-90, -180]), [-180, -90]);
  });

  it("does not mutate its input", () => {
    const p = [14.5995, 120.9842];
    toLngLat(p);
    assert.deepEqual(p, [14.5995, 120.9842]);
  });
});

describe("pathToLineFeatureCollection", () => {
  it("returns an empty FeatureCollection for empty / single-point paths", () => {
    for (const path of [[], [MANILA], undefined, null, "nope"]) {
      const fc = pathToLineFeatureCollection(path);
      assert.equal(fc.type, "FeatureCollection");
      assert.equal(fc.features.length, 0);
    }
  });

  it("builds a valid LineString in [lng, lat] order", () => {
    const path = [MANILA, [14.6, 120.985], [14.601, 120.986]];
    const fc = pathToLineFeatureCollection(path);
    assert.equal(fc.features.length, 1);
    const g = fc.features[0].geometry;
    assert.equal(g.type, "LineString");
    assert.deepEqual(g.coordinates, [[120.9842, 14.5995], [120.985, 14.6], [120.986, 14.601]]);
  });

  it("drops invalid points and never emits a 1-position LineString", () => {
    const fc = pathToLineFeatureCollection([MANILA, [NaN, 1], null, [200, 0]]);
    assert.equal(fc.features.length, 0);
    const fc2 = pathToLineFeatureCollection([MANILA, null, [14.6, 120.985]]);
    assert.equal(fc2.features[0].geometry.coordinates.length, 2);
  });

  it("does not mutate the recorded path", () => {
    const path = [[14.5995, 120.9842], [14.6, 120.985]];
    const copy = JSON.parse(JSON.stringify(path));
    pathToLineFeatureCollection(path);
    pathToLngLats(path);
    assert.deepEqual(path, copy);
  });
});

describe("boundsOf", () => {
  it("returns [[west, south], [east, north]]", () => {
    assert.deepEqual(boundsOf([[14.6, 121], [14.5, 120.9], [14.55, 120.95]]), [[120.9, 14.5], [121, 14.6]]);
  });

  it("handles a single point and empty paths", () => {
    assert.deepEqual(boundsOf([MANILA]), [[120.9842, 14.5995], [120.9842, 14.5995]]);
    assert.equal(boundsOf([]), null);
    assert.equal(boundsOf([[NaN, NaN]]), null);
  });
});

describe("mapStyleUrl", () => {
  it("uses keyless OpenFreeMap styles per theme", () => {
    assert.equal(mapStyleUrl(false), MAP_STYLE_URLS.light);
    assert.equal(mapStyleUrl(true), MAP_STYLE_URLS.dark);
    for (const url of Object.values(MAP_STYLE_URLS)) {
      assert.match(url, /^https:\/\/tiles\.openfreemap\.org\/styles\/[a-z]+$/);
    }
  });
});

describe("carryOverVitalisLayers", () => {
  const routeSrc = { type: "geojson", data: { type: "FeatureCollection", features: [] } };
  const previous = {
    version: 8,
    sources: { openmaptiles: { type: "vector" }, [`${VITALIS_PREFIX}live-route`]: routeSrc },
    layers: [
      { id: "background", type: "background" },
      { id: `${VITALIS_PREFIX}live-route-core`, type: "line", source: `${VITALIS_PREFIX}live-route` },
    ],
  };
  const next = {
    version: 8,
    center: [0, 0], zoom: 1, bearing: 10, pitch: 20,
    sources: { openmaptiles: { type: "vector", url: "dark" } },
    layers: [{ id: "background-dark", type: "background" }],
  };

  it("keeps the new base style and appends Vitalis sources + layers on top", () => {
    const out = carryOverVitalisLayers(previous, next);
    assert.equal(out.sources.openmaptiles.url, "dark");
    assert.equal(out.sources[`${VITALIS_PREFIX}live-route`], routeSrc);
    assert.deepEqual(out.layers.map((l) => l.id), ["background-dark", `${VITALIS_PREFIX}live-route-core`]);
  });

  it("drops the incoming style's camera so a theme toggle never moves the map", () => {
    const out = carryOverVitalisLayers(previous, next);
    for (const k of ["center", "zoom", "bearing", "pitch"]) assert.equal(k in out, false);
  });

  it("works without a previous style and does not duplicate layers", () => {
    assert.deepEqual(carryOverVitalisLayers(undefined, next).layers, next.layers);
    const twice = carryOverVitalisLayers(previous, carryOverVitalisLayers(previous, next));
    assert.equal(twice.layers.filter((l) => l.id.startsWith(VITALIS_PREFIX)).length, 1);
  });
});

describe("accuracyCircleFeatureCollection", () => {
  it("returns empty for missing position or accuracy", async () => {
    const { accuracyCircleFeatureCollection } = await import("../../src/features/user/ActivityMap/utils/mapAdapter.js");
    for (const [c, r] of [[null, 10], [MANILA, null], [MANILA, 0], [MANILA, NaN], [[NaN, 0], 10]]) {
      assert.equal(accuracyCircleFeatureCollection(c, r).features.length, 0);
    }
  });

  it("builds a closed polygon whose radius matches the accuracy in metres", async () => {
    const { accuracyCircleFeatureCollection } = await import("../../src/features/user/ActivityMap/utils/mapAdapter.js");
    const { haversineMeters } = await import("../../src/features/user/ActivityMap/utils/geo.js");
    const ring = accuracyCircleFeatureCollection(MANILA, 50).features[0].geometry.coordinates[0];
    assert.deepEqual(ring[0], ring[ring.length - 1]);
    for (const [lng, lat] of ring) {
      const d = haversineMeters(MANILA, [lat, lng]);
      assert.ok(Math.abs(d - 50) < 0.5, `radius ${d.toFixed(2)}m should be ~50m`);
    }
  });

  it("caps very coarse fixes at ACCURACY_MAX_RADIUS_M", async () => {
    const { accuracyCircleFeatureCollection, ACCURACY_MAX_RADIUS_M } = await import("../../src/features/user/ActivityMap/utils/mapAdapter.js");
    const { haversineMeters } = await import("../../src/features/user/ActivityMap/utils/geo.js");
    const [lng, lat] = accuracyCircleFeatureCollection(MANILA, 1e6).features[0].geometry.coordinates[0][0];
    assert.ok(Math.abs(haversineMeters(MANILA, [lat, lng]) - ACCURACY_MAX_RADIUS_M) < 50);
  });
});

describe("dark contrast (labels, roads, outlines)", () => {
  const road = { id: "highway_name", type: "symbol", layout: { "text-field": "{name}" }, paint: { "text-color": "#555" } };
  it("lifts text layers to light text with a dark halo, keeping other paint", () => {
    const p = darkPaintFor(road);
    assert.equal(p["text-color"], DARK_LABEL_TEXT);
    assert.ok(p["text-halo-width"] >= 1.2);
  });
  it("keeps a wider existing halo", () => {
    assert.equal(darkPaintFor({ ...road, paint: { "text-halo-width": 2 } })["text-halo-width"], 2);
  });
  it("ignores non-text layers, icon-only symbols and Vitalis layers", () => {
    assert.equal(darkPaintFor({ id: "boundary_state", type: "line", paint: {} }), null);
    assert.equal(darkPaintFor({ id: "poi", type: "symbol", layout: { "icon-image": "x" } }), null);
    assert.equal(darkPaintFor({ ...road, id: `${VITALIS_PREFIX}label` }), null);
    assert.equal(darkPaintFor(null), null);
  });
  it("withDarkContrast does not mutate its input", () => {
    const style = { layers: [road, { id: "bg", type: "background" }] };
    const out = withDarkContrast(style);
    assert.equal(style.layers[0].paint["text-color"], "#555");
    assert.equal(out.layers[0].paint["text-color"], DARK_LABEL_TEXT);
    assert.equal(out.layers[1], style.layers[1]);
  });
  it("themeTransform brightens labels only for the dark theme and still carries Vitalis layers", () => {
    const prev = { sources: { [`${VITALIS_PREFIX}route`]: {} }, layers: [{ id: `${VITALIS_PREFIX}core`, type: "line" }] };
    const next = { sources: {}, layers: [road] };
    const dark = themeTransform(true)(prev, next);
    assert.equal(dark.layers[0].paint["text-color"], DARK_LABEL_TEXT);
    assert.ok(dark.layers.some((l) => l.id === `${VITALIS_PREFIX}core`));
    assert.equal(themeTransform(false)(prev, next).layers[0].paint["text-color"], "#555");
  });

  const line = (id, extra = {}) => ({ id, type: "line", "source-layer": "transportation", paint: { "line-color": "#222" }, ...extra });
  it("brightens roads by importance and gives casings a visible outline color", () => {
    assert.equal(darkPaintFor(line("highway_motorway_inner"))["line-color"], DARK_ROAD_COLORS.major);
    assert.equal(darkPaintFor(line("highway_secondary_tertiary"))["line-color"], DARK_ROAD_COLORS.medium);
    assert.equal(darkPaintFor(line("highway_minor"))["line-color"], DARK_ROAD_COLORS.minor);
    assert.equal(darkPaintFor(line("highway_motorway_casing"))["line-color"], DARK_ROAD_COLORS.casing);
    assert.equal(darkPaintFor(line("bridge_street_casing"))["line-color"], DARK_ROAD_COLORS.casing);
    assert.notEqual(DARK_ROAD_COLORS.casing, DARK_ROAD_COLORS.minor);
  });
  it("raises a dimmed road opacity but leaves expressions and strong values alone", () => {
    assert.equal(darkPaintFor(line("road_x", { paint: { "line-opacity": 0.4 } }))["line-opacity"], 0.95);
    assert.equal("line-opacity" in darkPaintFor(line("road_x", { paint: { "line-opacity": 1 } })), false);
    assert.equal("line-opacity" in darkPaintFor(line("road_x", { paint: { "line-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0.2, 9, 1] } })), false);
  });
  it("lifts building outlines and ignores road-name labels and unrelated lines", () => {
    assert.equal(darkPaintFor({ id: "building", type: "fill", "source-layer": "building", paint: {} })["fill-outline-color"], DARK_BUILDING_OUTLINE);
    assert.equal(darkPaintFor({ id: "water", type: "fill", "source-layer": "water" }), null);
    assert.equal(darkPaintFor({ id: "boundary_country", type: "line", "source-layer": "boundary" }), null);
    assert.equal(darkPaintFor({ id: "highway_name_other", type: "line", "source-layer": "transportation_name" }), null);
  });
  it("never touches Vitalis route layers", () => {
    assert.equal(darkPaintFor(line(`${VITALIS_PREFIX}core`)), null);
  });
});
