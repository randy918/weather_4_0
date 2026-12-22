// =============================================================================
// config/hourly-config.js
// Rain banner, hourly forecast, tooltip and flood distortion configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// EDITABLE: Rain forecast banner configuration
export const RAIN_BANNER_HEIGHT_VW = 10; // Height of the rain banner (same as alert banners)
export const RAIN_BANNER_BLUE = 'hsl(205, 100%, 27%)'; // Same blue as rain inches row
export const RAIN_BANNER_FONT_SIZE_HOUR = '2.6vw'; // Font size for hour text (line 1)
export const RAIN_BANNER_FONT_SIZE_PERCENT = '4vw'; // Font size for percent text (line 2)
const RAIN_BANNER_MIN_OPACITY = 0.3; // Minimum opacity for cells with rain
const RAIN_BANNER_MAX_OPACITY = 0.95; // Maximum opacity for cells with rainnpm run dev


// EDITABLE: Minimum height for the 8-day forecast temperature bars
export const MIN_TEMP_BAR_HEIGHT_VW = 6.5; // The height for the lowest temp of the week
export const DAY_LETTER_FONT_SIZE = 'inherit'; // EDITABLE: Size of the day letters (S, M, T...) under the bars. Try '4.5vw'!

// EDITABLE: Hourly forecast time labels (JCV)
const HOURLY_LABEL_FONT_SIZE_DESKTOP = '2.25vw';   // EDITABLE Desktop: Time label font size
const HOURLY_LABEL_FONT_SIZE_MOBILE = '2.75vw';    // EDITABLE Mobile: Time label font size
const HOURLY_LABEL_FONT_SIZE = HOURLY_LABEL_FONT_SIZE_DESKTOP; // Fallback alias
const HOURLY_LABEL_SPACE_ABOVE_DESKTOP = '0.5vw'; // EDITABLE Desktop: Space between sky images and labels
const HOURLY_LABEL_SPACE_ABOVE_MOBILE = '0.5vw';  // EDITABLE Mobile: Space between sky images and labels
export const HOURLY_LABEL_COLOR = '#ffffff';             // Enforce pure white
export const HOURLY_NIGHT_LABEL_COLOR_DESKTOP = 'hsl(195, 90%, 45%)'; // EDITABLE Desktop: Blue night time label color
export const HOURLY_NIGHT_LABEL_COLOR_MOBILE = 'hsl(195, 90%, 45%)';  // EDITABLE Mobile: Blue night time label color

// EDITABLE: New Day 3-letter label ("Mon", "Tue", etc.) under blue "12" (JCV)
const HOURLY_DAY_LABEL_FONT_SIZE_DESKTOP = '2.25vw';           // EDITABLE Desktop: Same size as clock number
const HOURLY_DAY_LABEL_FONT_SIZE_MOBILE = '2.75vw';            // EDITABLE Mobile: Same size as clock number
const HOURLY_DAY_LABEL_FONT_FAMILY_DESKTOP = "'medium', sans-serif"; // EDITABLE Desktop: Medium font-style
const HOURLY_DAY_LABEL_FONT_FAMILY_MOBILE = "'medium', sans-serif";  // EDITABLE Mobile: Medium font-style
export const HOURLY_DAY_LABEL_COLOR_DESKTOP = 'hsl(195, 90%, 45%)';   // EDITABLE Desktop: Same blue as night "12"
export const HOURLY_DAY_LABEL_COLOR_MOBILE = 'hsl(195, 90%, 45%)';    // EDITABLE Mobile: Same blue as night "12"
const HOURLY_DAY_LABEL_SPACE_ABOVE_DESKTOP = '0.2vw';          // EDITABLE Desktop: Space between blue "12" and day label
const HOURLY_DAY_LABEL_SPACE_ABOVE_MOBILE = '0.25vw';          // EDITABLE Mobile: Space between blue "12" and day label

