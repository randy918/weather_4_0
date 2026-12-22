// =============================================================================
// rain/rain-config.js
// Falling rain streak configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// --- CONFIG: Barometer Future Dot ---
export const BAROMETER_FUTURE_HOURS = 0; // EDITABLE: Hours ahead for the future prediction dot (0 to disable)
export const BAROMETER_FUTURE_DOT_SIZE = 3.5; // EDITABLE: Radius of the future prediction dot

// --- CONFIG: Wind Future Dot ---
export const WIND_FUTURE_HOURS = 0; // EDITABLE: Hours ahead for the future wind prediction dot (0 to disable)
export const WIND_FUTURE_DOT_SIZE = 3.5; // EDITABLE: Radius of the future wind prediction dot

// --- CONFIG: Humidity Future Dot ---
export const HUMIDITY_FUTURE_HOURS = 0; // EDITABLE: Hours ahead for the future humidity prediction dot (0 to disable)
export const HUMIDITY_FUTURE_DOT_SIZE = 3.5; // EDITABLE: Radius of the future humidity prediction dot

// --- CONFIG: Dew Point Future Dot ---
export const DEWPOINT_FUTURE_HOURS = 0; // EDITABLE: Hours ahead for the future dew point prediction dot (0 to disable)
export const DEWPOINT_FUTURE_DOT_SIZE = 3.5; // EDITABLE: Radius of the future dew point prediction dot

// --- CONFIG: Rain Drop Animation ---
export const RAIN_ENABLED = false;                        // Set to false to disable all canvas drawing
export const RAIN_DROP_WIDTH = 2;                         // Thickness of raindrop in pixels
export const RAIN_DROP_TAIL_LENGTH_VW = 12.0;             // Length of fading tail in vw units
export const RAIN_DROP_SPEED = 15;                        // Droplet speed in pixels per frame
export const RAIN_DROP_HEAD_OPACITY = 0.3;                // Opacity of the leading tip (almost white)
export const RAIN_DROP_TAIL_OPACITY = 0.0;                // Opacity of the trailing end of the tail (fading)
export const RAIN_WIND_TILT_RATIO = 2.0;                  // Ratio of tilt degrees per 1 mph of East-West wind speed

// --- CONFIG: Rain Area Layout, Fading & Opacity (JCV) ---
export const RAIN_AREA_HEIGHT_DESKTOP = '50vw';           // EDITABLE Desktop: Height of entire rain animation area (starts flush with top)
export const RAIN_AREA_HEIGHT_MOBILE = '50vw';            // EDITABLE Mobile: Height of entire rain animation area (starts flush with top)

export const RAIN_FADE_TOP_DESKTOP = '5vw';               // EDITABLE Desktop: Top fade zone from 0% to 100% opacity (e.g. '5vw', '0vw' for none)
export const RAIN_FADE_TOP_MOBILE = '5vw';                // EDITABLE Mobile: Top fade zone from 0% to 100% opacity (e.g. '5vw', '0vw' for none)

export const RAIN_FADE_BOTTOM_DESKTOP = '10vw';           // EDITABLE Desktop: Bottom fade zone from 100% to 0% opacity (e.g. '10vw', '0vw' for none)
export const RAIN_FADE_BOTTOM_MOBILE = '10vw';            // EDITABLE Mobile: Bottom fade zone from 100% to 0% opacity (e.g. '10vw', '0vw' for none)

export const RAIN_OPACITY_DESKTOP = 1.0;                  // EDITABLE Desktop: Overall opacity for rain graphics (0.0 to 1.0, e.g. 1.0 = 100%)
export const RAIN_OPACITY_MOBILE = 1.0;                   // EDITABLE Mobile: Overall opacity for rain graphics (0.0 to 1.0, e.g. 1.0 = 100%)

// --- CONFIG: Dynamic Rain Density ---
export const RAIN_MIN_SPAWN_INTERVAL_MS = 50;             // Downpour speed (heavy rain) in milliseconds
export const RAIN_MAX_SPAWN_INTERVAL_MS = 3000;           // Drizzle speed (light rain) in milliseconds
export const RAIN_LIGHT_THRESHOLD_MM = 0.1;               // Minimum rain rate in mm/h to trigger animation
export const RAIN_HEAVY_THRESHOLD_MM = 10.0;              // Rain rate in mm/h considered max downpour

state.currentRainSpawnIntervalMs = RAIN_MAX_SPAWN_INTERVAL_MS;
state.isRainingCurrently = false;

document.documentElement.style.setProperty('--rain-enabled', RAIN_ENABLED);
document.documentElement.style.setProperty('--rain-drop-width', RAIN_DROP_WIDTH + 'px');
document.documentElement.style.setProperty('--rain-drop-tail-length-vw', RAIN_DROP_TAIL_LENGTH_VW + 'vw');
document.documentElement.style.setProperty('--rain-drop-speed', RAIN_DROP_SPEED);
document.documentElement.style.setProperty('--rain-drop-head-opacity', RAIN_DROP_HEAD_OPACITY);
document.documentElement.style.setProperty('--rain-drop-tail-opacity', RAIN_DROP_TAIL_OPACITY);
document.documentElement.style.setProperty('--rain-wind-tilt-ratio', RAIN_WIND_TILT_RATIO);
document.documentElement.style.setProperty('--rain-min-spawn-interval-ms', RAIN_MIN_SPAWN_INTERVAL_MS + 'ms');
document.documentElement.style.setProperty('--rain-max-spawn-interval-ms', RAIN_MAX_SPAWN_INTERVAL_MS + 'ms');
document.documentElement.style.setProperty('--rain-light-threshold-mm', RAIN_LIGHT_THRESHOLD_MM);
document.documentElement.style.setProperty('--rain-heavy-threshold-mm', RAIN_HEAVY_THRESHOLD_MM);
document.documentElement.style.setProperty('--rain-spawn-interval-ms', state.currentRainSpawnIntervalMs + 'ms');

document.documentElement.style.setProperty('--rain-area-height-desktop', RAIN_AREA_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--rain-area-height-mobile', RAIN_AREA_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--rain-area-height', window.innerWidth <= 767 ? RAIN_AREA_HEIGHT_MOBILE : RAIN_AREA_HEIGHT_DESKTOP);

document.documentElement.style.setProperty('--rain-fade-top-desktop', RAIN_FADE_TOP_DESKTOP);
document.documentElement.style.setProperty('--rain-fade-top-mobile', RAIN_FADE_TOP_MOBILE);
document.documentElement.style.setProperty('--rain-fade-top', window.innerWidth <= 767 ? RAIN_FADE_TOP_MOBILE : RAIN_FADE_TOP_DESKTOP);

document.documentElement.style.setProperty('--rain-fade-bottom-desktop', RAIN_FADE_BOTTOM_DESKTOP);
document.documentElement.style.setProperty('--rain-fade-bottom-mobile', RAIN_FADE_BOTTOM_MOBILE);
document.documentElement.style.setProperty('--rain-fade-bottom', window.innerWidth <= 767 ? RAIN_FADE_BOTTOM_MOBILE : RAIN_FADE_BOTTOM_DESKTOP);

document.documentElement.style.setProperty('--rain-opacity-desktop', RAIN_OPACITY_DESKTOP);
document.documentElement.style.setProperty('--rain-opacity-mobile', RAIN_OPACITY_MOBILE);
document.documentElement.style.setProperty('--rain-opacity', window.innerWidth <= 767 ? RAIN_OPACITY_MOBILE : RAIN_OPACITY_DESKTOP);
