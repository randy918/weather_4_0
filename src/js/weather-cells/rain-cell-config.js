// =============================================================================
// weather-cells/rain-cell-config.js
// Animated rain weather cell configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { urlParams } from '../core/settings.js';

// =========================================================================
// --- CONFIG: Animated Rain Weather Cells (4 Categories: Light / Medium / Heavy / Extreme) (JCV) ---
// =========================================================================
export const RAIN_CELL_ENABLED = true;                                              // EDITABLE: Master enable/disable animated rain cells
state.TEST_RAIN_CELLS_SHOW_ALL_FOUR = false || urlParams.get('test_rain_cells') === 'true'; // EDITABLE: Preview all 4 rain categories in 8-day row (?test_rain_cells=true or window.toggleRainCellsDemo())

// Unified rain cell background (transparent = inherits dark page background, standing out from daytime cloud shots like snow)
const RAIN_CELL_BG = 'transparent';

// Rain streak counts per single cell width (Desktop & Mobile) — rises distinctly with category
export const RAIN_CELL_LIGHT_COUNT_DESKTOP = 14;
export const RAIN_CELL_LIGHT_COUNT_MOBILE = 10;
export const RAIN_CELL_MEDIUM_COUNT_DESKTOP = 32;
export const RAIN_CELL_MEDIUM_COUNT_MOBILE = 22;
export const RAIN_CELL_HEAVY_COUNT_DESKTOP = 62;
export const RAIN_CELL_HEAVY_COUNT_MOBILE = 42;
export const RAIN_CELL_EXTREME_COUNT_DESKTOP = 105;
export const RAIN_CELL_EXTREME_COUNT_MOBILE = 68;
export const RAIN_CELL_HOURLY_COUNT_SCALE = 0.55;                                   // Narrower 24-hour slots scale streak density cleanly

// Rain streak lengths in px (relative scale multiplier) & widths in px (Desktop & Mobile)
export const RAIN_CELL_STREAK_LEN_DESKTOP = { light: 9,  medium: 14, heavy: 20, extreme: 28 };
export const RAIN_CELL_STREAK_LEN_MOBILE  = { light: 6,  medium: 10, heavy: 14, extreme: 20 };
export const RAIN_CELL_STREAK_WIDTH_DESKTOP = { light: 1.6,  medium: 1.15, heavy: 1.45, extreme: 1.85 };
export const RAIN_CELL_STREAK_WIDTH_MOBILE  = { light: 1.25, medium: 0.9,  heavy: 1.15, extreme: 1.45 };

// Fall speed (px/sec base) & wind slant (degrees from vertical)
export const RAIN_CELL_SPEED_DESKTOP = { light: 185, medium: 285, heavy: 410, extreme: 540 };
export const RAIN_CELL_SPEED_MOBILE  = { light: 135, medium: 210, heavy: 300, extreme: 400 };
export const RAIN_CELL_WIND_ANGLE_DEG = { light: 0, medium: 12, heavy: 24, extreme: 24 };

// Splash crowns & bottom ripples per category
export const RAIN_CELL_SPLASH_ENABLED = true;
export const RAIN_CELL_SPLASH_CHANCE = { light: 0.45, medium: 0.75, heavy: 0.92, extreme: 1.0 };
export const RAIN_CELL_SPLASH_MAX_ACTIVE = { light: 8, medium: 16, heavy: 28, extreme: 42 };

// Wet-glass clinging droplets & slow trickling streaks on the cell face (higher categories look wet & obscured)
export const RAIN_CELL_GLASS_DROPS_DESKTOP = { light: 0, medium: 4, heavy: 14, extreme: 28 };
export const RAIN_CELL_GLASS_DROPS_MOBILE  = { light: 0, medium: 3, heavy: 10, extreme: 20 };

// Rain colors & wet-glass mist/obscurity overlays (Desktop & Mobile) — unified electric sky-blue rain standard
export const RAIN_CELL_STREAK_COLOR_RGB = '0, 152, 255';
export const RAIN_CELL_SPLASH_COLOR_RGB = '40, 175, 255';
export const RAIN_CELL_BRIGHT_TARGET_RGB = '215, 245, 255';                         // Target bright icy-white hue for JCV brightness boost
// Light-rain brightness boost degree (0.0 = base blue, 1.0 = full bright icy-white) (JCV)
export const RAIN_CELL_LIGHT_BRIGHTNESS_DESKTOP = 0.0;
export const RAIN_CELL_LIGHT_BRIGHTNESS_MOBILE  = 0.0;
// Rain & Snow mixed-cell rain brightness & layer order so rain stands out clearly over snow (JCV)
export const RAIN_AND_SNOW_RAIN_BRIGHTNESS_DESKTOP = 0.72;
export const RAIN_AND_SNOW_RAIN_BRIGHTNESS_MOBILE  = 0.78;
const RAIN_AND_SNOW_RAIN_LAYER_Z_DESKTOP = 2;
const RAIN_AND_SNOW_RAIN_LAYER_Z_MOBILE  = 2;
const RAIN_AND_SNOW_SNOW_LAYER_Z_DESKTOP = 1;
const RAIN_AND_SNOW_SNOW_LAYER_Z_MOBILE  = 1;
export const RAIN_CELL_OPACITY_MIN = { light: 0.62, medium: 0.68, heavy: 0.73, extreme: 0.73 };
export const RAIN_CELL_OPACITY_MAX = { light: 0.86, medium: 0.92, heavy: 0.97, extreme: 0.97 };

