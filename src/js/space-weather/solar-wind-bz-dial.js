// =============================================================================
// space-weather/solar-wind-bz-dial.js
// Solar wind Bz dial.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { SOLAR_WIND_BZ_ARROW_MODE, SOLAR_WIND_BZ_CLASS_MANUAL, SOLAR_WIND_BZ_CLICK_CYCLES_CLASSES, SOLAR_WIND_BZ_COLOR_LEVEL_BZ0, SOLAR_WIND_BZ_COLOR_LEVEL_BZ1, SOLAR_WIND_BZ_COLOR_LEVEL_BZ2, SOLAR_WIND_BZ_COLOR_LEVEL_BZ3, SOLAR_WIND_BZ_COLOR_LEVEL_BZ4, SOLAR_WIND_BZ_COLOR_LEVEL_BZ5, SOLAR_WIND_BZ_COLOR_OVERRIDE, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ0_ARROW, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ0_TEXT, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ1_ARROW, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ1_TEXT, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ2_ARROW, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ2_TEXT, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ3_ARROW, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ3_TEXT, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ4_ARROW, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ4_TEXT, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ5_ARROW, SOLAR_WIND_BZ_IMPACT_LEVEL_BZ5_TEXT, SOLAR_WIND_BZ_LABEL_BZ0_LINE1, SOLAR_WIND_BZ_LABEL_BZ0_LINE2, SOLAR_WIND_BZ_LABEL_BZ1_LINE1, SOLAR_WIND_BZ_LABEL_BZ1_LINE2, SOLAR_WIND_BZ_LABEL_BZ2_LINE1, SOLAR_WIND_BZ_LABEL_BZ2_LINE2, SOLAR_WIND_BZ_LABEL_BZ3_LINE1, SOLAR_WIND_BZ_LABEL_BZ3_LINE2, SOLAR_WIND_BZ_LABEL_BZ4_LINE1, SOLAR_WIND_BZ_LABEL_BZ4_LINE2, SOLAR_WIND_BZ_LABEL_BZ5_LINE1, SOLAR_WIND_BZ_LABEL_BZ5_LINE2, SOLAR_WIND_BZ_MODE, SOLAR_WIND_BZ_PEAK_CLASS_MANUAL, SOLAR_WIND_BZ_PEAK_DURATION_MANUAL, SOLAR_WIND_BZ_PEAK_TIME_MANUAL, SOLAR_WIND_BZ_PEAK_VALUE_MANUAL, SOLAR_WIND_BZ_SUBLABEL_COLOR, SOLAR_WIND_BZ_SUBLABEL_ENABLED, SOLAR_WIND_BZ_SUBLABEL_MODE, SOLAR_WIND_BZ_UNIT, SOLAR_WIND_BZ_VALUE_MANUAL } from '../config/earth-world-clock-config.js';
import { formatImpactSublabelHtml, formatPeakDuration, formatTimeSincePeak, resolveBzSpeedSublabelOverlap } from './solar-flare-dial.js';

/* --- Solar Wind Bz (IMF Gatekeeper) Component --- */
const SOLAR_WIND_BZ_TEST_LEVELS = [
  { class: 'Bz0', value: 1.2, peakClass: 'Bz0', peakValue: 1.2 },
  { class: 'Bz1', value: -3.5, peakClass: 'Bz1', peakValue: -4.0 },
  { class: 'Bz2', value: -7.8, peakClass: 'Bz2', peakValue: -8.5 },
  { class: 'Bz3', value: -12.4, peakClass: 'Bz3', peakValue: -14.0 },
  { class: 'Bz4', value: -18.2, peakClass: 'Bz4', peakValue: -19.5 },
  { class: 'Bz5', value: -26.0, peakClass: 'Bz5', peakValue: -28.0 }
];
let currentSolarWindBzTestIndex = 0;
state.activeSolarWindBzState = (SOLAR_WIND_BZ_MODE === 'live') ? null : { class: SOLAR_WIND_BZ_CLASS_MANUAL, value: SOLAR_WIND_BZ_VALUE_MANUAL, peakClass: SOLAR_WIND_BZ_PEAK_CLASS_MANUAL, peakValue: SOLAR_WIND_BZ_PEAK_VALUE_MANUAL };
state.liveSolarWindBzData = null;
export let currentSolarWindBzTrend = 'up';
state.solarWindBzLiveTimer = null;

