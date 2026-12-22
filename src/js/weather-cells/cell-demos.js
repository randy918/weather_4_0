// =============================================================================
// weather-cells/cell-demos.js
// Console demo toggles for the animated weather cells.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { updateForecastImages } from '../forecast/forecast-images.js';

// Console / DevTools demo toggles:
// - window.toggleFreezingRainDemo() -> shows Light / Moderate / Heavy Freezing Rain + Rain & Snow in 8-day row
// - window.toggleRainAndSnowDemo()  -> shows Light Rain & Snow + Rain & Snow in 8-day row
window.toggleFreezingRainDemo = (force) => {
  state.TEST_FREEZING_RAIN_CELLS_DEMO = typeof force === 'boolean' ? force : !state.TEST_FREEZING_RAIN_CELLS_DEMO;
  if (typeof state.lastWeatherData !== 'undefined' && state.lastWeatherData) {
    updateForecastImages(state.lastWeatherData);
  }
  console.log(
    `🧊 Freezing Rain demo preview: ${state.TEST_FREEZING_RAIN_CELLS_DEMO ? 'ON (Light / Moderate / Heavy Freezing Rain + Rain & Snow)' : 'OFF (live weather)'}`
  );
  return state.TEST_FREEZING_RAIN_CELLS_DEMO;
};

window.toggleRainAndSnowDemo = (force) => {
  state.TEST_RAIN_AND_SNOW_DEMO = typeof force === 'boolean' ? force : !state.TEST_RAIN_AND_SNOW_DEMO;
  if (typeof state.lastWeatherData !== 'undefined' && state.lastWeatherData) {
    updateForecastImages(state.lastWeatherData);
  }
  console.log(
    `🌨️🌧️ Rain & Snow demo preview: ${state.TEST_RAIN_AND_SNOW_DEMO ? 'ON (Light Rain & Snow / Rain & Snow)' : 'OFF (live weather)'}`
  );
  return state.TEST_RAIN_AND_SNOW_DEMO;
};
