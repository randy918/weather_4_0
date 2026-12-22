// =============================================================================
// weather-cells/freezing-rain-config.js
// Animated freezing rain weather cell configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { urlParams } from '../core/settings.js';

// =========================================================================
// --- CONFIG: Animated Rain & Snow (Mixed) + Freezing Rain Ice Cracks (JCV) ---
// =========================================================================
export const FREEZING_RAIN_CELL_ENABLED = true;                                     // EDITABLE: Master enable/disable animated freezing rain cells
state.TEST_FREEZING_RAIN_CELLS_DEMO = false || urlParams.get('test_freezing_rain') === 'true' || urlParams.get('test_wintry') === 'true'; // EDITABLE: Preview Freezing Rain + Rain & Snow in 8-day row
state.TEST_RAIN_AND_SNOW_DEMO = false || urlParams.get('test_rain_snow') === 'true' || urlParams.get('test_wintry') === 'true';          // EDITABLE: Preview Rain & Snow in 8-day row

// Unified dark background (transparent = inherits dark page background, matching snow & rain cells)
const FREEZING_RAIN_CELL_BG = 'transparent';

// Max branching white crack segments per single cell width (Desktop & Mobile)
export const FREEZING_RAIN_CRACK_MAX_SEGMENTS_DESKTOP = { light: 95, medium: 175, heavy: 280 };
export const FREEZING_RAIN_CRACK_MAX_SEGMENTS_MOBILE  = { light: 58, medium: 110, heavy: 180 };
export const FREEZING_RAIN_HOURLY_SCALE = 0.6;                                      // Narrower 24-hour slots scale crack & drop density cleanly

// Crack propagation speed (new segments added per second) & cycle reset timing
export const FREEZING_RAIN_GROW_SPEED_SEG_SEC = { light: 10, medium: 19, heavy: 32 };
export const FREEZING_RAIN_HOLD_DURATION_S = 3.2;                                   // Pause at peak cracked state before fading & regrowing
export const FREEZING_RAIN_FADE_DURATION_S = 2.0;                                   // Smooth fade-out duration before next crack cycle

// Crack line styling (crisp white ice fractures against dark background)
export const FREEZING_RAIN_CRACK_COLOR_RGB = '255, 255, 255';
export const FREEZING_RAIN_CRACK_GLOW_RGB = '220, 242, 255';
export const FREEZING_RAIN_CRACK_WIDTH_DESKTOP = 1.35;
export const FREEZING_RAIN_CRACK_WIDTH_MOBILE = 1.0;

// Sparse falling freezing-rain drops that trigger new crack nucleation points on impact
export const FREEZING_RAIN_DROP_COUNT_DESKTOP = { light: 8, medium: 15, heavy: 24 };
export const FREEZING_RAIN_DROP_COUNT_MOBILE  = { light: 5, medium: 10, heavy: 16 };
export const FREEZING_RAIN_DROP_SPEED_DESKTOP = { light: 210, medium: 310, heavy: 430 };
export const FREEZING_RAIN_DROP_SPEED_MOBILE  = { light: 155, medium: 225, heavy: 315 };

document.documentElement.style.setProperty('--freezing-rain-cell-bg', FREEZING_RAIN_CELL_BG);
