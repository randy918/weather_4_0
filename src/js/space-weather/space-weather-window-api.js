// =============================================================================
// space-weather/space-weather-window-api.js
// Exposes the space weather dials on window.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { SOLAR_WIND_SPEED_CLASS_MANUAL, SOLAR_WIND_SPEED_PEAK_CLASS_MANUAL, SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL, SOLAR_WIND_SPEED_VALUE_MANUAL } from '../config/earth-world-clock-config.js';
import { updateSolarFlareDial } from './solar-flare-dial.js';
import { updateRadioBlackoutDial } from './radio-blackout-dial.js';
import { updateGeomagneticStormDial } from './geomagnetic-storm-dial.js';
import { updateSolarWindSpeedDial } from './solar-wind-speed-dial.js';

window.updateSolarFlareDial = updateSolarFlareDial;
window.updateRadioBlackoutDial = updateRadioBlackoutDial;
window.updateGeomagneticStormDial = updateGeomagneticStormDial;
window.updateSolarWindSpeedDial = updateSolarWindSpeedDial;
window.updateSolarWindSpeedData = function(data) {
  if (!data) return;
  state.activeSolarWindSpeedState = {
    class: data.class || (state.activeSolarWindSpeedState ? state.activeSolarWindSpeedState.class : SOLAR_WIND_SPEED_CLASS_MANUAL),
    value: (typeof data.value !== 'undefined') ? data.value : (state.activeSolarWindSpeedState ? state.activeSolarWindSpeedState.value : SOLAR_WIND_SPEED_VALUE_MANUAL),
    peakClass: data.peakClass || (state.activeSolarWindSpeedState ? state.activeSolarWindSpeedState.peakClass : SOLAR_WIND_SPEED_PEAK_CLASS_MANUAL),
    peakValue: (typeof data.peakValue !== 'undefined') ? data.peakValue : (state.activeSolarWindSpeedState ? state.activeSolarWindSpeedState.peakValue : SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL)
  };
  if (data.trend) state.currentSolarWindSpeedTrend = data.trend;
  updateSolarWindSpeedDial();
};