export function getSolarWindBzImpact(bzClass, trendDir) {
  const upper = String(bzClass || 'BZ0').toUpperCase();
  let defaultArrow = 'up';
  let text = 'Shield Closed';
  switch (upper) {
    case 'BZ0': defaultArrow = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ0_ARROW; text = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ0_TEXT; break;
    case 'BZ1': defaultArrow = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ1_ARROW; text = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ1_TEXT; break;
    case 'BZ2': defaultArrow = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ2_ARROW; text = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ2_TEXT; break;
    case 'BZ3': defaultArrow = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ3_ARROW; text = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ3_TEXT; break;
    case 'BZ4': defaultArrow = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ4_ARROW; text = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ4_TEXT; break;
    case 'BZ5': defaultArrow = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ5_ARROW; text = SOLAR_WIND_BZ_IMPACT_LEVEL_BZ5_TEXT; break;
    default:  defaultArrow = 'up'; text = 'Shield Closed'; break;
  }
  const arrow = (SOLAR_WIND_BZ_ARROW_MODE === 'trend')
    ? (trendDir || currentSolarWindBzTrend || defaultArrow)
    : defaultArrow;
  return { arrow, text };
}

export function getSolarWindBzLabels(bzClass) {
  const upper = String(bzClass || 'BZ0').toUpperCase();
  switch (upper) {
    case 'BZ0': return { line1: SOLAR_WIND_BZ_LABEL_BZ0_LINE1, line2: SOLAR_WIND_BZ_LABEL_BZ0_LINE2 };
    case 'BZ1': return { line1: SOLAR_WIND_BZ_LABEL_BZ1_LINE1, line2: SOLAR_WIND_BZ_LABEL_BZ1_LINE2 };
    case 'BZ2': return { line1: SOLAR_WIND_BZ_LABEL_BZ2_LINE1, line2: SOLAR_WIND_BZ_LABEL_BZ2_LINE2 };
    case 'BZ3': return { line1: SOLAR_WIND_BZ_LABEL_BZ3_LINE1, line2: SOLAR_WIND_BZ_LABEL_BZ3_LINE2 };
    case 'BZ4': return { line1: SOLAR_WIND_BZ_LABEL_BZ4_LINE1, line2: SOLAR_WIND_BZ_LABEL_BZ4_LINE2 };
    case 'BZ5': return { line1: SOLAR_WIND_BZ_LABEL_BZ5_LINE1, line2: SOLAR_WIND_BZ_LABEL_BZ5_LINE2 };
    default:  return { line1: 'IMF Bz', line2: 'NORTH*' };
  }
}

export function getSolarWindBzLevelColor(bzClass) {
  if (SOLAR_WIND_BZ_COLOR_OVERRIDE !== null && SOLAR_WIND_BZ_COLOR_OVERRIDE !== undefined) {
    if (typeof SOLAR_WIND_BZ_COLOR_OVERRIDE === 'number') {
      return tempToColor(SOLAR_WIND_BZ_COLOR_OVERRIDE) || 'hsl(120, 100%, 50%)';
    }
    return SOLAR_WIND_BZ_COLOR_OVERRIDE;
  }
  const upper = String(bzClass || 'BZ0').toUpperCase();
  let setting;
  switch (upper) {
    case 'BZ0': setting = SOLAR_WIND_BZ_COLOR_LEVEL_BZ0; break;
    case 'BZ1': setting = SOLAR_WIND_BZ_COLOR_LEVEL_BZ1; break;
    case 'BZ2': setting = SOLAR_WIND_BZ_COLOR_LEVEL_BZ2; break;
    case 'BZ3': setting = SOLAR_WIND_BZ_COLOR_LEVEL_BZ3; break;
    case 'BZ4': setting = SOLAR_WIND_BZ_COLOR_LEVEL_BZ4; break;
    case 'BZ5': setting = SOLAR_WIND_BZ_COLOR_LEVEL_BZ5; break;
    default:  setting = SOLAR_WIND_BZ_COLOR_LEVEL_BZ0; break;
  }
  if (typeof setting === 'number') {
    return tempToColor(setting) || 'hsl(120, 100%, 50%)';
  }
  return setting || 'hsl(120, 100%, 50%)';
}

export function formatSolarWindBzValue(val) {
  const str = String(val != null ? val : '').trim();
  const isNeg = str.startsWith('-') || str.startsWith('–') || Object.is(val, -0) || (parseFloat(val) < 0);
  const num = parseFloat(val) || 0.0;
  const sign = isNeg ? '–' : (num > 0 ? '+' : '');
  const absStr = Math.abs(num).toFixed(1);
  return `${sign}${absStr}${SOLAR_WIND_BZ_UNIT}`;
}

