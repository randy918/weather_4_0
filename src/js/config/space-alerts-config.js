// =============================================================================
// config/space-alerts-config.js
// Space weather alert banner icons, colors and sizes (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// =========================================================================
// --- CONFIG: Space Weather Alert Banners (JCV) ---
// Automatic alert banners for the worst two alert levels of each of the 6 dials:
// 1. Solar Flare: Level M (Severe Red) & Level X (Extreme Magenta)
// 2. Solar Radiation Storm: Level S4 (Severe Red) & Level S5 (Extreme Magenta)
// 3. Geomagnetic Storm: Level G4 (Severe Red) & Level G5 (Extreme Magenta)
// 4. IMF Bz: Level BZ4 (Severe Red) & Level BZ5 (Extreme Magenta)
// 5. Radio Blackout: Level R4 (Severe Red) & Level R5 (Extreme Magenta)
// 6. Solar Wind Speed: Level W4 (Severe Red) & Level W5 (Extreme Magenta)
// =========================================================================

// Temporary sun icon for each of the six dials (individually editable for future replacement)
export const ALERT_ICON_SOLAR_FLARE = "img/sun-wat.svg";
export const ALERT_ICON_SOLAR_RADIATION_STORM = "img/sun-wat.svg";
export const ALERT_ICON_GEOMAGNETIC_STORM = "img/sun-wat.svg";
export const ALERT_ICON_IMF_BZ = "img/sun-wat.svg";
export const ALERT_ICON_RADIO_BLACKOUT = "img/sun-wat.svg";
export const ALERT_ICON_SOLAR_WIND_SPEED = "img/sun-wat.svg";

// Worst Two Colors: Level 4 (Severe) = Vibrant Red; Level 5 (Extreme) = Shocking Magenta
const ALERT_COLOR_SPACE_WEATHER_SEVERE_DEFAULT = "hsl(0, 100%, 37%)";  // 100s vibrant red
const ALERT_COLOR_SPACE_WEATHER_EXTREME_DEFAULT = "hsl(315, 100%, 50%)"; // Below 0 shocking magenta

export const ALERT_COLOR_SOLAR_FLARE_M = "var(--alert-color-solar-flare-m, hsl(0, 100%, 37%))";
export const ALERT_COLOR_SOLAR_FLARE_X = "var(--alert-color-solar-flare-x, hsl(315, 100%, 50%))";
export const ALERT_COLOR_SOLAR_RADIATION_STORM_S4 = "var(--alert-color-solar-radiation-storm-s4, hsl(0, 100%, 37%))";
export const ALERT_COLOR_SOLAR_RADIATION_STORM_S5 = "var(--alert-color-solar-radiation-storm-s5, hsl(315, 100%, 50%))";
export const ALERT_COLOR_GEOMAGNETIC_STORM_G4 = "var(--alert-color-geomagnetic-storm-g4, hsl(0, 100%, 37%))";
export const ALERT_COLOR_GEOMAGNETIC_STORM_G5 = "var(--alert-color-geomagnetic-storm-g5, hsl(315, 100%, 50%))";
export const ALERT_COLOR_IMF_BZ_BZ4 = "var(--alert-color-imf-bz-bz4, hsl(0, 100%, 37%))";
export const ALERT_COLOR_IMF_BZ_BZ5 = "var(--alert-color-imf-bz-bz5, hsl(315, 100%, 50%))";
export const ALERT_COLOR_RADIO_BLACKOUT_R4 = "var(--alert-color-radio-blackout-r4, hsl(0, 100%, 37%))";
export const ALERT_COLOR_RADIO_BLACKOUT_R5 = "var(--alert-color-radio-blackout-r5, hsl(315, 100%, 50%))";
export const ALERT_COLOR_SOLAR_WIND_SPEED_W4 = "var(--alert-color-solar-wind-speed-w4, hsl(0, 100%, 37%))";
export const ALERT_COLOR_SOLAR_WIND_SPEED_W5 = "var(--alert-color-solar-wind-speed-w5, hsl(315, 100%, 50%))";

// Event titles and concise badges
export const ALERT_TITLE_SOLAR_FLARE_M = "M-CLASS SOLAR FLARE";
export const ALERT_BADGE_SOLAR_FLARE_M = "radio comm advisory";
export const ALERT_TITLE_SOLAR_FLARE_X = "X-CLASS SOLAR FLARE";
export const ALERT_BADGE_SOLAR_FLARE_X = "radiation hazard";

export const ALERT_TITLE_SOLAR_RADIATION_STORM_S4 = "SEVERE SOLAR RADIATION STORM";
export const ALERT_BADGE_SOLAR_RADIATION_STORM_S4 = "space biological hazard";
export const ALERT_TITLE_SOLAR_RADIATION_STORM_S5 = "EXTREME SOLAR RADIATION STORM";
export const ALERT_BADGE_SOLAR_RADIATION_STORM_S5 = "extreme radiation danger";

