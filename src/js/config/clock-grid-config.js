// =============================================================================
// config/clock-grid-config.js
// Clock grid sizes, fonts and labels (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// --- CONFIG: Clock Grid (8 Countdown Circles Row) ---
const CLOCK_GRID_SIZE = '10.56vw';         // EDITABLE: Width and height of each circle widget
const CLOCK_GRID_GAP = '1vw';          // EDITABLE: Gap between cells
const CLOCK_GRID_MARGIN_TOP_DESKTOP = '2.2vw'; // EDITABLE Desktop: Top margin of the row / gap below summary
const CLOCK_GRID_MARGIN_TOP_MOBILE = '3.0vw';  // EDITABLE Mobile: Top margin of the row / gap below summary
const CLOCK_GRID_MARGIN_BOTTOM = '0vw';// EDITABLE: Bottom margin of the row
const CLOCK_GRID_MARGIN_LEFT = '2vw';  // EDITABLE: Left margin for the row as a whole
const CLOCK_GRID_MARGIN_RIGHT = '2vw'; // EDITABLE: Right margin for the row as a whole
const CLOCK_GRID_TRACK_COLOR = 'rgba(255, 255, 255, 0.2)'; // EDITABLE: Circle track color
const CLOCK_GRID_PROGRESS_COLOR = 'rgba(255, 255, 255, 0.5)'; // EDITABLE: Active progress fill color
const CLOCK_GRID_STROKE_WIDTH = 3.5;     // EDITABLE: SVG stroke thickness
const CLOCK_GRID_GUST_OPACITY = 0;     // EDITABLE: Wind gust ring opacity (0.0 to 1.0)
const CLOCK_GRID_WIND_SPEED_Y_OFFSET = '0vw'; // EDITABLE: Vertical offset of the wind speed number inside cell #3 (e.g. '0vw', '0.7vw')
const CLOCK_GRID_WIND_GUST_OVER_Y_OFFSET = '-2.5vw'; // EDITABLE: Vertical offset of the wind gust text when placed over the number
const CLOCK_GRID_WIND_GUST_UNDER_Y_OFFSET = '2.5vw'; // EDITABLE: Vertical offset of the wind gust text when placed under the number
const CLOCK_GRID_HUMIDITY_Y_OFFSET = '0.7vw';   // EDITABLE: Vertical offset of the humidity number inside cell #4 (e.g. '0vw', '0.7vw')
const CLOCK_GRID_DEWPOINT_Y_OFFSET = '0.7vw';   // EDITABLE: Vertical offset of the dewpoint number inside cell #5 (e.g. '0vw', '0.7vw')
const CLOCK_GRID_SUN_Y_OFFSET = '0.7vw';        // EDITABLE: Vertical offset of the sun dial day-length number inside cell #6 (e.g. '0vw', '0.7vw')
const CLOCK_GRID_MOON_Y_OFFSET = '0.7vw';       // EDITABLE: Vertical offset of the moon dial moon-up number inside cell #7 (e.g. '0vw', '0.7vw')
export const CLOCK_GRID_SUN_DOT_RADIUS = 5.18;       // EDITABLE: Radius of the sun dot marking current time on the dial track (20% smaller than moon)
export const CLOCK_GRID_MOON_DOT_RADIUS = 6.4;       // EDITABLE: Radius of the moon dot marking current time on the dial track
const CLOCK_GRID_CELESTIAL_DOT_STROKE_WIDTH = 2; // EDITABLE: Stroke width for the celestial dots (using SVG native viewBox units)
const CLOCK_GRID_SUN_DOT_STROKE_WIDTH_DOWN = 2; // EDITABLE: Stroke width for the sun dot specifically when the sun is down
const CLOCK_GRID_CELESTIAL_DOT_FILL = 'rgba(0,0,0,0.5)'; // EDITABLE: Fill color for the celestial dots
export const MOON_DIAL_DOT_COLOR = 'rgba(138, 154, 171, 1.0)'; // EDITABLE: Blueish-gray color for the small disc on the moon dial when up
export const MOON_DIAL_DOT_COLOR_DOWN = 'rgba(0, 0, 0, 1.0)'; // EDITABLE: Black color for the small disc on the moon dial when down
const CLOCK_GRID_WIND_SPEED_TEXT_SHADOW = '2px 2px 0px black)'; // EDITABLE: Text shadow for wind speed number (offset-x offset-y blur color)
const CLOCK_GRID_ROW2_MARGIN_TOP = '2vw'; // EDITABLE: Margin top for the 2nd row of 4x2 dials