document.documentElement.style.setProperty('--hourly-label-font-size-desktop', HOURLY_LABEL_FONT_SIZE_DESKTOP);
document.documentElement.style.setProperty('--hourly-label-font-size-mobile', HOURLY_LABEL_FONT_SIZE_MOBILE);
document.documentElement.style.setProperty('--hourly-label-space-above-desktop', HOURLY_LABEL_SPACE_ABOVE_DESKTOP);
document.documentElement.style.setProperty('--hourly-label-space-above-mobile', HOURLY_LABEL_SPACE_ABOVE_MOBILE);
document.documentElement.style.setProperty('--hourly-night-label-color-desktop', HOURLY_NIGHT_LABEL_COLOR_DESKTOP);
document.documentElement.style.setProperty('--hourly-night-label-color-mobile', HOURLY_NIGHT_LABEL_COLOR_MOBILE);
document.documentElement.style.setProperty('--hourly-day-label-font-size-desktop', HOURLY_DAY_LABEL_FONT_SIZE_DESKTOP);
document.documentElement.style.setProperty('--hourly-day-label-font-size-mobile', HOURLY_DAY_LABEL_FONT_SIZE_MOBILE);
document.documentElement.style.setProperty('--hourly-day-label-font-family-desktop', HOURLY_DAY_LABEL_FONT_FAMILY_DESKTOP);
document.documentElement.style.setProperty('--hourly-day-label-font-family-mobile', HOURLY_DAY_LABEL_FONT_FAMILY_MOBILE);
document.documentElement.style.setProperty('--hourly-day-label-color-desktop', HOURLY_DAY_LABEL_COLOR_DESKTOP);
document.documentElement.style.setProperty('--hourly-day-label-color-mobile', HOURLY_DAY_LABEL_COLOR_MOBILE);
document.documentElement.style.setProperty('--hourly-day-label-space-above-desktop', HOURLY_DAY_LABEL_SPACE_ABOVE_DESKTOP);
document.documentElement.style.setProperty('--hourly-day-label-space-above-mobile', HOURLY_DAY_LABEL_SPACE_ABOVE_MOBILE);

// EDITABLE: Hourly forecast section margins
export const HOURLY_MARGIN_TOP = '4vw';    // Gap above the entire 24-hour forecast row (after the daily rows)
export const HOURLY_MARGIN_BOTTOM = '5vw';  // Gap below the 24-hour forecast row

// EDITABLE: Hourly forecast temperature bars
export const HOURLY_TEMP_FONT_SIZE = '3vw'; // EDITABLE: Set to 3vw to perfectly match F&C dual mode
export const HOURLY_TEMP_COLOR = 'var(--theBrown)'; // Color of the temperature number inside the bar
export const HOURLY_BAR_BORDER_RADIUS = '.5vw 0.5vw 0.5 0.5'; // EDITABLE: Temp bars rounded corners
export const HOURLY_IMAGE_BORDER_RADIUS = '0.5vw';         // EDITABLE: Weather images rounded corners
document.documentElement.style.setProperty('--hourly-image-border-radius', HOURLY_IMAGE_BORDER_RADIUS);

// EDITABLE: Hourly sky images & temperature bars joining & dimensions (JCV)
export const HOURLY_MERGE_SAME_WEATHER_ENABLED = true;   // EDITABLE: Join adjacent hourly cells with identical weather into a continuous banner
export const HOURLY_MERGE_SAME_TEMP_ENABLED = true;      // EDITABLE: Join adjacent hourly temperature bars with identical temperature
const HOURLY_CELL_GAP_DESKTOP = '0.5vw';          // EDITABLE Desktop: Gap between hourly columns
const HOURLY_CELL_GAP_MOBILE = '0.5vw';           // EDITABLE Mobile: Gap between hourly columns
const HOURLY_CELL_GAP = HOURLY_CELL_GAP_DESKTOP;  // Fallback alias
const HOURLY_IMAGE_HEIGHT_DESKTOP = 'calc((100vw - 23 * var(--hourly-cell-gap-desktop, 0.5vw)) / 24)'; // EDITABLE Desktop: Height matching single cell width
const HOURLY_IMAGE_HEIGHT_MOBILE = 'calc((100vw - 23 * var(--hourly-cell-gap-mobile, 0.5vw)) / 24)';   // EDITABLE Mobile: Height matching single cell width
const HOURLY_IMAGE_HEIGHT = HOURLY_IMAGE_HEIGHT_DESKTOP; // Fallback alias

