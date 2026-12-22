// =============================================================================
// weather/display-state.js
// Previous-value trackers used for dial animations.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// Update wind direction arrow with spin animation
state.lastWindDirection = null;
state.accumWindDirectionRotation = null;
state.lastWindSpeed = null;
state.lastSunIsUp = null;
state.lastMoonIsUp = null;

state.leftRadarHovered = false;
state.rightRadarHovered = false;
export let prevHighTemps = Array(8).fill(null);
export let prevLowTemps = Array(8).fill(null);
state.prevHumidity = null;
state.prevDewpoint = null;
state.prevPressure = null;
state.humidityDialForceState = null;
state.prevUvDialVal = null;
state.prevUvPeakDialVal = null;
