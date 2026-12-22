// =============================================================================
// celestial/celestial-rotations.js
// Celestial dial sweep and rotation triggers.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { RADIO_BLACKOUT_DIAL_ENABLED, SOLAR_FLARE_2_DIAL_ENABLED, SOLAR_FLARE_DIAL_ENABLED, SOLAR_RADIATION_STORM_DIAL_ENABLED } from '../config/earth-world-clock-config.js';

state.sunAnimationTimeoutId = null;
state.earthAnimationTimeoutId = null;

function forceCelestialDialSweep(dialId) {
  const dial = document.getElementById(dialId);
  if (!dial || !dial._targetOffset) return;
  
  const circumference = 289.027; // Circumference for r=46
  const newOffsetStr = dial._targetOffset;
  
  if (dial._animTimeout) {
    clearTimeout(dial._animTimeout);
    dial._animTimeout = null;
  }
  
  // Always sweep forward to 360 (offset 0) and back to the current value
  const cssVarName = `--${dialId.replace('-dial', '')}-stroke-offset`;
  dial.style.setProperty(cssVarName, '0');
  dial._animTimeout = setTimeout(() => {
    dial.style.setProperty(cssVarName, newOffsetStr);
    dial._animTimeout = null;
  }, 800);
}

export function triggerCelestialRotations() {
  if (typeof window.triggerSunRotation === 'function') window.triggerSunRotation();
  if (typeof window.triggerEarthRotation === 'function') window.triggerEarthRotation();
  
  // Perform a dramatic sweep for the Solar Flare (#1), S-Scale Radiation (#1 Lower), and Radio Blackout (#4) dials
  if (SOLAR_FLARE_DIAL_ENABLED) {
    forceCelestialDialSweep('solar-flare-dial');
  }
  if (SOLAR_RADIATION_STORM_DIAL_ENABLED || SOLAR_FLARE_2_DIAL_ENABLED) {
    forceCelestialDialSweep('solar-radiation-storm-dial');
    forceCelestialDialSweep('solar-flare-2-dial');
  }
  if (RADIO_BLACKOUT_DIAL_ENABLED) {
    forceCelestialDialSweep('radio-blackout-dial');
  }
}
window.triggerCelestialRotations = triggerCelestialRotations;
