// =============================================================================
// radar/radar-config.js
// Doppler radar configuration, Oklahoma outline and basemap styles (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { getTileCoords } from '../dev/debug-tools.js';

// Removed lastBarometricPressure as we now use future predictive trend

// Easily editable animation duration for the alert banner slide (in milliseconds)
export const ALERT_ANIMATION_MS = 1000;



// --- CONFIG: Doppler Radar Option ---
// Status of the left and right widgets
state.SHOW_DOPPLER_RADAR_LEFT = false;
state.SHOW_DOPPLER_RADAR_RIGHT = false;

// Last resolved automatic status of the left and right widgets
state.AUTO_DOPPLER_RADAR_LEFT = false;
state.AUTO_DOPPLER_RADAR_RIGHT = false;

// User manual overrides: null = follow auto rules, true = force show, false = force hide
state.USER_DOPPLER_OVERRIDE_LEFT = null;
state.USER_DOPPLER_OVERRIDE_RIGHT = null;

// Timer trackers for override duration limits
state.leftDopplerOverrideTimerId = null;
state.rightDopplerOverrideTimerId = null;

// EDITABLE: Time limit (in ms) before override resets to auto (e.g., 60000 = 60 seconds)
export const DOPPLER_OVERRIDE_DURATION_MS = 60000;

// Set to true to force SHOW_DOPPLER_RADAR = true for testing (otherwise depends on active rain).
export const FORCE_DOPPLER_RADAR = false;

// --- RainViewer Config for Left and Right Circle Cells ---
export const RAINVIEWER_ZOOM_LEFT = 5;       // Zoom level for far view (e.g. 5 = ~600 miles)
export const RAINVIEWER_ZOOM_RIGHT = 7;      // Zoom level for close-up view (e.g. 7 = ~150 miles)
export const RAINVIEWER_TILE_SIZE = 512;     // Tile size for RainViewer tiles (256 or 512)
export const RAINVIEWER_COLOR_SCHEME = 1;    // Color scheme (1 is Universal Blue, free personal use standard)

// Default precipitation thresholds (minimum active pixels inside viewport circle)
export const RAINVIEWER_PRECIPITATION_PIXEL_THRESHOLD_LEFT = 300;
export const RAINVIEWER_PRECIPITATION_PIXEL_THRESHOLD_RIGHT = 1200;

state.latestRainViewerData = null;

