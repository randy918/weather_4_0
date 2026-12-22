// =============================================================================
// core/weather-state.js
// Latest weather payload and shared display state.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from './state.js';

// Store last weather data for resize repositioning of temp pointer--
state.lastWeatherData = null;

// Track daytime/nighttime and base weather image filename for color updates
state.currentIsNight = false;
state.currentBaseFileName = '';
