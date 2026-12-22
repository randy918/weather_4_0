// =============================================================================
// snow/snow-config.js
// Falling snow flake configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// --- CONFIG: Snow Flake Animation ---
export const SNOW_ENABLED = false;                        // Set to false to disable all canvas drawing
export const SNOW_DIAL_MASK_PERCENT = 95;                 // EDITABLE: Percentage of dial radius to mask/block snow (e.g., 100 for full size, 99 for slight buffer, 2 for a tiny center dot)
export const SNOW_FLAKE_RADIUS_MIN_DESKTOP = 1.0;         // Minimum snowflake radius in pixels (Desktop)
export const SNOW_FLAKE_RADIUS_MIN_MOBILE = 0.6;          // Minimum snowflake radius in pixels (Mobile)
export const SNOW_FLAKE_RADIUS_MAX_DESKTOP = 3.5;         // Maximum snowflake radius in pixels (Desktop)
export const SNOW_FLAKE_RADIUS_MAX_MOBILE = 2.0;          // Maximum snowflake radius in pixels (Mobile)
export const SNOW_FLAKE_SPEED_MIN = 0.5;                  // Minimum speed in pixels per frame
export const SNOW_FLAKE_SPEED_MAX = 2.2;                  // Maximum speed in pixels per frame
export const SNOW_FLAKE_OPACITY_MIN = 0.2;                // Minimum snowflake opacity (0.0 to 1.0)
export const SNOW_FLAKE_OPACITY_MAX = 0.85;               // Maximum snowflake opacity (0.0 to 1.0)
export const SNOW_FLAKE_DRIFT_AMPLITUDE = 1.2;            // Amplitude of horizontal sway (drift)
export const SNOW_WIND_DRIFT_RATIO = 0.5;                 // Ratio of additional drift per 1 mph of East-West wind speed

// --- CONFIG: Dynamic Snow Density ---
export const SNOW_MIN_SPAWN_INTERVAL_MS = 100;            // Heavy snow spawn interval in milliseconds
export const SNOW_MAX_SPAWN_INTERVAL_MS = 1200;           // Light snow spawn interval in milliseconds
export const SNOW_LIGHT_THRESHOLD_MM = 0.1;               // Minimum snow rate in mm/h to trigger animation
export const SNOW_HEAVY_THRESHOLD_MM = 5.0;               // Snow rate in mm/h considered max heavy snow

state.currentSnowSpawnIntervalMs = SNOW_MAX_SPAWN_INTERVAL_MS;
state.isSnowingCurrently = false;

document.documentElement.style.setProperty('--snow-enabled', SNOW_ENABLED);
document.documentElement.style.setProperty('--snow-flake-radius-min-desktop', SNOW_FLAKE_RADIUS_MIN_DESKTOP + 'px');
document.documentElement.style.setProperty('--snow-flake-radius-min-mobile', SNOW_FLAKE_RADIUS_MIN_MOBILE + 'px');
document.documentElement.style.setProperty('--snow-flake-radius-max-desktop', SNOW_FLAKE_RADIUS_MAX_DESKTOP + 'px');
document.documentElement.style.setProperty('--snow-flake-radius-max-mobile', SNOW_FLAKE_RADIUS_MAX_MOBILE + 'px');
document.documentElement.style.setProperty('--snow-flake-speed-min', SNOW_FLAKE_SPEED_MIN);
document.documentElement.style.setProperty('--snow-flake-speed-max', SNOW_FLAKE_SPEED_MAX);
document.documentElement.style.setProperty('--snow-flake-opacity-min', SNOW_FLAKE_OPACITY_MIN);
document.documentElement.style.setProperty('--snow-flake-opacity-max', SNOW_FLAKE_OPACITY_MAX);
document.documentElement.style.setProperty('--snow-flake-drift-amplitude', SNOW_FLAKE_DRIFT_AMPLITUDE);
document.documentElement.style.setProperty('--snow-wind-drift-ratio', SNOW_WIND_DRIFT_RATIO);
document.documentElement.style.setProperty('--snow-min-spawn-interval-ms', SNOW_MIN_SPAWN_INTERVAL_MS + 'ms');
document.documentElement.style.setProperty('--snow-max-spawn-interval-ms', SNOW_MAX_SPAWN_INTERVAL_MS + 'ms');
document.documentElement.style.setProperty('--snow-light-threshold-mm', SNOW_LIGHT_THRESHOLD_MM);
document.documentElement.style.setProperty('--snow-heavy-threshold-mm', SNOW_HEAVY_THRESHOLD_MM);
document.documentElement.style.setProperty('--snow-spawn-interval-ms', state.currentSnowSpawnIntervalMs + 'ms');
document.documentElement.style.setProperty('--snow-dial-mask-percent', SNOW_DIAL_MASK_PERCENT);
