// =============================================================================
// config/forecast-config.js
// Temperature bar, hourly/daily shadow, gradient and forecast image configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// Editable minimum threshold for showing rain amounts (in inches) throughout the app
export const MIN_RAIN_DISPLAY_THRESHOLD = 0.05;

// --- EDITABLE: Rain Amount Boxes Config (JCV) ---
export const RAIN_ITEM_TINGE_ENABLED = true;                         // EDITABLE: Apply low-temp color gradient tinge to top of rain items
export const RAIN_ITEM_TINGE_STOP_DESKTOP = '0.5vw';                 // EDITABLE Desktop: Absolute gradient stop height (e.g., 1.0vw)
export const RAIN_ITEM_TINGE_STOP_MOBILE = '0.5vw';                  // EDITABLE Mobile: Absolute gradient stop height

// EDITABLE: Minimum precipitation pixels in downscaled 80x80 radar map area to trigger Doppler loop.==
// Increase to prevent minor noise/dust (clutter) from showing the radar. Try 80, 120, or 200!
export const RADAR_PRECIPITATION_PIXEL_THRESHOLD = 120;

// --- CONFIG: Temperature Pointer Configuration (DUAL Desktop & Mobile) ---
export const TEMP_POINTER_WIDTH_DESKTOP = '1.732vw';         // EDITABLE Desktop: Width of the triangle pointing to current temp
export const TEMP_POINTER_WIDTH_MOBILE = '2.5vw';            // EDITABLE Mobile: Width of the triangle
const TEMP_POINTER_HEIGHT_DESKTOP = '2.0vw';          // EDITABLE Desktop: Height of the triangle
const TEMP_POINTER_HEIGHT_MOBILE = '2.88vw';          // EDITABLE Mobile: Height of the triangle
const TEMP_POINTER_SHADOW = 'drop-shadow(-0.3vw 0.3vw 0.4vw rgba(0, 0, 0, 0.6))'; // EDITABLE: Shadow style (uses drop-shadow)
export const TEMP_POINTER_USE_CURRENT_COLOR = true;          // EDITABLE: Set to true to color the pointer using the current temp's color bucket
export const TEMP_POINTER_DEFAULT_COLOR = 'white';           // EDITABLE: Default / fallback color for the pointer

document.documentElement.style.setProperty('--temp-pointer-width-desktop', TEMP_POINTER_WIDTH_DESKTOP);
document.documentElement.style.setProperty('--temp-pointer-width-mobile', TEMP_POINTER_WIDTH_MOBILE);
document.documentElement.style.setProperty('--temp-pointer-height-desktop', TEMP_POINTER_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--temp-pointer-height-mobile', TEMP_POINTER_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--temp-pointer-shadow', TEMP_POINTER_SHADOW);
document.documentElement.style.setProperty('--temp-pointer-default-color', TEMP_POINTER_DEFAULT_COLOR);

// --- CONFIG: Day 0 High Bar 10-Degree Horizontal Lines ---
export const DAY0_LINES_ENABLED = true;                          // EDITABLE: Show horizontal 10° marker lines on Day 0 high bar
export const DAY0_LINES_COLOR_MODE = 'current_plus_10';         // EDITABLE: 'current_plus_10', 'current_minus_10', 'line_temp', or 'custom'
export const DAY0_LINES_CUSTOM_COLOR = '';                       // EDITABLE: Set explicit color (e.g. 'white', 'rgba(255,255,255,0.7)') or leave empty for dynamic
export const DAY0_LINES_HEIGHT_DESKTOP = '0.22vw';                // EDITABLE Desktop: Thickness of horizontal lines
export const DAY0_LINES_HEIGHT_MOBILE = '0.40vw';                 // EDITABLE Mobile: Thickness of horizontal lines
export const DAY0_LINES_OPACITY_DESKTOP = 0.55;                   // EDITABLE Desktop: Opacity of the horizontal lines (0.0 to 1.0, 55%)
export const DAY0_LINES_OPACITY_MOBILE = 0.50;                    // EDITABLE Mobile: Opacity of the horizontal lines (0.0 to 1.0, 50%)
const DAY0_LINES_OPACITY = DAY0_LINES_OPACITY_DESKTOP;    // Fallback alias
export const DAY0_LINES_Z_INDEX_DESKTOP = 15;                    // EDITABLE Desktop: Stacking order (in front of bars, behind temperature number and wedge pointer)
export const DAY0_LINES_Z_INDEX_MOBILE = 15;                     // EDITABLE Mobile: Stacking order for lines on mobile
const DAY0_LINES_Z_INDEX = DAY0_LINES_Z_INDEX_DESKTOP;    // Fallback alias
export const HI_BAR_TEXT_Z_INDEX_DESKTOP = 25;                   // EDITABLE Desktop: Stacking order for high bar temperature number (on top of lines, behind wedge pointer)
export const HI_BAR_TEXT_Z_INDEX_MOBILE = 25;                    // EDITABLE Mobile: Stacking order for high bar temperature number on mobile
const HI_BAR_TEXT_Z_INDEX = HI_BAR_TEXT_Z_INDEX_DESKTOP;  // Fallback alias
export const DAY0_LINES_ANIMATE_WITH_BAR = true;                 // EDITABLE: Animate 10° lines down and up in lockstep with Day 0 high temp changes

