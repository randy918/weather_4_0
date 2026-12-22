// =============================================================================
// space-weather/solar-radiation-storm-dial.js
// Solar radiation storm dial.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { SOLAR_RADIATION_STORM_ARROW_MODE, SOLAR_RADIATION_STORM_CLASS_MANUAL, SOLAR_RADIATION_STORM_CLICK_CYCLES_CLASSES, SOLAR_RADIATION_STORM_COLOR_LEVEL_S0, SOLAR_RADIATION_STORM_COLOR_LEVEL_S1, SOLAR_RADIATION_STORM_COLOR_LEVEL_S2, SOLAR_RADIATION_STORM_COLOR_LEVEL_S3, SOLAR_RADIATION_STORM_COLOR_LEVEL_S4, SOLAR_RADIATION_STORM_COLOR_LEVEL_S5, SOLAR_RADIATION_STORM_COLOR_OVERRIDE, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S0_ARROW, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S0_TEXT, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S1_ARROW, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S1_TEXT, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S2_ARROW, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S2_TEXT, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S3_ARROW, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S3_TEXT, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S4_ARROW, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S4_TEXT, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S5_ARROW, SOLAR_RADIATION_STORM_IMPACT_LEVEL_S5_TEXT, SOLAR_RADIATION_STORM_LABEL_S0_LINE1, SOLAR_RADIATION_STORM_LABEL_S0_LINE2, SOLAR_RADIATION_STORM_LABEL_S1_LINE1, SOLAR_RADIATION_STORM_LABEL_S1_LINE2, SOLAR_RADIATION_STORM_LABEL_S2_LINE1, SOLAR_RADIATION_STORM_LABEL_S2_LINE2, SOLAR_RADIATION_STORM_LABEL_S3_LINE1, SOLAR_RADIATION_STORM_LABEL_S3_LINE2, SOLAR_RADIATION_STORM_LABEL_S4_LINE1, SOLAR_RADIATION_STORM_LABEL_S4_LINE2, SOLAR_RADIATION_STORM_LABEL_S5_LINE1, SOLAR_RADIATION_STORM_LABEL_S5_LINE2, SOLAR_RADIATION_STORM_MODE, SOLAR_RADIATION_STORM_PEAK_CLASS_MANUAL, SOLAR_RADIATION_STORM_PEAK_DURATION_MANUAL, SOLAR_RADIATION_STORM_PEAK_TIME_MANUAL, SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL, SOLAR_RADIATION_STORM_SUBLABEL_COLOR, SOLAR_RADIATION_STORM_SUBLABEL_ENABLED, SOLAR_RADIATION_STORM_SUBLABEL_MODE, SOLAR_RADIATION_STORM_UNIT, SOLAR_RADIATION_STORM_VALUE_MANUAL } from '../config/earth-world-clock-config.js';
import { formatImpactSublabelHtml, formatPeakDuration, formatTimeSincePeak } from './solar-flare-dial.js';

/* --- Solar Radiation Storm (S-Scale) Dial Component --- */
const SOLAR_RADIATION_STORM_TEST_LEVELS = [
  { class: 'S0', value: 0.2, peakClass: 'S0', peakValue: 0.2 },
  { class: 'S1', value: 12.0, peakClass: 'S1', peakValue: 15.0 },
  { class: 'S2', value: 150.0, peakClass: 'S2', peakValue: 220.0 },
  { class: 'S3', value: 1400.0, peakClass: 'S3', peakValue: 1800.0 },
  { class: 'S4', value: 15000.0, peakClass: 'S4', peakValue: 24000.0 },
  { class: 'S5', value: 120000.0, peakClass: 'S5', peakValue: 150000.0 }
];
let currentSolarRadiationStormTestIndex = 0; // Default S0 0.2 pfu (matches prompt)
state.activeSolarRadiationStormState = (SOLAR_RADIATION_STORM_MODE === 'live') ? null : { class: SOLAR_RADIATION_STORM_CLASS_MANUAL, value: SOLAR_RADIATION_STORM_VALUE_MANUAL, peakClass: SOLAR_RADIATION_STORM_PEAK_CLASS_MANUAL, peakValue: SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL };
state.liveSolarRadiationStormData = null;
export let currentSolarRadiationStormTrend = 'up'; // Default user requested: "↑ Space is Quiet"
state.solarRadiationStormLiveTimer = null;