// Progressive wet-glass haze / mist veil opacity & blur (0 = clean dark background matching snow cells; raise to fog heavy/extreme cells)
const RAIN_CELL_HAZE_OPACITY_LIGHT = 0.0;
const RAIN_CELL_HAZE_OPACITY_MEDIUM = 0.0;
const RAIN_CELL_HAZE_OPACITY_HEAVY = 0.0;
const RAIN_CELL_HAZE_OPACITY_EXTREME = 0.0;
const RAIN_CELL_SHEEN_OPACITY_MEDIUM_DESKTOP = 0.0;
const RAIN_CELL_SHEEN_OPACITY_MEDIUM_MOBILE = 0.0;
const RAIN_CELL_SHEEN_OPACITY_HEAVY_DESKTOP = 0.0;
const RAIN_CELL_SHEEN_OPACITY_HEAVY_MOBILE = 0.0;
const RAIN_CELL_SHEEN_OPACITY_EXTREME_DESKTOP = 0.0;
const RAIN_CELL_SHEEN_OPACITY_EXTREME_MOBILE = 0.0;
export const RAIN_CELL_VEIL_ALPHA_HEAVY_DESKTOP = 0.0;
export const RAIN_CELL_VEIL_ALPHA_HEAVY_MOBILE = 0.0;
export const RAIN_CELL_VEIL_ALPHA_EXTREME_DESKTOP = 0.0;
export const RAIN_CELL_VEIL_ALPHA_EXTREME_MOBILE = 0.0;
const RAIN_CELL_BLUR_MEDIUM_PX = '0px';
const RAIN_CELL_BLUR_HEAVY_PX = '0px';
const RAIN_CELL_BLUR_EXTREME_PX = '0px';
export const RAIN_CELL_BOTTOM_MIST_HEIGHT = { light: '6%', medium: '10%', heavy: '14%', extreme: '18%' };
export const RAIN_CELL_BOTTOM_MIST_ALPHA = { light: 0.04, medium: 0.08, heavy: 0.14, extreme: 0.20 };

document.documentElement.style.setProperty('--rain-cell-bg', RAIN_CELL_BG);
document.documentElement.style.setProperty('--rain-cell-light-brightness-desktop', RAIN_CELL_LIGHT_BRIGHTNESS_DESKTOP);
document.documentElement.style.setProperty('--rain-cell-light-brightness-mobile', RAIN_CELL_LIGHT_BRIGHTNESS_MOBILE);
document.documentElement.style.setProperty('--rain-and-snow-rain-brightness-desktop', RAIN_AND_SNOW_RAIN_BRIGHTNESS_DESKTOP);
document.documentElement.style.setProperty('--rain-and-snow-rain-brightness-mobile', RAIN_AND_SNOW_RAIN_BRIGHTNESS_MOBILE);
document.documentElement.style.setProperty('--rain-and-snow-rain-z-desktop', RAIN_AND_SNOW_RAIN_LAYER_Z_DESKTOP);
document.documentElement.style.setProperty('--rain-and-snow-rain-z-mobile', RAIN_AND_SNOW_RAIN_LAYER_Z_MOBILE);
document.documentElement.style.setProperty('--rain-and-snow-snow-z-desktop', RAIN_AND_SNOW_SNOW_LAYER_Z_DESKTOP);
document.documentElement.style.setProperty('--rain-and-snow-snow-z-mobile', RAIN_AND_SNOW_SNOW_LAYER_Z_MOBILE);
document.documentElement.style.setProperty('--rain-cell-haze-light', RAIN_CELL_HAZE_OPACITY_LIGHT);
document.documentElement.style.setProperty('--rain-cell-haze-medium', RAIN_CELL_HAZE_OPACITY_MEDIUM);
document.documentElement.style.setProperty('--rain-cell-haze-heavy', RAIN_CELL_HAZE_OPACITY_HEAVY);
document.documentElement.style.setProperty('--rain-cell-haze-extreme', RAIN_CELL_HAZE_OPACITY_EXTREME);
document.documentElement.style.setProperty('--rain-cell-sheen-medium-desktop', RAIN_CELL_SHEEN_OPACITY_MEDIUM_DESKTOP);
document.documentElement.style.setProperty('--rain-cell-sheen-medium-mobile', RAIN_CELL_SHEEN_OPACITY_MEDIUM_MOBILE);
document.documentElement.style.setProperty('--rain-cell-sheen-heavy-desktop', RAIN_CELL_SHEEN_OPACITY_HEAVY_DESKTOP);
document.documentElement.style.setProperty('--rain-cell-sheen-heavy-mobile', RAIN_CELL_SHEEN_OPACITY_HEAVY_MOBILE);
document.documentElement.style.setProperty('--rain-cell-sheen-extreme-desktop', RAIN_CELL_SHEEN_OPACITY_EXTREME_DESKTOP);
document.documentElement.style.setProperty('--rain-cell-sheen-extreme-mobile', RAIN_CELL_SHEEN_OPACITY_EXTREME_MOBILE);
document.documentElement.style.setProperty('--rain-cell-blur-medium', RAIN_CELL_BLUR_MEDIUM_PX);
document.documentElement.style.setProperty('--rain-cell-blur-heavy', RAIN_CELL_BLUR_HEAVY_PX);
document.documentElement.style.setProperty('--rain-cell-blur-extreme', RAIN_CELL_BLUR_EXTREME_PX);