document.documentElement.style.setProperty('--hourly-cell-gap-desktop', HOURLY_CELL_GAP_DESKTOP);
document.documentElement.style.setProperty('--hourly-cell-gap-mobile', HOURLY_CELL_GAP_MOBILE);
document.documentElement.style.setProperty('--hourly-cell-gap', HOURLY_CELL_GAP);
document.documentElement.style.setProperty('--hourly-image-height-desktop', HOURLY_IMAGE_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--hourly-image-height-mobile', HOURLY_IMAGE_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--hourly-image-height', HOURLY_IMAGE_HEIGHT);

// =========================================================================
// --- CONFIG: Weather Condition Tooltips on Hover / Tap (JCV) ---
// (Applies to both 24-Hour and 8-Day Sky Image Cells)
// =========================================================================
export const CONDITION_TOOLTIP_ENABLED = true;                         // EDITABLE: Enable/disable hover/tap tooltip for weather images
const CONDITION_TOOLTIP_FONT_FAMILY_DESKTOP = "'medium', sans-serif"; // EDITABLE Desktop: Tooltip font family
const CONDITION_TOOLTIP_FONT_FAMILY_MOBILE = "'medium', sans-serif";  // EDITABLE Mobile: Tooltip font family
const CONDITION_TOOLTIP_FONT_FAMILY = CONDITION_TOOLTIP_FONT_FAMILY_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_FONT_SIZE_DESKTOP = '1.3vw';            // EDITABLE Desktop: Tooltip text size
const CONDITION_TOOLTIP_FONT_SIZE_MOBILE = '3.5vw';             // EDITABLE Mobile: Tooltip text size
const CONDITION_TOOLTIP_FONT_SIZE = CONDITION_TOOLTIP_FONT_SIZE_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_TEXT_COLOR_DESKTOP = '#ffffff';         // EDITABLE Desktop: Tooltip text color
const CONDITION_TOOLTIP_TEXT_COLOR_MOBILE = '#ffffff';          // EDITABLE Mobile: Tooltip text color
const CONDITION_TOOLTIP_TEXT_COLOR = CONDITION_TOOLTIP_TEXT_COLOR_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_BG_COLOR_DESKTOP = 'rgba(18, 18, 24, 0.92)'; // EDITABLE Desktop: Tooltip background color
const CONDITION_TOOLTIP_BG_COLOR_MOBILE = 'rgba(18, 18, 24, 0.95)';  // EDITABLE Mobile: Tooltip background color
const CONDITION_TOOLTIP_BG_COLOR = CONDITION_TOOLTIP_BG_COLOR_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_BORDER_COLOR_DESKTOP = 'rgba(255, 255, 255, 0.22)'; // EDITABLE Desktop: Tooltip border color
const CONDITION_TOOLTIP_BORDER_COLOR_MOBILE = 'rgba(255, 255, 255, 0.28)';  // EDITABLE Mobile: Tooltip border color
const CONDITION_TOOLTIP_BORDER_COLOR = CONDITION_TOOLTIP_BORDER_COLOR_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_BORDER_RADIUS_DESKTOP = '0.5vw';        // EDITABLE Desktop: Tooltip rounded corners
const CONDITION_TOOLTIP_BORDER_RADIUS_MOBILE = '1.5vw';         // EDITABLE Mobile: Tooltip rounded corners
const CONDITION_TOOLTIP_BORDER_RADIUS = CONDITION_TOOLTIP_BORDER_RADIUS_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_PADDING_DESKTOP = '0.35vw 0.8vw';       // EDITABLE Desktop: Tooltip internal padding (vertical horizontal)
const CONDITION_TOOLTIP_PADDING_MOBILE = '1.2vw 2.6vw';         // EDITABLE Mobile: Tooltip internal padding
const CONDITION_TOOLTIP_PADDING = CONDITION_TOOLTIP_PADDING_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_OFFSET_Y_DESKTOP = '0.6vw';             // EDITABLE Desktop: Tooltip distance above image
const CONDITION_TOOLTIP_OFFSET_Y_MOBILE = '1.5vw';              // EDITABLE Mobile: Tooltip distance above image
const CONDITION_TOOLTIP_OFFSET_Y = CONDITION_TOOLTIP_OFFSET_Y_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_OPACITY_DESKTOP = 1.0;                  // EDITABLE Desktop: Tooltip active opacity
const CONDITION_TOOLTIP_OPACITY_MOBILE = 1.0;                   // EDITABLE Mobile: Tooltip active opacity
const CONDITION_TOOLTIP_OPACITY = CONDITION_TOOLTIP_OPACITY_DESKTOP; // Fallback alias