export const ALERT_TITLE_GEOMAGNETIC_STORM_G4 = "SEVERE GEOMAGNETIC STORM";
export const ALERT_BADGE_GEOMAGNETIC_STORM_G4 = "severe grid issues";
export const ALERT_TITLE_GEOMAGNETIC_STORM_G5 = "EXTREME GEOMAGNETIC STORM";
export const ALERT_BADGE_GEOMAGNETIC_STORM_G5 = "extreme grid danger";

export const ALERT_TITLE_IMF_BZ_BZ4 = "SEVERE SOUTH IMF Bz";
export const ALERT_BADGE_IMF_BZ_BZ4 = "storm influx";
export const ALERT_TITLE_IMF_BZ_BZ5 = "EXTREME SOUTH IMF Bz";
export const ALERT_BADGE_IMF_BZ_BZ5 = "severe disruption";

export const ALERT_TITLE_RADIO_BLACKOUT_R4 = "SEVERE RADIO BLACKOUT";
export const ALERT_BADGE_RADIO_BLACKOUT_R4 = "major dayside outage";
export const ALERT_TITLE_RADIO_BLACKOUT_R5 = "EXTREME RADIO BLACKOUT";
export const ALERT_BADGE_RADIO_BLACKOUT_R5 = "total dayside blackout";

export const ALERT_TITLE_SOLAR_WIND_SPEED_W4 = "SEVERE SOLAR WIND GALE";
export const ALERT_BADGE_SOLAR_WIND_SPEED_W4 = "700-800 km/s stream";
export const ALERT_TITLE_SOLAR_WIND_SPEED_W5 = "EXTREME SOLAR WIND GALE";
export const ALERT_BADGE_SOLAR_WIND_SPEED_W5 = "extreme storm stream";

// Layout & Alignment (JCV Dual Desktop & Mobile - Rules 8 & 9)
export const ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_DESKTOP = '0.3vw';
export const ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_MOBILE = '0.3vw';
export const ALERT_SPACE_WEATHER_ICON_Y_OFFSET_DESKTOP = '0vw';
export const ALERT_SPACE_WEATHER_ICON_Y_OFFSET_MOBILE = '0vw';

// Space Weather Alert Class Prefix Typography (JCV Dual Desktop & Mobile - Rules 8 & 9)
const ALERT_SPACE_CLASS_FONT_FAMILY = "'euro-bold', sans-serif";
export const ALERT_SPACE_CLASS_FONT_SIZE_DESKTOP = '3.5vw';
export const ALERT_SPACE_CLASS_FONT_SIZE_MOBILE = '3.5vw';
export const ALERT_SPACE_CLASS_LETTER_SPACING_DESKTOP = '0.04vw';
export const ALERT_SPACE_CLASS_LETTER_SPACING_MOBILE = '0.04vw';
export const ALERT_SPACE_CLASS_MARGIN_RIGHT_DESKTOP = '0.8vw';
export const ALERT_SPACE_CLASS_MARGIN_RIGHT_MOBILE = '0.8vw';
export const ALERT_SPACE_CLASS_VERTICAL_OFFSET_DESKTOP = '0vw';
export const ALERT_SPACE_CLASS_VERTICAL_OFFSET_MOBILE = '0vw';

// Space Weather Alert Banner 1-Line Progressive Auto-Shrink (JCV Dual Desktop & Mobile - Rules 8 & 9)
export const ALERT_SPACE_BANNER_SHRINK_FACTOR = 0.90; // EDITABLE: Shrink progressively by 10% (0.90) per step until it fits 1 line
export const ALERT_SPACE_BANNER_MIN_SCALE = 0.35;     // EDITABLE: Floor for progressive shrink
export const ALERT_SPACE_BANNER_MAX_WIDTH_RATIO_DESKTOP = 0.94; // EDITABLE: Max screen width fraction on desktop (94vw)
export const ALERT_SPACE_BANNER_MAX_WIDTH_RATIO_MOBILE = 0.94;  // EDITABLE: Max screen width fraction on mobile (94vw)

// Preview Mode for visual demonstration ('examples', 'all', 'extreme', 'severe', or specific gauge like 'flare', or 'none')
// Set to 'none' for normal live operation (only triggers on actual live Level 4/5 space weather events)
state.TEST_SHOW_SPACE_WEATHER_ALERTS_PREVIEW = 'none';

