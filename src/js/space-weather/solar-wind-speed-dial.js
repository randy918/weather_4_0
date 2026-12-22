// =============================================================================
// space-weather/solar-wind-speed-dial.js
// Solar wind speed dial.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { SOLAR_WIND_SPEED_ARROW_MODE, SOLAR_WIND_SPEED_CLASS_MANUAL, SOLAR_WIND_SPEED_CLICK_CYCLES_CLASSES, SOLAR_WIND_SPEED_COLOR_LEVEL_W0, SOLAR_WIND_SPEED_COLOR_LEVEL_W1, SOLAR_WIND_SPEED_COLOR_LEVEL_W2, SOLAR_WIND_SPEED_COLOR_LEVEL_W3, SOLAR_WIND_SPEED_COLOR_LEVEL_W4, SOLAR_WIND_SPEED_COLOR_LEVEL_W5, SOLAR_WIND_SPEED_COLOR_OVERRIDE, SOLAR_WIND_SPEED_IMPACT_LEVEL_W0_ARROW, SOLAR_WIND_SPEED_IMPACT_LEVEL_W0_TEXT, SOLAR_WIND_SPEED_IMPACT_LEVEL_W1_ARROW, SOLAR_WIND_SPEED_IMPACT_LEVEL_W1_TEXT, SOLAR_WIND_SPEED_IMPACT_LEVEL_W2_ARROW, SOLAR_WIND_SPEED_IMPACT_LEVEL_W2_TEXT, SOLAR_WIND_SPEED_IMPACT_LEVEL_W3_ARROW, SOLAR_WIND_SPEED_IMPACT_LEVEL_W3_TEXT, SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_ARROW, SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_TEXT, SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_ARROW, SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_TEXT, SOLAR_WIND_SPEED_LABEL_W0_LINE1, SOLAR_WIND_SPEED_LABEL_W0_LINE2, SOLAR_WIND_SPEED_LABEL_W1_LINE1, SOLAR_WIND_SPEED_LABEL_W1_LINE2, SOLAR_WIND_SPEED_LABEL_W2_LINE1, SOLAR_WIND_SPEED_LABEL_W2_LINE2, SOLAR_WIND_SPEED_LABEL_W3_LINE1, SOLAR_WIND_SPEED_LABEL_W3_LINE2, SOLAR_WIND_SPEED_LABEL_W4_LINE1, SOLAR_WIND_SPEED_LABEL_W4_LINE2, SOLAR_WIND_SPEED_LABEL_W5_LINE1, SOLAR_WIND_SPEED_LABEL_W5_LINE2, SOLAR_WIND_SPEED_MODE, SOLAR_WIND_SPEED_PEAK_CLASS_MANUAL, SOLAR_WIND_SPEED_PEAK_DURATION_MANUAL, SOLAR_WIND_SPEED_PEAK_TIME_MANUAL, SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL, SOLAR_WIND_SPEED_SUBLABEL_COLOR, SOLAR_WIND_SPEED_SUBLABEL_ENABLED, SOLAR_WIND_SPEED_SUBLABEL_MODE, SOLAR_WIND_SPEED_UNIT_TEXT, SOLAR_WIND_SPEED_VALUE_MANUAL } from '../config/earth-world-clock-config.js';
import { formatImpactSublabelHtml, formatPeakDuration, formatTimeSincePeak, resolveBzSpeedSublabelOverlap } from './solar-flare-dial.js';

/* --- Solar Wind Speed (W-Scale / The Energy Level) Component --- */
const SOLAR_WIND_SPEED_TEST_LEVELS = [
  { class: 'W0', value: 360, peakClass: 'W0', peakValue: 380 },
  { class: 'W1', value: 474, peakClass: 'W1', peakValue: 490 },
  { class: 'W2', value: 550, peakClass: 'W2', peakValue: 580 },
  { class: 'W3', value: 650, peakClass: 'W3', peakValue: 680 },
  { class: 'W4', value: 740, peakClass: 'W4', peakValue: 770 },
  { class: 'W5', value: 860, peakClass: 'W5', peakValue: 920 }
];
let currentSolarWindSpeedTestIndex = 1; // Default W1 474 km/s
state.activeSolarWindSpeedState = (SOLAR_WIND_SPEED_MODE === 'live') ? null : { class: SOLAR_WIND_SPEED_CLASS_MANUAL, value: SOLAR_WIND_SPEED_VALUE_MANUAL, peakClass: SOLAR_WIND_SPEED_PEAK_CLASS_MANUAL, peakValue: SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL };
state.liveSolarWindSpeedData = null;
state.currentSolarWindSpeedTrend = 'up';
state.solarWindSpeedLiveTimer = null;