const CONDITION_TOOLTIP_SHADOW_DESKTOP = '0 4px 16px rgba(0, 0, 0, 0.65)'; // EDITABLE Desktop: Tooltip drop shadow
const CONDITION_TOOLTIP_SHADOW_MOBILE = '0 4px 16px rgba(0, 0, 0, 0.75)';  // EDITABLE Mobile: Tooltip drop shadow
const CONDITION_TOOLTIP_SHADOW = CONDITION_TOOLTIP_SHADOW_DESKTOP; // Fallback alias

document.documentElement.style.setProperty('--condition-tooltip-font-family-desktop', CONDITION_TOOLTIP_FONT_FAMILY_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-font-family-mobile', CONDITION_TOOLTIP_FONT_FAMILY_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-font-family', CONDITION_TOOLTIP_FONT_FAMILY);
document.documentElement.style.setProperty('--condition-tooltip-font-size-desktop', CONDITION_TOOLTIP_FONT_SIZE_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-font-size-mobile', CONDITION_TOOLTIP_FONT_SIZE_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-font-size', CONDITION_TOOLTIP_FONT_SIZE);
document.documentElement.style.setProperty('--condition-tooltip-text-color-desktop', CONDITION_TOOLTIP_TEXT_COLOR_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-text-color-mobile', CONDITION_TOOLTIP_TEXT_COLOR_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-text-color', CONDITION_TOOLTIP_TEXT_COLOR);
document.documentElement.style.setProperty('--condition-tooltip-bg-color-desktop', CONDITION_TOOLTIP_BG_COLOR_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-bg-color-mobile', CONDITION_TOOLTIP_BG_COLOR_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-bg-color', CONDITION_TOOLTIP_BG_COLOR);
document.documentElement.style.setProperty('--condition-tooltip-border-color-desktop', CONDITION_TOOLTIP_BORDER_COLOR_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-border-color-mobile', CONDITION_TOOLTIP_BORDER_COLOR_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-border-color', CONDITION_TOOLTIP_BORDER_COLOR);
document.documentElement.style.setProperty('--condition-tooltip-border-radius-desktop', CONDITION_TOOLTIP_BORDER_RADIUS_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-border-radius-mobile', CONDITION_TOOLTIP_BORDER_RADIUS_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-border-radius', CONDITION_TOOLTIP_BORDER_RADIUS);
document.documentElement.style.setProperty('--condition-tooltip-padding-desktop', CONDITION_TOOLTIP_PADDING_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-padding-mobile', CONDITION_TOOLTIP_PADDING_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-padding', CONDITION_TOOLTIP_PADDING);
document.documentElement.style.setProperty('--condition-tooltip-offset-y-desktop', CONDITION_TOOLTIP_OFFSET_Y_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-offset-y-mobile', CONDITION_TOOLTIP_OFFSET_Y_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-offset-y', CONDITION_TOOLTIP_OFFSET_Y);
document.documentElement.style.setProperty('--condition-tooltip-opacity-desktop', String(CONDITION_TOOLTIP_OPACITY_DESKTOP));
document.documentElement.style.setProperty('--condition-tooltip-opacity-mobile', String(CONDITION_TOOLTIP_OPACITY_MOBILE));
document.documentElement.style.setProperty('--condition-tooltip-opacity', String(CONDITION_TOOLTIP_OPACITY));
document.documentElement.style.setProperty('--condition-tooltip-shadow-desktop', CONDITION_TOOLTIP_SHADOW_DESKTOP);
document.documentElement.style.setProperty('--condition-tooltip-shadow-mobile', CONDITION_TOOLTIP_SHADOW_MOBILE);
document.documentElement.style.setProperty('--condition-tooltip-shadow', CONDITION_TOOLTIP_SHADOW);

