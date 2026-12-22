// =============================================================================
// weather-cells/snow-cell-config.js
// Animated snow weather cell configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { urlParams } from '../core/settings.js';

// =========================================================================
// --- CONFIG: Animated Snow Weather Cells (3 States: Light / Medium / Heavy) (JCV) ---
// =========================================================================
export const SNOW_CELL_MODE = 'canvas';                      // EDITABLE: 'canvas' (real flake-by-flake landing & accumulation) or 'css' (snap-back to CSS flakes + SVG drift)
export const SNOW_CELL_ACCUMULATION_ENABLED = true;          // EDITABLE TOGGLE: Show snow accumulating along the upper part of the cell's lower edge
export const TEST_SNOW_CELLS_SHOW_ALL_THREE = false || urlParams.get('test_snow_cells') === 'true'; // EDITABLE: Preview all 3 snow states in 8-day row

// Global snow drop speed multiplier (1.0 = original speed, 0.5 = half speed / gentler fall)
export const SNOW_CELL_DROP_RATE_SCALE_DESKTOP = 0.5;        // EDITABLE Desktop: Drop speed multiplier
export const SNOW_CELL_DROP_RATE_SCALE_MOBILE = 0.5;         // EDITABLE Mobile: Drop speed multiplier

// Global snowflake group size multiplier (1.0 = original size, 0.5 = 50% smaller flakes & accumulation)
export const SNOW_CELL_FLAKE_SIZE_SCALE_DESKTOP = 0.5;       // EDITABLE Desktop: Flake group size & accumulation scale
export const SNOW_CELL_FLAKE_SIZE_SCALE_MOBILE = 0.5;        // EDITABLE Mobile: Flake group size & accumulation scale

// Physics-accurate mini-canvas accumulation parameters (Desktop & Mobile)
export const SNOW_CELL_CANVAS_DEPOSIT_SCALE_DESKTOP = 0.72;  // EDITABLE Desktop: Snow height added per landing flake (relative to flake radius)
export const SNOW_CELL_CANVAS_DEPOSIT_SCALE_MOBILE = 0.72;   // EDITABLE Mobile: Snow height added per landing flake
export const SNOW_CELL_CANVAS_SPREAD_PX_DESKTOP = 4;         // EDITABLE Desktop: Horizontal spread radius (px) when a flake settles
export const SNOW_CELL_CANVAS_SPREAD_PX_MOBILE = 3;          // EDITABLE Mobile: Horizontal spread radius (px) when a flake settles
export const SNOW_CELL_CANVAS_MAX_SLOPE = 1.15;              // EDITABLE: Angle-of-repose slumping threshold (px per column) for organic mounds
export const SNOW_CELL_CANVAS_LIGHT_MAX_HEIGHT_PCT = 26;     // EDITABLE: Per-column cap (% of cell height) for light snow
export const SNOW_CELL_CANVAS_MEDIUM_MAX_HEIGHT_PCT = 30;    // EDITABLE: Per-column cap (% of cell height) for medium snow
export const SNOW_CELL_CANVAS_HEAVY_MAX_HEIGHT_PCT = 40;     // EDITABLE: Per-column cap (% of cell height) for heavy snow
export const SNOW_CELL_CANVAS_RESET_THRESHOLD_PCT = 20;      // EDITABLE: Average bottom fill (%) that triggers smooth fade & fresh accumulation
export const SNOW_CELL_CANVAS_FADE_DURATION_S = 2.5;         // EDITABLE: Fade-out duration (seconds) when accumulated snow resets
export const SNOW_CELL_CANVAS_INITIAL_SEED_FLAKES = 0;       // EDITABLE: Pre-landed flakes on load (0 = watch it build cleanly from the first flake)

// Unified snow cell background (transparent = inherits the dark natural page background for both day and night)
const SNOW_CELL_BG = 'transparent';

// Flake counts per single cell width (Desktop & Mobile)
export const SNOW_CELL_LIGHT_COUNT_DESKTOP = 12;
export const SNOW_CELL_LIGHT_COUNT_MOBILE = 8;
export const SNOW_CELL_MEDIUM_COUNT_DESKTOP = 24;
export const SNOW_CELL_MEDIUM_COUNT_MOBILE = 16;
export const SNOW_CELL_HEAVY_COUNT_DESKTOP = 42;
export const SNOW_CELL_HEAVY_COUNT_MOBILE = 28;
export const SNOW_CELL_HOURLY_COUNT_SCALE = 0.55;            // Narrower 24-hour slots scale flake density cleanly

// Flake sizes in vw (Desktop & Mobile)
export const SNOW_CELL_LIGHT_SIZE_MIN_DESKTOP = 0.22;
export const SNOW_CELL_LIGHT_SIZE_MAX_DESKTOP = 0.48;
export const SNOW_CELL_LIGHT_SIZE_MIN_MOBILE = 0.45;
export const SNOW_CELL_LIGHT_SIZE_MAX_MOBILE = 0.85;

