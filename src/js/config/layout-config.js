// =============================================================================
// config/layout-config.js
// Weather circle, image, text-offset and scroll layout configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { RADAR_BLUR_AMOUNT, RADAR_FADE_TRANSITION_TIMING, RADAR_FRAME_COUNT, RADAR_INNER_CIRCLE_DIAMETER, RADAR_LOOP_SPEED_MS, RADAR_RING_25_DIAMETER_RIGHT, RADAR_RING_25_STROKE_RIGHT, RADAR_RING_50_DIAMETER_RIGHT, RADAR_RING_50_STROKE_RIGHT, RADAR_SCALE_FACTOR, RADAR_SWEEP_LINE_WIDTH, RADAR_ZOOM_RATIO } from '../radar/radar-config.js';

// --- Weather Image Config (Upper Right/Left Circle Cells) ---
// EDITABLE: Size, margins, and offsets for the left and right weather circle cells.
// These variables are injected as CSS variables, allowing easy tweaks here or via CSS.
export const WEATHER_CIRCLES_NIGHT_IMAGE_FORCE_CLEAR = true; // EDITABLE: Always use clear night image ('dark-desc-clear-sky.jpg') for all nighttime conditions (does not change with cloud cover)
export const WEATHER_CIRCLES_NIGHT_IMAGE = 'img/dark-desc-clear-sky.jpg'; // EDITABLE: Nighttime background image path for weather circles
const CIRCLE_CELL_SIZE_DESKTOP = '24vw';       // EDITABLE Desktop: Diameter of the circles (resizes them)
const CIRCLE_CELL_SIZE_MOBILE = 'var(--dynamic-item-size-4)'; // EDITABLE Mobile: Diameter of the circles (matches 4-column dial size)
export const CIRCLE_CELL_TOP_DESKTOP = '8vw';         // EDITABLE Desktop: Space above the circles (top spacing)
export const CIRCLE_CELL_TOP_MOBILE = '0vw';          // EDITABLE Mobile: Space above the circles (top spacing)
export const CIRCLE_CELL_LEFT = '3vw';           // EDITABLE: Space left of the left circle cell
const CIRCLE_CELL_RIGHT = '3vw';          // EDITABLE: Space right of the right circle cell
// NOTE on Space Below: Because the circle cells are positioned 'absolute', space below them
// to the dials row is controlled by CLOCK_GRID_MARGIN_TOP_DESKTOP / MOBILE (lines 185-186)
// as well as adjusting CIRCLE_CELL_TOP above.
const CIRCLE_CELL_MARGIN_BOTTOM = '2vw';  // Legacy margin-bottom (see CLOCK_GRID_MARGIN_TOP for gap to dials)
export const WEATHER_IMAGE_BORDER_RADIUS = '50%'; // EDITABLE: Circle shape rounding (keep at 50%)
// EDITABLE: Doppler Radar center dot configuration (both Left & Right radar circles)
const RADAR_CENTER_DOT_SIZE_DESKTOP = '1.0vw'; // EDITABLE Desktop: Size of the radar center dot (middle dot)
const RADAR_CENTER_DOT_SIZE_MOBILE = '1.2vw';  // EDITABLE Mobile: Size of the radar center dot (middle dot)
const RADAR_CENTER_DOT_COLOR = '#ffffff';      // EDITABLE: 100% solid white
const RADAR_CENTER_DOT_OPACITY = '1.0';        // EDITABLE: 100% opaque, not transparent
const RADAR_CENTER_DOT_Z_INDEX_DESKTOP = 100;  // EDITABLE Desktop: z-index above radar animation & sweep line (95)
const RADAR_CENTER_DOT_Z_INDEX_MOBILE = 100;   // EDITABLE Mobile: z-index above radar animation & sweep line (95)
const RADAR_CENTER_DOT_SIZE = RADAR_CENTER_DOT_SIZE_DESKTOP;

// Compatibility aliases
const CIRCLE_CELL_SIZE = CIRCLE_CELL_SIZE_DESKTOP;
const CIRCLE_CELL_TOP = CIRCLE_CELL_TOP_DESKTOP;

