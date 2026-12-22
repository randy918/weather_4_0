// =============================================================================
// space-weather/geomagnetic-storm-dial.js
// Geomagnetic storm dial.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { GEOMAGNETIC_STORM_ARROW_MODE, GEOMAGNETIC_STORM_AUTO_REFRESH_MS, GEOMAGNETIC_STORM_CLASS_MANUAL, GEOMAGNETIC_STORM_CLICK_CYCLES_CLASSES, GEOMAGNETIC_STORM_COLOR_LEVEL_G0, GEOMAGNETIC_STORM_COLOR_LEVEL_G1, GEOMAGNETIC_STORM_COLOR_LEVEL_G2, GEOMAGNETIC_STORM_COLOR_LEVEL_G3, GEOMAGNETIC_STORM_COLOR_LEVEL_G4, GEOMAGNETIC_STORM_COLOR_LEVEL_G5, GEOMAGNETIC_STORM_COLOR_OVERRIDE, GEOMAGNETIC_STORM_IMPACT_LEVEL_G0_ARROW, GEOMAGNETIC_STORM_IMPACT_LEVEL_G0_TEXT, GEOMAGNETIC_STORM_IMPACT_LEVEL_G1_ARROW, GEOMAGNETIC_STORM_IMPACT_LEVEL_G1_TEXT, GEOMAGNETIC_STORM_IMPACT_LEVEL_G2_ARROW, GEOMAGNETIC_STORM_IMPACT_LEVEL_G2_TEXT, GEOMAGNETIC_STORM_IMPACT_LEVEL_G3_ARROW, GEOMAGNETIC_STORM_IMPACT_LEVEL_G3_TEXT, GEOMAGNETIC_STORM_IMPACT_LEVEL_G4_ARROW, GEOMAGNETIC_STORM_IMPACT_LEVEL_G4_TEXT, GEOMAGNETIC_STORM_IMPACT_LEVEL_G5_ARROW, GEOMAGNETIC_STORM_IMPACT_LEVEL_G5_TEXT, GEOMAGNETIC_STORM_LABEL_G0_LINE1, GEOMAGNETIC_STORM_LABEL_G0_LINE2, GEOMAGNETIC_STORM_LABEL_G1_LINE1, GEOMAGNETIC_STORM_LABEL_G1_LINE2, GEOMAGNETIC_STORM_LABEL_G2_LINE1, GEOMAGNETIC_STORM_LABEL_G2_LINE2, GEOMAGNETIC_STORM_LABEL_G3_LINE1, GEOMAGNETIC_STORM_LABEL_G3_LINE2, GEOMAGNETIC_STORM_LABEL_G4_LINE1, GEOMAGNETIC_STORM_LABEL_G4_LINE2, GEOMAGNETIC_STORM_LABEL_G5_LINE1, GEOMAGNETIC_STORM_LABEL_G5_LINE2, GEOMAGNETIC_STORM_MODE, GEOMAGNETIC_STORM_PEAK_DURATION_MANUAL, GEOMAGNETIC_STORM_PEAK_TIME_MANUAL, GEOMAGNETIC_STORM_SUBLABEL_COLOR, GEOMAGNETIC_STORM_SUBLABEL_ENABLED, GEOMAGNETIC_STORM_SUBLABEL_MODE, GEOMAGNETIC_STORM_SUBLABEL_TEXT_DESKTOP, GEOMAGNETIC_STORM_SUBLABEL_TEXT_MOBILE, GEOMAGNETIC_STORM_TWO_SIG_DIGITS, GEOMAGNETIC_STORM_UNIT, GEOMAGNETIC_STORM_VALUE_MANUAL, SOLAR_WIND_BZ_AUTO_REFRESH_MS, SOLAR_WIND_BZ_CLASS_MANUAL, SOLAR_WIND_BZ_CLICK_CYCLES_CLASSES, SOLAR_WIND_BZ_DIAL_ENABLED, SOLAR_WIND_BZ_MODE, SOLAR_WIND_BZ_PEAK_DURATION_MANUAL, SOLAR_WIND_BZ_PEAK_TIME_MANUAL, SOLAR_WIND_BZ_PEAK_VALUE_MANUAL, SOLAR_WIND_BZ_SUBLABEL_COLOR, SOLAR_WIND_BZ_SUBLABEL_ENABLED, SOLAR_WIND_BZ_SUBLABEL_MODE, SOLAR_WIND_BZ_SUBLABEL_TEXT_DESKTOP, SOLAR_WIND_BZ_SUBLABEL_TEXT_MOBILE, SOLAR_WIND_BZ_VALUE_MANUAL } from '../config/earth-world-clock-config.js';
import { formatImpactSublabelHtml, formatPeakDuration, formatTimeSincePeak, radioToNumericValue } from './solar-flare-dial.js';
import { currentSolarWindBzTrend, fetchLiveSolarWindBzData, formatSolarWindBzValue, getSolarWindBzImpact, getSolarWindBzLabels, getSolarWindBzLevelColor, handleSolarWindBzDialClick, updateSolarWindBzDial } from './solar-wind-bz-dial.js';