document.documentElement.style.setProperty('--day0-lines-height-desktop', DAY0_LINES_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--day0-lines-height-mobile', DAY0_LINES_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--day0-lines-opacity-desktop', DAY0_LINES_OPACITY_DESKTOP);
document.documentElement.style.setProperty('--day0-lines-opacity-mobile', DAY0_LINES_OPACITY_MOBILE);
document.documentElement.style.setProperty('--day0-lines-opacity', DAY0_LINES_OPACITY);
document.documentElement.style.setProperty('--day0-lines-z-index-desktop', DAY0_LINES_Z_INDEX_DESKTOP);
document.documentElement.style.setProperty('--day0-lines-z-index-mobile', DAY0_LINES_Z_INDEX_MOBILE);
document.documentElement.style.setProperty('--day0-lines-z-index', DAY0_LINES_Z_INDEX);
document.documentElement.style.setProperty('--hi-bar-text-z-index-desktop', HI_BAR_TEXT_Z_INDEX_DESKTOP);
document.documentElement.style.setProperty('--hi-bar-text-z-index-mobile', HI_BAR_TEXT_Z_INDEX_MOBILE);
document.documentElement.style.setProperty('--hi-bar-text-z-index', HI_BAR_TEXT_Z_INDEX);

// --- CONFIG: Close Hi/Lo Temperature Layering (8-Day Forecast Bars) ---
// In close high and low situations, ensures the low bar & low temp text layer z-wise ABOVE the high bar & high temp text
export const CLOSE_HI_LO_DIFF_THRESHOLD_DESKTOP = 5;       // EDITABLE Desktop: Max difference (°F) between high & low considered "close" (e.g. 5° or less)
export const CLOSE_HI_LO_DIFF_THRESHOLD_MOBILE = 5;        // EDITABLE Mobile: Max difference (°F) between high & low considered "close"
const LO_BAR_Z_INDEX_DESKTOP = 2;                   // EDITABLE Desktop: Default stacking order for low bars
const LO_BAR_Z_INDEX_MOBILE = 2;                    // EDITABLE Mobile: Default stacking order for low bars
const HI_BAR_Z_INDEX_DESKTOP = 1;                   // EDITABLE Desktop: Default stacking order for high bars
const HI_BAR_Z_INDEX_MOBILE = 1;                    // EDITABLE Mobile: Default stacking order for high bars
export const LO_BAR_CLOSE_Z_INDEX_DESKTOP = 30;            // EDITABLE Desktop: Stacking order for low bar in close situations (above hi bar & hi text)
const LO_BAR_CLOSE_Z_INDEX_MOBILE = 30;             // EDITABLE Mobile: Stacking order for low bar in close situations
export const LO_BAR_CLOSE_TEXT_Z_INDEX_DESKTOP = 35;       // EDITABLE Desktop: Stacking order for low bar text in close situations (above hi bar & hi text)
export const LO_BAR_CLOSE_TEXT_Z_INDEX_MOBILE = 35;        // EDITABLE Mobile: Stacking order for low bar text in close situations

document.documentElement.style.setProperty('--close-hi-lo-diff-threshold-desktop', CLOSE_HI_LO_DIFF_THRESHOLD_DESKTOP);
document.documentElement.style.setProperty('--close-hi-lo-diff-threshold-mobile', CLOSE_HI_LO_DIFF_THRESHOLD_MOBILE);
document.documentElement.style.setProperty('--lo-bar-z-index-desktop', LO_BAR_Z_INDEX_DESKTOP);
document.documentElement.style.setProperty('--lo-bar-z-index-mobile', LO_BAR_Z_INDEX_MOBILE);
document.documentElement.style.setProperty('--hi-bar-z-index-desktop', HI_BAR_Z_INDEX_DESKTOP);
document.documentElement.style.setProperty('--hi-bar-z-index-mobile', HI_BAR_Z_INDEX_MOBILE);
document.documentElement.style.setProperty('--lo-bar-close-z-index-desktop', LO_BAR_CLOSE_Z_INDEX_DESKTOP);
document.documentElement.style.setProperty('--lo-bar-close-z-index-mobile', LO_BAR_CLOSE_Z_INDEX_MOBILE);
document.documentElement.style.setProperty('--lo-bar-close-text-z-index-desktop', LO_BAR_CLOSE_TEXT_Z_INDEX_DESKTOP);
document.documentElement.style.setProperty('--lo-bar-close-text-z-index-mobile', LO_BAR_CLOSE_TEXT_Z_INDEX_MOBILE);