// Set initial CSS variables for sizing and spacing
document.documentElement.style.setProperty('--circle-cell-size', CIRCLE_CELL_SIZE);
document.documentElement.style.setProperty('--circle-cell-top-desktop', CIRCLE_CELL_TOP_DESKTOP);
document.documentElement.style.setProperty('--circle-cell-top-mobile', CIRCLE_CELL_TOP_MOBILE);
document.documentElement.style.setProperty('--circle-cell-top', window.innerWidth <= 767 ? CIRCLE_CELL_TOP_MOBILE : CIRCLE_CELL_TOP_DESKTOP);
document.documentElement.style.setProperty('--circle-cell-left', CIRCLE_CELL_LEFT);
document.documentElement.style.setProperty('--circle-cell-right', CIRCLE_CELL_RIGHT);
document.documentElement.style.setProperty('--circle-cell-margin-bottom', CIRCLE_CELL_MARGIN_BOTTOM);
document.documentElement.style.setProperty('--radar-center-dot-size-desktop', RADAR_CENTER_DOT_SIZE_DESKTOP);
document.documentElement.style.setProperty('--radar-center-dot-size-mobile', RADAR_CENTER_DOT_SIZE_MOBILE);
document.documentElement.style.setProperty('--radar-center-dot-size', window.innerWidth <= 767 ? RADAR_CENTER_DOT_SIZE_MOBILE : RADAR_CENTER_DOT_SIZE_DESKTOP);
document.documentElement.style.setProperty('--radar-center-dot-color', RADAR_CENTER_DOT_COLOR);
document.documentElement.style.setProperty('--radar-center-dot-opacity', RADAR_CENTER_DOT_OPACITY);
document.documentElement.style.setProperty('--radar-center-dot-z-index-desktop', String(RADAR_CENTER_DOT_Z_INDEX_DESKTOP));
document.documentElement.style.setProperty('--radar-center-dot-z-index-mobile', String(RADAR_CENTER_DOT_Z_INDEX_MOBILE));
document.documentElement.style.setProperty('--radar-center-dot-z-index', String(window.innerWidth <= 767 ? RADAR_CENTER_DOT_Z_INDEX_MOBILE : RADAR_CENTER_DOT_Z_INDEX_DESKTOP));
document.documentElement.style.setProperty('--radar-sweep-duration', `${RADAR_FRAME_COUNT * RADAR_LOOP_SPEED_MS}ms`);
document.documentElement.style.setProperty('--radar-fade-timing', RADAR_FADE_TRANSITION_TIMING);
document.documentElement.style.setProperty('--radar-blur-amount', RADAR_BLUR_AMOUNT);
document.documentElement.style.setProperty('--radar-zoom-ratio', String(RADAR_ZOOM_RATIO));
document.documentElement.style.setProperty('--radar-scale-factor', String(RADAR_SCALE_FACTOR));
document.documentElement.style.setProperty('--radar-inner-circle-diameter', RADAR_INNER_CIRCLE_DIAMETER);
document.documentElement.style.setProperty('--radar-ring-25-diameter-right', RADAR_RING_25_DIAMETER_RIGHT);
document.documentElement.style.setProperty('--radar-ring-50-diameter-right', RADAR_RING_50_DIAMETER_RIGHT);
document.documentElement.style.setProperty('--radar-ring-25-stroke-right', RADAR_RING_25_STROKE_RIGHT);
document.documentElement.style.setProperty('--radar-ring-50-stroke-right', RADAR_RING_50_STROKE_RIGHT);
document.documentElement.style.setProperty('--radar-sweep-line-width', RADAR_SWEEP_LINE_WIDTH);

export const WEATHER_IMAGE_WIDTH = CIRCLE_CELL_SIZE;
export const WEATHER_IMAGE_HEIGHT = CIRCLE_CELL_SIZE;
export const WEATHER_IMAGE_TOP = CIRCLE_CELL_TOP;
export const WEATHER_IMAGE_RIGHT = CIRCLE_CELL_RIGHT;

