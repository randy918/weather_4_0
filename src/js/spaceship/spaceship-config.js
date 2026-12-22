// =============================================================================
// spaceship/spaceship-config.js
// Spaceship size, position and flight configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// --- CONFIG: Spaceship Video Animation (JCV) ---
export const SPACESHIP_WIDTH_DESKTOP = '10vw';          // EDITABLE Desktop: Width of the spaceship video
export const SPACESHIP_WIDTH_MOBILE = '10vw';           // EDITABLE Mobile: Width of the spaceship video

export const SPACESHIP_BOTTOM_DESKTOP = '4vw';          // EDITABLE Desktop: Bottom offset of the spaceship video
export const SPACESHIP_BOTTOM_MOBILE = '4vw';           // EDITABLE Mobile: Bottom offset of the spaceship video

export const SPACESHIP_LEFT_DESKTOP = '8vw';            // EDITABLE Desktop: Left offset of the spaceship video
export const SPACESHIP_LEFT_MOBILE = '8vw';             // EDITABLE Mobile: Left offset of the spaceship video

export const SPACESHIP_CROP_BOTTOM_DESKTOP = '1px';     // EDITABLE Desktop: Crop bottom edge 1px at a time to hide encoder black line
export const SPACESHIP_CROP_BOTTOM_MOBILE = '1px';      // EDITABLE Mobile: Crop bottom edge 1px at a time to hide encoder black line

export const SPACESHIP_RISE_MIN_DISTANCE_DESKTOP = 10;       // EDITABLE Desktop: Min rise distance (vw)
export const SPACESHIP_RISE_MAX_DISTANCE_DESKTOP = 75;       // EDITABLE Desktop: Max rise distance (vw)
export const SPACESHIP_RISE_MIN_DISTANCE_MOBILE = 15;        // EDITABLE Mobile: Min rise distance (vw)
export const SPACESHIP_RISE_MAX_DISTANCE_MOBILE = 65;        // EDITABLE Mobile: Max rise distance (vw)

export const SPACESHIP_RISE_MIN_DURATION_MS = 4000;          // EDITABLE: Min time to rise up
export const SPACESHIP_RISE_MAX_DURATION_MS = 8000;          // EDITABLE: Max time to rise up
export const SPACESHIP_LAND_MIN_DURATION_MS = 4000;          // EDITABLE: Min time to land
export const SPACESHIP_LAND_MAX_DURATION_MS = 8000;          // EDITABLE: Max time to land
export const SPACESHIP_HOVER_MIN_DURATION_MS = 2000;         // EDITABLE: Min time to stay in air
export const SPACESHIP_HOVER_MAX_DURATION_MS = 5000;         // EDITABLE: Max time to stay in air
export const SPACESHIP_FLOAT_MIN_DURATION_MS = 10000;        // EDITABLE: Min time to float right
export const SPACESHIP_FLOAT_MAX_DURATION_MS = 20000;        // EDITABLE: Max time to float right

export const SPACESHIP_FLOAT_CHANCE_DESKTOP = 0.40;          // EDITABLE Desktop: Probability (0-1) that a rise takes a flight (40%)
export const SPACESHIP_FLOAT_CHANCE_MOBILE = 0.40;           // EDITABLE Mobile: Probability (0-1) that a rise takes a flight (40%)
export const SPACESHIP_FLOAT_SCALE_CHANCE_DESKTOP = 0.40;    // EDITABLE Desktop: Probability (0-1) during a flight that the ship scales (40% of 40%)
export const SPACESHIP_FLOAT_SCALE_CHANCE_MOBILE = 0.40;     // EDITABLE Mobile: Probability (0-1) during a flight that the ship scales (40% of 40%)
export const SPACESHIP_FLOAT_MIN_SCALE_DESKTOP = 0.66;       // EDITABLE Desktop: Min random scale during flight (66%)
export const SPACESHIP_FLOAT_MAX_SCALE_DESKTOP = 2.00;       // EDITABLE Desktop: Max random scale during flight (200%)
export const SPACESHIP_FLOAT_MIN_SCALE_MOBILE = 0.66;        // EDITABLE Mobile: Min random scale during flight (66%)
export const SPACESHIP_FLOAT_MAX_SCALE_MOBILE = 2.00;        // EDITABLE Mobile: Max random scale during flight (200%)

state.spaceshipHoverTimeoutId = null;
state.spaceshipFloatCheckIntervalId = null;
state.spaceshipFloatFallbackTimeoutId = null;
state.spaceshipLandCleanupTimeoutId = null;