export const HOURLY_MIN_HEIGHT_VW = 5.5; // EDITABLE: Minimum height for single-temperature 24-hour bars

// EDITABLE: F&C Dual Temp mode strictly for 24-hour bars
export const DUAL_HOURLY_FONT_SIZE = '3vw';     // EDITABLE: Size of the stacked numbers (Matches single temp size)
export const DUAL_HOURLY_LINE_HEIGHT = '.8';       // Internal line height
export const DUAL_HOURLY_ROW_GAP = '0.2vw';       // Space directly between the F and C rows
export const DUAL_HOURLY_MIN_HEIGHT_VW = 8.25;     // Height needed to safely hold two rows
export const DUAL_HOURLY_TOP_OFFSET = '0vw';      // Nudge the whole text block up or down
export const DUAL_HOURLY_LEFT_OFFSET = '-0.15vw'; // Nudges text left to perfectly counter the bar's default padding

// EDITABLE: Hourly Rain
export const TEST_HOURLY_RAIN = false; // STAGE 1: Set to true to see fake passing storm. Set to false for live OpenWeather data.
export const HOURLY_RAIN_FONT_SIZE = '1.72vw'; // Size of the inches text (Matches hourly temperature bar size)

// EDITABLE: Great Weather Advisory Criteria (Personal Ideal: Cloud Shade required, 68-80°F)
export const GREAT_WEATHER_TEMP_MIN = 68;
export const GREAT_WEATHER_TEMP_MAX = 80;
export const GREAT_WEATHER_HUMIDITY_MAX = 65;
export const GREAT_WEATHER_WIND_MAX = 20;

// EDITABLE: Nice Weather Advisory Criteria (Broader: Clear skies allowed, 60-85°F)
export const NICE_WEATHER_TEMP_MIN = 60;
export const NICE_WEATHER_TEMP_MAX = 85;
export const NICE_WEATHER_HUMIDITY_MAX = 75;
export const NICE_WEATHER_WIND_MAX = 25;

export const GREAT_WEATHER_DAYLIGHT_BUFFER_HOURS = 1; // EDITABLE: Additional hours before sunrise & after sunset to consider "daylight"

// EDITABLE: Temperature Change Advisory Criteria
export const TEMP_CHANGE_ADVISORY_THRESHOLD = 15; // EDITABLE: Temperature difference threshold (15°F+) between today and tomorrow

// EDITABLE: Alert Banner Colors
// Maps specific alert keywords to their background colors.
export const ALERT_MODAL_LINE_HEIGHT_DESKTOP = '3.025vw'; // EDITABLE Desktop: Line spacing INSIDE the modal paragraphs
export const ALERT_MODAL_LINE_HEIGHT_MOBILE = '1.35';     // EDITABLE Mobile: Line spacing INSIDE the modal paragraphs (unitless recommended)

export const ALERT_MODAL_TITLE_LINE_HEIGHT_DESKTOP = '0.95'; // EDITABLE Desktop: Line spacing for the uppercase TITLE inside the modal
export const ALERT_MODAL_TITLE_LINE_HEIGHT_MOBILE = '1.05';  // EDITABLE Mobile: Line spacing for the uppercase TITLE inside the modal

export const ALERT_MODAL_BODY_TOP_MARGIN_DESKTOP = '3.0vw'; // EDITABLE Desktop: Additional linespace above body copy of alert/warning
export const ALERT_MODAL_BODY_TOP_MARGIN_MOBILE = '4.0vw';  // EDITABLE Mobile: Additional linespace above body copy of alert/warning