/* --- Geomagnetic Storm (G-Scale) Dial Component --- */
const GEOMAGNETIC_STORM_TEST_LEVELS = [
  { class: 'G0', value: 0.0 },
  { class: 'G1', value: 5.0 },
  { class: 'G2', value: 6.0 },
  { class: 'G3', value: 7.0 },
  { class: 'G4', value: 8.0 },
  { class: 'G5', value: 9.0 }
];
let currentGeomagneticStormTestIndex = 2; // Default G2 2.8 (matches mockup)
state.activeGeomagneticStormState = (GEOMAGNETIC_STORM_MODE === 'live') ? null : { class: GEOMAGNETIC_STORM_CLASS_MANUAL, value: GEOMAGNETIC_STORM_VALUE_MANUAL };
state.liveGeomagneticStormData = null;
let geomagneticStormLiveTimer = null;

function getGeomagneticStormImpact(rClass, trendDir) {
  const upper = String(rClass || 'G0').toUpperCase();
  let defaultArrow = 'down';
  let text = 'All Bands Clear';
  switch (upper) {
    case 'G0': defaultArrow = GEOMAGNETIC_STORM_IMPACT_LEVEL_G0_ARROW; text = GEOMAGNETIC_STORM_IMPACT_LEVEL_G0_TEXT; break;
    case 'G1': defaultArrow = GEOMAGNETIC_STORM_IMPACT_LEVEL_G1_ARROW; text = GEOMAGNETIC_STORM_IMPACT_LEVEL_G1_TEXT; break;
    case 'G2': defaultArrow = GEOMAGNETIC_STORM_IMPACT_LEVEL_G2_ARROW; text = GEOMAGNETIC_STORM_IMPACT_LEVEL_G2_TEXT; break;
    case 'G3': defaultArrow = GEOMAGNETIC_STORM_IMPACT_LEVEL_G3_ARROW; text = GEOMAGNETIC_STORM_IMPACT_LEVEL_G3_TEXT; break;
    case 'G4': defaultArrow = GEOMAGNETIC_STORM_IMPACT_LEVEL_G4_ARROW; text = GEOMAGNETIC_STORM_IMPACT_LEVEL_G4_TEXT; break;
    case 'G5': defaultArrow = GEOMAGNETIC_STORM_IMPACT_LEVEL_G5_ARROW; text = GEOMAGNETIC_STORM_IMPACT_LEVEL_G5_TEXT; break;
    default:   defaultArrow = 'down'; text = 'All Bands Clear'; break;
  }
  const arrow = (GEOMAGNETIC_STORM_ARROW_MODE === 'trend')
    ? (trendDir || state.currentGeomagneticStormTrend || defaultArrow)
    : defaultArrow;
  return { arrow, text };
}

function getGeomagneticStormLabels(rClass) {
  const upper = String(rClass || 'G0').toUpperCase();
  switch (upper) {
    case 'G0': return { line1: GEOMAGNETIC_STORM_LABEL_G0_LINE1, line2: GEOMAGNETIC_STORM_LABEL_G0_LINE2 };
    case 'G1': return { line1: GEOMAGNETIC_STORM_LABEL_G1_LINE1, line2: GEOMAGNETIC_STORM_LABEL_G1_LINE2 };
    case 'G2': return { line1: GEOMAGNETIC_STORM_LABEL_G2_LINE1, line2: GEOMAGNETIC_STORM_LABEL_G2_LINE2 };
    case 'G3': return { line1: GEOMAGNETIC_STORM_LABEL_G3_LINE1, line2: GEOMAGNETIC_STORM_LABEL_G3_LINE2 };
    case 'G4': return { line1: GEOMAGNETIC_STORM_LABEL_G4_LINE1, line2: GEOMAGNETIC_STORM_LABEL_G4_LINE2 };
    case 'G5': return { line1: GEOMAGNETIC_STORM_LABEL_G5_LINE1, line2: GEOMAGNETIC_STORM_LABEL_G5_LINE2 };
    default:   return { line1: 'GEOMAG', line2: 'STORM' };
  }
}