// Oklahoma state boundary coordinates (143 simplified points in [longitude, latitude] format)
const OKLAHOMA_COORDINATES = [
  [-100.0004,34.7464],[-100.0004,36.4997],[-103.0024,36.5004],[-103.0022,37.0001],
  [-102.0422,36.9931],[-100.1157,37.0022],[-94.6181,36.9981],[-94.6179,36.4994],
  [-94.4312,35.3943],[-94.4859,33.6379],[-94.4907,33.6256],[-94.5284,33.616],
  [-94.661,33.6603],[-94.7351,33.6913],[-94.7606,33.7271],[-94.8225,33.7327],
  [-94.8693,33.7459],[-95.0395,33.8606],[-95.0673,33.9174],[-95.2194,33.9616],
  [-95.2311,33.9604],[-95.2529,33.9336],[-95.2482,33.9123],[-95.2555,33.892],
  [-95.2876,33.8736],[-95.4078,33.8663],[-95.5443,33.8801],[-95.5521,33.8884],
  [-95.5491,33.9079],[-95.5594,33.9302],[-95.5997,33.9342],[-95.7572,33.8673],
  [-95.7636,33.848],[-95.8247,33.8377],[-95.9499,33.8575],[-96.0975,33.8475],
  [-96.1481,33.8378],[-96.1701,33.7692],[-96.1817,33.7585],[-96.2205,33.7474],
  [-96.3047,33.7459],[-96.3696,33.7168],[-96.4234,33.7764],[-96.448,33.781],
  [-96.5003,33.7726],[-96.6129,33.8339],[-96.6158,33.8534],[-96.6115,33.8753],
  [-96.6154,33.8811],[-96.6586,33.9001],[-96.6723,33.8996],[-96.6786,33.8928],
  [-96.6946,33.85],[-96.7124,33.8316],[-96.7616,33.8244],[-96.8561,33.8475],
  [-96.883,33.868],[-96.8957,33.8964],[-96.8994,33.9337],[-96.9074,33.95],
  [-96.9221,33.9596],[-96.9729,33.9357],[-96.9856,33.8865],[-97.048,33.8179],
  [-97.0924,33.7332],[-97.1072,33.7211],[-97.1211,33.7172],[-97.1513,33.7226],
  [-97.1722,33.7375],[-97.2048,33.7999],[-97.205,33.8189],[-97.1997,33.8273],
  [-97.1716,33.8353],[-97.1666,33.8473],[-97.1808,33.8952],[-97.2109,33.9161],
  [-97.2265,33.9146],[-97.3108,33.8725],[-97.3729,33.8195],[-97.4265,33.8194],
  [-97.4531,33.8285],[-97.4629,33.8418],[-97.4515,33.8709],[-97.451,33.8914],
  [-97.4581,33.9016],[-97.4865,33.917],[-97.501,33.9196],[-97.555,33.8973],
  [-97.5874,33.9025],[-97.5971,33.9179],[-97.5896,33.9536],[-97.6091,33.9681],
  [-97.6562,33.9895],[-97.6718,33.9914],[-97.6931,33.9837],[-97.7337,33.9364],
  [-97.7853,33.8907],[-97.8343,33.8577],[-97.8774,33.8502],[-97.9667,33.8819],
  [-97.9779,33.8899],[-97.9534,33.9364],[-97.9457,33.9898],[-97.9835,34.0016],
  [-98.0411,33.9935],[-98.0853,34.0033],[-98.1691,34.1142],[-98.2939,34.133],
  [-98.3254,34.151],[-98.364,34.1571],[-98.3832,34.1478],[-98.4005,34.1218],
  [-98.4751,34.0643],[-98.5042,34.0724],[-98.5537,34.1337],[-98.5998,34.1606],
  [-98.6523,34.161],[-98.7002,34.136],[-98.7656,34.1364],[-98.8584,34.1527],
  [-98.9667,34.2012],[-99.0603,34.2048],[-99.1192,34.2017],[-99.1909,34.2153],
  [-99.2116,34.2922],[-99.2114,34.3379],[-99.2613,34.4035],[-99.3567,34.4421],
  [-99.3986,34.3758],[-99.4072,34.3726],[-99.4408,34.3741],[-99.4535,34.3888],
  [-99.5154,34.4143],[-99.5744,34.4183],[-99.6168,34.3754],[-99.6639,34.3737],
  [-99.695,34.3783],[-99.7672,34.4305],[-99.8848,34.547],[-99.9232,34.5746],
  [-99.9546,34.5782],[-100.0004,34.5605],[-100.0004,34.7464]
];

