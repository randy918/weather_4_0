// =============================================================================
// config/season-colors.js
// Season / daylight-saving countdown colors and icons (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


const SPRING_STARTS_COLOR = "rgba(46, 204, 113, 0.85)"; // Spring fresh green
const SUMMER_STARTS_COLOR = "rgba(243, 156, 18, 0.85)"; // Summer gold-orange
const FALL_STARTS_COLOR = "rgba(211, 84, 0, 0.85)";     // Fall rust orange
const WINTER_STARTS_COLOR = "rgba(52, 152, 219, 0.85)";   // Winter ice blue

export const SPRING_STARTS_ICON = "img/sun-wat.svg";
export const SUMMER_STARTS_ICON = "img/sun-wat.svg";
export const FALL_STARTS_ICON = "fa-brands fa-canadian-maple-leaf";
export const FALL_STARTS_ICON_TRANSFORM = "rotate(45deg)"; // EDITABLE: Rotate the fall leaf to look more natural
export const WINTER_STARTS_ICON = "img/fog-wat.svg";

// --- CONFIG: Daylight Saving Time Starts/Ends Test / Preview & Styling (JCV) ---
export const TEST_SHOW_DST_COUNTDOWN_PREVIEW = false; // EDITABLE: Set to true to force-show a countdown for DST changes for testing
const DST_BEGINS_COLOR = "rgba(241, 196, 15, 0.85)";  // Yellow/gold
const DST_ENDS_COLOR = "rgba(155, 89, 182, 0.85)";    // Purple
export const DST_BEGINS_ICON = "fa-solid fa-clock";
export const DST_ENDS_ICON = "fa-solid fa-clock";

document.documentElement.style.setProperty('--spring-starts-color', SPRING_STARTS_COLOR);
document.documentElement.style.setProperty('--summer-starts-color', SUMMER_STARTS_COLOR);
document.documentElement.style.setProperty('--fall-starts-color', FALL_STARTS_COLOR);
document.documentElement.style.setProperty('--winter-starts-color', WINTER_STARTS_COLOR);
document.documentElement.style.setProperty('--dst-begins-color', DST_BEGINS_COLOR);
document.documentElement.style.setProperty('--dst-ends-color', DST_ENDS_COLOR);