export function getSolarRadiationStormImpact(sClass, trendDir) {
  const upper = String(sClass || 'S0').toUpperCase();
  let defaultArrow = 'up';
  let text = 'Space is Quiet';
  switch (upper) {
    case 'S0': defaultArrow = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S0_ARROW; text = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S0_TEXT; break;
    case 'S1': defaultArrow = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S1_ARROW; text = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S1_TEXT; break;
    case 'S2': defaultArrow = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S2_ARROW; text = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S2_TEXT; break;
    case 'S3': defaultArrow = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S3_ARROW; text = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S3_TEXT; break;
    case 'S4': defaultArrow = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S4_ARROW; text = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S4_TEXT; break;
    case 'S5': defaultArrow = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S5_ARROW; text = SOLAR_RADIATION_STORM_IMPACT_LEVEL_S5_TEXT; break;
    default:  defaultArrow = 'up'; text = 'Space is Quiet'; break;
  }
  const arrow = (SOLAR_RADIATION_STORM_ARROW_MODE === 'trend')
    ? (trendDir || currentSolarRadiationStormTrend || defaultArrow)
    : defaultArrow;
  return { arrow, text };
}

export function getSolarRadiationStormLabels(sClass) {
  const upper = String(sClass || 'S0').toUpperCase();
  switch (upper) {
    case 'S0': return { line1: SOLAR_RADIATION_STORM_LABEL_S0_LINE1, line2: SOLAR_RADIATION_STORM_LABEL_S0_LINE2 };
    case 'S1': return { line1: SOLAR_RADIATION_STORM_LABEL_S1_LINE1, line2: SOLAR_RADIATION_STORM_LABEL_S1_LINE2 };
    case 'S2': return { line1: SOLAR_RADIATION_STORM_LABEL_S2_LINE1, line2: SOLAR_RADIATION_STORM_LABEL_S2_LINE2 };
    case 'S3': return { line1: SOLAR_RADIATION_STORM_LABEL_S3_LINE1, line2: SOLAR_RADIATION_STORM_LABEL_S3_LINE2 };
    case 'S4': return { line1: SOLAR_RADIATION_STORM_LABEL_S4_LINE1, line2: SOLAR_RADIATION_STORM_LABEL_S4_LINE2 };
    case 'S5': return { line1: SOLAR_RADIATION_STORM_LABEL_S5_LINE1, line2: SOLAR_RADIATION_STORM_LABEL_S5_LINE2 };
    default:  return { line1: 'RADIATION', line2: 'QUIET' };
  }
}

export function getSolarRadiationStormLevelColor(sClass) {
  if (SOLAR_RADIATION_STORM_COLOR_OVERRIDE !== null && SOLAR_RADIATION_STORM_COLOR_OVERRIDE !== undefined) {
    if (typeof SOLAR_RADIATION_STORM_COLOR_OVERRIDE === 'number') {
      return tempToColor(SOLAR_RADIATION_STORM_COLOR_OVERRIDE) || 'hsl(120, 100%, 50%)';
    }
    return SOLAR_RADIATION_STORM_COLOR_OVERRIDE;
  }
  const upper = String(sClass || 'S0').toUpperCase();
  let setting;
  switch (upper) {
    case 'S0': setting = SOLAR_RADIATION_STORM_COLOR_LEVEL_S0; break;
    case 'S1': setting = SOLAR_RADIATION_STORM_COLOR_LEVEL_S1; break;
    case 'S2': setting = SOLAR_RADIATION_STORM_COLOR_LEVEL_S2; break;
    case 'S3': setting = SOLAR_RADIATION_STORM_COLOR_LEVEL_S3; break;
    case 'S4': setting = SOLAR_RADIATION_STORM_COLOR_LEVEL_S4; break;
    case 'S5': setting = SOLAR_RADIATION_STORM_COLOR_LEVEL_S5; break;
    default:  setting = SOLAR_RADIATION_STORM_COLOR_LEVEL_S0; break;
  }
  if (typeof setting === 'number') {
    return tempToColor(setting) || 'hsl(120, 100%, 50%)';
  }
  return setting || 'hsl(120, 100%, 50%)';
}