function calculateSolarWindBzFraction(bzClass, bzVal) {
  const cls = String(bzClass || 'BZ0').toUpperCase();
  const val = parseFloat(bzVal) || 0.0;
  if (cls === 'BZ0' || val >= 0) {
    return 0.025;
  }
  const mag = Math.abs(val);
  const ranges = {
    BZ1: { min: 0.16, max: 0.33, valMin: 0.0, valMax: 5.0 },
    BZ2: { min: 0.33, max: 0.50, valMin: 5.0, valMax: 10.0 },
    BZ3: { min: 0.50, max: 0.67, valMin: 10.0, valMax: 15.0 },
    BZ4: { min: 0.67, max: 0.84, valMin: 15.0, valMax: 20.0 },
    BZ5: { min: 0.84, max: 1.00, valMin: 20.0, valMax: 30.0 }
  };
  const range = ranges[cls] || ranges['BZ1'];
  const span = range.valMax - range.valMin;
  const normalized = span > 0 ? Math.max(0, Math.min(1.0, (mag - range.valMin) / span)) : 0.0;
  return range.min + (normalized * (range.max - range.min));
}

export async function updateSolarWindBzDial() {
  const dial = document.getElementById('solar-wind-bz-dial');
  if (!dial) return;

  let bzClass = 'Bz0';
  let bzValue = 1.2;
  let dailyPeakClass = 'Bz0';
  let dailyPeakValue = 1.2;

  if (state.activeSolarWindBzState) {
    bzClass = state.activeSolarWindBzState.class;
    bzValue = state.activeSolarWindBzState.value;
    dailyPeakClass = state.activeSolarWindBzState.peakClass || SOLAR_WIND_BZ_PEAK_CLASS_MANUAL;
    dailyPeakValue = state.activeSolarWindBzState.peakValue || SOLAR_WIND_BZ_PEAK_VALUE_MANUAL;
  } else if (SOLAR_WIND_BZ_MODE === 'live' && state.liveSolarWindBzData) {
    bzClass = state.liveSolarWindBzData.class;
    bzValue = state.liveSolarWindBzData.value;
    dailyPeakClass = state.liveSolarWindBzData.peakClass || bzClass;
    dailyPeakValue = state.liveSolarWindBzData.peakValue || bzValue;
  } else {
    bzClass = SOLAR_WIND_BZ_CLASS_MANUAL;
    bzValue = SOLAR_WIND_BZ_VALUE_MANUAL;
    dailyPeakClass = SOLAR_WIND_BZ_PEAK_CLASS_MANUAL;
    dailyPeakValue = SOLAR_WIND_BZ_PEAK_VALUE_MANUAL;
  }

  const labels = getSolarWindBzLabels(bzClass);
  const color = getSolarWindBzLevelColor(bzClass);
  const fraction = calculateSolarWindBzFraction(bzClass, bzValue);

  let dailyPeakColor = getSolarWindBzLevelColor(dailyPeakClass);
  let dailyPeakFraction = calculateSolarWindBzFraction(dailyPeakClass, dailyPeakValue);
  let dailyPeakTime = (state.activeSolarWindBzState && state.activeSolarWindBzState.peakTime)
    || (state.liveSolarWindBzData && state.liveSolarWindBzData.peakTime)
    || SOLAR_WIND_BZ_PEAK_TIME_MANUAL;
  let dailyPeakDuration = (state.activeSolarWindBzState && state.activeSolarWindBzState.peakDuration)
    || (state.liveSolarWindBzData && state.liveSolarWindBzData.peakDurationMins)
    || SOLAR_WIND_BZ_PEAK_DURATION_MANUAL;
  const isLive = SOLAR_WIND_BZ_MODE === 'live' && !state.activeSolarWindBzState;

  if (isLive) {
    try {
      if (window.todaySkyRecord && window.todaySkyRecord.pk_bz_cls) {
        dailyPeakClass = String(window.todaySkyRecord.pk_bz_cls).trim();
        dailyPeakValue = (typeof window.todaySkyRecord.pk_bz_val !== 'undefined') ? window.todaySkyRecord.pk_bz_val : 1.2;
        dailyPeakColor = getSolarWindBzLevelColor(dailyPeakClass);
        dailyPeakFraction = calculateSolarWindBzFraction(dailyPeakClass, dailyPeakValue);
        if (window.todaySkyRecord.pk_bz_time) {
          dailyPeakTime = window.todaySkyRecord.pk_bz_time;
        }
        if (typeof window.todaySkyRecord.pk_bz_dur_mins !== 'undefined') {
          dailyPeakDuration = window.todaySkyRecord.pk_bz_dur_mins;
        }

        if (state.liveSolarWindBzData && fraction > dailyPeakFraction) {
          dailyPeakFraction = fraction;
          dailyPeakColor = color;
          dailyPeakClass = bzClass;
          dailyPeakValue = bzValue;
          dailyPeakTime = state.liveSolarWindBzData.peakTime || state.liveSolarWindBzData.timeTag || dailyPeakTime;
          window.todaySkyRecord.pk_bz_cls = bzClass;
          window.todaySkyRecord.pk_bz_val = bzValue;
          if (dailyPeakTime) window.todaySkyRecord.pk_bz_time = dailyPeakTime;
        }
      } else if (state.liveSolarWindBzData) {
        if (!window.todaySkyRecord) window.todaySkyRecord = {};
        window.todaySkyRecord.pk_bz_cls = bzClass;
        window.todaySkyRecord.pk_bz_val = bzValue;
        if (state.liveSolarWindBzData.peakTime || state.liveSolarWindBzData.timeTag) {
          window.todaySkyRecord.pk_bz_time = state.liveSolarWindBzData.peakTime || state.liveSolarWindBzData.timeTag;
          dailyPeakTime = window.todaySkyRecord.pk_bz_time;
        }
      }
    } catch (e) {
      console.log("Failed to parse Bz Peak from Sky DB", e);
    }
  }

  const circumference = 289.027;
  const strokeOffset = circumference * (1 - fraction);
  const peakCircumference = 320.442;
  const peakStrokeOffset = peakCircumference * (1 - dailyPeakFraction);

  const line1El = dial.querySelector('.solar-wind-bz-label-line1');
  const line2El = dial.querySelector('.solar-wind-bz-label-line2');
  const classEl = dial.querySelector('.solar-wind-bz-class');
  const valueEl = dial.querySelector('.solar-wind-bz-value');

  if (line1El && line1El.textContent !== labels.line1) line1El.textContent = labels.line1;
  if (line2El && line2El.textContent !== labels.line2) line2El.textContent = labels.line2;
  const displayClass = String(bzClass).replace(/^BZ/i, 'Bz');
  if (classEl && classEl.textContent !== displayClass) classEl.textContent = displayClass;
  const displayVal = formatSolarWindBzValue(bzValue);
  if (valueEl && valueEl.textContent !== displayVal) valueEl.textContent = displayVal;

  dial.style.setProperty('--solar-wind-bz-current-color', color);
  dial.style.setProperty('--solar-wind-bz-peak-color', dailyPeakColor);
  dial.style.setProperty('--solar-wind-bz-stroke-offset', strokeOffset.toFixed(2));
  dial.style.setProperty('--solar-wind-bz-peak-stroke-offset', peakStrokeOffset.toFixed(2));

  if (SOLAR_WIND_BZ_SUBLABEL_ENABLED) {
    const sublabelEl = document.getElementById('solar-wind-bz-sublabel');
    if (sublabelEl) {
      if (SOLAR_WIND_BZ_SUBLABEL_MODE === 'dynamic') {
        const impact = getSolarWindBzImpact(bzClass, currentSolarWindBzTrend);
        let baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
        if (SOLAR_WIND_BZ_SUBLABEL_COLOR === 'auto') {
          baseHtml = `<span style="color: ${color};">${baseHtml}</span>`;
        }
        const formattedPeakVal = formatSolarWindBzValue(dailyPeakValue);
        const displayPeakClass = String(dailyPeakClass).replace(/^BZ/i, 'Bz');
        const peakTimeDisplay = formatTimeSincePeak(dailyPeakTime, SOLAR_WIND_BZ_PEAK_TIME_MANUAL);
        const peakDurationDisplay = formatPeakDuration(dailyPeakDuration, SOLAR_WIND_BZ_PEAK_DURATION_MANUAL);
        const line2Text = `PEAK ${displayPeakClass}<br><span style="display:inline-block; margin-top: var(--solar-wind-bz-sublabel-peak-value-margin-top, 0vw);">${formattedPeakVal}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--solar-wind-bz-sublabel-peak-time-margin-top, 0vw); font-family: var(--solar-wind-bz-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--solar-wind-bz-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--solar-wind-bz-sublabel-peak-duration-margin-top, 0vw); font-family: var(--solar-wind-bz-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--solar-wind-bz-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span>`;
        sublabelEl.innerHTML = `<br>${baseHtml}<br><span style="display: inline-block; margin-top: var(--solar-wind-bz-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${dailyPeakColor};">${line2Text}</span>`;
      }
      if (SOLAR_WIND_BZ_SUBLABEL_COLOR === 'auto') {
        sublabelEl.style.color = color;
      }
      sublabelEl.style.opacity = '1';
      resolveBzSpeedSublabelOverlap();
    }
  }

  if (typeof updateAlerts === 'function') updateAlerts(state.lastWeatherData || {});
}