// EDITABLE: Moon Phase photo sizing and position inside the dial track ring (DESKTOP)
const GRID_MOON_PHASE_SIZE_DESKTOP = '93%';       // EDITABLE: Desktop size of moon phase photo (e.g. '92%', '95%', '100%')
const GRID_MOON_PHASE_X_OFFSET_DESKTOP = '0vw';    // EDITABLE: Desktop horizontal offset (e.g. '0vw', '-0.2vw', '0.2vw' - positive moves RIGHT, negative moves LEFT)
const GRID_MOON_PHASE_Y_OFFSET_DESKTOP = '0vw';    // EDITABLE: Desktop vertical offset (e.g. '0vw', '-0.2vw', '0.2vw' - positive moves DOWN, negative moves UP)

// EDITABLE: Moon Phase photo sizing and position inside the dial track ring (MOBILE / PHONE)
const GRID_MOON_PHASE_SIZE_MOBILE = '93%';        // EDITABLE: Mobile size of moon phase photo (e.g. '92%', '95%', '100%')
const GRID_MOON_PHASE_X_OFFSET_MOBILE = '0vw';     // EDITABLE: Mobile horizontal offset (e.g. '0vw', '-0.2vw', '0.2vw' - positive moves RIGHT, negative moves LEFT)
const GRID_MOON_PHASE_Y_OFFSET_MOBILE = '0vw';     // EDITABLE: Mobile vertical offset (e.g. '0vw', '-0.2vw', '0.2vw' - positive moves DOWN, negative moves UP)

// Inject these config variables into CSS properties immediately
const CLOCK_GRID_LABEL_FONT_SIZE = '1.8vw';     // EDITABLE: Font size for the labels beneath the dials
const CLOCK_GRID_LABEL_FONT_FAMILY = 'light';   // EDITABLE: Font family for the dial labels
const CLOCK_GRID_LABEL_MARGIN_TOP = '0.5vw';    // EDITABLE: Space between dial and its label
const CLOCK_GRID_LABEL_LETTER_SPACING = '-0.05vw'; // EDITABLE: Letter spacing (kerning) for the labels

export const CLOCK_GRID_UV_LABEL_LETTER_SPACING_DESKTOP = '-0.05vw'; // EDITABLE Desktop: Letter spacing for Peak UV label
export const CLOCK_GRID_UV_LABEL_LETTER_SPACING_MOBILE = '-0.1vw';   // EDITABLE Mobile: Letter spacing for Peak UV label

// EDITABLE: Styling for the inner unit text below the number (e.g. "RH", "Td", "Day", "Moon", "hPa") inside the dials
const CLOCK_GRID_INNER_LABEL_FONT_SIZE_DESKTOP = '2.2vw'; // EDITABLE: Desktop size of the inner label
const CLOCK_GRID_INNER_LABEL_FONT_SIZE_MOBILE = '4vw'; // EDITABLE: Mobile size of the inner label

export const CLOCK_GRID_INNER_LABEL_Y_OFFSET = '0.75vw'; // EDITABLE: Space above the inner label
export const CLOCK_GRID_INNER_LABEL_FONT_FAMILY = "'medium', sans-serif"; // EDITABLE: Font family style ('light', 'medium', 'bold')

document.documentElement.style.setProperty('--clock-grid-inner-label-font-size-desktop', CLOCK_GRID_INNER_LABEL_FONT_SIZE_DESKTOP);
document.documentElement.style.setProperty('--clock-grid-inner-label-font-size-mobile', CLOCK_GRID_INNER_LABEL_FONT_SIZE_MOBILE);

export const CLOCK_GRID_LABELS = ['TIME', 'PHASE', 'WIND', 'Humidity', 'Dew Pt', 'SUN', 'MOON', 'Barometer', 'UV Index']; // EDITABLE: Labels for the 8 dials

document.documentElement.style.setProperty('--clock-grid-label-font-size', CLOCK_GRID_LABEL_FONT_SIZE);
document.documentElement.style.setProperty('--clock-grid-label-font-family', CLOCK_GRID_LABEL_FONT_FAMILY);
document.documentElement.style.setProperty('--clock-grid-label-margin-top', CLOCK_GRID_LABEL_MARGIN_TOP);
document.documentElement.style.setProperty('--clock-grid-label-letter-spacing', CLOCK_GRID_LABEL_LETTER_SPACING);
document.documentElement.style.setProperty('--clock-grid-uv-label-letter-spacing', window.innerWidth <= 767 ? CLOCK_GRID_UV_LABEL_LETTER_SPACING_MOBILE : CLOCK_GRID_UV_LABEL_LETTER_SPACING_DESKTOP);