// --- CONFIG: 8-Day Forecast Temperature Bar Padding (Hi & Lo Degrees) ---
const HI_BAR_PADDING_TOP_DESKTOP = '0.4vw';         // EDITABLE Desktop: Top padding hugging degrees to top of hi bar
const HI_BAR_PADDING_TOP_MOBILE = '0.4vw';          // EDITABLE Mobile: Top padding hugging degrees to top of hi bar
const LO_BAR_PADDING_TOP_DESKTOP = '0.4vw';         // EDITABLE Desktop: Top padding hugging degrees to top of lo cell
const LO_BAR_PADDING_TOP_MOBILE = '0.4vw';          // EDITABLE Mobile: Top padding hugging degrees to top of lo cell

document.documentElement.style.setProperty('--hi-bar-padding-top-desktop', HI_BAR_PADDING_TOP_DESKTOP);
document.documentElement.style.setProperty('--hi-bar-padding-top-mobile', HI_BAR_PADDING_TOP_MOBILE);
document.documentElement.style.setProperty('--lo-bar-padding-top-desktop', LO_BAR_PADDING_TOP_DESKTOP);
document.documentElement.style.setProperty('--lo-bar-padding-top-mobile', LO_BAR_PADDING_TOP_MOBILE);

// --- CONFIG: Low Temp Bar Upward Shadow (8-day forecast) ---
// Lower the shadow pseudo-element into the low temp cell (Z-under) so rounded corners never reveal bright wedges
export const LO_TEMP_SHADOW_TOP_OFFSET_DESKTOP = '1.2vw';    // EDITABLE Desktop: Top offset lowering shadow down under low cell (e.g. '1.0vw', '1.2vw', '1.5vw')
export const LO_TEMP_SHADOW_TOP_OFFSET_MOBILE = '1.2vw';     // EDITABLE Mobile: Top offset lowering shadow down under low cell
const LO_TEMP_SHADOW_OFFSET_Y_DESKTOP = '-3vw';     // EDITABLE Desktop: Upward vertical offset (negative is up)
const LO_TEMP_SHADOW_OFFSET_Y_MOBILE = '-3.0vw';      // EDITABLE Mobile: Upward vertical offset (negative is up)
const LO_TEMP_SHADOW_BLUR_DESKTOP = '1.2vw';          // EDITABLE Desktop: Shadow blur/spread size
const LO_TEMP_SHADOW_BLUR_MOBILE = '1.6vw';           // EDITABLE Mobile: Shadow blur/spread size
const LO_TEMP_SHADOW_OPACITY_DESKTOP = 0.2;          // EDITABLE Desktop: Shadow opacity (0.0 = clear, 1.0 = pitch black)
const LO_TEMP_SHADOW_OPACITY_MOBILE = 0.2;           // EDITABLE Mobile: Shadow opacity (0.0 = clear, 1.0 = pitch black)
const LO_TEMP_SHADOW_BLEND_MODE = 'multiply';         // EDITABLE: Blend mode for the upward shadow
const LO_TEMP_SHADOW_Z_INDEX = 1;                     // EDITABLE: Z-index of shadow pseudo-element (placed at z: 1, under cell fill layer at z: 2)

// Construct shadow strings dynamically using the configurations above
const loTempShadowDesktop = `0 ${LO_TEMP_SHADOW_OFFSET_Y_DESKTOP} ${LO_TEMP_SHADOW_BLUR_DESKTOP} 0 rgba(0, 0, 0, ${LO_TEMP_SHADOW_OPACITY_DESKTOP})`;
const loTempShadowMobile = `0 ${LO_TEMP_SHADOW_OFFSET_Y_MOBILE} ${LO_TEMP_SHADOW_BLUR_MOBILE} 0 rgba(0, 0, 0, ${LO_TEMP_SHADOW_OPACITY_MOBILE})`;

