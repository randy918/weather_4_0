// =============================================================================
// ui/temp-colors.js
// Temperature range, temperature-to-color mapping and loading state.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { updateVersionDisplay } from './version-display.js';

// Calculate dynamic temperature range from weekly forecast data
export function updateTempRange(data) {
  const dailyData = data.daily || [];
  if (!dailyData.length) return;

  let minTemp = Infinity;
  let maxTemp = -Infinity;

  dailyData.forEach(day => {
    if (day.temp) {
      if (typeof day.temp.min === 'number') minTemp = Math.min(minTemp, day.temp.min);
      if (typeof day.temp.max === 'number') maxTemp = Math.max(maxTemp, day.temp.max);
    }
  });

  if (minTemp !== Infinity && maxTemp !== -Infinity) {
    state.tempRangeMin = Math.round(minTemp); // Exactly the lowest low of the week
    state.tempRangeMax = Math.round(maxTemp);
    console.log(`Dynamic temp range updated: ${state.tempRangeMin}°F - ${state.tempRangeMax}°F (from weekly data)`);
  }
}

export function setLoading(isLoading) {
  // simple visual cue — add/remove .loading on body (you can style it in CSS)
  document.body.classList.toggle('weather-loading', !!isLoading);
}
// COLOR FEATURE
// color mapping: temperature (dynamic range) -> HSL color using customizable stops
// Uses dynamic range based on actual weekly forecast data
// (e.g., 30°F is vivid purple-blue; below 30 gets progressively darker)
// Easily editable list of colors per 10° range
// Note: MUST use hsl(H, S%, L%) format for compatibility with background animations
const TEMP_COLORS = [
  { max: -10, color: 'hsl(340, 100%, 45%)' },   // Below -10: deep red
  { max: 0,   color: 'hsl(315, 100%, 50%)' },  // Below 0: shocking magenta (was hsl(320, 90%, 45%))
  { max: 10,  color: 'hsl(280, 90%, 50%)' },   // 0s: purple
  { max: 20,  color: 'hsl(260, 90%, 60%)' },   // 10s: blue purple
  { max: 30,  color: 'hsl(220, 90%, 55%)' },   // 20s: blue
  { max: 40,  color: 'hsl(195, 90%, 45%)' },   // 30s: cyan
  { max: 50,  color: 'hsl(165, 90%, 40%)' },   // 40s: aqua
  { max: 60,  color: 'hsl(120, 80%, 35%)' },   // 50s: green
  { max: 70,  color: 'hsl(83,  90%, 43%)' },   // 60s: yellow-green
  { max: 80,  color: 'hsl(45,  100%, 50%)' },  // 70s: yellow-gold
  { max: 90,  color: 'hsl(30,  100%, 50%)' },  // 80s: orange
  { max: 100, color: 'hsl(0,   90%, 55%)' },   // 90s: tomato red
  { max: 110, color: 'hsl(0, 100%, 37%)' },   // 100s: red
  { max: 120, color: 'hsl(0, 100%, 22%)' },   // 110s: brown
  { max: Infinity, color: 'hsl(0, 0%, 0%)' }   // 120+: black
];








export function getTempColorBucketIndex(temp) {
  if (typeof temp !== 'number' || Number.isNaN(temp)) return 0;
  const roundedTemp = Math.round(temp);
  const idx = TEMP_COLORS.findIndex(b => roundedTemp < b.max);
  return idx !== -1 ? idx : TEMP_COLORS.length - 1;
}

export function tempToColor(temp) {
  if (typeof temp !== 'number' || Number.isNaN(temp)) return null;
  
  // Round the temperature first so the color exactly matches the displayed integer
  const roundedTemp = Math.round(temp);
  const bucket = TEMP_COLORS.find(b => roundedTemp < b.max);
  return bucket ? bucket.color : TEMP_COLORS[TEMP_COLORS.length - 1].color;
}

export function applyColor(el, temp, isCurrentTemp = false) {
  if (!el) return;
  const color = tempToColor(temp);
  if (color) {
    el.style.setProperty('--temp-color', color);
    el.style.color = color;
    // Only set on document root for current temperature (not high/low)
    if (isCurrentTemp) {
      document.documentElement.style.setProperty('--temp-color', color);
      if (typeof updateVersionDisplay === 'function') {
        updateVersionDisplay(temp);
      }
    }
  } else {
    el.style.removeProperty('--temp-color');
    el.style.removeProperty('color');
  }
}