export function getSolarWindSpeedImpact(wClass, trendDir) {
  const upper = String(wClass || 'W1').toUpperCase();
  let defaultArrow = 'up';
  let text = 'Elevated Flow';
  switch (upper) {
    case 'W0': defaultArrow = SOLAR_WIND_SPEED_IMPACT_LEVEL_W0_ARROW; text = SOLAR_WIND_SPEED_IMPACT_LEVEL_W0_TEXT; break;
    case 'W1': defaultArrow = SOLAR_WIND_SPEED_IMPACT_LEVEL_W1_ARROW; text = SOLAR_WIND_SPEED_IMPACT_LEVEL_W1_TEXT; break;
    case 'W2': defaultArrow = SOLAR_WIND_SPEED_IMPACT_LEVEL_W2_ARROW; text = SOLAR_WIND_SPEED_IMPACT_LEVEL_W2_TEXT; break;
    case 'W3': defaultArrow = SOLAR_WIND_SPEED_IMPACT_LEVEL_W3_ARROW; text = SOLAR_WIND_SPEED_IMPACT_LEVEL_W3_TEXT; break;
    case 'W4': defaultArrow = SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_ARROW; text = SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_TEXT; break;
    case 'W5': defaultArrow = SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_ARROW; text = SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_TEXT; break;
    default:  defaultArrow = 'up'; text = 'Elevated Flow'; break;
  }
  const arrow = (SOLAR_WIND_SPEED_ARROW_MODE === 'trend')
    ? (trendDir || state.currentSolarWindSpeedTrend || defaultArrow)
    : defaultArrow;
  return { arrow, text };
}

export function getSolarWindSpeedLabels(wClass) {
  const upper = String(wClass || 'W1').toUpperCase();
  switch (upper) {
    case 'W0': return { line1: SOLAR_WIND_SPEED_LABEL_W0_LINE1, line2: SOLAR_WIND_SPEED_LABEL_W0_LINE2 };
    case 'W1': return { line1: SOLAR_WIND_SPEED_LABEL_W1_LINE1, line2: SOLAR_WIND_SPEED_LABEL_W1_LINE2 };
    case 'W2': return { line1: SOLAR_WIND_SPEED_LABEL_W2_LINE1, line2: SOLAR_WIND_SPEED_LABEL_W2_LINE2 };
    case 'W3': return { line1: SOLAR_WIND_SPEED_LABEL_W3_LINE1, line2: SOLAR_WIND_SPEED_LABEL_W3_LINE2 };
    case 'W4': return { line1: SOLAR_WIND_SPEED_LABEL_W4_LINE1, line2: SOLAR_WIND_SPEED_LABEL_W4_LINE2 };
    case 'W5': return { line1: SOLAR_WIND_SPEED_LABEL_W5_LINE1, line2: SOLAR_WIND_SPEED_LABEL_W5_LINE2 };
    default:  return { line1: 'SOLAR', line2: 'WIND*' };
  }
}

export function getSolarWindSpeedLevelColor(wClass) {
  if (SOLAR_WIND_SPEED_COLOR_OVERRIDE !== null && SOLAR_WIND_SPEED_COLOR_OVERRIDE !== undefined) {
    if (typeof SOLAR_WIND_SPEED_COLOR_OVERRIDE === 'number') {
      return tempToColor(SOLAR_WIND_SPEED_COLOR_OVERRIDE) || 'hsl(120, 100%, 50%)';
    }
    return SOLAR_WIND_SPEED_COLOR_OVERRIDE;
  }
  const upper = String(wClass || 'W1').toUpperCase();
  let setting;
  switch (upper) {
    case 'W0': setting = SOLAR_WIND_SPEED_COLOR_LEVEL_W0; break;
    case 'W1': setting = SOLAR_WIND_SPEED_COLOR_LEVEL_W1; break;
    case 'W2': setting = SOLAR_WIND_SPEED_COLOR_LEVEL_W2; break;
    case 'W3': setting = SOLAR_WIND_SPEED_COLOR_LEVEL_W3; break;
    case 'W4': setting = SOLAR_WIND_SPEED_COLOR_LEVEL_W4; break;
    case 'W5': setting = SOLAR_WIND_SPEED_COLOR_LEVEL_W5; break;
    default:  setting = SOLAR_WIND_SPEED_COLOR_LEVEL_W1; break;
  }
  if (typeof setting === 'number') {
    return tempToColor(setting) || 'hsl(120, 100%, 50%)';
  }
  return setting || 'hsl(120, 100%, 50%)';
}