document.documentElement.style.setProperty('--lo-temp-shadow-top-desktop', LO_TEMP_SHADOW_TOP_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--lo-temp-shadow-top-mobile', LO_TEMP_SHADOW_TOP_OFFSET_MOBILE);
document.documentElement.style.setProperty('--lo-temp-shadow-top', window.innerWidth <= 767 ? LO_TEMP_SHADOW_TOP_OFFSET_MOBILE : LO_TEMP_SHADOW_TOP_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--lo-temp-shadow-desktop', loTempShadowDesktop);
document.documentElement.style.setProperty('--lo-temp-shadow-mobile', loTempShadowMobile);
document.documentElement.style.setProperty('--lo-temp-shadow-blend-mode', LO_TEMP_SHADOW_BLEND_MODE);
document.documentElement.style.setProperty('--lo-temp-shadow-z-index', String(LO_TEMP_SHADOW_Z_INDEX));

// --- CONFIG: 24-Hour Temp Bar Color-Change Shadows (JCV) ---
// Casts a chromatic shadow to the left when 10° color steps UP, and to the right when 10° color steps DOWN
export const HOURLY_BAR_SHADOW_ENABLED = true;                       // EDITABLE: Enable/disable 24-hour color-change bar shadows
export const HOURLY_BAR_SHADOW_TOP_OFFSET_DESKTOP = '0.5vw';         // EDITABLE Desktop: Top inset lowering shadow below neighbor's rounded top corner
export const HOURLY_BAR_SHADOW_TOP_OFFSET_MOBILE = '0.5vw';          // EDITABLE Mobile: Top inset lowering shadow below neighbor's rounded top corner
export const HOURLY_BAR_SHADOW_OFFSET_X_LEFT_DESKTOP = '-1.3vw';     // EDITABLE Desktop: Leftward inset shadow offset inside cell (negative = from right edge leftward, when color steps UP)
export const HOURLY_BAR_SHADOW_OFFSET_X_LEFT_MOBILE = '-1.5vw';      // EDITABLE Mobile: Leftward inset shadow offset inside cell (negative = from right edge leftward, when color steps UP)
export const HOURLY_BAR_SHADOW_OFFSET_X_RIGHT_DESKTOP = '1.3vw';     // EDITABLE Desktop: Rightward inset shadow offset inside cell (positive = from left edge rightward, when color steps DOWN)
export const HOURLY_BAR_SHADOW_OFFSET_X_RIGHT_MOBILE = '1.5vw';      // EDITABLE Mobile: Rightward inset shadow offset inside cell (positive = from left edge rightward, when color steps DOWN)
export const HOURLY_BAR_SHADOW_OFFSET_Y_DESKTOP = '0vw';             // EDITABLE Desktop: Vertical shadow offset
export const HOURLY_BAR_SHADOW_OFFSET_Y_MOBILE = '0vw';              // EDITABLE Mobile: Vertical shadow offset
export const HOURLY_BAR_SHADOW_BLUR_DESKTOP = '1.5vw';               // EDITABLE Desktop: Shadow blur size
export const HOURLY_BAR_SHADOW_BLUR_MOBILE = '1.8vw';                // EDITABLE Mobile: Shadow blur size
export const HOURLY_BAR_SHADOW_SPREAD_DESKTOP = '0vw';               // EDITABLE Desktop: Shadow spread size
export const HOURLY_BAR_SHADOW_SPREAD_MOBILE = '0vw';                // EDITABLE Mobile: Shadow spread size
export const HOURLY_BAR_SHADOW_OPACITY_DESKTOP = 0.75;               // EDITABLE Desktop: Chromatic shadow opacity (0.0 to 1.0)
export const HOURLY_BAR_SHADOW_OPACITY_MOBILE = 0.75;                // EDITABLE Mobile: Chromatic shadow opacity (0.0 to 1.0)
export const HOURLY_BAR_SHADOW_SATURATION_DESKTOP = 100;             // EDITABLE Desktop: Saturation (%) of the shadowed bar's color (100 = max vividness)
export const HOURLY_BAR_SHADOW_SATURATION_MOBILE = 100;              // EDITABLE Mobile: Saturation (%) of the shadowed bar's color
export const HOURLY_BAR_SHADOW_LIGHTNESS_SCALE_DESKTOP = 0.65;       // EDITABLE Desktop: Lightness multiplier on the shadowed bar's color (<1 deepens color)
export const HOURLY_BAR_SHADOW_LIGHTNESS_SCALE_MOBILE = 0.65;        // EDITABLE Mobile: Lightness multiplier on the shadowed bar's color
export const HOURLY_BAR_SHADOW_HUE_SHIFT_DESKTOP = 0;                // EDITABLE Desktop: Optional hue shift in degrees (0 = pure shadowed bar hue)
export const HOURLY_BAR_SHADOW_HUE_SHIFT_MOBILE = 0;                 // EDITABLE Mobile: Optional hue shift in degrees
const HOURLY_BAR_SHADOW_BLEND_MODE = 'multiply';              // EDITABLE: Blend mode ('multiply', 'color-burn', 'overlay', 'normal')
const HOURLY_BAR_SHADOW_Z_INDEX = 1;                          // EDITABLE: Base z-index offset of shadow layer
const HOURLY_BAR_TEXT_Z_INDEX = 50;                           // EDITABLE: Z-index of temperature digits (always above all bar fills and shadows)

document.documentElement.style.setProperty('--hourly-bar-shadow-top-desktop', HOURLY_BAR_SHADOW_TOP_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--hourly-bar-shadow-top-mobile', HOURLY_BAR_SHADOW_TOP_OFFSET_MOBILE);
document.documentElement.style.setProperty('--hourly-bar-shadow-top', window.innerWidth <= 767 ? HOURLY_BAR_SHADOW_TOP_OFFSET_MOBILE : HOURLY_BAR_SHADOW_TOP_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--hourly-bar-shadow-blend-mode', HOURLY_BAR_SHADOW_BLEND_MODE);
document.documentElement.style.setProperty('--hourly-bar-shadow-z-index', String(HOURLY_BAR_SHADOW_Z_INDEX));
document.documentElement.style.setProperty('--hourly-bar-text-z-index', String(HOURLY_BAR_TEXT_Z_INDEX));

// --- CONFIG: 8-Day Temp Bar Color-Change Shadows (JCV) ---
// Based on the UPPER (High) temp 10° color buckets: casts a chromatic vertical shadow
// to the left when the next day's upper temp steps UP a 10° bucket, and to the right when the previous day's upper temp was a warmer 10° bucket.
export const DAILY_BAR_SHADOW_ENABLED = true;                        // EDITABLE: Enable/disable 8-day color-change vertical bar shadows
export const DAILY_BAR_SHADOW_INCLUDE_LO_BAR = true;                 // EDITABLE: true = vertical shadow spans full bar height (Hi + Lo); false = Hi section only
export const DAILY_BAR_SHADOW_TOP_OFFSET_DESKTOP = '0.5vw';          // EDITABLE Desktop: Top inset offset
export const DAILY_BAR_SHADOW_TOP_OFFSET_MOBILE = '0.5vw';           // EDITABLE Mobile: Top inset offset
export const DAILY_BAR_SHADOW_OFFSET_X_LEFT_DESKTOP = '-1.3vw';      // EDITABLE Desktop: Leftward inset shadow offset inside cell (negative = from right edge leftward, when color steps UP)
export const DAILY_BAR_SHADOW_OFFSET_X_LEFT_MOBILE = '-1.5vw';       // EDITABLE Mobile: Leftward inset shadow offset inside cell
export const DAILY_BAR_SHADOW_OFFSET_X_RIGHT_DESKTOP = '1.3vw';      // EDITABLE Desktop: Rightward inset shadow offset inside cell (positive = from left edge rightward, when color steps DOWN)
export const DAILY_BAR_SHADOW_OFFSET_X_RIGHT_MOBILE = '1.5vw';       // EDITABLE Mobile: Rightward inset shadow offset inside cell
const DAILY_BAR_SHADOW_OFFSET_Y_DESKTOP = '0vw';              // EDITABLE Desktop: Vertical shadow offset
const DAILY_BAR_SHADOW_OFFSET_Y_MOBILE = '0vw';               // EDITABLE Mobile: Vertical shadow offset
export const DAILY_BAR_SHADOW_BLUR_DESKTOP = '1.5vw';                // EDITABLE Desktop: Shadow blur size (matches 24-hour bars)
export const DAILY_BAR_SHADOW_BLUR_MOBILE = '1.8vw';                 // EDITABLE Mobile: Shadow blur size (matches 24-hour bars)
const DAILY_BAR_SHADOW_SPREAD_DESKTOP = '0vw';                // EDITABLE Desktop: Shadow spread size
const DAILY_BAR_SHADOW_SPREAD_MOBILE = '0vw';                 // EDITABLE Mobile: Shadow spread size
export const DAILY_BAR_SHADOW_OPACITY_DESKTOP = 0.75;                // EDITABLE Desktop: Chromatic shadow opacity (0.0 to 1.0)
export const DAILY_BAR_SHADOW_OPACITY_MOBILE = 0.75;                 // EDITABLE Mobile: Chromatic shadow opacity (0.0 to 1.0)
export const DAILY_BAR_SHADOW_SATURATION_DESKTOP = 100;              // EDITABLE Desktop: Saturation (%) of the shadowed bar's color (100 = max vividness)
export const DAILY_BAR_SHADOW_SATURATION_MOBILE = 100;               // EDITABLE Mobile: Saturation (%) of the shadowed bar's color
export const DAILY_BAR_SHADOW_LIGHTNESS_SCALE_DESKTOP = 0.65;        // EDITABLE Desktop: Lightness multiplier on the shadowed bar's color (<1 deepens color)
export const DAILY_BAR_SHADOW_LIGHTNESS_SCALE_MOBILE = 0.65;         // EDITABLE Mobile: Lightness multiplier on the shadowed bar's color
export const DAILY_BAR_SHADOW_HUE_SHIFT_DESKTOP = 0;                 // EDITABLE Desktop: Optional hue shift in degrees (0 = pure shadowed bar hue)
export const DAILY_BAR_SHADOW_HUE_SHIFT_MOBILE = 0;                  // EDITABLE Mobile: Optional hue shift in degrees
const DAILY_BAR_SHADOW_BLEND_MODE = 'multiply';               // EDITABLE: Blend mode ('multiply', 'color-burn', 'overlay', 'normal')
const DAILY_BAR_SHADOW_Z_INDEX = 3;                           // EDITABLE: Z-index of shadow clip layer inside .hiItem and .loItem (3 = above .loItem::after fill at 2, below text at 10)

document.documentElement.style.setProperty('--daily-bar-shadow-top-desktop', DAILY_BAR_SHADOW_TOP_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--daily-bar-shadow-top-mobile', DAILY_BAR_SHADOW_TOP_OFFSET_MOBILE);
document.documentElement.style.setProperty('--daily-bar-shadow-top', window.innerWidth <= 767 ? DAILY_BAR_SHADOW_TOP_OFFSET_MOBILE : DAILY_BAR_SHADOW_TOP_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--daily-bar-shadow-blend-mode', DAILY_BAR_SHADOW_BLEND_MODE);
document.documentElement.style.setProperty('--daily-bar-shadow-z-index', String(DAILY_BAR_SHADOW_Z_INDEX));

// =========================================================================
// --- CONFIG: 8-DAY GRID - Low Temp Reflection Gradient Tinges (JCV) ---
// (Applies EXCLUSIVELY to the 8-Day Forecast Image cells; does NOT affect 24-Hour)
// =========================================================================
export const FORECAST_GRADIENTS_ENABLED = true;                          // EDITABLE: Enable/disable 8-day reflection gradient tinge row
const FORECAST_GRADIENT_HEIGHT_DESKTOP = '45%';                   // EDITABLE Desktop: 8-day height of gradient flush to top (e.g. '45%', '50%')
const FORECAST_GRADIENT_HEIGHT_MOBILE = '45%';                    // EDITABLE Mobile: 8-day height of gradient flush to top
const FORECAST_GRADIENT_HEIGHT = FORECAST_GRADIENT_HEIGHT_DESKTOP; // Fallback alias

const FORECAST_GRADIENT_OFFSET_Y_DESKTOP = '0vw';                 // EDITABLE Desktop: 8-day vertical shift of gradient row (positive = down, negative = up)
const FORECAST_GRADIENT_OFFSET_Y_MOBILE = '0vw';                  // EDITABLE Mobile: 8-day vertical shift of gradient row

export const FORECAST_GRADIENT_OPACITY_TOP_DESKTOP = 1.0;                // EDITABLE Desktop: 8-day top opacity (1.0 = 100%)
export const FORECAST_GRADIENT_OPACITY_TOP_MOBILE = 1.0;                 // EDITABLE Mobile: 8-day top opacity (1.0 = 100%)

export const FORECAST_GRADIENT_OPACITY_MID_DESKTOP = 0.5;                // EDITABLE Desktop: 8-day midpoint opacity (0.5 = 50%)
export const FORECAST_GRADIENT_OPACITY_MID_MOBILE = 0.5;                 // EDITABLE Mobile: 8-day midpoint opacity (0.5 = 50%)

export const FORECAST_GRADIENT_OPACITY_BOTTOM_DESKTOP = 0.0;             // EDITABLE Desktop: 8-day bottom opacity (0.0 = 0%)
export const FORECAST_GRADIENT_OPACITY_BOTTOM_MOBILE = 0.0;              // EDITABLE Mobile: 8-day bottom opacity (0.0 = 0%)

const FORECAST_GRADIENT_MID_POINT_DESKTOP = '50%';                // EDITABLE Desktop: 8-day midpoint position (e.g. '50%' = halfway)
const FORECAST_GRADIENT_MID_POINT_MOBILE = '50%';                 // EDITABLE Mobile: 8-day midpoint position (e.g. '50%' = halfway)
const FORECAST_GRADIENT_MID_POINT = FORECAST_GRADIENT_MID_POINT_DESKTOP; // Fallback alias

const FORECAST_GRADIENT_BLEND_MODE = 'normal';                    // EDITABLE: 8-day blend mode ('normal', 'screen', 'overlay', 'soft-light')
const FORECAST_GRADIENT_GROUP_OPACITY_DESKTOP = 0.6;              // EDITABLE Desktop: 8-day overall group opacity (1.0 = 100%)
const FORECAST_GRADIENT_GROUP_OPACITY_MOBILE = 0.8;               // EDITABLE Mobile: 8-day overall group opacity (1.0 = 100%)

document.documentElement.style.setProperty('--forecast-gradient-height-desktop', FORECAST_GRADIENT_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--forecast-gradient-height-mobile', FORECAST_GRADIENT_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--forecast-gradient-height', FORECAST_GRADIENT_HEIGHT);
document.documentElement.style.setProperty('--forecast-gradient-offset-y-desktop', FORECAST_GRADIENT_OFFSET_Y_DESKTOP);
document.documentElement.style.setProperty('--forecast-gradient-offset-y-mobile', FORECAST_GRADIENT_OFFSET_Y_MOBILE);
document.documentElement.style.setProperty('--forecast-gradient-mid-point-desktop', FORECAST_GRADIENT_MID_POINT_DESKTOP);
document.documentElement.style.setProperty('--forecast-gradient-mid-point-mobile', FORECAST_GRADIENT_MID_POINT_MOBILE);
document.documentElement.style.setProperty('--forecast-gradient-mid-point', FORECAST_GRADIENT_MID_POINT);
document.documentElement.style.setProperty('--forecast-gradient-opacity-top-desktop', FORECAST_GRADIENT_OPACITY_TOP_DESKTOP);
document.documentElement.style.setProperty('--forecast-gradient-opacity-top-mobile', FORECAST_GRADIENT_OPACITY_TOP_MOBILE);
document.documentElement.style.setProperty('--forecast-gradient-opacity-mid-desktop', FORECAST_GRADIENT_OPACITY_MID_DESKTOP);
document.documentElement.style.setProperty('--forecast-gradient-opacity-mid-mobile', FORECAST_GRADIENT_OPACITY_MID_MOBILE);
document.documentElement.style.setProperty('--forecast-gradient-opacity-bottom-desktop', FORECAST_GRADIENT_OPACITY_BOTTOM_DESKTOP);
document.documentElement.style.setProperty('--forecast-gradient-opacity-bottom-mobile', FORECAST_GRADIENT_OPACITY_BOTTOM_MOBILE);
document.documentElement.style.setProperty('--forecast-gradient-blend-mode', FORECAST_GRADIENT_BLEND_MODE);
document.documentElement.style.setProperty('--forecast-gradient-group-opacity-desktop', FORECAST_GRADIENT_GROUP_OPACITY_DESKTOP);
document.documentElement.style.setProperty('--forecast-gradient-group-opacity-mobile', FORECAST_GRADIENT_GROUP_OPACITY_MOBILE);

// =========================================================================
// --- CONFIG: 8-DAY GRID - Sky Images Joining & Dimensions (JCV) ---
// =========================================================================
export const FORECAST_MERGE_SAME_WEATHER_ENABLED = true;   // EDITABLE: Join adjacent 8-day daily cells with identical weather into a continuous banner
const FORECAST_CELL_GAP_DESKTOP = '1vw';           // EDITABLE Desktop: Gap between 8-day columns
const FORECAST_CELL_GAP_MOBILE = '1vw';            // EDITABLE Mobile: Gap between 8-day columns
const FORECAST_CELL_GAP = FORECAST_CELL_GAP_DESKTOP; // Fallback alias
const FORECAST_IMAGE_BORDER_RADIUS_DESKTOP = '1vw'; // EDITABLE Desktop: 8-day image rounded corners
const FORECAST_IMAGE_BORDER_RADIUS_MOBILE = '1vw';  // EDITABLE Mobile: 8-day image rounded corners
const FORECAST_IMAGE_BORDER_RADIUS = FORECAST_IMAGE_BORDER_RADIUS_DESKTOP; // Fallback alias
const FORECAST_IMAGE_HEIGHT_DESKTOP = 'calc((100vw - 7 * var(--forecast-cell-gap-desktop, 1vw)) / 8)'; // EDITABLE Desktop: Height matching single cell width
const FORECAST_IMAGE_HEIGHT_MOBILE = 'calc((100vw - 7 * var(--forecast-cell-gap-mobile, 1vw)) / 8)';   // EDITABLE Mobile: Height matching single cell width
const FORECAST_IMAGE_HEIGHT = FORECAST_IMAGE_HEIGHT_DESKTOP; // Fallback alias

document.documentElement.style.setProperty('--forecast-cell-gap-desktop', FORECAST_CELL_GAP_DESKTOP);
document.documentElement.style.setProperty('--forecast-cell-gap-mobile', FORECAST_CELL_GAP_MOBILE);
document.documentElement.style.setProperty('--forecast-cell-gap', FORECAST_CELL_GAP);
document.documentElement.style.setProperty('--forecast-image-border-radius-desktop', FORECAST_IMAGE_BORDER_RADIUS_DESKTOP);
document.documentElement.style.setProperty('--forecast-image-border-radius-mobile', FORECAST_IMAGE_BORDER_RADIUS_MOBILE);
document.documentElement.style.setProperty('--forecast-image-border-radius', FORECAST_IMAGE_BORDER_RADIUS);
document.documentElement.style.setProperty('--forecast-image-height-desktop', FORECAST_IMAGE_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--forecast-image-height-mobile', FORECAST_IMAGE_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--forecast-image-height', FORECAST_IMAGE_HEIGHT);

// =========================================================================
// --- CONFIG: 24-HOUR GRID - Temp Reflection Gradient Tinges (JCV) ---
// (Applies EXCLUSIVELY to the 24-Hour Forecast Image cells; does NOT affect 8-Day)
// =========================================================================
export const HOURLY_GRADIENTS_ENABLED = true;                            // EDITABLE: Enable/disable 24-hour reflection gradient tinge row
const HOURLY_GRADIENT_HEIGHT_DESKTOP = '45%';                     // EDITABLE Desktop: 24-hour height of gradient flush to top (e.g. '45%', '50%')
const HOURLY_GRADIENT_HEIGHT_MOBILE = '45%';                      // EDITABLE Mobile: 24-hour height of gradient flush to top
const HOURLY_GRADIENT_HEIGHT = HOURLY_GRADIENT_HEIGHT_DESKTOP;   // Fallback alias

const HOURLY_GRADIENT_OFFSET_Y_DESKTOP = '0vw';                   // EDITABLE Desktop: 24-hour vertical shift of gradient row (positive = down, negative = up)
const HOURLY_GRADIENT_OFFSET_Y_MOBILE = '0vw';                    // EDITABLE Mobile: 24-hour vertical shift of gradient row

export const HOURLY_GRADIENT_OPACITY_TOP_DESKTOP = 1;                  // EDITABLE Desktop: 24-hour top opacity (1.0 = 100%)
export const HOURLY_GRADIENT_OPACITY_TOP_MOBILE = 1;                   // EDITABLE Mobile: 24-hour top opacity (1.0 = 100%)

export const HOURLY_GRADIENT_OPACITY_MID_DESKTOP = 0.5;                  // EDITABLE Desktop: 24-hour midpoint opacity (0.5 = 50%)
export const HOURLY_GRADIENT_OPACITY_MID_MOBILE = 0.5;                   // EDITABLE Mobile: 24-hour midpoint opacity (0.5 = 50%)

export const HOURLY_GRADIENT_OPACITY_BOTTOM_DESKTOP = 0.0;               // EDITABLE Desktop: 24-hour bottom opacity (0.0 = 0%)
export const HOURLY_GRADIENT_OPACITY_BOTTOM_MOBILE = 0.0;                // EDITABLE Mobile: 24-hour bottom opacity (0.0 = 0%)

const HOURLY_GRADIENT_MID_POINT_DESKTOP = '50%';                  // EDITABLE Desktop: 24-hour midpoint position (e.g. '50%' = halfway)
const HOURLY_GRADIENT_MID_POINT_MOBILE = '50%';                   // EDITABLE Mobile: 24-hour midpoint position (e.g. '50%' = halfway)
const HOURLY_GRADIENT_MID_POINT = HOURLY_GRADIENT_MID_POINT_DESKTOP; // Fallback alias

const HOURLY_GRADIENT_BLEND_MODE = 'normal';                      // EDITABLE: 24-hour blend mode ('normal', 'screen', 'overlay', 'soft-light')
const HOURLY_GRADIENT_GROUP_OPACITY_DESKTOP = 0.6;                // EDITABLE Desktop: 24-hour overall group opacity (1.0 = 100%)
const HOURLY_GRADIENT_GROUP_OPACITY_MOBILE = 0.6;                 // EDITABLE Mobile: 24-hour overall group opacity (1.0 = 100%)

document.documentElement.style.setProperty('--hourly-gradient-height-desktop', HOURLY_GRADIENT_HEIGHT_DESKTOP);
document.documentElement.style.setProperty('--hourly-gradient-height-mobile', HOURLY_GRADIENT_HEIGHT_MOBILE);
document.documentElement.style.setProperty('--hourly-gradient-height', HOURLY_GRADIENT_HEIGHT);
document.documentElement.style.setProperty('--hourly-gradient-offset-y-desktop', HOURLY_GRADIENT_OFFSET_Y_DESKTOP);
document.documentElement.style.setProperty('--hourly-gradient-offset-y-mobile', HOURLY_GRADIENT_OFFSET_Y_MOBILE);
document.documentElement.style.setProperty('--hourly-gradient-mid-point-desktop', HOURLY_GRADIENT_MID_POINT_DESKTOP);
document.documentElement.style.setProperty('--hourly-gradient-mid-point-mobile', HOURLY_GRADIENT_MID_POINT_MOBILE);
document.documentElement.style.setProperty('--hourly-gradient-mid-point', HOURLY_GRADIENT_MID_POINT);
document.documentElement.style.setProperty('--hourly-gradient-opacity-top-desktop', HOURLY_GRADIENT_OPACITY_TOP_DESKTOP);
document.documentElement.style.setProperty('--hourly-gradient-opacity-top-mobile', HOURLY_GRADIENT_OPACITY_TOP_MOBILE);
document.documentElement.style.setProperty('--hourly-gradient-opacity-mid-desktop', HOURLY_GRADIENT_OPACITY_MID_DESKTOP);
document.documentElement.style.setProperty('--hourly-gradient-opacity-mid-mobile', HOURLY_GRADIENT_OPACITY_MID_MOBILE);
document.documentElement.style.setProperty('--hourly-gradient-opacity-bottom-desktop', HOURLY_GRADIENT_OPACITY_BOTTOM_DESKTOP);
document.documentElement.style.setProperty('--hourly-gradient-opacity-bottom-mobile', HOURLY_GRADIENT_OPACITY_BOTTOM_MOBILE);
document.documentElement.style.setProperty('--hourly-gradient-blend-mode', HOURLY_GRADIENT_BLEND_MODE);
document.documentElement.style.setProperty('--hourly-gradient-group-opacity-desktop', HOURLY_GRADIENT_GROUP_OPACITY_DESKTOP);
document.documentElement.style.setProperty('--hourly-gradient-group-opacity-mobile', HOURLY_GRADIENT_GROUP_OPACITY_MOBILE);