document.documentElement.style.setProperty('--clock-grid-size', CLOCK_GRID_SIZE);
document.documentElement.style.setProperty('--clock-grid-gap', CLOCK_GRID_GAP);
document.documentElement.style.setProperty('--clock-grid-margin-top-desktop', CLOCK_GRID_MARGIN_TOP_DESKTOP);
document.documentElement.style.setProperty('--clock-grid-margin-top-mobile', CLOCK_GRID_MARGIN_TOP_MOBILE);
document.documentElement.style.setProperty('--clock-grid-margin-bottom', CLOCK_GRID_MARGIN_BOTTOM);
document.documentElement.style.setProperty('--clock-grid-margin-left', CLOCK_GRID_MARGIN_LEFT);
document.documentElement.style.setProperty('--clock-grid-margin-right', CLOCK_GRID_MARGIN_RIGHT);
document.documentElement.style.setProperty('--clock-grid-track-color', CLOCK_GRID_TRACK_COLOR);
document.documentElement.style.setProperty('--clock-grid-progress-color', CLOCK_GRID_PROGRESS_COLOR);
document.documentElement.style.setProperty('--clock-grid-stroke-width', CLOCK_GRID_STROKE_WIDTH);
document.documentElement.style.setProperty('--clock-grid-gust-opacity', CLOCK_GRID_GUST_OPACITY);
document.documentElement.style.setProperty('--grid-wind-speed-y-offset', CLOCK_GRID_WIND_SPEED_Y_OFFSET);
document.documentElement.style.setProperty('--grid-wind-gust-over-y-offset', CLOCK_GRID_WIND_GUST_OVER_Y_OFFSET);
document.documentElement.style.setProperty('--grid-wind-gust-under-y-offset', CLOCK_GRID_WIND_GUST_UNDER_Y_OFFSET);
document.documentElement.style.setProperty('--grid-humidity-y-offset', CLOCK_GRID_HUMIDITY_Y_OFFSET);
document.documentElement.style.setProperty('--grid-dewpoint-y-offset', CLOCK_GRID_DEWPOINT_Y_OFFSET);
document.documentElement.style.setProperty('--grid-sun-y-offset', CLOCK_GRID_SUN_Y_OFFSET);
document.documentElement.style.setProperty('--grid-moon-y-offset', CLOCK_GRID_MOON_Y_OFFSET);
document.documentElement.style.setProperty('--grid-sun-dot-radius', CLOCK_GRID_SUN_DOT_RADIUS);
document.documentElement.style.setProperty('--grid-moon-dot-radius', CLOCK_GRID_MOON_DOT_RADIUS);
document.documentElement.style.setProperty('--grid-celestial-dot-stroke-width', CLOCK_GRID_CELESTIAL_DOT_STROKE_WIDTH);
document.documentElement.style.setProperty('--grid-sun-dot-stroke-width-down', CLOCK_GRID_SUN_DOT_STROKE_WIDTH_DOWN);
document.documentElement.style.setProperty('--grid-celestial-dot-fill', CLOCK_GRID_CELESTIAL_DOT_FILL);
document.documentElement.style.setProperty('--grid-wind-speed-text-shadow', CLOCK_GRID_WIND_SPEED_TEXT_SHADOW);
document.documentElement.style.setProperty('--clock-grid-row2-margin-top', CLOCK_GRID_ROW2_MARGIN_TOP);
document.documentElement.style.setProperty('--grid-moon-phase-size-desktop', GRID_MOON_PHASE_SIZE_DESKTOP);
document.documentElement.style.setProperty('--grid-moon-phase-x-offset-desktop', GRID_MOON_PHASE_X_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--grid-moon-phase-y-offset-desktop', GRID_MOON_PHASE_Y_OFFSET_DESKTOP);

document.documentElement.style.setProperty('--grid-moon-phase-size-mobile', GRID_MOON_PHASE_SIZE_MOBILE);
document.documentElement.style.setProperty('--grid-moon-phase-x-offset-mobile', GRID_MOON_PHASE_X_OFFSET_MOBILE);
document.documentElement.style.setProperty('--grid-moon-phase-y-offset-mobile', GRID_MOON_PHASE_Y_OFFSET_MOBILE);
