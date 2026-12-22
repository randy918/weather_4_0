// =============================================================================
// ui/animated-gradient-startup.js
// Exposes gradient helpers on window and restores the last temperature gradient.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { deriveComplementaryPairFromHsl, setAnimatedGradientFromTemp } from './color-utils.js';

// Expose a small API so you can change behavior interactively: e.g. from console
if (!window.Weather) window.Weather = {};
window.Weather.setAnimatedGradientFromTemp = (temp, opts) => setAnimatedGradientFromTemp(temp, opts);
window.Weather.deriveComplementaryPairFromHsl = deriveComplementaryPairFromHsl;

// If we have a previously stored current temp (from last session/run), reapply the gradient
try {
  const last = localStorage.getItem('weather_last_temp_raw');
  if (last != null) {
    const lastTemp = Number(last);
    if (!Number.isNaN(lastTemp)) setAnimatedGradientFromTemp(lastTemp, { variance: 72 });
  }
} catch (e) { /* noop */ }