// EDITABLE: Side-scrolling speed for weather images (in seconds)
export const WEATHER_IMAGE_SCROLL_SPEED_S = 240;

// EDITABLE: Sun and Moon dial inner event label (e.g., "Sunrise", "Sunset") configuration
// Positive values move the label DOWN, negative values move it UP
export const SUNMOON_EVENT_LABEL_SIZE_DESKTOP = '1.3vw';
export const SUNMOON_EVENT_LABEL_SIZE_MOBILE = '2.5vw';
export const SUNMOON_EVENT_LABEL_Y_OFFSET_DESKTOP = '0vw';
export const SUNMOON_EVENT_LABEL_Y_OFFSET_MOBILE = '-.5vw';

// EDITABLE: Sun and Moon dial inner time text vertical offset
export const SUNMOON_TIME_Y_OFFSET_DESKTOP = '1.75vw';
export const SUNMOON_TIME_Y_OFFSET_MOBILE = '3vw';

document.documentElement.style.setProperty('--sunmoon-event-label-size-desktop', SUNMOON_EVENT_LABEL_SIZE_DESKTOP);
document.documentElement.style.setProperty('--sunmoon-event-label-size-mobile', SUNMOON_EVENT_LABEL_SIZE_MOBILE);
document.documentElement.style.setProperty('--sunmoon-event-label-size', window.innerWidth <= 767 ? SUNMOON_EVENT_LABEL_SIZE_MOBILE : SUNMOON_EVENT_LABEL_SIZE_DESKTOP);

document.documentElement.style.setProperty('--sunmoon-event-label-y-desktop', SUNMOON_EVENT_LABEL_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--sunmoon-event-label-y-mobile', SUNMOON_EVENT_LABEL_Y_OFFSET_MOBILE);
document.documentElement.style.setProperty('--sunmoon-event-label-y', window.innerWidth <= 767 ? SUNMOON_EVENT_LABEL_Y_OFFSET_MOBILE : SUNMOON_EVENT_LABEL_Y_OFFSET_DESKTOP);

document.documentElement.style.setProperty('--sunmoon-time-y-desktop', SUNMOON_TIME_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--sunmoon-time-y-mobile', SUNMOON_TIME_Y_OFFSET_MOBILE);
document.documentElement.style.setProperty('--sunmoon-time-y', window.innerWidth <= 767 ? SUNMOON_TIME_Y_OFFSET_MOBILE : SUNMOON_TIME_Y_OFFSET_DESKTOP);

// EDITABLE: Adjust the vertical position of the "fragile" top-row elements as a set.
// This moves the Moon Phase, Wind Arrow, and Weather Description Image together.
// Use negative values to move UP, positive values to move DOWN (e.g., '-1.5vw' or '2vw').
export const FRAGILE_ELEMENTS_Y_OFFSET_DESKTOP = '2vw';  // EDITABLE Desktop: Vertical position offset
export const FRAGILE_ELEMENTS_Y_OFFSET_MOBILE = '2vw';   // EDITABLE Mobile: Vertical position offset
const FRAGILE_ELEMENTS_Y_OFFSET = FRAGILE_ELEMENTS_Y_OFFSET_DESKTOP;
document.documentElement.style.setProperty('--fragile-y-offset-desktop', FRAGILE_ELEMENTS_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--fragile-y-offset-mobile', FRAGILE_ELEMENTS_Y_OFFSET_MOBILE);
document.documentElement.style.setProperty('--fragile-y-offset', window.innerWidth <= 767 ? FRAGILE_ELEMENTS_Y_OFFSET_MOBILE : FRAGILE_ELEMENTS_Y_OFFSET_DESKTOP);

// EDITABLE: Adjust the horizontal position of the middle four lines of text as a set.
// Positive values move the text to the RIGHT, negative values move it to the LEFT (e.g., '.5vw' or '-.5vw').
const MIDDLE_TEXT_X_OFFSET = '.5vw';
document.documentElement.style.setProperty('--middle-text-x-offset', MIDDLE_TEXT_X_OFFSET);