export function handleSolarWindBzDialClick(e) {
  if (e) e.stopPropagation();
  if (SOLAR_WIND_BZ_MODE === 'live') {
    if (!SOLAR_WIND_BZ_CLICK_CYCLES_CLASSES) {
      fetchLiveSolarWindBzData();
      return;
    }
    currentSolarWindBzTestIndex = (currentSolarWindBzTestIndex + 1) % (SOLAR_WIND_BZ_TEST_LEVELS.length + 1);
    if (currentSolarWindBzTestIndex === SOLAR_WIND_BZ_TEST_LEVELS.length) {
      state.activeSolarWindBzState = null;
      if (state.liveSolarWindBzData) {
        currentSolarWindBzTrend = state.liveSolarWindBzData.trend || 'up';
        updateSolarWindBzDial();
      }
      fetchLiveSolarWindBzData();
    } else {
      state.activeSolarWindBzState = SOLAR_WIND_BZ_TEST_LEVELS[currentSolarWindBzTestIndex];
      updateSolarWindBzDial();
    }
    return;
  }
  currentSolarWindBzTestIndex = (currentSolarWindBzTestIndex + 1) % SOLAR_WIND_BZ_TEST_LEVELS.length;
  state.activeSolarWindBzState = SOLAR_WIND_BZ_TEST_LEVELS[currentSolarWindBzTestIndex];
  updateSolarWindBzDial();
}