function getGeomagneticStormLevelColor(rClass) {
  if (GEOMAGNETIC_STORM_COLOR_OVERRIDE !== null && GEOMAGNETIC_STORM_COLOR_OVERRIDE !== undefined) {
    if (typeof GEOMAGNETIC_STORM_COLOR_OVERRIDE === 'number') {
      return tempToColor(GEOMAGNETIC_STORM_COLOR_OVERRIDE) || 'hsl(30, 100%, 50%)';
    }
    return GEOMAGNETIC_STORM_COLOR_OVERRIDE;
  }
  const upper = String(rClass || 'G0').toUpperCase();
  let setting;
  switch (upper) {
    case 'G0': setting = GEOMAGNETIC_STORM_COLOR_LEVEL_G0; break;
    case 'G1': setting = GEOMAGNETIC_STORM_COLOR_LEVEL_G1; break;
    case 'G2': setting = GEOMAGNETIC_STORM_COLOR_LEVEL_G2; break;
    case 'G3': setting = GEOMAGNETIC_STORM_COLOR_LEVEL_G3; break;
    case 'G4': setting = GEOMAGNETIC_STORM_COLOR_LEVEL_G4; break;
    case 'G5': setting = GEOMAGNETIC_STORM_COLOR_LEVEL_G5; break;
    default:   setting = GEOMAGNETIC_STORM_COLOR_LEVEL_G0; break;
  }
  if (typeof setting === 'number') {
    return tempToColor(setting) || 'hsl(30, 100%, 50%)';
  }
  return setting || 'hsl(30, 100%, 50%)';
}

function calculateGeomagneticStormFraction(rClass, rValue) {
  const cls = String(rClass || 'G0').toUpperCase();
  const val = parseFloat(rValue) || 0.0;

  // 6 scale ranges across 360 degrees [0.0 to 1.0]
  // G2 at 2.8db lands at ~0.40 (144 deg from 6 o'clock = 10:48 on clock face, matching mockup)
  const ranges = {
    G0: { min: 0.00, max: 0.16, valMin: 0.0, valMax: 4.9 },
    G1: { min: 0.16, max: 0.33, valMin: 5.0, valMax: 5.9 },
    G2: { min: 0.33, max: 0.50, valMin: 6.0, valMax: 6.9 },
    G3: { min: 0.50, max: 0.67, valMin: 7.0, valMax: 7.9 },
    G4: { min: 0.67, max: 0.84, valMin: 8.0, valMax: 8.9 },
    G5: { min: 0.84, max: 1.00, valMin: 9.0, valMax: 9.0 }
  };
  const range = ranges[cls] || ranges['G2'];
  const span = range.valMax - range.valMin;
  const normalized = span > 0 ? Math.max(0, Math.min(1.0, (val - range.valMin) / span)) : 0.5;
  return range.min + (normalized * (range.max - range.min));
}

export function formatGeomagneticStormValue(rValue) {
  if (typeof rValue !== 'number') {
    const parsed = parseFloat(rValue);
    if (isNaN(parsed)) return `${rValue}${GEOMAGNETIC_STORM_UNIT}`;
    rValue = parsed;
  }
  let formatted;
  if (GEOMAGNETIC_STORM_TWO_SIG_DIGITS) {
    if (rValue >= 10) {
      // e.g. 16, 32 (two significant digits, avoids crowding inside circular dial)
      formatted = Math.round(rValue).toString();
    } else {
      // e.g. 2.8, 0.1 (two significant digits / 1 decimal place)
      formatted = rValue.toFixed(1);
    }
  } else {
    formatted = rValue.toFixed(1);
  }
  return `${formatted}${GEOMAGNETIC_STORM_UNIT}`;
}