export const SNOW_CELL_MEDIUM_SIZE_MIN_DESKTOP = 0.26;
export const SNOW_CELL_MEDIUM_SIZE_MAX_DESKTOP = 0.62;
export const SNOW_CELL_MEDIUM_SIZE_MIN_MOBILE = 0.50;
export const SNOW_CELL_MEDIUM_SIZE_MAX_MOBILE = 1.05;

export const SNOW_CELL_HEAVY_SIZE_MIN_DESKTOP = 0.30;
export const SNOW_CELL_HEAVY_SIZE_MAX_DESKTOP = 0.78;
export const SNOW_CELL_HEAVY_SIZE_MIN_MOBILE = 0.55;
export const SNOW_CELL_HEAVY_SIZE_MAX_MOBILE = 1.25;

// Base fall duration in seconds (scaled by SNOW_CELL_DROP_RATE_SCALE_*)
export const SNOW_CELL_LIGHT_DURATION_MIN_S = 4.2;
export const SNOW_CELL_LIGHT_DURATION_MAX_S = 7.0;
export const SNOW_CELL_MEDIUM_DURATION_MIN_S = 3.0;
export const SNOW_CELL_MEDIUM_DURATION_MAX_S = 5.4;
export const SNOW_CELL_HEAVY_DURATION_MIN_S = 2.0;
export const SNOW_CELL_HEAVY_DURATION_MAX_S = 3.8;

// Horizontal drift amplitude (Desktop & Mobile)
export const SNOW_CELL_SWAY_PX_DESKTOP = 10;
export const SNOW_CELL_SWAY_PX_MOBILE = 6;

// Flake appearance
export const SNOW_CELL_FLAKE_COLOR = '#ffffff';
export const SNOW_CELL_FLAKE_OPACITY_MIN = 0.42;
export const SNOW_CELL_FLAKE_OPACITY_MAX = 0.96;

// Bottom-edge snow accumulation heights & colors (Desktop & Mobile)
const SNOW_CELL_ACCUMULATION_LIGHT_HEIGHT_DESKTOP = '11%';
const SNOW_CELL_ACCUMULATION_LIGHT_HEIGHT_MOBILE = '13%';
const SNOW_CELL_ACCUMULATION_MEDIUM_HEIGHT_DESKTOP = '19%';
const SNOW_CELL_ACCUMULATION_MEDIUM_HEIGHT_MOBILE = '21%';
const SNOW_CELL_ACCUMULATION_HEAVY_HEIGHT_DESKTOP = '29%';
const SNOW_CELL_ACCUMULATION_HEAVY_HEIGHT_MOBILE = '31%';
export const SNOW_CELL_ACCUMULATION_FRONT_COLOR = 'rgba(255, 255, 255, 0.96)';
export const SNOW_CELL_ACCUMULATION_BACK_COLOR = 'rgba(222, 244, 255, 0.65)';
const SNOW_CELL_ACCUMULATION_GROW_DURATION_S = 6;     // Gentle initial buildup duration (0 = instant)

document.documentElement.style.setProperty('--snow-cell-bg', SNOW_CELL_BG);
document.documentElement.style.setProperty('--snow-cell-flake-color', SNOW_CELL_FLAKE_COLOR);
document.documentElement.style.setProperty('--snow-cell-drop-rate-scale-desktop', SNOW_CELL_DROP_RATE_SCALE_DESKTOP);
document.documentElement.style.setProperty('--snow-cell-drop-rate-scale-mobile', SNOW_CELL_DROP_RATE_SCALE_MOBILE);
document.documentElement.style.setProperty('--snow-cell-flake-size-scale-desktop', SNOW_CELL_FLAKE_SIZE_SCALE_DESKTOP);
document.documentElement.style.setProperty('--snow-cell-flake-size-scale-mobile', SNOW_CELL_FLAKE_SIZE_SCALE_MOBILE);
document.documentElement.style.setProperty('--snow-cell-accumulation-display', SNOW_CELL_ACCUMULATION_ENABLED ? 'block' : 'none');
document.documentElement.style.setProperty('--snow-cell-accumulation-light-height-desktop', SNOW_CELL_ACCUMULATION_LIGHT_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--snow-cell-accumulation-light-height-mobile', SNOW_CELL_ACCUMULATION_LIGHT_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--snow-cell-accumulation-medium-height-desktop', SNOW_CELL_ACCUMULATION_MEDIUM_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--snow-cell-accumulation-medium-height-mobile', SNOW_CELL_ACCUMULATION_MEDIUM_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--snow-cell-accumulation-heavy-height-desktop', SNOW_CELL_ACCUMULATION_HEAVY_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--snow-cell-accumulation-heavy-height-mobile', SNOW_CELL_ACCUMULATION_HEAVY_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--snow-cell-accumulation-front-color', SNOW_CELL_ACCUMULATION_FRONT_COLOR);
document.documentElement.style.setProperty('--snow-cell-accumulation-back-color', SNOW_CELL_ACCUMULATION_BACK_COLOR);
document.documentElement.style.setProperty('--snow-cell-accumulation-grow-duration', `${SNOW_CELL_ACCUMULATION_GROW_DURATION_S}s`);
