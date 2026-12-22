// =============================================================================
// config/alert-colors.js
// Weather alert colors and icons.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { DST_BEGINS_ICON, DST_ENDS_ICON, FALL_STARTS_ICON, SPRING_STARTS_ICON, SUMMER_STARTS_ICON, WINTER_STARTS_ICON } from './season-colors.js';
import { ALERT_COLOR_GEOMAGNETIC_STORM_G4, ALERT_COLOR_GEOMAGNETIC_STORM_G5, ALERT_COLOR_IMF_BZ_BZ4, ALERT_COLOR_IMF_BZ_BZ5, ALERT_COLOR_RADIO_BLACKOUT_R4, ALERT_COLOR_RADIO_BLACKOUT_R5, ALERT_COLOR_SOLAR_FLARE_M, ALERT_COLOR_SOLAR_FLARE_X, ALERT_COLOR_SOLAR_RADIATION_STORM_S4, ALERT_COLOR_SOLAR_RADIATION_STORM_S5, ALERT_COLOR_SOLAR_WIND_SPEED_W4, ALERT_COLOR_SOLAR_WIND_SPEED_W5, ALERT_ICON_GEOMAGNETIC_STORM, ALERT_ICON_IMF_BZ, ALERT_ICON_RADIO_BLACKOUT, ALERT_ICON_SOLAR_FLARE, ALERT_ICON_SOLAR_RADIATION_STORM, ALERT_ICON_SOLAR_WIND_SPEED } from './space-alerts-config.js';
import { METEOR_SHOWER_BANNER_ICON } from '../starfield/starfield-config.js';

export const ALERT_COLORS = {
  "DEFAULT": "rgba(0,0,0, 0.75)", // Default translucent red for anything else
  "AIR QUALITY": "rgba(0,0,0, 1)", // Solid black background
  "GREAT WEATHER ADVISORY": "rgba(110, 170, 35, 0.88)", // Vibrant yellow-green
  "NICE WEATHER ADVISORY": "rgba(46, 204, 113, 0.75)", // Cool emerald green
  "TEMPERATURE DROP & RISE ADVISORY": "rgba(142, 68, 173, 0.85)", // Purple/Indigo
  "TEMPERATURE DROP/RISE ADVISORY": "rgba(142, 68, 173, 0.85)", // Purple/Indigo
  "TEMPERATURE DROP ADVISORY": "rgba(41, 128, 185, 0.85)", // Cool blue
  "TEMPERATURE RISE ADVISORY": "rgba(230, 126, 34, 0.85)", // Warm orange
  "DENSE FOG ADVISORY": "rgba(128, 128, 128, 0.85)", // Gray
  "EXTREME HEAT WARNING": "hsl(0, 90%, 35%)", 
  "EXTREME HEAT WATCH": "hsl(0, 90%, 25%)", 
  "FLOOD ADVISORY": "hsl(195, 90%, 45%)", // Bright blue-purple
  "FLOOD WATCH": "hsl(195, 90%, 65%)", // Bright blue-purple
  "HEAT ADVISORY": "rgba(250, 38, 38, 0.85)", // Standard red
  "SEVERE THUNDERSTORM WARNING": "rgba(220, 38, 38, 0.85)", // Standard red
  "SEVERE THUNDERSTORM WATCH": "hsl(280, 90%, 50%)", // Bright blue-purple
  "SPECIAL WEATHER STATEMENT": "rgba(100, 130, 160, 0.85)", // Steel blue/gray
  "TORNADO WARNING": "hsl(0, 90%, 35%)", // Dark red
  "TORNADO WATCH": "hsl(0,   90%, 55%)", // Orange
  "WIND ADVISORY": "hsl(220, 90%, 35%)", // Bright blue-purple
  "SPRING STARTS": "var(--spring-starts-color)",
  "SUMMER STARTS": "var(--summer-starts-color)",
  "FALL STARTS": "var(--fall-starts-color)",
  "WINTER STARTS": "var(--winter-starts-color)",
  "METEOR SHOWER": "var(--meteor-shower-banner-color)",
  "DST BEGINS": "var(--dst-begins-color)",
  "DST ENDS": "var(--dst-ends-color)",
  "M-CLASS SOLAR FLARE": ALERT_COLOR_SOLAR_FLARE_M,
  "X-CLASS SOLAR FLARE": ALERT_COLOR_SOLAR_FLARE_X,
  "SEVERE SOLAR RADIATION STORM": ALERT_COLOR_SOLAR_RADIATION_STORM_S4,
  "EXTREME SOLAR RADIATION STORM": ALERT_COLOR_SOLAR_RADIATION_STORM_S5,
  "SEVERE GEOMAGNETIC STORM": ALERT_COLOR_GEOMAGNETIC_STORM_G4,
  "EXTREME GEOMAGNETIC STORM": ALERT_COLOR_GEOMAGNETIC_STORM_G5,
  "SEVERE SOUTH IMF Bz": ALERT_COLOR_IMF_BZ_BZ4,
  "EXTREME SOUTH IMF Bz": ALERT_COLOR_IMF_BZ_BZ5,
  "SEVERE SOUTH IMF BZ": ALERT_COLOR_IMF_BZ_BZ4,
  "EXTREME SOUTH IMF BZ": ALERT_COLOR_IMF_BZ_BZ5,
  "SEVERE RADIO BLACKOUT": ALERT_COLOR_RADIO_BLACKOUT_R4,
  "EXTREME RADIO BLACKOUT": ALERT_COLOR_RADIO_BLACKOUT_R5,
  "SEVERE SOLAR WIND GALE": ALERT_COLOR_SOLAR_WIND_SPEED_W4,
  "EXTREME SOLAR WIND GALE": ALERT_COLOR_SOLAR_WIND_SPEED_W5,
};