export function updateGeomagneticStormDial() {
  const dial = document.getElementById('geomagnetic-storm-dial');
  if (!dial) return;

  let rClass = 'G2';
  let rValue = 2.8;

  if (state.activeGeomagneticStormState) {
    rClass = state.activeGeomagneticStormState.class;
    rValue = state.activeGeomagneticStormState.value;
  } else if (GEOMAGNETIC_STORM_MODE === 'live' && state.liveGeomagneticStormData) {
    rClass = state.liveGeomagneticStormData.class;
    rValue = state.liveGeomagneticStormData.value;
  } else {
    rClass = GEOMAGNETIC_STORM_CLASS_MANUAL;
    rValue = GEOMAGNETIC_STORM_VALUE_MANUAL;
  }

  const labels = getGeomagneticStormLabels(rClass);
  const color = getGeomagneticStormLevelColor(rClass);
  const fraction = calculateGeomagneticStormFraction(rClass, rValue);

  let dailyPeakFraction = fraction;
  let dailyPeakColor = color;
  let dailyPeakClass = rClass;
  let dailyPeakValue = rValue;
  let dailyPeakTime = (state.activeGeomagneticStormState && state.activeGeomagneticStormState.peakTime)
    || (state.liveGeomagneticStormData && state.liveGeomagneticStormData.peakTime)
    || GEOMAGNETIC_STORM_PEAK_TIME_MANUAL;
  let dailyPeakDuration = (state.activeGeomagneticStormState && state.activeGeomagneticStormState.peakDuration)
    || (state.liveGeomagneticStormData && state.liveGeomagneticStormData.peakDurationMins)
    || GEOMAGNETIC_STORM_PEAK_DURATION_MANUAL;
  const isLive = GEOMAGNETIC_STORM_MODE === 'live' && !state.activeGeomagneticStormState;

  if (isLive) {
    try {
      if (window.todaySkyRecord && window.todaySkyRecord.pk_g_cls) {
         dailyPeakClass = String(window.todaySkyRecord.pk_g_cls).trim(); // e.g. "G2"
         dailyPeakValue = window.todaySkyRecord.pk_g_val || 0.1; // e.g. 2.8
         dailyPeakColor = getGeomagneticStormLevelColor(dailyPeakClass);
         dailyPeakFraction = calculateGeomagneticStormFraction(dailyPeakClass, dailyPeakValue);
         if (window.todaySkyRecord.pk_g_time) {
           dailyPeakTime = window.todaySkyRecord.pk_g_time;
         }
         if (typeof window.todaySkyRecord.pk_g_dur_mins !== 'undefined') {
           dailyPeakDuration = window.todaySkyRecord.pk_g_dur_mins;
         }
         
         if (state.liveGeomagneticStormData && fraction > dailyPeakFraction) {
            dailyPeakFraction = fraction;
            dailyPeakColor = color;
            dailyPeakClass = rClass;
            dailyPeakValue = rValue;
            dailyPeakTime = state.liveGeomagneticStormData.peakTime || state.liveGeomagneticStormData.timeTag || dailyPeakTime;
            window.todaySkyRecord.pk_g_cls = rClass;
            window.todaySkyRecord.pk_g_val = rValue;
            if (dailyPeakTime) window.todaySkyRecord.pk_g_time = dailyPeakTime;
         }
      } else if (state.liveGeomagneticStormData) {
         if (!window.todaySkyRecord) window.todaySkyRecord = {};
         window.todaySkyRecord.pk_g_cls = rClass;
         window.todaySkyRecord.pk_g_val = rValue;
         if (state.liveGeomagneticStormData.peakTime || state.liveGeomagneticStormData.timeTag) {
           window.todaySkyRecord.pk_g_time = state.liveGeomagneticStormData.peakTime || state.liveGeomagneticStormData.timeTag;
           dailyPeakTime = window.todaySkyRecord.pk_g_time;
         }
      }
    } catch(e) {
      console.log("Failed to parse Geomagnetic Storm Peak from Sky DB", e);
    }
  }

  // Circumference for r=46 is 2 * PI * 46 = 289.027
  const circumference = 289.027;
  const strokeOffset = circumference * (1 - fraction);
  
  // Circumference for peak track (r=51) is 2 * Math.PI * 51 = 320.442
  const peakCircumference = 320.442;
  const peakStrokeOffset = peakCircumference * (1 - dailyPeakFraction);

  const line1El = dial.querySelector('.geomagnetic-storm-label-line1');
  const line2El = dial.querySelector('.geomagnetic-storm-label-line2');
  const classEl = dial.querySelector('.geomagnetic-storm-class');
  const valueEl = dial.querySelector('.geomagnetic-storm-value');

  if (line1El && line1El.textContent !== labels.line1) line1El.textContent = labels.line1;
  if (line2El && line2El.textContent !== labels.line2) line2El.textContent = labels.line2;
  if (classEl && classEl.textContent !== rClass) classEl.textContent = rClass;
  const displayVal = formatGeomagneticStormValue(rValue);
  if (valueEl && valueEl.textContent !== displayVal) valueEl.textContent = displayVal;

  dial.style.setProperty('--geomagnetic-storm-current-color', color);
  
  const newOffsetStr = strokeOffset.toFixed(2);
  
  if (!dial.hasOwnProperty('_targetOffset')) {
    dial._targetOffset = newOffsetStr;
    dial.style.setProperty('--geomagnetic-storm-stroke-offset', newOffsetStr);
  } else if (dial._targetOffset !== newOffsetStr) {
    const prevTarget = parseFloat(dial._targetOffset);
    const newOffset = parseFloat(newOffsetStr);
    dial._targetOffset = newOffsetStr;
    
    if (dial._animTimeout) {
      clearTimeout(dial._animTimeout);
      dial._animTimeout = null;
    }
    
    if (Math.abs(prevTarget - newOffset) > 0.1) {
      const isHigher = newOffset < prevTarget; // smaller offset = larger circle
      dial.style.setProperty('--geomagnetic-storm-stroke-offset', isHigher ? '0' : circumference.toFixed(2));
      dial._animTimeout = setTimeout(() => {
        dial.style.setProperty('--geomagnetic-storm-stroke-offset', newOffsetStr);
        dial._animTimeout = null;
      }, 800);
    } else {
      dial.style.setProperty('--geomagnetic-storm-stroke-offset', newOffsetStr);
    }
  }

  dial.style.setProperty('--geomagnetic-storm-peak-color', dailyPeakColor);
  dial.style.setProperty('--geomagnetic-storm-peak-stroke-offset', peakStrokeOffset.toFixed(2));
  
  const peakEl = dial.querySelector('.geomagnetic-storm-peak-progress');
  const peakTrackEl = dial.querySelector('.geomagnetic-storm-peak-track');
  if (peakEl) {
      peakEl.style.display = ''; 
      peakEl.style.opacity = '1.0'; 
  }
  if (peakTrackEl) {
      peakTrackEl.style.display = ''; 
  }

  if (GEOMAGNETIC_STORM_SUBLABEL_ENABLED) {
    const sublabelEl = document.getElementById('geomagnetic-storm-sublabel');
    if (sublabelEl) {
      if (GEOMAGNETIC_STORM_SUBLABEL_MODE === 'dynamic') {
        const impact = getGeomagneticStormImpact(rClass, state.currentGeomagneticStormTrend);
        let baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
        if (GEOMAGNETIC_STORM_SUBLABEL_COLOR === 'auto') {
          baseHtml = `<span style="color: ${color};">${baseHtml}</span>`;
        }
        const peakValDisplay = formatGeomagneticStormValue(dailyPeakValue);
        const peakTimeDisplay = formatTimeSincePeak(dailyPeakTime, GEOMAGNETIC_STORM_PEAK_TIME_MANUAL);
        const peakDurationDisplay = formatPeakDuration(dailyPeakDuration, GEOMAGNETIC_STORM_PEAK_DURATION_MANUAL);
        sublabelEl.innerHTML = `<br>${baseHtml}<br><span style="display: inline-block; margin-top: var(--geomagnetic-storm-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${dailyPeakColor};">PEAK ${dailyPeakClass}<br><span style="display:inline-block; margin-top: var(--geomagnetic-storm-sublabel-peak-value-margin-top, 0vw);">${peakValDisplay}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--geomagnetic-storm-sublabel-peak-time-margin-top, 0vw); font-family: var(--geomagnetic-storm-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--geomagnetic-storm-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--geomagnetic-storm-sublabel-peak-duration-margin-top, 0vw); font-family: var(--geomagnetic-storm-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--geomagnetic-storm-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span></span>`;
      }
      if (GEOMAGNETIC_STORM_SUBLABEL_COLOR === 'auto') {
        sublabelEl.style.color = color;
      }
      sublabelEl.style.opacity = '1';
    }
  }

  if (typeof updateAlerts === 'function') updateAlerts(state.lastWeatherData || {});
}