export function formatSolarWindSpeedValue(val) {
  const num = Math.round(parseFloat(val) || 0);
  return `${num}${SOLAR_WIND_SPEED_UNIT_TEXT}`;
}

export function formatSolarWindSpeedDialValue(val) {
  const num = Math.round(parseFloat(val) || 0);
  return `${num}`;
}

function calculateSolarWindSpeedFraction(wClass, wVal) {
  const cls = String(wClass || 'W0').toUpperCase();
  const val = parseFloat(wVal) || 350.0;
  if (cls === 'W0' || val < 400) {
    const norm = Math.max(0, Math.min(1.0, (val - 250) / 150));
    return Math.max(0.025, norm * 0.16);
  }
  const ranges = {
    W1: { min: 0.16, max: 0.33, valMin: 400.0, valMax: 500.0 },
    W2: { min: 0.33, max: 0.50, valMin: 500.0, valMax: 600.0 },
    W3: { min: 0.50, max: 0.67, valMin: 600.0, valMax: 700.0 },
    W4: { min: 0.67, max: 0.84, valMin: 700.0, valMax: 800.0 },
    W5: { min: 0.84, max: 1.00, valMin: 800.0, valMax: 1000.0 }
  };
  const range = ranges[cls] || ranges['W1'];
  const span = range.valMax - range.valMin;
  const normalized = span > 0 ? Math.max(0, Math.min(1.0, (val - range.valMin) / span)) : 0.0;
  return range.min + (normalized * (range.max - range.min));
}