export function formatSolarRadiationStormValue(sValue) {
  if (typeof sValue !== 'number') {
    const parsed = parseFloat(sValue);
    if (isNaN(parsed)) return `${sValue}${SOLAR_RADIATION_STORM_UNIT}`;
    sValue = parsed;
  }
  let formatted;
  if (sValue >= 1000) {
    formatted = Math.round(sValue).toLocaleString();
  } else if (sValue >= 10) {
    formatted = sValue.toFixed(0);
  } else {
    formatted = sValue.toFixed(1);
  }
  return `${formatted}${SOLAR_RADIATION_STORM_UNIT}`;
}

function calculateSolarRadiationStormFraction(sClass, sValue) {
  const cls = String(sClass || 'S0').toUpperCase();
  const val = parseFloat(sValue) || 0.0;
  const ranges = {
    S0: { min: 0.00, max: 0.16, valMin: 0.0, valMax: 10.0 },
    S1: { min: 0.16, max: 0.33, valMin: 10.0, valMax: 100.0 },
    S2: { min: 0.33, max: 0.50, valMin: 100.0, valMax: 1000.0 },
    S3: { min: 0.50, max: 0.67, valMin: 1000.0, valMax: 10000.0 },
    S4: { min: 0.67, max: 0.84, valMin: 10000.0, valMax: 100000.0 },
    S5: { min: 0.84, max: 1.00, valMin: 100000.0, valMax: 1000000.0 }
  };
  const range = ranges[cls] || ranges['S0'];
  const span = range.valMax - range.valMin;
  const normalized = span > 0 ? Math.max(0, Math.min(1.0, (val - range.valMin) / span)) : 0.02;
  if (cls === 'S0') {
    return Math.max(0.025, normalized * range.max);
  }
  return range.min + (normalized * (range.max - range.min));
}