function handleGeomagneticStormDialClick(e) {
  if (e) e.stopPropagation();
  const prevNumeric = state.activeGeomagneticStormState
    ? radioToNumericValue(state.activeGeomagneticStormState.class, state.activeGeomagneticStormState.value)
    : (state.liveGeomagneticStormData ? (state.liveGeomagneticStormData.value || radioToNumericValue(state.liveGeomagneticStormData.class, state.liveGeomagneticStormData.value)) : radioToNumericValue(GEOMAGNETIC_STORM_CLASS_MANUAL, GEOMAGNETIC_STORM_VALUE_MANUAL));

  if (GEOMAGNETIC_STORM_MODE === 'live') {
    if (!GEOMAGNETIC_STORM_CLICK_CYCLES_CLASSES) {
      fetchLiveGeomagneticStormData();
      return;
    }
    currentGeomagneticStormTestIndex = (currentGeomagneticStormTestIndex + 1) % (GEOMAGNETIC_STORM_TEST_LEVELS.length + 1);
    if (currentGeomagneticStormTestIndex === GEOMAGNETIC_STORM_TEST_LEVELS.length) {
      // Return to live feed
      state.activeGeomagneticStormState = null;
      if (state.liveGeomagneticStormData) {
        state.currentGeomagneticStormTrend = state.liveGeomagneticStormData.trend || 'down';
        updateGeomagneticStormDial();
      }
      fetchLiveGeomagneticStormData();
    } else {
      state.activeGeomagneticStormState = GEOMAGNETIC_STORM_TEST_LEVELS[currentGeomagneticStormTestIndex];
      const nextNumeric = radioToNumericValue(state.activeGeomagneticStormState.class, state.activeGeomagneticStormState.value);
      state.currentGeomagneticStormTrend = (nextNumeric >= prevNumeric) ? 'up' : 'down';
      updateGeomagneticStormDial();
    }
    return;
  }
  if (!GEOMAGNETIC_STORM_CLICK_CYCLES_CLASSES) return;
  currentGeomagneticStormTestIndex = (currentGeomagneticStormTestIndex + 1) % GEOMAGNETIC_STORM_TEST_LEVELS.length;
  state.activeGeomagneticStormState = GEOMAGNETIC_STORM_TEST_LEVELS[currentGeomagneticStormTestIndex];
  const nextNumeric = radioToNumericValue(state.activeGeomagneticStormState.class, state.activeGeomagneticStormState.value);
  state.currentGeomagneticStormTrend = (nextNumeric >= prevNumeric) ? 'up' : 'down';
  updateGeomagneticStormDial();
}