document.documentElement.style.setProperty('--alert-color-solar-flare-m', ALERT_COLOR_SPACE_WEATHER_SEVERE_DEFAULT);
document.documentElement.style.setProperty('--alert-color-solar-flare-x', ALERT_COLOR_SPACE_WEATHER_EXTREME_DEFAULT);
document.documentElement.style.setProperty('--alert-color-solar-radiation-storm-s4', ALERT_COLOR_SPACE_WEATHER_SEVERE_DEFAULT);
document.documentElement.style.setProperty('--alert-color-solar-radiation-storm-s5', ALERT_COLOR_SPACE_WEATHER_EXTREME_DEFAULT);
document.documentElement.style.setProperty('--alert-color-geomagnetic-storm-g4', ALERT_COLOR_SPACE_WEATHER_SEVERE_DEFAULT);
document.documentElement.style.setProperty('--alert-color-geomagnetic-storm-g5', ALERT_COLOR_SPACE_WEATHER_EXTREME_DEFAULT);
document.documentElement.style.setProperty('--alert-color-imf-bz-bz4', ALERT_COLOR_SPACE_WEATHER_SEVERE_DEFAULT);
document.documentElement.style.setProperty('--alert-color-imf-bz-bz5', ALERT_COLOR_SPACE_WEATHER_EXTREME_DEFAULT);
document.documentElement.style.setProperty('--alert-color-radio-blackout-r4', ALERT_COLOR_SPACE_WEATHER_SEVERE_DEFAULT);
document.documentElement.style.setProperty('--alert-color-radio-blackout-r5', ALERT_COLOR_SPACE_WEATHER_EXTREME_DEFAULT);
document.documentElement.style.setProperty('--alert-color-solar-wind-speed-w4', ALERT_COLOR_SPACE_WEATHER_SEVERE_DEFAULT);
document.documentElement.style.setProperty('--alert-color-solar-wind-speed-w5', ALERT_COLOR_SPACE_WEATHER_EXTREME_DEFAULT);

document.documentElement.style.setProperty('--alert-space-weather-type-y-offset-desktop', ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-space-weather-type-y-offset-mobile', ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_MOBILE);
document.documentElement.style.setProperty('--alert-space-weather-icon-y-offset-desktop', ALERT_SPACE_WEATHER_ICON_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-space-weather-icon-y-offset-mobile', ALERT_SPACE_WEATHER_ICON_Y_OFFSET_MOBILE);
document.documentElement.style.setProperty('--alert-space-weather-type-y-offset', window.innerWidth <= 767 ? ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_MOBILE : ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-space-weather-icon-y-offset', window.innerWidth <= 767 ? ALERT_SPACE_WEATHER_ICON_Y_OFFSET_MOBILE : ALERT_SPACE_WEATHER_ICON_Y_OFFSET_DESKTOP);

document.documentElement.style.setProperty('--alert-space-class-font-family', ALERT_SPACE_CLASS_FONT_FAMILY);
document.documentElement.style.setProperty('--alert-space-class-font-size-desktop', ALERT_SPACE_CLASS_FONT_SIZE_DESKTOP);
document.documentElement.style.setProperty('--alert-space-class-font-size-mobile', ALERT_SPACE_CLASS_FONT_SIZE_MOBILE);
document.documentElement.style.setProperty('--alert-space-class-letter-spacing-desktop', ALERT_SPACE_CLASS_LETTER_SPACING_DESKTOP);
document.documentElement.style.setProperty('--alert-space-class-letter-spacing-mobile', ALERT_SPACE_CLASS_LETTER_SPACING_MOBILE);
document.documentElement.style.setProperty('--alert-space-class-margin-right-desktop', ALERT_SPACE_CLASS_MARGIN_RIGHT_DESKTOP);
document.documentElement.style.setProperty('--alert-space-class-margin-right-mobile', ALERT_SPACE_CLASS_MARGIN_RIGHT_MOBILE);
document.documentElement.style.setProperty('--alert-space-class-vertical-offset-desktop', ALERT_SPACE_CLASS_VERTICAL_OFFSET_DESKTOP);
document.documentElement.style.setProperty('--alert-space-class-vertical-offset-mobile', ALERT_SPACE_CLASS_VERTICAL_OFFSET_MOBILE);
document.documentElement.style.setProperty('--alert-space-class-font-size', window.innerWidth <= 767 ? ALERT_SPACE_CLASS_FONT_SIZE_MOBILE : ALERT_SPACE_CLASS_FONT_SIZE_DESKTOP);
document.documentElement.style.setProperty('--alert-space-class-letter-spacing', window.innerWidth <= 767 ? ALERT_SPACE_CLASS_LETTER_SPACING_MOBILE : ALERT_SPACE_CLASS_LETTER_SPACING_DESKTOP);
document.documentElement.style.setProperty('--alert-space-class-margin-right', window.innerWidth <= 767 ? ALERT_SPACE_CLASS_MARGIN_RIGHT_MOBILE : ALERT_SPACE_CLASS_MARGIN_RIGHT_DESKTOP);
document.documentElement.style.setProperty('--alert-space-class-vertical-offset', window.innerWidth <= 767 ? ALERT_SPACE_CLASS_VERTICAL_OFFSET_MOBILE : ALERT_SPACE_CLASS_VERTICAL_OFFSET_DESKTOP);
