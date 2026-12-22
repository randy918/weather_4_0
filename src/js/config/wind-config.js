// =============================================================================
// config/wind-config.js
// Wind number offsets and speed thresholds (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// --- EDITABLE: Wind Dial UI Vertical Centering (JCV) ---
const WIND_NUMBER_Y_OFFSET_DESKTOP = '-.5vw'; // EDITABLE: Desktop vertical position of main wind number (negative moves UP)
const WIND_NUMBER_Y_OFFSET_MOBILE = '-2.25vw';    // EDITABLE: Mobile vertical position of main wind number (negative moves UP)

document.documentElement.style.setProperty('--wind-number-y-offset-desktop', WIND_NUMBER_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--wind-number-y-offset-mobile', WIND_NUMBER_Y_OFFSET_MOBILE);

// EDITABLE: High wind speed text size formatting
export const WIND_SPEED_HIGH_THRESHOLD_MPH = 25; // EDITABLE: Wind speed threshold (in mph) where text gets enlarged
const WIND_SPEED_HIGH_MULTIPLIER = .55; // EDITABLE: Font size multiplier (relative to dial size) when threshold is exceeded

document.documentElement.style.setProperty('--wind-speed-high-multiplier', WIND_SPEED_HIGH_MULTIPLIER);