export async function updateSolarWindSpeedDial() {
  const dial = document.getElementById('solar-wind-speed-dial');
  if (!dial) return;

  let wClass = 'W1';
  let wValue = 474;
  let dailyPeakClass = 'W1';
  let dailyPeakValue = 474;

  if (state.activeSolarWindSpeedState) {
    wClass = state.activeSolarWindSpeedState.class;
    wValue = state.activeSolarWindSpeedState.value;
    dailyPeakClass = state.activeSolarWindSpeedState.peakClass || SOLAR_WIND_SPEED_PEAK_CLASS_MANUAL;
    dailyPeakValue = state.activeSolarWindSpeedState.peakValue || SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL;
  } else if (SOLAR_WIND_SPEED_MODE === 'live' && state.liveSolarWindSpeedData) {
    wClass = state.liveSolarWindSpeedData.class;
    wValue = state.liveSolarWindSpeedData.value;
    dailyPeakClass = state.liveSolarWindSpeedData.peakClass || wClass;
    dailyPeakValue = state.liveSolarWindSpeedData.peakValue || wValue;
  } else {
    wClass = SOLAR_WIND_SPEED_CLASS_MANUAL;
    wValue = SOLAR_WIND_SPEED_VALUE_MANUAL;
    dailyPeakClass = SOLAR_WIND_SPEED_PEAK_CLASS_MANUAL;
    dailyPeakValue = SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL;
  }

  const labels = getSolarWindSpeedLabels(wClass);
  const color = getSolarWindSpeedLevelColor(wClass);
  const fraction = calculateSolarWindSpeedFraction(wClass, wValue);

  let dailyPeakColor = getSolarWindSpeedLevelColor(dailyPeakClass);
  let dailyPeakFraction = calculateSolarWindSpeedFraction(dailyPeakClass, dailyPeakValue);
  let dailyPeakTime = (state.activeSolarWindSpeedState && state.activeSolarWindSpeedState.peakTime)
    || (state.liveSolarWindSpeedData && state.liveSolarWindSpeedData.peakTime)
    || SOLAR_WIND_SPEED_PEAK_TIME_MANUAL;
  let dailyPeakDuration = (state.activeSolarWindSpeedState && state.activeSolarWindSpeedState.peakDuration)
    || (state.liveSolarWindSpeedData && state.liveSolarWindSpeedData.peakDurationMins)
    || SOLAR_WIND_SPEED_PEAK_DURATION_MANUAL;
  const isLive = SOLAR_WIND_SPEED_MODE === 'live' && !state.activeSolarWindSpeedState;

  if (isLive) {
    try {
      if (window.todaySkyRecord && window.todaySkyRecord.pk_w_cls) {
        dailyPeakClass = String(window.todaySkyRecord.pk_w_cls).trim();
        dailyPeakValue = (typeof window.todaySkyRecord.pk_w_val !== 'undefined') ? window.todaySkyRecord.pk_w_val : 474;
        dailyPeakColor = getSolarWindSpeedLevelColor(dailyPeakClass);
        dailyPeakFraction = calculateSolarWindSpeedFraction(dailyPeakClass, dailyPeakValue);
        if (window.todaySkyRecord.pk_w_time) {
          dailyPeakTime = window.todaySkyRecord.pk_w_time;
        }
        if (typeof window.todaySkyRecord.pk_w_dur_mins !== 'undefined') {
          dailyPeakDuration = window.todaySkyRecord.pk_w_dur_mins;
        }

        if (state.liveSolarWindSpeedData && fraction > dailyPeakFraction) {
          dailyPeakFraction = fraction;
          dailyPeakColor = color;
          dailyPeakClass = wClass;
          dailyPeakValue = wValue;
          dailyPeakTime = state.liveSolarWindSpeedData.peakTime || state.liveSolarWindSpeedData.timeTag || dailyPeakTime;
          window.todaySkyRecord.pk_w_cls = wClass;
          window.todaySkyRecord.pk_w_val = wValue;
          if (dailyPeakTime) window.todaySkyRecord.pk_w_time = dailyPeakTime;
        }
      } else if (state.liveSolarWindSpeedData) {
        if (!window.todaySkyRecord) window.todaySkyRecord = {};
        window.todaySkyRecord.pk_w_cls = wClass;
        window.todaySkyRecord.pk_w_val = wValue;
        if (state.liveSolarWindSpeedData.peakTime || state.liveSolarWindSpeedData.timeTag) {
          window.todaySkyRecord.pk_w_time = state.liveSolarWindSpeedData.peakTime || state.liveSolarWindSpeedData.timeTag;
          dailyPeakTime = window.todaySkyRecord.pk_w_time;
        }
      }
    } catch (e) {
      console.log("Failed to parse Wind Speed Peak from Sky DB", e);
    }
  }

  const circumference = 289.027;
  const strokeOffset = circumference * (1 - fraction);
  const peakCircumference = 320.442;
  const peakStrokeOffset = peakCircumference * (1 - dailyPeakFraction);

  const line1El = dial.querySelector('.solar-wind-speed-label-line1');
  const line2El = dial.querySelector('.solar-wind-speed-label-line2');
  const classEl = dial.querySelector('.solar-wind-speed-class');
  const valueEl = dial.querySelector('.solar-wind-speed-value');
  const unitEl = dial.querySelector('.solar-wind-speed-unit');

  if (line1El && line1El.textContent !== labels.line1) line1El.textContent = labels.line1;
  if (line2El && line2El.textContent !== labels.line2) line2El.textContent = labels.line2;
  if (classEl && classEl.textContent !== wClass) classEl.textContent = wClass;
  const displayVal = formatSolarWindSpeedDialValue(wValue);
  if (valueEl && valueEl.textContent !== displayVal) valueEl.textContent = displayVal;
  if (unitEl && unitEl.textContent !== SOLAR_WIND_SPEED_UNIT_TEXT) unitEl.textContent = SOLAR_WIND_SPEED_UNIT_TEXT;

  dial.style.setProperty('--solar-wind-speed-current-color', color);
  dial.style.setProperty('--solar-wind-speed-peak-color', dailyPeakColor);
  dial.style.setProperty('--solar-wind-speed-stroke-offset', strokeOffset.toFixed(2));
  dial.style.setProperty('--solar-wind-speed-peak-stroke-offset', peakStrokeOffset.toFixed(2));

  if (SOLAR_WIND_SPEED_SUBLABEL_ENABLED) {
    const sublabelEl = document.getElementById('solar-wind-speed-sublabel');
    if (sublabelEl) {
      if (SOLAR_WIND_SPEED_SUBLABEL_MODE === 'dynamic') {
        const impact = getSolarWindSpeedImpact(wClass, state.currentSolarWindSpeedTrend);
        let baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
        if (SOLAR_WIND_SPEED_SUBLABEL_COLOR === 'auto') {
          baseHtml = `<span style="color: ${color};">${baseHtml}</span>`;
        }
        const formattedPeakVal = formatSolarWindSpeedValue(dailyPeakValue);
        const peakTimeDisplay = formatTimeSincePeak(dailyPeakTime, SOLAR_WIND_SPEED_PEAK_TIME_MANUAL);
        const peakDurationDisplay = formatPeakDuration(dailyPeakDuration, SOLAR_WIND_SPEED_PEAK_DURATION_MANUAL);
        const line2Text = `PEAK ${dailyPeakClass}<br><span style="display:inline-block; margin-top: var(--solar-wind-speed-sublabel-peak-value-margin-top, 0vw);">${formattedPeakVal}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--solar-wind-speed-sublabel-peak-time-margin-top, 0vw); font-family: var(--solar-wind-speed-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--solar-wind-speed-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--solar-wind-speed-sublabel-peak-duration-margin-top, 0vw); font-family: var(--solar-wind-speed-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--solar-wind-speed-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span>`;
        sublabelEl.innerHTML = `<br>${baseHtml}<br><span style="display: inline-block; margin-top: var(--solar-wind-speed-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${dailyPeakColor};">${line2Text}</span>`;
      }
      if (SOLAR_WIND_SPEED_SUBLABEL_COLOR === 'auto') {
        sublabelEl.style.color = color;
      }
      sublabelEl.style.opacity = '1';
      resolveBzSpeedSublabelOverlap();
    }
  }

  if (typeof updateAlerts === 'function') updateAlerts(state.lastWeatherData || {});
}