export async function updateSolarRadiationStormDial() {
  const dial = document.getElementById('solar-radiation-storm-dial') || document.getElementById('solar-flare-2-dial');
  if (!dial) return;

  let sClass = 'S0';
  let sValue = 0.2;
  let dailyPeakClass = 'S0';
  let dailyPeakValue = 0.2;

  if (state.activeSolarRadiationStormState) {
    sClass = state.activeSolarRadiationStormState.class;
    sValue = state.activeSolarRadiationStormState.value;
    dailyPeakClass = state.activeSolarRadiationStormState.peakClass || SOLAR_RADIATION_STORM_PEAK_CLASS_MANUAL;
    dailyPeakValue = state.activeSolarRadiationStormState.peakValue || SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL;
  } else if (SOLAR_RADIATION_STORM_MODE === 'live' && state.liveSolarRadiationStormData) {
    sClass = state.liveSolarRadiationStormData.class;
    sValue = state.liveSolarRadiationStormData.value;
    dailyPeakClass = state.liveSolarRadiationStormData.peakClass || sClass;
    dailyPeakValue = state.liveSolarRadiationStormData.peakValue || sValue;
  } else {
    sClass = SOLAR_RADIATION_STORM_CLASS_MANUAL;
    sValue = SOLAR_RADIATION_STORM_VALUE_MANUAL;
    dailyPeakClass = SOLAR_RADIATION_STORM_PEAK_CLASS_MANUAL;
    dailyPeakValue = SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL;
  }

  const labels = getSolarRadiationStormLabels(sClass);
  const color = getSolarRadiationStormLevelColor(sClass);
  const fraction = calculateSolarRadiationStormFraction(sClass, sValue);

  // Track highest daily radiation storm level
  let dailyPeakColor = getSolarRadiationStormLevelColor(dailyPeakClass);
  let dailyPeakFraction = calculateSolarRadiationStormFraction(dailyPeakClass, dailyPeakValue);
  let dailyPeakTime = (state.activeSolarRadiationStormState && state.activeSolarRadiationStormState.peakTime)
    || (state.liveSolarRadiationStormData && state.liveSolarRadiationStormData.peakTime)
    || SOLAR_RADIATION_STORM_PEAK_TIME_MANUAL;
  let dailyPeakDuration = (state.activeSolarRadiationStormState && state.activeSolarRadiationStormState.peakDuration)
    || (state.liveSolarRadiationStormData && state.liveSolarRadiationStormData.peakDurationMins)
    || SOLAR_RADIATION_STORM_PEAK_DURATION_MANUAL;
  const isLive = SOLAR_RADIATION_STORM_MODE === 'live' && !state.activeSolarRadiationStormState;

  if (isLive) {
    try {
      if (window.todaySkyRecord && window.todaySkyRecord.pk_s_cls) {
        dailyPeakClass = String(window.todaySkyRecord.pk_s_cls).trim();
        dailyPeakValue = (typeof window.todaySkyRecord.pk_s_val !== 'undefined') ? window.todaySkyRecord.pk_s_val : 0.2;
        dailyPeakColor = getSolarRadiationStormLevelColor(dailyPeakClass);
        dailyPeakFraction = calculateSolarRadiationStormFraction(dailyPeakClass, dailyPeakValue);
        if (window.todaySkyRecord.pk_s_time) {
          dailyPeakTime = window.todaySkyRecord.pk_s_time;
        }
        if (typeof window.todaySkyRecord.pk_s_dur_mins !== 'undefined') {
          dailyPeakDuration = window.todaySkyRecord.pk_s_dur_mins;
        }

        if (state.liveSolarRadiationStormData && fraction > dailyPeakFraction) {
          dailyPeakFraction = fraction;
          dailyPeakColor = color;
          dailyPeakClass = sClass;
          dailyPeakValue = sValue;
          dailyPeakTime = state.liveSolarRadiationStormData.peakTime || state.liveSolarRadiationStormData.timeTag || dailyPeakTime;
          window.todaySkyRecord.pk_s_cls = sClass;
          window.todaySkyRecord.pk_s_val = sValue;
          if (dailyPeakTime) window.todaySkyRecord.pk_s_time = dailyPeakTime;
        }
      } else if (state.liveSolarRadiationStormData) {
        if (!window.todaySkyRecord) window.todaySkyRecord = {};
        window.todaySkyRecord.pk_s_cls = sClass;
        window.todaySkyRecord.pk_s_val = sValue;
        if (state.liveSolarRadiationStormData.peakTime || state.liveSolarRadiationStormData.timeTag) {
          window.todaySkyRecord.pk_s_time = state.liveSolarRadiationStormData.peakTime || state.liveSolarRadiationStormData.timeTag;
          dailyPeakTime = window.todaySkyRecord.pk_s_time;
        }
      }
    } catch (e) {
      console.log("Failed to parse Radiation Peak from Sky DB", e);
    }
  }

  const circumference = 289.027;
  const strokeOffset = circumference * (1 - fraction);

  const peakCircumference = 320.442;
  const peakStrokeOffset = peakCircumference * (1 - dailyPeakFraction);

  const line1El = dial.querySelector('.solar-radiation-storm-label-line1, .solar-flare-2-label-line1');
  const line2El = dial.querySelector('.solar-radiation-storm-label-line2, .solar-flare-2-label-line2');
  const classEl = dial.querySelector('.solar-radiation-storm-class, .solar-flare-2-class');
  const valueEl = dial.querySelector('.solar-radiation-storm-value, .solar-flare-2-value');

  if (line1El && line1El.textContent !== labels.line1) line1El.textContent = labels.line1;
  if (line2El && line2El.textContent !== labels.line2) line2El.textContent = labels.line2;
  if (classEl && classEl.textContent !== sClass) classEl.textContent = sClass;
  const displayVal = formatSolarRadiationStormValue(sValue);
  if (valueEl && valueEl.textContent !== displayVal) valueEl.textContent = displayVal;

  dial.style.setProperty('--solar-radiation-storm-current-color', color);
  dial.style.setProperty('--solar-flare-2-current-color', color);
  dial.style.setProperty('--solar-radiation-storm-peak-color', dailyPeakColor);
  dial.style.setProperty('--solar-flare-2-peak-color', dailyPeakColor);
  dial.style.setProperty('--solar-radiation-storm-peak-stroke-offset', peakStrokeOffset.toFixed(2));
  dial.style.setProperty('--solar-flare-2-peak-stroke-offset', peakStrokeOffset.toFixed(2));

  const peakEl = dial.querySelector('.solar-radiation-storm-peak-progress, .solar-flare-2-peak-progress');
  const peakTrackEl = dial.querySelector('.solar-radiation-storm-peak-track, .solar-flare-2-peak-track');
  if (peakEl) {
    peakEl.style.display = '';
    peakEl.style.opacity = '1.0';
  }
  if (peakTrackEl) {
    peakTrackEl.style.display = '';
  }

  const newOffsetStr = strokeOffset.toFixed(2);
  if (!dial.hasOwnProperty('_targetOffset')) {
    dial._targetOffset = newOffsetStr;
    dial.style.setProperty('--solar-radiation-storm-stroke-offset', newOffsetStr);
    dial.style.setProperty('--solar-flare-2-stroke-offset', newOffsetStr);
  } else if (dial._targetOffset !== newOffsetStr) {
    const prevTarget = parseFloat(dial._targetOffset);
    const newOffset = parseFloat(newOffsetStr);
    dial._targetOffset = newOffsetStr;

    if (dial._animTimeout) {
      clearTimeout(dial._animTimeout);
      dial._animTimeout = null;
    }

    if (Math.abs(prevTarget - newOffset) > 0.1) {
      const isHigher = newOffset < prevTarget;
      dial.style.setProperty('--solar-radiation-storm-stroke-offset', isHigher ? '0' : circumference.toFixed(2));
      dial.style.setProperty('--solar-flare-2-stroke-offset', isHigher ? '0' : circumference.toFixed(2));
      dial._animTimeout = setTimeout(() => {
        dial.style.setProperty('--solar-radiation-storm-stroke-offset', newOffsetStr);
        dial.style.setProperty('--solar-flare-2-stroke-offset', newOffsetStr);
        dial._animTimeout = null;
      }, 800);
    } else {
      dial.style.setProperty('--solar-radiation-storm-stroke-offset', newOffsetStr);
      dial.style.setProperty('--solar-flare-2-stroke-offset', newOffsetStr);
    }
  }

  if (SOLAR_RADIATION_STORM_SUBLABEL_ENABLED) {
    const sublabelEl = document.getElementById('solar-radiation-storm-sublabel') || document.getElementById('solar-flare-2-sublabel');
    if (sublabelEl) {
      if (SOLAR_RADIATION_STORM_SUBLABEL_MODE === 'dynamic') {
        const impact = getSolarRadiationStormImpact(sClass, currentSolarRadiationStormTrend);
        let baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
        if (SOLAR_RADIATION_STORM_SUBLABEL_COLOR === 'auto') {
          baseHtml = `<span style="color: ${color};">${baseHtml}</span>`;
        }
        const formattedPeakVal = formatSolarRadiationStormValue(dailyPeakValue);
        const peakTimeDisplay = formatTimeSincePeak(dailyPeakTime, SOLAR_RADIATION_STORM_PEAK_TIME_MANUAL);
        const peakDurationDisplay = formatPeakDuration(dailyPeakDuration, SOLAR_RADIATION_STORM_PEAK_DURATION_MANUAL);
        const line2Text = `PEAK ${dailyPeakClass}<br><span style="display:inline-block; margin-top: var(--solar-radiation-storm-sublabel-peak-value-margin-top, 0vw);">${formattedPeakVal}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--solar-radiation-storm-sublabel-peak-time-margin-top, 0vw); font-family: var(--solar-radiation-storm-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--solar-radiation-storm-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--solar-radiation-storm-sublabel-peak-duration-margin-top, 0vw); font-family: var(--solar-radiation-storm-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--solar-radiation-storm-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span>`;
        sublabelEl.innerHTML = `<br>${baseHtml}<br><span style="display: inline-block; margin-top: var(--solar-radiation-storm-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${dailyPeakColor};">${line2Text}</span>`;
      }
      if (SOLAR_RADIATION_STORM_SUBLABEL_COLOR === 'auto') {
        sublabelEl.style.color = color;
      }
      sublabelEl.style.opacity = '1';
    }
  }

  if (typeof updateAlerts === 'function') updateAlerts(state.lastWeatherData || {});
}

