// =============================================================================
// space-weather/space-weather-state.js
// Live space weather data holders shared by the space weather dials.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// Forward declarations for 6 Space Weather dial states (allows early alert evaluation)
state.activeSolarFlareState = null;
state.liveSolarFlareData = null;
state.activeSolarRadiationStormState = null;
state.liveSolarRadiationStormData = null;
state.activeRadioBlackoutState = null;
state.liveRadioBlackoutData = null;
state.activeGeomagneticStormState = null;
state.liveGeomagneticStormData = null;
state.activeSolarWindBzState = null;
state.liveSolarWindBzData = null;
state.activeSolarWindSpeedState = null;
state.liveSolarWindSpeedData = null;