export function handleSolarWindSpeedDialClick(e) {
  if (e) e.stopPropagation();
  if (SOLAR_WIND_SPEED_MODE === 'live') {
    if (!SOLAR_WIND_SPEED_CLICK_CYCLES_CLASSES) {
      fetchLiveSolarWindSpeedData();
      return;
    }
    currentSolarWindSpeedTestIndex = (currentSolarWindSpeedTestIndex + 1) % (SOLAR_WIND_SPEED_TEST_LEVELS.length + 1);
    if (currentSolarWindSpeedTestIndex === SOLAR_WIND_SPEED_TEST_LEVELS.length) {
      state.activeSolarWindSpeedState = null;
      if (state.liveSolarWindSpeedData) {
        state.currentSolarWindSpeedTrend = state.liveSolarWindSpeedData.trend || 'up';
        updateSolarWindSpeedDial();
      }
      fetchLiveSolarWindSpeedData();
    } else {
      state.activeSolarWindSpeedState = SOLAR_WIND_SPEED_TEST_LEVELS[currentSolarWindSpeedTestIndex];
      updateSolarWindSpeedDial();
    }
    return;
  }
  currentSolarWindSpeedTestIndex = (currentSolarWindSpeedTestIndex + 1) % SOLAR_WIND_SPEED_TEST_LEVELS.length;
  state.activeSolarWindSpeedState = SOLAR_WIND_SPEED_TEST_LEVELS[currentSolarWindSpeedTestIndex];
  updateSolarWindSpeedDial();
}

export async function fetchLiveSolarWindSpeedData() {
  if (SOLAR_WIND_SPEED_MODE !== 'live') return;
  try {
    const response = await fetch('https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) return;
    const latest = data[0];
    if (!latest || typeof latest.proton_speed === 'undefined') return;

    const speedVal = parseFloat(latest.proton_speed);
    let cls = 'W1';
    if (speedVal < 400) {
      cls = 'W0';
    } else if (speedVal < 500) {
      cls = 'W1';
    } else if (speedVal < 600) {
      cls = 'W2';
    } else if (speedVal < 700) {
      cls = 'W3';
    } else if (speedVal < 800) {
      cls = 'W4';
    } else {
      cls = 'W5';
    }

    const trend = speedVal >= 450 ? 'up' : 'down';
    state.currentSolarWindSpeedTrend = trend;

    state.liveSolarWindSpeedData = {
      class: cls,
      value: Math.round(speedVal),
      trend: trend,
      timeTag: latest.time_tag || null
    };
    updateSolarWindSpeedDial();
  } catch (err) {
    console.warn('Unable to fetch live solar wind speed data from NOAA SWPC:', err);
  }
}
