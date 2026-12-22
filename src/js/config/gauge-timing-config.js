// =============================================================================
// config/gauge-timing-config.js
// Clock spin and gauge transition timing (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// --- CONFIG: Clock Hands Spin Animation ---
export const CLOCK_SPIN_DURATION_MS = 1200; // EDITABLE: Reset animation spin duration in milliseconds
state.isClockSpinning = false;
document.documentElement.style.setProperty('--clock-spin-duration', CLOCK_SPIN_DURATION_MS + 'ms');

// --- CONFIG: Barometer and RH Gauge Animations ---
const GAUGE_TRANSITION_DURATION_MS = 1000; // EDITABLE: Animation transition duration in milliseconds
const GAUGE_TRANSITION_EASING = 'cubic-bezier(0.85, 0, 0.15, 1)'; // EDITABLE: Very snappy ease-in ease-out for fun's sake (e.g. cubic-bezier(0.85, 0, 0.15, 1))
const GAUGE_GROW_DURATION_MS = 600;       // EDITABLE: Time in milliseconds to stay/grow at maximum before shrinking
document.documentElement.style.setProperty('--gauge-transition-duration', GAUGE_TRANSITION_DURATION_MS + 'ms');
document.documentElement.style.setProperty('--gauge-transition-easing', GAUGE_TRANSITION_EASING);
state.refreshTimerId = null;