export function generateOklahomaPath(zoom, x_start, y_start) {
  return OKLAHOMA_COORDINATES.map((pt, i) => {
    const tileCoords = getTileCoords(pt[1], pt[0], zoom);
    const x = (tileCoords.x - x_start).toFixed(4);
    const y = (tileCoords.y - y_start).toFixed(4);
    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ') + ' Z';
}

export function isTulsaArea(lat, lon) {
  return lat >= 35.80 && lat <= 36.40 && lon >= -96.30 && lon <= -95.60;
}

// --- Doppler Radar Zoom & Pan Config (Active only when SHOW_DOPPLER_RADAR is true) ---
// LEFT Circle Cell (Far/Wide View) - Fallback NWS radar config
export const RADAR_ZOOM_LEFT = 3.1;           // EDITABLE: Zoom level for far view (1.0 = covers container, e.g. 1.1 for slight zoom)
export const RADAR_OFFSET_X_LEFT = '0%';      // EDITABLE: Horizontal center offset (positive = right, negative = left)
export const RADAR_OFFSET_Y_LEFT = '7.5%';      // EDITABLE: Vertical center offset (positive = down, negative = up)

// RIGHT Circle Cell (Local/Zoomed View)
export const RADAR_ZOOM_RIGHT = 4.8;          // EDITABLE: Zoom level for local view (e.g. 1.6 to zoom in closer)
export const RADAR_OFFSET_X_RIGHT = '-10%';    // EDITABLE: Horizontal center offset (positive = right, e.g. '10%')
export const RADAR_OFFSET_Y_RIGHT = '3.5%';    // EDITABLE: Vertical center offset (positive = down, negative = up)

// --- Doppler Radar Playback Config ---
export const RADAR_LOOP_SPEED_MS = 500;     // EDITABLE: Time each frame is fully visible (in milliseconds)
export const RADAR_FADE_DURATION_MS = 200;  // EDITABLE: Transition duration for cross-fade (in milliseconds)
export const RADAR_LAST_FRAME_FADE_MS = 1500; // EDITABLE: Time the last frame takes to slowly fade out on loop restart (in ms)
export const RADAR_FRAME_COUNT = 12;        // EDITABLE: Number of recent radar frames to loop (default is 6)
export const RADAR_OUTER_STROKE_WIDTH = '0.7vw'; // EDITABLE: Outer border thickness
export const RADAR_INNER_STROKE_WIDTH = '0.3vw'; // EDITABLE: Inner coverage circle border thickness (left only)
export const RADAR_ZOOM_RATIO = 1.5;          // EDITABLE: Zoom ratio between Left (Far) and Right (Closeup) Doppler (e.g. 2 for 2x, 3 for 3x)
export const RADAR_SCALE_FACTOR = 2 / RADAR_ZOOM_RATIO; // CSS scale factor for left frame (e.g. 0.6667 for 3x zoom ratio)
export const RADAR_INNER_CIRCLE_DIAMETER = '39%'; // EDITABLE: Size of the inner coverage/reference circle on the far radar (e.g. '33.33%' for 3x zoom, '50%' for 2x zoom)
export const RADAR_RING_25_DIAMETER_RIGHT = '31.85%'; // EDITABLE: Size of the 25-mile range circle on the right radar (25mi radius / 78.5mi total radius)
export const RADAR_RING_50_DIAMETER_RIGHT = '63.69%'; // EDITABLE: Size of the 50-mile range circle on the right radar (50mi radius / 78.5mi total radius)
export const RADAR_RING_25_STROKE_RIGHT = '0.3vw';  // Thickness of the 25-mile range circle on the right radar
export const RADAR_RING_50_STROKE_RIGHT = '0.3vw';  // Thickness of the 50-mile range circle on the right radar
export const RADAR_SWEEP_LINE_WIDTH = '0.48vw';     // EDITABLE: Thickness of the twirling radar sweep line (double standard 0.24vw)
export const RADAR_FADE_TRANSITION_TIMING = 'ease-in-out'; // EDITABLE: Easing curve for cross-fade transition
const RADAR_GPU_ACCELERATION = false; // EDITABLE: Set to true to force GPU hardware acceleration for smooth fades
export const RADAR_BLUR_AMOUNT = '0vw';              // EDITABLE: Set to '0vw' to disable blur entirely, or e.g. '0.04vw' to smooth edges

// --- Doppler Radar Basemap Config (JCV) ---
// CARTO recently began stamping "API KEY REQUIRED" on unauthenticated dark_all tiles.
// When RADAR_CARTO_API_KEY is '' (default), uses keyless Esri World Dark Gray Reference + Base (0 watermarks, 0 keys).
// If you ever get a free key at carto.com/basemaps/apikey, paste it below to switch back to CARTO dark_all.
const RADAR_CARTO_API_KEY = 'cb1_5ljc_1_ddcd0e4aaf2f8115cca69a2c';                        // EDITABLE: Optional free CARTO API key (leave '' for keyless Esri Dark Gray)
const RADAR_MAP_BG_OPACITY_DESKTOP = 0.15;             // EDITABLE Desktop: Subtle basemap opacity ("o") per HUD rule
const RADAR_MAP_BG_OPACITY_MOBILE = 0.15;              // EDITABLE Mobile: Subtle basemap opacity ("o") per HUD rule
const RADAR_MAP_BG_BRIGHTNESS_DESKTOP = 0.72;          // EDITABLE Desktop: Darkens Esri charcoal land so mix-blend-mode:lighten stays transparent over purple bg
const RADAR_MAP_BG_BRIGHTNESS_MOBILE = 0.72;           // EDITABLE Mobile: Basemap brightness
const RADAR_MAP_BG_CONTRAST_DESKTOP = 1.25;            // EDITABLE Desktop: Keeps faint city names & boundary lines sharp
const RADAR_MAP_BG_CONTRAST_MOBILE = 1.25;             // EDITABLE Mobile: Basemap contrast

export function applyRadarBasemapConfig() {
  const isMob = window.innerWidth <= 767;
  const op = isMob ? RADAR_MAP_BG_OPACITY_MOBILE : RADAR_MAP_BG_OPACITY_DESKTOP;
  const br = isMob ? RADAR_MAP_BG_BRIGHTNESS_MOBILE : RADAR_MAP_BG_BRIGHTNESS_DESKTOP;
  const ct = isMob ? RADAR_MAP_BG_CONTRAST_MOBILE : RADAR_MAP_BG_CONTRAST_DESKTOP;
  document.documentElement.style.setProperty('--radar-map-bg-opacity', String(op));
  document.documentElement.style.setProperty(
    '--radar-map-bg-filter',
    RADAR_CARTO_API_KEY ? 'none' : `brightness(${br}) contrast(${ct})`
  );
}
applyRadarBasemapConfig();

export function buildRadarBasemapStyles(zoom, xStart, yStart) {
  if (RADAR_CARTO_API_KEY && RADAR_CARTO_API_KEY.trim()) {
    const k = encodeURIComponent(RADAR_CARTO_API_KEY.trim());
    const tiles = [
      `https://basemaps.cartocdn.com/dark_all/${zoom}/${xStart}/${yStart}.png?key=${k}`,
      `https://basemaps.cartocdn.com/dark_all/${zoom}/${xStart + 1}/${yStart}.png?key=${k}`,
      `https://basemaps.cartocdn.com/dark_all/${zoom}/${xStart}/${yStart + 1}.png?key=${k}`,
      `https://basemaps.cartocdn.com/dark_all/${zoom}/${xStart + 1}/${yStart + 1}.png?key=${k}`
    ];
    return {
      backgroundImage: tiles.map(u => `url('${u}')`).join(', '),
      backgroundPosition: '0% 0%, 100% 0%, 0% 100%, 100% 100%',
      backgroundSize: '50% 50%, 50% 50%, 50% 50%, 50% 50%'
    };
  }

  // Keyless Esri World Dark Gray Canvas: Reference labels/roads layered over Dark Gray Base (note z/y/x order)
  const refBase = 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile';
  const mapBase = 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile';
  const layers = [
    `${refBase}/${zoom}/${yStart}/${xStart}`,
    `${refBase}/${zoom}/${yStart}/${xStart + 1}`,
    `${refBase}/${zoom}/${yStart + 1}/${xStart}`,
    `${refBase}/${zoom}/${yStart + 1}/${xStart + 1}`,
    `${mapBase}/${zoom}/${yStart}/${xStart}`,
    `${mapBase}/${zoom}/${yStart}/${xStart + 1}`,
    `${mapBase}/${zoom}/${yStart + 1}/${xStart}`,
    `${mapBase}/${zoom}/${yStart + 1}/${xStart + 1}`
  ];
  return {
    backgroundImage: layers.map(u => `url('${u}')`).join(', '),
    backgroundPosition: '0% 0%, 100% 0%, 0% 100%, 100% 100%, 0% 0%, 100% 0%, 0% 100%, 100% 100%',
    backgroundSize: '50% 50%, 50% 50%, 50% 50%, 50% 50%, 50% 50%, 50% 50%, 50% 50%, 50% 50%'
  };
}