export function handleSolarRadiationStormDialClick(e) {
  if (e) e.stopPropagation();
  if (SOLAR_RADIATION_STORM_MODE === 'live') {
    if (!SOLAR_RADIATION_STORM_CLICK_CYCLES_CLASSES) {
      fetchLiveSolarRadiationStormData();
      return;
    }
    currentSolarRadiationStormTestIndex = (currentSolarRadiationStormTestIndex + 1) % (SOLAR_RADIATION_STORM_TEST_LEVELS.length + 1);
    if (currentSolarRadiationStormTestIndex === SOLAR_RADIATION_STORM_TEST_LEVELS.length) {
      state.activeSolarRadiationStormState = null;
      if (state.liveSolarRadiationStormData) {
        currentSolarRadiationStormTrend = state.liveSolarRadiationStormData.trend || 'up';
        updateSolarRadiationStormDial();
      }
      fetchLiveSolarRadiationStormData();
    } else {
      state.activeSolarRadiationStormState = SOLAR_RADIATION_STORM_TEST_LEVELS[currentSolarRadiationStormTestIndex];
      updateSolarRadiationStormDial();
    }
    return;
  }
  currentSolarRadiationStormTestIndex = (currentSolarRadiationStormTestIndex + 1) % SOLAR_RADIATION_STORM_TEST_LEVELS.length;
  state.activeSolarRadiationStormState = SOLAR_RADIATION_STORM_TEST_LEVELS[currentSolarRadiationStormTestIndex];
  updateSolarRadiationStormDial();
}