async function fetchLiveGeomagneticStormData() {
  if (GEOMAGNETIC_STORM_MODE !== 'live') return;
  try {
    const response = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    // Data is an array of objects: [{"time_tag": "...", "Kp": 2.33, ...}, ...]
    if (!Array.isArray(data) || data.length === 0) return;
    
    const latest = data[data.length - 1];
    if (!latest || typeof latest.Kp === 'undefined') return;
    const kp = parseFloat(latest.Kp);
    if (isNaN(kp)) return;

    let cls = 'G0';
    if (kp < 5) cls = 'G0';
    else if (kp < 6) cls = 'G1';
    else if (kp < 7) cls = 'G2';
    else if (kp < 8) cls = 'G3';
    else if (kp < 9) cls = 'G4';
    else cls = 'G5';

    // Determine live trend by comparing latest Kp against previous
    let liveTrend = state.currentGeomagneticStormTrend || 'down';
    for (let i = data.length - 2; i >= 0; i--) {
      const prevKp = parseFloat(data[i].Kp);
      if (!isNaN(prevKp)) {
        const diff = kp - prevKp;
        if (Math.abs(diff) > 0.01) {
          liveTrend = diff > 0 ? 'up' : 'down';
          break;
        }
      }
    }
    state.currentGeomagneticStormTrend = liveTrend;
    try {
      localStorage.setItem('weather_trend_geomagnetic_storm', JSON.stringify({ kp, trend: liveTrend, time: Date.now() }));
    } catch (e) {}

    const recentReadings = data.slice(-8);
    let peakReading = latest;
    for (let i = 0; i < recentReadings.length; i++) {
      const curKp = parseFloat(recentReadings[i].Kp);
      const pkKp = parseFloat(peakReading.Kp);
      if (!isNaN(curKp) && (isNaN(pkKp) || curKp >= pkKp)) {
        peakReading = recentReadings[i];
      }
    }

    state.liveGeomagneticStormData = {
      class: cls,
      value: parseFloat(kp.toFixed(1)),
      flux: kp, // Keep property for compatibility with any logic expecting .flux
      trend: liveTrend,
      timeTag: latest.time_tag || null,
      peakTime: peakReading.time_tag || latest.time_tag || null
    };
    updateGeomagneticStormDial();
  } catch (err) {
    console.warn('Unable to fetch live geomagnetic storm data from NOAA SWPC:', err);
  }
}