// EDITABLE: Alert Banner Icons
// Maps specific alert keywords to their SVG icons.
export const ALERT_ICONS = {
  "DEFAULT": "img/default-wat.svg",
  "GREAT WEATHER ADVISORY": "img/sun-wat.svg",
  "NICE WEATHER ADVISORY": "img/sun-wat.svg",
  "TEMPERATURE DROP & RISE ADVISORY": "img/heat-wat.svg",
  "TEMPERATURE DROP/RISE ADVISORY": "img/heat-wat.svg",
  "TEMPERATURE DROP ADVISORY": "img/heat-wat.svg",
  "TEMPERATURE RISE ADVISORY": "img/heat-wat.svg",
  "DENSE FOG ADVISORY": "img/fog-wat.svg",
  "EXTREME HEAT WARNING": "img/heat-wat.svg",
  "EXTREME HEAT WATCH": "img/heat-wat.svg",
  "FLOOD ADVISORY": "img/flood-wat.svg",
  "FLOOD WATCH": "img/flood-wat.svg",
  "HEAT ADVISORY": "img/heat-wat.svg",
  "SEVERE THUNDERSTORM WARNING": "img/thun-wat.svg",
  "SEVERE THUNDERSTORM WATCH": "img/thun-wat.svg",
  "SPECIAL WEATHER STATEMENT": "img/thun-wat.svg",
  "TORNADO WARNING": "img/thun-wat.svg",
  "TORNADO WATCH": "img/thun-wat.svg",
  "WIND ADVISORY": "img/wind-wat.svg",
  "SPRING STARTS": SPRING_STARTS_ICON,
  "SUMMER STARTS": SUMMER_STARTS_ICON,
  "FALL STARTS": FALL_STARTS_ICON,
  "WINTER STARTS": WINTER_STARTS_ICON,
  "METEOR SHOWER": METEOR_SHOWER_BANNER_ICON,
  "DST BEGINS": DST_BEGINS_ICON,
  "DST ENDS": DST_ENDS_ICON,
  "SOLAR FLARE": ALERT_ICON_SOLAR_FLARE,
  "SOLAR RADIATION STORM": ALERT_ICON_SOLAR_RADIATION_STORM,
  "GEOMAGNETIC STORM": ALERT_ICON_GEOMAGNETIC_STORM,
  "IMF Bz": ALERT_ICON_IMF_BZ,
  "IMF BZ": ALERT_ICON_IMF_BZ,
  "RADIO BLACKOUT": ALERT_ICON_RADIO_BLACKOUT,
  "SOLAR WIND GALE": ALERT_ICON_SOLAR_WIND_SPEED,
};