export const ALERT_DROP_ICON_TRANSFORM = 'scaleY(-1)'; // EDITABLE: Vertical reversal transform to indicate downward temperature drop
const ALERT_BANNER_LINE_HEIGHT = '1.1'; // EDITABLE: Line height for banner text to ensure vertical centering

// --- EDITABLE: Temperature Advisory Vertical Centering (JCV) ---
// Fine vertical nudge for type (text) and symbol (icon) (+ moves DOWN, - moves UP)
const ALERT_TEMP_DROP_TYPE_Y_OFFSET_DESKTOP = '0.3vw';  // EDITABLE Desktop: Vertical nudge for Temperature Drop text
const ALERT_TEMP_DROP_TYPE_Y_OFFSET_MOBILE = '0.3vw';   // EDITABLE Mobile: Vertical nudge for Temperature Drop text
const ALERT_TEMP_DROP_ICON_Y_OFFSET_DESKTOP = '0.4vw';  // EDITABLE Desktop: Vertical nudge for Temperature Drop icon
const ALERT_TEMP_DROP_ICON_Y_OFFSET_MOBILE = '0.4vw';   // EDITABLE Mobile: Vertical nudge for Temperature Drop icon

const ALERT_TEMP_RISE_TYPE_Y_OFFSET_DESKTOP = '0.3vw';  // EDITABLE Desktop: Vertical nudge for Temperature Rise text
const ALERT_TEMP_RISE_TYPE_Y_OFFSET_MOBILE = '0.3vw';   // EDITABLE Mobile: Vertical nudge for Temperature Rise text
const ALERT_TEMP_RISE_ICON_Y_OFFSET_DESKTOP = '-0.15vw'; // EDITABLE Desktop: Vertical nudge for Temperature Rise icon
const ALERT_TEMP_RISE_ICON_Y_OFFSET_MOBILE = '-0.15vw';  // EDITABLE Mobile: Vertical nudge for Temperature Rise icon

const ALERT_NICE_WEATHER_TYPE_Y_OFFSET_DESKTOP = '0.3vw'; // EDITABLE Desktop: Vertical nudge for Nice Weather text
const ALERT_NICE_WEATHER_TYPE_Y_OFFSET_MOBILE = '.75vw';  // EDITABLE Mobile: Vertical nudge for Nice Weather text
const ALERT_NICE_WEATHER_ICON_Y_OFFSET_DESKTOP = '0vw';  // EDITABLE Desktop: Vertical nudge for Nice Weather icon
const ALERT_NICE_WEATHER_ICON_Y_OFFSET_MOBILE = '.5vw';   // EDITABLE Mobile: Vertical nudge for Nice Weather icon

// --- EDITABLE: Air Quality Alert Blur (JCV) ---
const ALERT_AIR_QUALITY_BLUR_DESKTOP = '0.2vw';                 // EDITABLE Desktop: Air Quality Alert text/content blur
const ALERT_AIR_QUALITY_BLUR_MOBILE = '0.2vw';                  // EDITABLE Mobile: Air Quality Alert text/content blur

// --- EDITABLE: Air Quality Distortion / Heat Haze (JCV) ---
export const ALERT_AIR_QUALITY_DISTORTION_DESKTOP = 3.0;               // EDITABLE Desktop: Degree of SVG distortion (1.5 is subtle, 5 is heavy)
export const ALERT_AIR_QUALITY_DISTORTION_MOBILE = 2.0;                // EDITABLE Mobile: Degree of SVG distortion

// --- EDITABLE: Flood Alert Symbol Warp / Distortion (JCV) ---
const ALERT_FLOOD_DISTORTION_DESKTOP = 3.5;                     // EDITABLE Desktop: Degree of SVG distortion on Flood SVG symbol (1.5 subtle, 3.5 standard, 6 heavy)
const ALERT_FLOOD_DISTORTION_MOBILE = 2.5;                      // EDITABLE Mobile: Degree of SVG distortion on Flood SVG symbol