export async function fetchLiveSolarRadiationStormData() {
  if (SOLAR_RADIATION_STORM_MODE !== 'live') return;
  try {
    const response = await fetch('https://services.swpc.noaa.gov/json/goes/primary/integral-protons-plot-6-hour.json', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) return;

    const primaryReadings = data.filter(d => d.energy === '>=10 MeV' && typeof d.flux === 'number');
    const latest = primaryReadings[primaryReadings.length - 1];
    if (!latest) return;
    const flux = latest.flux;

    let cls = 'S0';
    if (flux >= 100000) {
      cls = 'S5';
    } else if (flux >= 10000) {
      cls = 'S4';
    } else if (flux >= 1000) {
      cls = 'S3';
    } else if (flux >= 100) {
      cls = 'S2';
    } else if (flux >= 10) {
      cls = 'S1';
    } else {
      cls = 'S0';
    }

    let liveTrend = currentSolarRadiationStormTrend || 'up';
    for (let i = primaryReadings.length - 2; i >= 0; i--) {
      const diff = flux - primaryReadings[i].flux;
      if (Math.abs(diff) > 1e-4) {
        liveTrend = diff >= 0 ? 'up' : 'down';
        break;
      }
    }
    currentSolarRadiationStormTrend = liveTrend;

    let peakReading = latest;
    for (let i = 0; i < primaryReadings.length; i++) {
      if (primaryReadings[i].flux >= peakReading.flux) {
        peakReading = primaryReadings[i];
      }
    }

    state.liveSolarRadiationStormData = {
      class: cls,
      value: parseFloat(flux.toFixed(1)),
      flux: flux,
      trend: liveTrend,
      timeTag: latest.time_tag || null,
      peakTime: peakReading.time_tag || latest.time_tag || null
    };
    updateSolarRadiationStormDial();
  } catch (err) {
    console.warn('Unable to fetch live solar radiation storm data from NOAA SWPC:', err);
  }
}

window.updateSolarRadiationStormDial = updateSolarRadiationStormDial;
window.updateSolarRadiationStormData = function(data) {
  if (!data) return;
  state.activeSolarRadiationStormState = {
    class: data.class || (state.activeSolarRadiationStormState ? state.activeSolarRadiationStormState.class : SOLAR_RADIATION_STORM_CLASS_MANUAL),
    value: (typeof data.value !== 'undefined') ? data.value : (state.activeSolarRadiationStormState ? state.activeSolarRadiationStormState.value : SOLAR_RADIATION_STORM_VALUE_MANUAL),
    peakClass: data.peakClass || (state.activeSolarRadiationStormState ? state.activeSolarRadiationStormState.peakClass : SOLAR_RADIATION_STORM_PEAK_CLASS_MANUAL),
    peakValue: (typeof data.peakValue !== 'undefined') ? data.peakValue : (state.activeSolarRadiationStormState ? state.activeSolarRadiationStormState.peakValue : SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL)
  };
  if (data.trend) currentSolarRadiationStormTrend = data.trend;
  updateSolarRadiationStormDial();
};
window.updateSolarFlare2Dial = updateSolarRadiationStormDial;
window.updateSolarFlare2Data = window.updateSolarRadiationStormData;