export async function fetchLiveSolarWindBzData() {
  if (SOLAR_WIND_BZ_MODE !== 'live') return;
  try {
    const response = await fetch('https://services.swpc.noaa.gov/products/summary/solar-wind-mag-field.json', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) return;
    const latest = data[0];
    if (!latest || typeof latest.bz_gsm === 'undefined') return;

    const bzVal = parseFloat(latest.bz_gsm);
    let cls = 'Bz0';
    if (bzVal >= 0) {
      cls = 'Bz0';
    } else if (bzVal >= -5) {
      cls = 'Bz1';
    } else if (bzVal >= -10) {
      cls = 'Bz2';
    } else if (bzVal >= -15) {
      cls = 'Bz3';
    } else if (bzVal >= -20) {
      cls = 'Bz4';
    } else {
      cls = 'Bz5';
    }

    const trend = bzVal >= 0 ? 'up' : 'down';
    currentSolarWindBzTrend = trend;

    state.liveSolarWindBzData = {
      class: cls,
      value: parseFloat(bzVal.toFixed(1)),
      trend: trend,
      timeTag: latest.time_tag || null
    };
    updateSolarWindBzDial();
  } catch (err) {
    console.warn('Unable to fetch live solar wind Bz data from NOAA SWPC:', err);
  }
}

window.updateSolarWindBzDial = updateSolarWindBzDial;
window.updateSolarWindBzData = function(data) {
  if (!data) return;
  state.activeSolarWindBzState = {
    class: data.class || (state.activeSolarWindBzState ? state.activeSolarWindBzState.class : SOLAR_WIND_BZ_CLASS_MANUAL),
    value: (typeof data.value !== 'undefined') ? data.value : (state.activeSolarWindBzState ? state.activeSolarWindBzState.value : SOLAR_WIND_BZ_VALUE_MANUAL),
    peakClass: data.peakClass || (state.activeSolarWindBzState ? state.activeSolarWindBzState.peakClass : SOLAR_WIND_BZ_PEAK_CLASS_MANUAL),
    peakValue: (typeof data.peakValue !== 'undefined') ? data.peakValue : (state.activeSolarWindBzState ? state.activeSolarWindBzState.peakValue : SOLAR_WIND_BZ_PEAK_VALUE_MANUAL)
  };
  if (data.trend) currentSolarWindBzTrend = data.trend;
  updateSolarWindBzDial();
};