document.documentElement.style.setProperty('--alert-banner-line-height', ALERT_BANNER_LINE_HEIGHT);

document.documentElement.style.setProperty('--alert-modal-line-height', window.innerWidth <= 767 ? ALERT_MODAL_LINE_HEIGHT_MOBILE : ALERT_MODAL_LINE_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--alert-modal-title-line-height', window.innerWidth <= 767 ? ALERT_MODAL_TITLE_LINE_HEIGHT_MOBILE : ALERT_MODAL_TITLE_LINE_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--alert-modal-body-top-margin', window.innerWidth <= 767 ? ALERT_MODAL_BODY_TOP_MARGIN_MOBILE : ALERT_MODAL_BODY_TOP_MARGIN_DESKTOP);

document.documentElement.style.setProperty('--alert-temp-drop-type-y-offset-desktop', ALERT_TEMP_DROP_TYPE_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-temp-drop-type-y-offset-mobile', ALERT_TEMP_DROP_TYPE_Y_OFFSET_MOBILE);
document.documentElement.style.setProperty('--alert-temp-drop-icon-y-offset-desktop', ALERT_TEMP_DROP_ICON_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-temp-drop-icon-y-offset-mobile', ALERT_TEMP_DROP_ICON_Y_OFFSET_MOBILE);

document.documentElement.style.setProperty('--alert-temp-rise-type-y-offset-desktop', ALERT_TEMP_RISE_TYPE_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-temp-rise-type-y-offset-mobile', ALERT_TEMP_RISE_TYPE_Y_OFFSET_MOBILE);
document.documentElement.style.setProperty('--alert-temp-rise-icon-y-offset-desktop', ALERT_TEMP_RISE_ICON_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-temp-rise-icon-y-offset-mobile', ALERT_TEMP_RISE_ICON_Y_OFFSET_MOBILE);

document.documentElement.style.setProperty('--alert-nice-weather-type-y-offset-desktop', ALERT_NICE_WEATHER_TYPE_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-nice-weather-type-y-offset-mobile', ALERT_NICE_WEATHER_TYPE_Y_OFFSET_MOBILE);
document.documentElement.style.setProperty('--alert-nice-weather-icon-y-offset-desktop', ALERT_NICE_WEATHER_ICON_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-nice-weather-icon-y-offset-mobile', ALERT_NICE_WEATHER_ICON_Y_OFFSET_MOBILE);

document.documentElement.style.setProperty('--alert-air-quality-blur-desktop', ALERT_AIR_QUALITY_BLUR_DESKTOP);
document.documentElement.style.setProperty('--alert-air-quality-blur-mobile', ALERT_AIR_QUALITY_BLUR_MOBILE);
document.documentElement.style.setProperty('--alert-air-quality-blur', window.innerWidth <= 767 ? ALERT_AIR_QUALITY_BLUR_MOBILE : ALERT_AIR_QUALITY_BLUR_DESKTOP);

document.documentElement.style.setProperty('--alert-flood-distortion-desktop', String(ALERT_FLOOD_DISTORTION_DESKTOP));
document.documentElement.style.setProperty('--alert-flood-distortion-mobile', String(ALERT_FLOOD_DISTORTION_MOBILE));
document.documentElement.style.setProperty('--alert-flood-distortion', String(window.innerWidth <= 767 ? ALERT_FLOOD_DISTORTION_MOBILE : ALERT_FLOOD_DISTORTION_DESKTOP));

export function updateFloodDistortionScale() {
  const isMobile = window.innerWidth <= 767;
  const scale = isMobile ? ALERT_FLOOD_DISTORTION_MOBILE : ALERT_FLOOD_DISTORTION_DESKTOP;
  const displacementMap = document.getElementById('flood-displacement-map');
  if (displacementMap) displacementMap.setAttribute('scale', String(scale));
  document.documentElement.style.setProperty('--alert-flood-distortion', String(scale));
}
updateFloodDistortionScale();
