// =============================================================================
// orrery/orrery-startup.js
// Runs all heavy config appliers once at startup and again after resizes.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { updateFloodDistortionScale } from '../config/hourly-config.js';
import { applyOdometerConfig } from '../current-conditions/odometer.js';
import { applyEarthImageConfig, applySunImageConfig } from '../celestial/apply-celestial-config.js';
import { applyOrreryConfig, syncOrrerySunAnimations } from './orrery-apply.js';
import { applyWorldClocksConfig } from '../clocks/world-clocks.js';
import { resolveOrreryLabelCollisions } from './orrery-section.js';

// Expose for external access and console testing
window.applyOrreryConfig = applyOrreryConfig;
window.syncOrrerySunAnimations = syncOrrerySunAnimations;
window.resolveOrreryLabelCollisions = resolveOrreryLabelCollisions;

// Initialize World Clocks, Earth Image, Celestial Duo, Orrery, and Odometer configurations in proper dependency order
applyWorldClocksConfig();
applyEarthImageConfig();
applySunImageConfig();
applyOrreryConfig();
applyOdometerConfig();

// Debounced resize: heavy config functions (orrery, earth, sun, odometer) run ONCE
// after the user stops dragging — not on every raw mousemove tick.
let _heavyConfigDebounceTimer = null;
const HEAVY_CONFIG_DEBOUNCE_MS = 300; // EDITABLE: ms after last resize event before re-applying heavy configs
window.addEventListener('resize', () => {
  if (_heavyConfigDebounceTimer) clearTimeout(_heavyConfigDebounceTimer);
  _heavyConfigDebounceTimer = setTimeout(() => {
    applyWorldClocksConfig();
    applyEarthImageConfig();
    applySunImageConfig();
    applyOrreryConfig();
    applyOdometerConfig();
    updateFloodDistortionScale();
  }, HEAVY_CONFIG_DEBOUNCE_MS);
});
