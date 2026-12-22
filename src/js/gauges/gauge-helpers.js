// =============================================================================
// gauges/gauge-helpers.js
// Gauge dial ranges, humidity average, and gauge animation helpers.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// EDITABLE: Vertical position of the barometric/humidity trend arrow (scaled to dial size)
export const BAROMETRIC_TREND_TOP_POS = "calc(var(--item-current-size) * -0.28 + 0.25vw)";
// EDITABLE: Vertical position of the wind trend arrow, placed mid-y between number and ring
export const WIND_TREND_OFFSET_Y = "calc(var(--item-current-size) * -0.15)";
// EDITABLE: Font size of the barometric/humidity/wind trend arrow (scaled to dial size)
export const BAROMETRIC_TREND_FONT_SIZE = "calc(var(--item-current-size) * 0.1875)";

// --- EDITABLE: Dial Average Baselines Config (6 o'clock start -> 12 o'clock average -> 6 o'clock max) ---
export const HUMIDITY_DIAL_MIN = 30;     // EDITABLE: Humidity minimum (6 o'clock start position)
const HUMIDITY_MORNING_AVG = 80;  // EDITABLE: Peak morning humidity average baseline (around 6 AM)
const HUMIDITY_AFTERNOON_AVG = 50;// EDITABLE: Trough afternoon humidity average baseline (around 4 PM)
export const HUMIDITY_DIAL_MAX = 100;    // EDITABLE: Humidity maximum (6 o'clock end position)

// Dynamically slides humidity 12 o'clock midpoint smoothly between 80% (6 AM) and 50% (4 PM)
export function getDynamicHumidityAverage(dtSeconds) {
  const d = dtSeconds ? new Date(dtSeconds * 1000) : new Date();
  const hours = d.getHours() + d.getMinutes() / 60;
  
  // 6:00 AM (6.0) to 4:00 PM (16.0): Daytime drying transition (80% -> 50%)
  if (hours >= 6.0 && hours <= 16.0) {
    const frac = (hours - 6.0) / 10.0;
    return HUMIDITY_MORNING_AVG - (HUMIDITY_MORNING_AVG - HUMIDITY_AFTERNOON_AVG) * frac;
  }
  // 4:00 PM (16.0) to 6:00 AM (6.0 next morning): Night/morning moistening transition (50% -> 80%)
  let frac = 0;
  if (hours > 16.0) {
    frac = (hours - 16.0) / 14.0;
  } else {
    frac = (hours + 8.0) / 14.0;
  }
  return HUMIDITY_AFTERNOON_AVG + (HUMIDITY_MORNING_AVG - HUMIDITY_AFTERNOON_AVG) * frac;
}

export const DEWPOINT_DIAL_MIN = 34;     // EDITABLE: Dew point minimum in °F (6 o'clock start position)
export const DEWPOINT_DIAL_AVG = 67;     // EDITABLE: Dew point average baseline in °F (12 o'clock top-center position)
export const DEWPOINT_DIAL_MAX = 80;     // EDITABLE: Dew point maximum in °F (6 o'clock end position)

export const BAROMETER_DIAL_MIN = 976;   // EDITABLE: Barometer minimum in hPa (6 o'clock start position)
export const BAROMETER_DIAL_AVG = 1013;  // EDITABLE: Barometer average baseline in hPa (12 o'clock top-center position)
export const BAROMETER_DIAL_MAX = 1050;  // EDITABLE: Barometer maximum in hPa (6 o'clock end position)

// Map value to 6 o'clock (0.0) -> 12 o'clock average (0.5) -> 6 o'clock max (1.0)
export function calcAboveBelowAverageProgress(val, minVal, avgVal, maxVal) {
  if (typeof val !== 'number' || Number.isNaN(val)) return 0;
  const clampedVal = Math.max(minVal, Math.min(maxVal, val));
  if (clampedVal <= avgVal) {
    if (avgVal === minVal) return 0.5;
    return 0.5 * ((clampedVal - minVal) / (avgVal - minVal));
  } else {
    if (maxVal === avgVal) return 0.5;
    return 0.5 + 0.5 * ((clampedVal - avgVal) / (maxVal - avgVal));
  }
}

// Helper to animate SVG progress dials
export function animateGauge(elements, newVal, prevVal, minVal, avgVal, maxVal, getRadiusFn) {
  if (!elements || elements.length === 0) return;

  elements.forEach(el => {
    const radius = getRadiusFn(el);
    const circumference = 2 * Math.PI * radius;
    el.style.strokeDasharray = `${circumference}`;
    
    // Ensure CSS transitions are active (removing any inline overrides)
    el.style.transition = '';

    const newPercent = calcAboveBelowAverageProgress(newVal, minVal, avgVal, maxVal);
    const targetOffset = circumference * (1 - newPercent);
    
    // Set the target offset; the CSS transition will handle the smooth animation locally!
    el.style.strokeDashoffset = targetOffset;
  });
}