export function buildGeomagneticStormColumn() {
  const isMobile = window.innerWidth <= 767;
  const col = document.createElement('div');
  col.className = 'world-clock-column celestial-clock-column celestial-clock-column-right geomagnetic-storm-column';
  col.id = 'sun-col-right';

  const dial = document.createElement('div');
  dial.className = 'world-clock-dial celestial-clock-dial geomagnetic-storm-dial';
  dial.id = 'geomagnetic-storm-dial';
  const titleText = (GEOMAGNETIC_STORM_MODE === 'live') ? 'Live Geomagnetic Storm Scale (NOAA SWPC G-Scale)' : 'Geomagnetic Storm Scale (Click to test levels)';
  dial.setAttribute('title', titleText);

  const initialClass = (GEOMAGNETIC_STORM_MODE === 'live' && state.liveGeomagneticStormData)
    ? state.liveGeomagneticStormData.class
    : (state.activeGeomagneticStormState?.class || GEOMAGNETIC_STORM_CLASS_MANUAL);
  const initialVal = (GEOMAGNETIC_STORM_MODE === 'live' && state.liveGeomagneticStormData)
    ? state.liveGeomagneticStormData.value
    : (state.activeGeomagneticStormState?.value || GEOMAGNETIC_STORM_VALUE_MANUAL);
  const labels = getGeomagneticStormLabels(initialClass);
  const displayVal = formatGeomagneticStormValue(initialVal);

  dial.innerHTML = `
      <svg class="geomagnetic-storm-svg clock-timer-svg" viewBox="-5 -5 110 110">
        <!-- Main Dial (Current) -->
        <circle class="geomagnetic-storm-track countdown-track" cx="50" cy="50" r="46" fill="none" />
        <circle class="geomagnetic-storm-progress countdown-progress" cx="50" cy="50" r="46" fill="none" />
        
        <!-- Peak Dial (Outer) -->
        <circle class="geomagnetic-storm-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--clock-grid-stroke-width, 4);" />
        <circle class="geomagnetic-storm-peak-progress countdown-progress" cx="50" cy="50" r="51" fill="none" style="stroke-dasharray: 320.442;" />
      </svg>
      <div class="geomagnetic-storm-content">
        <div class="geomagnetic-storm-label">
          <span class="geomagnetic-storm-label-line1">${labels.line1}</span>
          <span class="geomagnetic-storm-label-line2">${labels.line2}</span>
        </div>
        <div class="geomagnetic-storm-class">${initialClass}</div>
        <div class="geomagnetic-storm-value">${displayVal}</div>
      </div>
    `;

  if (GEOMAGNETIC_STORM_CLICK_CYCLES_CLASSES) {
    dial.addEventListener('click', handleGeomagneticStormDialClick);
  }

  col.appendChild(dial);

  if (GEOMAGNETIC_STORM_SUBLABEL_ENABLED) {
    const sublabel = document.createElement('div');
    sublabel.className = 'world-clock-label celestial-clock-label geomagnetic-storm-sublabel';
    sublabel.id = 'geomagnetic-storm-sublabel';
    const impact = getGeomagneticStormImpact(initialClass, state.currentGeomagneticStormTrend);
    let innerContent = '';
    if (GEOMAGNETIC_STORM_SUBLABEL_MODE === 'dynamic') {
      const baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
      const peakValDisplay = formatGeomagneticStormValue(initialVal);
      const peakTimeDisplay = formatTimeSincePeak(GEOMAGNETIC_STORM_PEAK_TIME_MANUAL, GEOMAGNETIC_STORM_PEAK_TIME_MANUAL);
      const peakDurationDisplay = formatPeakDuration(GEOMAGNETIC_STORM_PEAK_DURATION_MANUAL, GEOMAGNETIC_STORM_PEAK_DURATION_MANUAL);
      const initialColor = getGeomagneticStormLevelColor(initialClass);
      innerContent = `<br>${baseHtml}<br><span style="font-family: 'euro-bold', sans-serif; color: ${initialColor};">PEAK ${initialClass}<br><span style="display:inline-block; margin-top: var(--geomagnetic-storm-sublabel-peak-value-margin-top, 0vw);">${peakValDisplay}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--geomagnetic-storm-sublabel-peak-time-margin-top, 0vw); font-family: var(--geomagnetic-storm-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--geomagnetic-storm-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--geomagnetic-storm-sublabel-peak-duration-margin-top, 0vw); font-family: var(--geomagnetic-storm-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--geomagnetic-storm-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span></span>`;
    } else {
      innerContent = (isMobile ? GEOMAGNETIC_STORM_SUBLABEL_TEXT_MOBILE : GEOMAGNETIC_STORM_SUBLABEL_TEXT_DESKTOP);
    }
    sublabel.innerHTML = innerContent;
    if (GEOMAGNETIC_STORM_SUBLABEL_COLOR === 'auto') {
      sublabel.style.color = getGeomagneticStormLevelColor(initialClass);
    }
    col.appendChild(sublabel);
  }

  if (SOLAR_WIND_BZ_DIAL_ENABLED) {
    const dialBz = document.createElement('div');
    dialBz.className = 'world-clock-dial celestial-clock-dial solar-wind-bz-dial';
    dialBz.id = 'solar-wind-bz-dial';
    const titleTextBz = (SOLAR_WIND_BZ_MODE === 'live') ? 'Live IMF Bz Gatekeeper Scale (NOAA SWPC)' : 'IMF Bz Scale (Click to test levels)';
    dialBz.setAttribute('title', titleTextBz);

    const initialClassBz = (SOLAR_WIND_BZ_MODE === 'live' && state.liveSolarWindBzData)
      ? state.liveSolarWindBzData.class
      : (state.activeSolarWindBzState?.class || SOLAR_WIND_BZ_CLASS_MANUAL);
    const initialValBz = (SOLAR_WIND_BZ_MODE === 'live' && state.liveSolarWindBzData)
      ? state.liveSolarWindBzData.value
      : (state.activeSolarWindBzState?.value || SOLAR_WIND_BZ_VALUE_MANUAL);
    const labelsBz = getSolarWindBzLabels(initialClassBz);
    const displayValBz = formatSolarWindBzValue(initialValBz);

    dialBz.innerHTML = `
        <svg class="solar-wind-bz-svg clock-timer-svg" viewBox="-5 -5 110 110">
          <!-- Main Dial (Current) -->
          <circle class="solar-wind-bz-track countdown-track" cx="50" cy="50" r="46" fill="none" />
          <circle class="solar-wind-bz-progress countdown-progress" cx="50" cy="50" r="46" fill="none" />
          
          <!-- Peak Dial (Outer) -->
          <circle class="solar-wind-bz-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--clock-grid-stroke-width, 4);" />
          <circle class="solar-wind-bz-peak-progress countdown-progress" cx="50" cy="50" r="51" fill="none" style="stroke-dasharray: 320.442;" />
        </svg>
        <div class="solar-wind-bz-content">
          <div class="solar-wind-bz-label">
            <span class="solar-wind-bz-label-line1">${labelsBz.line1}</span>
            <span class="solar-wind-bz-label-line2">${labelsBz.line2}</span>
          </div>
          <div class="solar-wind-bz-class">${String(initialClassBz).replace(/^BZ/i, 'Bz')}</div>
          <div class="solar-wind-bz-value">${displayValBz}</div>
        </div>
      `;

    if (SOLAR_WIND_BZ_CLICK_CYCLES_CLASSES) {
      dialBz.addEventListener('click', handleSolarWindBzDialClick);
    }

    col.appendChild(dialBz);

    if (SOLAR_WIND_BZ_SUBLABEL_ENABLED) {
      const sublabelBz = document.createElement('div');
      sublabelBz.className = 'world-clock-label celestial-clock-label solar-wind-bz-sublabel';
      sublabelBz.id = 'solar-wind-bz-sublabel';
      const impactBz = getSolarWindBzImpact(initialClassBz, currentSolarWindBzTrend);
      let innerContentBz = '';
      if (SOLAR_WIND_BZ_SUBLABEL_MODE === 'dynamic') {
        const baseHtmlBz = formatImpactSublabelHtml(impactBz.arrow, impactBz.text);
        const initialColorBz = getSolarWindBzLevelColor(initialClassBz);
        const formattedPeakVal = formatSolarWindBzValue(SOLAR_WIND_BZ_PEAK_VALUE_MANUAL);
        const formattedPeakClassBz = String(initialClassBz).replace(/^BZ/i, 'Bz');
        const peakTimeDisplayBz = formatTimeSincePeak(SOLAR_WIND_BZ_PEAK_TIME_MANUAL, SOLAR_WIND_BZ_PEAK_TIME_MANUAL);
        const peakDurationDisplayBz = formatPeakDuration(SOLAR_WIND_BZ_PEAK_DURATION_MANUAL, SOLAR_WIND_BZ_PEAK_DURATION_MANUAL);
        const line2TextBz = `PEAK ${formattedPeakClassBz}<br><span style="display:inline-block; margin-top: var(--solar-wind-bz-sublabel-peak-value-margin-top, 0vw);">${formattedPeakVal}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--solar-wind-bz-sublabel-peak-time-margin-top, 0vw); font-family: var(--solar-wind-bz-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--solar-wind-bz-sublabel-peak-time-font-size, inherit);">${peakTimeDisplayBz}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--solar-wind-bz-sublabel-peak-duration-margin-top, 0vw); font-family: var(--solar-wind-bz-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--solar-wind-bz-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplayBz}</span>`;
        innerContentBz = `<br>${baseHtmlBz}<br><span style="display: inline-block; margin-top: var(--solar-wind-bz-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${initialColorBz};">${line2TextBz}</span>`;
      } else {
        innerContentBz = (isMobile ? SOLAR_WIND_BZ_SUBLABEL_TEXT_MOBILE : SOLAR_WIND_BZ_SUBLABEL_TEXT_DESKTOP);
      }
      sublabelBz.innerHTML = innerContentBz;
      if (SOLAR_WIND_BZ_SUBLABEL_COLOR === 'auto') {
        sublabelBz.style.color = getSolarWindBzLevelColor(initialClassBz);
      }
      col.appendChild(sublabelBz);
    }
  }

  if (GEOMAGNETIC_STORM_MODE === 'live' && !geomagneticStormLiveTimer) {
    fetchLiveGeomagneticStormData();
    geomagneticStormLiveTimer = setInterval(fetchLiveGeomagneticStormData, GEOMAGNETIC_STORM_AUTO_REFRESH_MS);
  }

  if (SOLAR_WIND_BZ_MODE === 'live' && !state.solarWindBzLiveTimer) {
    fetchLiveSolarWindBzData();
    state.solarWindBzLiveTimer = setInterval(fetchLiveSolarWindBzData, SOLAR_WIND_BZ_AUTO_REFRESH_MS);
  }

  requestAnimationFrame(() => {
    updateGeomagneticStormDial();
    if (SOLAR_WIND_BZ_DIAL_ENABLED) {
      updateSolarWindBzDial();
    }
  });

  return col;
}
