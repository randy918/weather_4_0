// =============================================================================
// space-weather/solar-flare-dial.js
// Solar flare dial.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { SOLAR_FLARE_2_DIAL_ENABLED, SOLAR_FLARE_ARROW_MODE, SOLAR_FLARE_AUTO_REFRESH_MS, SOLAR_FLARE_CLASS_MANUAL, SOLAR_FLARE_CLICK_CYCLES_CLASSES, SOLAR_FLARE_COLOR_LEVEL_A, SOLAR_FLARE_COLOR_LEVEL_B, SOLAR_FLARE_COLOR_LEVEL_C, SOLAR_FLARE_COLOR_LEVEL_M, SOLAR_FLARE_COLOR_LEVEL_X, SOLAR_FLARE_COLOR_OVERRIDE, SOLAR_FLARE_IMPACT_LEVEL_A_ARROW, SOLAR_FLARE_IMPACT_LEVEL_A_TEXT, SOLAR_FLARE_IMPACT_LEVEL_B_ARROW, SOLAR_FLARE_IMPACT_LEVEL_B_TEXT, SOLAR_FLARE_IMPACT_LEVEL_C_ARROW, SOLAR_FLARE_IMPACT_LEVEL_C_TEXT, SOLAR_FLARE_IMPACT_LEVEL_M_ARROW, SOLAR_FLARE_IMPACT_LEVEL_M_TEXT, SOLAR_FLARE_IMPACT_LEVEL_X_ARROW, SOLAR_FLARE_IMPACT_LEVEL_X_TEXT, SOLAR_FLARE_LABEL_A_LINE1, SOLAR_FLARE_LABEL_A_LINE2, SOLAR_FLARE_LABEL_B_LINE1, SOLAR_FLARE_LABEL_B_LINE2, SOLAR_FLARE_LABEL_C_LINE1, SOLAR_FLARE_LABEL_C_LINE2, SOLAR_FLARE_LABEL_M_LINE1, SOLAR_FLARE_LABEL_M_LINE2, SOLAR_FLARE_LABEL_X_LINE1, SOLAR_FLARE_LABEL_X_LINE2, SOLAR_FLARE_MODE, SOLAR_FLARE_PEAK_DURATION_MANUAL, SOLAR_FLARE_PEAK_TIME_MANUAL, SOLAR_FLARE_SUBLABEL_COLOR, SOLAR_FLARE_SUBLABEL_ENABLED, SOLAR_FLARE_SUBLABEL_MODE, SOLAR_FLARE_SUBLABEL_TEXT_DESKTOP, SOLAR_FLARE_SUBLABEL_TEXT_MOBILE, SOLAR_FLARE_VALUE_MANUAL, SOLAR_RADIATION_STORM_AUTO_REFRESH_MS, SOLAR_RADIATION_STORM_CLASS_MANUAL, SOLAR_RADIATION_STORM_CLICK_CYCLES_CLASSES, SOLAR_RADIATION_STORM_DIAL_ENABLED, SOLAR_RADIATION_STORM_MODE, SOLAR_RADIATION_STORM_PEAK_DURATION_MANUAL, SOLAR_RADIATION_STORM_PEAK_TIME_MANUAL, SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL, SOLAR_RADIATION_STORM_SUBLABEL_COLOR, SOLAR_RADIATION_STORM_SUBLABEL_ENABLED, SOLAR_RADIATION_STORM_SUBLABEL_MODE, SOLAR_RADIATION_STORM_SUBLABEL_TEXT_DESKTOP, SOLAR_RADIATION_STORM_SUBLABEL_TEXT_MOBILE, SOLAR_RADIATION_STORM_VALUE_MANUAL, SOLAR_WIND_PAIR_OVERLAP_BUFFER_DESKTOP, SOLAR_WIND_PAIR_OVERLAP_BUFFER_MOBILE, SOLAR_WIND_PAIR_OVERLAP_DETECTION_ENABLED_DESKTOP, SOLAR_WIND_PAIR_OVERLAP_DETECTION_ENABLED_MOBILE } from '../config/earth-world-clock-config.js';
import { currentSolarRadiationStormTrend, fetchLiveSolarRadiationStormData, formatSolarRadiationStormValue, getSolarRadiationStormImpact, getSolarRadiationStormLabels, getSolarRadiationStormLevelColor, handleSolarRadiationStormDialClick, updateSolarRadiationStormDial } from './solar-radiation-storm-dial.js';

/* --- Solar Flare Scale Dial Component --- */
const SOLAR_FLARE_TEST_LEVELS = [
  { class: 'A', value: 1.5 },
  { class: 'B', value: 3.2 },
  { class: 'C', value: 2.8 },
  { class: 'M', value: 4.5 },
  { class: 'X', value: 2.1 }
];
let currentSolarFlareTestIndex = 2; // Default C 2.8 (matches screenshot)
state.activeSolarFlareState = (SOLAR_FLARE_MODE === 'live') ? null : { class: SOLAR_FLARE_CLASS_MANUAL, value: SOLAR_FLARE_VALUE_MANUAL };
state.liveSolarFlareData = null;
let solarFlareLiveTimer = null;

function flareToNumericFlux(flareClass, flareValue) {
  const cls = String(flareClass || 'B').toUpperCase();
  const val = parseFloat(flareValue) || 1.0;
  const multipliers = { A: 1e-8, B: 1e-7, C: 1e-6, M: 1e-5, X: 1e-4 };
  return val * (multipliers[cls] || 1e-7);
}

export function radioToNumericValue(rClass, rValue) {
  const cls = String(rClass || 'R0').toUpperCase();
  const val = parseFloat(rValue) || 0.0;
  const base = { R0: 0, R1: 10, R2: 20, R3: 30, R4: 40, R5: 50, G0: 0, G1: 10, G2: 20, G3: 30, G4: 40, G5: 50 };
  return (base[cls] || 0) + val;
}

let currentSolarFlareTrend = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem('weather_trend_solar_flare'));
    if (saved && (saved.trend === 'up' || saved.trend === 'down')) return saved.trend;
  } catch (e) {}
  return 'down';
})();

state.currentRadioBlackoutTrend = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem('weather_trend_radio_blackout'));
    if (saved && (saved.trend === 'up' || saved.trend === 'down')) return saved.trend;
  } catch (e) {}
  return 'down';
})();

state.currentGeomagneticStormTrend = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem('weather_trend_geomagnetic_storm'));
    if (saved && (saved.trend === 'up' || saved.trend === 'down')) return saved.trend;
  } catch (e) {}
  return 'down';
})();

function parsePeakTimestampMs(raw) {
  if (!raw && raw !== 0) return NaN;
  if (typeof raw === 'number') {
    return raw > 1e11 ? raw : raw * 1000;
  }
  let str = String(raw).trim();
  if (!str) return NaN;
  // Normalize NOAA UTC strings like "2026-11-08 08:15:00.000" to ISO 8601 UTC "2026-11-08T08:15:00.000Z"
  if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(str)) {
    str = str.replace(/\s+/, 'T');
    if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(str)) {
      str += 'Z';
    }
  }
  return Date.parse(str);
}

function normalizeHourMinUnits(str) {
  let s = String(str || '')
    .replace(/(\d+)hrs?\b/gi, '$1h')
    .replace(/(?:\b0|[–-])h\s*/gi, '')
    .replace(/(?:\b0|[–-])m\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!/\d+[hm]\b/i.test(s)) {
    if (/\bago$/i.test(s)) return '1m ago';
    if (/^for\b/i.test(s)) return 'for 1m';
    return '1m';
  }
  return s;
}

function formatHoursMinutesParts(totalMinutes) {
  const minsTotal = Math.max(1, Math.round(totalMinutes));
  const hours = Math.floor(minsTotal / 60);
  const minutes = minsTotal % 60;
  if (hours >= 1) {
    return (minutes > 0) ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
}

export function formatTimeSincePeak(peakTimeInput, fallbackStr = '6h 45m ago') {
  if (typeof peakTimeInput === 'string') {
    const trimmed = peakTimeInput.trim();
    if (trimmed && (trimmed.includes('h') || (trimmed.includes('m') && !/^\d{4}-\d{2}-\d{2}/.test(trimmed)))) {
      const normalized = normalizeHourMinUnits(trimmed);
      return normalized.endsWith('ago') ? normalized : `${normalized} ago`;
    }
  }
  const peakMs = parsePeakTimestampMs(peakTimeInput);
  if (!isNaN(peakMs) && peakMs > 0) {
    const diffMs = Math.max(0, Date.now() - peakMs);
    const totalMinutes = Math.floor(diffMs / 60000);
    return `${formatHoursMinutesParts(totalMinutes)} ago`;
  }
  return normalizeHourMinUnits(fallbackStr);
}

export function formatPeakDuration(durInput, fallbackStr = 'for 1h 13m') {
  if (typeof durInput === 'number' && !isNaN(durInput)) {
    return `for ${formatHoursMinutesParts(durInput)}`;
  }
  if (typeof durInput === 'string') {
    const trimmed = durInput.trim();
    if (trimmed) {
      if (/^\d+(\.\d+)?$/.test(trimmed)) {
        return `for ${formatHoursMinutesParts(parseFloat(trimmed))}`;
      }
      const normalized = normalizeHourMinUnits(trimmed);
      return normalized.startsWith('for ') ? normalized : `for ${normalized}`;
    }
  }
  return normalizeHourMinUnits(fallbackStr);
}

export function formatImpactSublabelHtml(arrowDir, text, forceFirstWordBreak = false) {
  const iconClass = (arrowDir === 'down') ? 'fa-solid fa-arrow-down' : 'fa-solid fa-arrow-up';
  const rawStr = String(text || '');
  const cleanSingleLine = rawStr.replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim();
  const escapedRaw = cleanSingleLine.replace(/"/g, '&quot;');

  if (forceFirstWordBreak) {
    const words = cleanSingleLine.split(' ');
    if (words.length > 1) {
      const firstWord = words[0];
      const restWords = words.slice(1).join(' ');
      return `<span class="impact-arrow-text-line impact-arrow-text-wrapped" data-arrow-dir="${arrowDir}" data-raw-text="${escapedRaw}" style="display: inline-block; white-space: nowrap; line-height: var(--solar-wind-pair-wrapped-line-height, 1.05); font-family: 'medium', sans-serif;"><i class="${iconClass}" aria-hidden="true"></i> ${firstWord}<br>${restWords}</span>`;
    }
  }

  if (rawStr.includes('<br>')) {
    const parts = rawStr.split(/<br\s*\/?>/i);
    return `<span class="impact-arrow-text-line" data-arrow-dir="${arrowDir}" data-raw-text="${escapedRaw}" style="white-space: normal; font-family: 'medium', sans-serif;"><i class="${iconClass}" aria-hidden="true"></i> ${parts[0]}</span><br><span style="font-family: 'medium', sans-serif;">${parts.slice(1).join('<br>')}</span>`;
  }
  // Allow wrapping if needed by CSS
  return `<span class="impact-arrow-text-line" data-arrow-dir="${arrowDir}" data-raw-text="${escapedRaw}" style="white-space: normal; font-family: 'medium', sans-serif;"><i class="${iconClass}" aria-hidden="true"></i> ${rawStr}</span>`;
}

// Generic overlap sensor for any pair of adjacent gauge sublabels (e.g. Bz and W gauges).
// Measures the natural single-line width/bounds of both arrow-text-lines; if they overlap,
// inserts a soft return (<br>) after the first word on both lines.
function resolvePairedSublabelOverlap(leftSublabelId, rightSublabelId) {
  const leftSublabelEl = document.getElementById(leftSublabelId);
  const rightSublabelEl = document.getElementById(rightSublabelId);
  if (!leftSublabelEl || !rightSublabelEl) return;

  const leftLineEl = leftSublabelEl.querySelector('.impact-arrow-text-line');
  const rightLineEl = rightSublabelEl.querySelector('.impact-arrow-text-line');
  if (!leftLineEl || !rightLineEl) return;

  const leftArrow = leftLineEl.dataset.arrowDir || 'up';
  const leftRaw = leftLineEl.dataset.rawText || '';
  const rightArrow = rightLineEl.dataset.arrowDir || 'up';
  const rightRaw = rightLineEl.dataset.rawText || '';
  if (!leftRaw || !rightRaw) return;

  const isMobile = window.innerWidth <= 767;
  const enabled = isMobile
    ? SOLAR_WIND_PAIR_OVERLAP_DETECTION_ENABLED_MOBILE
    : SOLAR_WIND_PAIR_OVERLAP_DETECTION_ENABLED_DESKTOP;

  if (!enabled) {
    if (leftLineEl.classList.contains('impact-arrow-text-wrapped')) {
      leftLineEl.outerHTML = formatImpactSublabelHtml(leftArrow, leftRaw, false);
    }
    if (rightLineEl.classList.contains('impact-arrow-text-wrapped')) {
      rightLineEl.outerHTML = formatImpactSublabelHtml(rightArrow, rightRaw, false);
    }
    return;
  }

  // 1. Temporarily set both arrow-text-lines to single-line nowrap to sense natural overlap
  const leftIconClass = (leftArrow === 'down') ? 'fa-solid fa-arrow-down' : 'fa-solid fa-arrow-up';
  const rightIconClass = (rightArrow === 'down') ? 'fa-solid fa-arrow-down' : 'fa-solid fa-arrow-up';

  leftLineEl.classList.remove('impact-arrow-text-wrapped');
  leftLineEl.style.display = 'inline-block';
  leftLineEl.style.whiteSpace = 'nowrap';
  leftLineEl.style.removeProperty('line-height');
  leftLineEl.innerHTML = `<i class="${leftIconClass}" aria-hidden="true"></i> ${leftRaw}`;

  rightLineEl.classList.remove('impact-arrow-text-wrapped');
  rightLineEl.style.display = 'inline-block';
  rightLineEl.style.whiteSpace = 'nowrap';
  rightLineEl.style.removeProperty('line-height');
  rightLineEl.innerHTML = `<i class="${rightIconClass}" aria-hidden="true"></i> ${rightRaw}`;

  const leftRect = leftLineEl.getBoundingClientRect();
  const rightRect = rightLineEl.getBoundingClientRect();
  if (leftRect.width === 0 || rightRect.width === 0) {
    requestAnimationFrame(() => resolvePairedSublabelOverlap(leftSublabelId, rightSublabelId));
    return;
  }

  const leftSubRect = leftSublabelEl.getBoundingClientRect();
  const rightSubRect = rightSublabelEl.getBoundingClientRect();
  const leftCenterX = leftSubRect.left + leftSubRect.width / 2;
  const rightCenterX = rightSubRect.left + rightSubRect.width / 2;

  const leftRightEdge = Math.max(leftRect.right, leftCenterX + leftRect.width / 2);
  const rightLeftEdge = Math.min(rightRect.left, rightCenterX - rightRect.width / 2);

  const bufferVwStr = isMobile ? SOLAR_WIND_PAIR_OVERLAP_BUFFER_MOBILE : SOLAR_WIND_PAIR_OVERLAP_BUFFER_DESKTOP;
  const bufferVw = parseFloat(bufferVwStr) || 0;
  const bufferPx = (bufferVw * window.innerWidth) / 100;

  // 2. If the single-line labels overlap (or touch within buffer), add soft return after 1st word on both
  if (leftRightEdge + bufferPx >= rightLeftEdge) {
    leftLineEl.outerHTML = formatImpactSublabelHtml(leftArrow, leftRaw, true);
    rightLineEl.outerHTML = formatImpactSublabelHtml(rightArrow, rightRaw, true);
  }
}

export function resolveBzSpeedSublabelOverlap() {
  resolvePairedSublabelOverlap('solar-wind-bz-sublabel', 'solar-wind-speed-sublabel');
}

function getSolarFlareImpact(flareClass, trendDir) {
  const upper = String(flareClass || 'B').toUpperCase();
  let defaultArrow = 'down';
  let text = 'Nominal Activity';
  switch (upper) {
    case 'A': defaultArrow = SOLAR_FLARE_IMPACT_LEVEL_A_ARROW; text = SOLAR_FLARE_IMPACT_LEVEL_A_TEXT; break;
    case 'B': defaultArrow = SOLAR_FLARE_IMPACT_LEVEL_B_ARROW; text = SOLAR_FLARE_IMPACT_LEVEL_B_TEXT; break;
    case 'C': defaultArrow = SOLAR_FLARE_IMPACT_LEVEL_C_ARROW; text = SOLAR_FLARE_IMPACT_LEVEL_C_TEXT; break;
    case 'M': defaultArrow = SOLAR_FLARE_IMPACT_LEVEL_M_ARROW; text = SOLAR_FLARE_IMPACT_LEVEL_M_TEXT; break;
    case 'X': defaultArrow = SOLAR_FLARE_IMPACT_LEVEL_X_ARROW; text = SOLAR_FLARE_IMPACT_LEVEL_X_TEXT; break;
    default:  defaultArrow = 'down'; text = 'Nominal Activity'; break;
  }
  const arrow = (SOLAR_FLARE_ARROW_MODE === 'trend')
    ? (trendDir || currentSolarFlareTrend || defaultArrow)
    : defaultArrow;
  return { arrow, text };
}

function getSolarFlareLabels(flareClass) {
  const upper = String(flareClass || 'C').toUpperCase();
  switch (upper) {
    case 'A': return { line1: SOLAR_FLARE_LABEL_A_LINE1, line2: SOLAR_FLARE_LABEL_A_LINE2 };
    case 'B': return { line1: SOLAR_FLARE_LABEL_B_LINE1, line2: SOLAR_FLARE_LABEL_B_LINE2 };
    case 'C': return { line1: SOLAR_FLARE_LABEL_C_LINE1, line2: SOLAR_FLARE_LABEL_C_LINE2 };
    case 'M': return { line1: SOLAR_FLARE_LABEL_M_LINE1, line2: SOLAR_FLARE_LABEL_M_LINE2 };
    case 'X': return { line1: SOLAR_FLARE_LABEL_X_LINE1, line2: SOLAR_FLARE_LABEL_X_LINE2 };
    default:  return { line1: 'SOLAR', line2: 'FLARE' };
  }
}

function getSolarFlareLevelColor(flareClass) {
  if (SOLAR_FLARE_COLOR_OVERRIDE !== null && SOLAR_FLARE_COLOR_OVERRIDE !== undefined) {
    if (typeof SOLAR_FLARE_COLOR_OVERRIDE === 'number') {
      return tempToColor(SOLAR_FLARE_COLOR_OVERRIDE) || 'hsl(30, 100%, 50%)';
    }
    return SOLAR_FLARE_COLOR_OVERRIDE;
  }
  const upper = String(flareClass || 'C').toUpperCase();
  let setting;
  switch (upper) {
    case 'A': setting = SOLAR_FLARE_COLOR_LEVEL_A; break;
    case 'B': setting = SOLAR_FLARE_COLOR_LEVEL_B; break;
    case 'C': setting = SOLAR_FLARE_COLOR_LEVEL_C; break;
    case 'M': setting = SOLAR_FLARE_COLOR_LEVEL_M; break;
    case 'X': setting = SOLAR_FLARE_COLOR_LEVEL_X; break;
    default:  setting = SOLAR_FLARE_COLOR_LEVEL_C; break;
  }
  if (typeof setting === 'number') {
    return tempToColor(setting) || 'hsl(30, 100%, 50%)';
  }
  return setting || 'hsl(30, 100%, 50%)';
}

function calculateSolarFlareFraction(flareClass, flareValue) {
  const cls = String(flareClass || 'C').toUpperCase();
  const val = parseFloat(flareValue) || 1.0;

  // 5 Class buckets across 360 degrees (0.0 to 1.0)
  const ranges = {
    A: { min: 0.00, max: 0.20 },
    B: { min: 0.20, max: 0.40 },
    C: { min: 0.40, max: 0.60 },
    M: { min: 0.60, max: 0.80 },
    X: { min: 0.80, max: 1.00 }
  };
  const range = ranges[cls] || ranges['C'];
  
  // Use true logarithmic scale for intra-class values (1.0 to 10.0)
  // This perfectly aligns with the order-of-magnitude class buckets,
  // creating a continuous logarithmic dial across all classes.
  const normalized = Math.max(0, Math.min(1.0, Math.log10(Math.max(1.0, val))));
  return range.min + (normalized * (range.max - range.min));
}

export async function updateSolarFlareDial() {
  const dial = document.getElementById('solar-flare-dial');
  if (!dial) return;

  let flareClass = 'C';
  let flareValue = 2.8;

  if (state.activeSolarFlareState) {
    flareClass = state.activeSolarFlareState.class;
    flareValue = state.activeSolarFlareState.value;
  } else if (SOLAR_FLARE_MODE === 'live' && state.liveSolarFlareData) {
    flareClass = state.liveSolarFlareData.class;
    flareValue = state.liveSolarFlareData.value;
  } else {
    flareClass = SOLAR_FLARE_CLASS_MANUAL;
    flareValue = SOLAR_FLARE_VALUE_MANUAL;
  }

  const labels = getSolarFlareLabels(flareClass);
  const color = getSolarFlareLevelColor(flareClass);
  const fraction = calculateSolarFlareFraction(flareClass, flareValue);

  // Track the highest Solar Flare using the Sky Database instead of localStorage!
  let dailyPeakFraction = fraction;
  let dailyPeakColor = color;
  let dailyPeakClass = flareClass;
  let dailyPeakValue = flareValue;
  let dailyPeakTime = (state.activeSolarFlareState && state.activeSolarFlareState.peakTime)
    || (state.liveSolarFlareData && state.liveSolarFlareData.peakTime)
    || SOLAR_FLARE_PEAK_TIME_MANUAL;
  let dailyPeakDuration = (state.activeSolarFlareState && state.activeSolarFlareState.peakDuration)
    || (state.liveSolarFlareData && state.liveSolarFlareData.peakDurationMins)
    || SOLAR_FLARE_PEAK_DURATION_MANUAL;
  const isLive = SOLAR_FLARE_MODE === 'live' && !state.activeSolarFlareState;
  
  if (isLive) {
    try {
      // Find today's record dynamically from the global fetch!
      if (window.todaySkyRecord && window.todaySkyRecord.pk_flr_cls) {
         const peakStr = String(window.todaySkyRecord.pk_flr_cls).trim(); // e.g. "X1.0"
         dailyPeakClass = peakStr.charAt(0);     // "X"
         dailyPeakValue = parseFloat(peakStr.substring(1)) || 1.0; // 1.0
         dailyPeakColor = getSolarFlareLevelColor(dailyPeakClass);
         dailyPeakFraction = calculateSolarFlareFraction(dailyPeakClass, dailyPeakValue);
         if (window.todaySkyRecord.pk_flr_time) {
           dailyPeakTime = window.todaySkyRecord.pk_flr_time;
         }
         if (typeof window.todaySkyRecord.pk_flr_dur_mins !== 'undefined') {
           dailyPeakDuration = window.todaySkyRecord.pk_flr_dur_mins;
         }
         
         // Safety check: if live flare is somehow higher than DB peak, use live
         if (state.liveSolarFlareData && fraction > dailyPeakFraction) {
            dailyPeakFraction = fraction;
            dailyPeakColor = color;
            dailyPeakClass = flareClass;
            dailyPeakValue = flareValue;
            dailyPeakTime = state.liveSolarFlareData.peakTime || state.liveSolarFlareData.timeTag || dailyPeakTime;
            // Persist the local live peak in memory so the peak marker doesn't vanish if the value drops
            window.todaySkyRecord.pk_flr_cls = flareClass + ((typeof flareValue === 'number') ? flareValue.toFixed(1) : String(flareValue));
            if (dailyPeakTime) window.todaySkyRecord.pk_flr_time = dailyPeakTime;
         }
      } else if (state.liveSolarFlareData) {
         if (!window.todaySkyRecord) window.todaySkyRecord = {};
         window.todaySkyRecord.pk_flr_cls = flareClass + ((typeof flareValue === 'number') ? flareValue.toFixed(1) : String(flareValue));
         if (state.liveSolarFlareData.peakTime || state.liveSolarFlareData.timeTag) {
           window.todaySkyRecord.pk_flr_time = state.liveSolarFlareData.peakTime || state.liveSolarFlareData.timeTag;
           dailyPeakTime = window.todaySkyRecord.pk_flr_time;
         }
      }
    } catch(e) {
      console.log("Failed to parse Flare Peak from Sky DB", e);
    }
  }

  // Circumference for r=46 is 2 * PI * 46 = 289.027
  const circumference = 289.027;
  const strokeOffset = circumference * (1 - fraction);
  
  // Circumference for peak track (r=51) is 2 * Math.PI * 51 = 320.442
  const peakCircumference = 320.442;
  const peakStrokeOffset = peakCircumference * (1 - dailyPeakFraction);

  const line1El = dial.querySelector('.solar-flare-label-line1');
  const line2El = dial.querySelector('.solar-flare-label-line2');
  const classEl = dial.querySelector('.solar-flare-class');
  const valueEl = dial.querySelector('.solar-flare-value');


  if (line1El && line1El.textContent !== labels.line1) line1El.textContent = labels.line1;
  if (line2El && line2El.textContent !== labels.line2) line2El.textContent = labels.line2;
  if (classEl && classEl.textContent !== flareClass) classEl.textContent = flareClass;
  const displayVal = (typeof flareValue === 'number') ? flareValue.toFixed(1) : String(flareValue);
  if (valueEl && valueEl.textContent !== displayVal) valueEl.textContent = displayVal;

  dial.style.setProperty('--solar-flare-current-color', color);
  
  // Apply peak styles to the new outer track
  dial.style.setProperty('--solar-flare-peak-color', dailyPeakColor);
  dial.style.setProperty('--solar-flare-peak-stroke-offset', peakStrokeOffset.toFixed(2));
  
  const peakEl = dial.querySelector('.solar-flare-peak-progress');
  const peakTrackEl = dial.querySelector('.solar-flare-peak-track');
  if (peakEl) {
      peakEl.style.display = ''; // Always visible since it's on its own track now
      peakEl.style.opacity = '1.0'; // Full opacity looks better on its own track
  }
  if (peakTrackEl) {
      peakTrackEl.style.display = ''; 
  }

  const newOffsetStr = strokeOffset.toFixed(2);
  
  if (!dial.hasOwnProperty('_targetOffset')) {
    dial._targetOffset = newOffsetStr;
    dial.style.setProperty('--solar-flare-stroke-offset', newOffsetStr);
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
      dial.style.setProperty('--solar-flare-stroke-offset', isHigher ? '0' : circumference.toFixed(2));
      dial._animTimeout = setTimeout(() => {
        dial.style.setProperty('--solar-flare-stroke-offset', newOffsetStr);
        dial._animTimeout = null;
      }, 800);
    } else {
      dial.style.setProperty('--solar-flare-stroke-offset', newOffsetStr);
    }
  }

  if (SOLAR_FLARE_SUBLABEL_ENABLED) {
    const sublabelEl = document.getElementById('solar-flare-sublabel');
    if (sublabelEl) {
      if (SOLAR_FLARE_SUBLABEL_MODE === 'dynamic') {
        const impact = getSolarFlareImpact(flareClass, currentSolarFlareTrend);
        let baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
        if (SOLAR_FLARE_SUBLABEL_COLOR === 'auto') {
          baseHtml = `<span style="color: ${color};">${baseHtml}</span>`;
        }
        const peakValDisplay = (typeof dailyPeakValue === 'number' || !isNaN(parseFloat(dailyPeakValue))) ? parseFloat(dailyPeakValue).toFixed(1) : String(dailyPeakValue);
        const peakTimeDisplay = formatTimeSincePeak(dailyPeakTime, SOLAR_FLARE_PEAK_TIME_MANUAL);
        const peakDurationDisplay = formatPeakDuration(dailyPeakDuration, SOLAR_FLARE_PEAK_DURATION_MANUAL);
        const isMobile = window.innerWidth <= 767;
        const line2Text = `PEAK ${dailyPeakClass}<br><span style="display:inline-block; margin-top: var(--solar-flare-sublabel-peak-value-margin-top, 0vw);">${peakValDisplay}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--solar-flare-sublabel-peak-time-margin-top, 0vw); font-family: var(--solar-flare-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--solar-flare-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--solar-flare-sublabel-peak-duration-margin-top, 0vw); font-family: var(--solar-flare-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--solar-flare-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span>`;
        sublabelEl.innerHTML = `<br>${baseHtml}<br><span style="display: inline-block; margin-top: var(--solar-flare-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${dailyPeakColor};">${line2Text}</span>`;
      }
      if (SOLAR_FLARE_SUBLABEL_COLOR === 'auto') {
        sublabelEl.style.color = color;
      }
      sublabelEl.style.opacity = '1';
    }
  }

  if (typeof updateAlerts === 'function') updateAlerts(state.lastWeatherData || {});
}

function handleSolarFlareDialClick(e) {
  if (e) e.stopPropagation();
  const prevNumeric = state.activeSolarFlareState 
    ? flareToNumericFlux(state.activeSolarFlareState.class, state.activeSolarFlareState.value)
    : (state.liveSolarFlareData ? (state.liveSolarFlareData.flux || flareToNumericFlux(state.liveSolarFlareData.class, state.liveSolarFlareData.value)) : flareToNumericFlux(SOLAR_FLARE_CLASS_MANUAL, SOLAR_FLARE_VALUE_MANUAL));

  if (SOLAR_FLARE_MODE === 'live') {
    if (!SOLAR_FLARE_CLICK_CYCLES_CLASSES) {
      fetchLiveSolarFlareData();
      return;
    }
    currentSolarFlareTestIndex = (currentSolarFlareTestIndex + 1) % (SOLAR_FLARE_TEST_LEVELS.length + 1);
    if (currentSolarFlareTestIndex === SOLAR_FLARE_TEST_LEVELS.length) {
      // Return to live feed
      state.activeSolarFlareState = null;
      if (state.liveSolarFlareData) {
        currentSolarFlareTrend = state.liveSolarFlareData.trend || 'down';
        updateSolarFlareDial();
      }
      fetchLiveSolarFlareData();
    } else {
      state.activeSolarFlareState = SOLAR_FLARE_TEST_LEVELS[currentSolarFlareTestIndex];
      const nextNumeric = flareToNumericFlux(state.activeSolarFlareState.class, state.activeSolarFlareState.value);
      currentSolarFlareTrend = (nextNumeric >= prevNumeric) ? 'up' : 'down';
      updateSolarFlareDial();
    }
    return;
  }
  if (!SOLAR_FLARE_CLICK_CYCLES_CLASSES) return;
  currentSolarFlareTestIndex = (currentSolarFlareTestIndex + 1) % SOLAR_FLARE_TEST_LEVELS.length;
  state.activeSolarFlareState = SOLAR_FLARE_TEST_LEVELS[currentSolarFlareTestIndex];
  const nextNumeric = flareToNumericFlux(state.activeSolarFlareState.class, state.activeSolarFlareState.value);
  currentSolarFlareTrend = (nextNumeric >= prevNumeric) ? 'up' : 'down';
  updateSolarFlareDial();
}

async function fetchLiveSolarFlareData() {
  if (SOLAR_FLARE_MODE !== 'live') return;
  try {
    const response = await fetch('https://services.swpc.noaa.gov/json/goes/primary/xrays-6-hour.json', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) return;
    const primaryReadings = data.filter(d => d.energy === '0.1-0.8nm' && typeof d.flux === 'number');
    const latest = primaryReadings[primaryReadings.length - 1];
    if (!latest) return;
    const flux = latest.flux;
    let cls = 'A';
    let val = 1.0;
    if (flux < 1e-7) {
      cls = 'A';
      val = flux / 1e-8;
    } else if (flux < 1e-6) {
      cls = 'B';
      val = flux / 1e-7;
    } else if (flux < 1e-5) {
      cls = 'C';
      val = flux / 1e-6;
    } else if (flux < 1e-4) {
      cls = 'M';
      val = flux / 1e-5;
    } else {
      cls = 'X';
      val = flux / 1e-4;
    }

    // Determine live trend by comparing latest reading against recent previous readings in the time-series
    let liveTrend = currentSolarFlareTrend || 'down';
    for (let i = primaryReadings.length - 2; i >= 0; i--) {
      const diff = flux - primaryReadings[i].flux;
      if (Math.abs(diff) > 1e-10) {
        liveTrend = diff > 0 ? 'up' : 'down';
        break;
      }
    }
    currentSolarFlareTrend = liveTrend;
    try {
      localStorage.setItem('weather_trend_solar_flare', JSON.stringify({ flux, trend: liveTrend, time: Date.now() }));
    } catch (e) {}

    let peakReading = latest;
    for (let i = 0; i < primaryReadings.length; i++) {
      if (primaryReadings[i].flux >= peakReading.flux) {
        peakReading = primaryReadings[i];
      }
    }

    state.liveSolarFlareData = {
      class: cls,
      value: parseFloat(val.toFixed(1)),
      flux: flux,
      trend: liveTrend,
      timeTag: latest.time_tag || null,
      peakTime: peakReading.time_tag || latest.time_tag || null
    };
    updateSolarFlareDial();
  } catch (err) {
    console.warn('Unable to fetch live solar flare data from NOAA SWPC:', err);
  }
}

export function buildSolarFlareColumn() {
  const isMobile = window.innerWidth <= 767;
  const col = document.createElement('div');
  col.className = 'world-clock-column celestial-clock-column celestial-clock-column-left solar-flare-column';
  col.id = 'celestial-clock-left';

  const dial = document.createElement('div');
  dial.className = 'world-clock-dial celestial-clock-dial solar-flare-dial';
  dial.id = 'solar-flare-dial';
  const titleText = (SOLAR_FLARE_MODE === 'live') ? 'Live Solar Flare (NOAA SWPC GOES satellite)' : 'Solar Flare Scale (Click to test levels)';
  dial.setAttribute('title', titleText);

  const initialClass = (SOLAR_FLARE_MODE === 'live' && state.liveSolarFlareData)
    ? state.liveSolarFlareData.class
    : (state.activeSolarFlareState?.class || SOLAR_FLARE_CLASS_MANUAL);
  const initialVal = (SOLAR_FLARE_MODE === 'live' && state.liveSolarFlareData)
    ? state.liveSolarFlareData.value
    : (state.activeSolarFlareState?.value || SOLAR_FLARE_VALUE_MANUAL);

  const displayVal = (typeof initialVal === 'number') ? initialVal.toFixed(1) : String(initialVal);
  
  const labels = getSolarFlareLabels(initialClass);

  dial.innerHTML = `
      <svg class="solar-flare-svg clock-timer-svg" viewBox="-5 -5 110 110">
        <!-- Main Dial (Current) -->
        <circle class="solar-flare-track countdown-track" cx="50" cy="50" r="46" fill="none" />
        <circle class="solar-flare-progress countdown-progress" cx="50" cy="50" r="46" fill="none" />
        
        <!-- Peak Dial (Outer) -->
        <circle class="solar-flare-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--clock-grid-stroke-width, 4);" />
        <circle class="solar-flare-peak-progress countdown-progress" cx="50" cy="50" r="51" fill="none" style="stroke-dasharray: 320.442;" />
      </svg>
      <div class="solar-flare-content">
        <div class="solar-flare-label">
          <span class="solar-flare-label-line1">${labels.line1}</span>
          <span class="solar-flare-label-line2">${labels.line2}</span>
        </div>
        <div class="solar-flare-class">${initialClass}</div>
        <div class="solar-flare-value">${displayVal}</div>
      </div>
    `;

  if (SOLAR_FLARE_CLICK_CYCLES_CLASSES) {
    dial.addEventListener('click', handleSolarFlareDialClick);
  }

  col.appendChild(dial);

  if (SOLAR_FLARE_SUBLABEL_ENABLED) {
    const sublabel = document.createElement('div');
    sublabel.className = 'world-clock-label celestial-clock-label solar-flare-sublabel';
    sublabel.id = 'solar-flare-sublabel';
    const impact = getSolarFlareImpact(initialClass, currentSolarFlareTrend);
    let innerContent = '';
    if (SOLAR_FLARE_SUBLABEL_MODE === 'dynamic') {
      const baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
      // Using initial values as peak if none exists yet, will be updated immediately in requestAnimationFrame
      const peakValDisplay = (typeof initialVal === 'number' || !isNaN(parseFloat(initialVal))) ? parseFloat(initialVal).toFixed(1) : String(initialVal);
      const peakTimeDisplay = formatTimeSincePeak(SOLAR_FLARE_PEAK_TIME_MANUAL, SOLAR_FLARE_PEAK_TIME_MANUAL);
      const peakDurationDisplay = formatPeakDuration(SOLAR_FLARE_PEAK_DURATION_MANUAL, SOLAR_FLARE_PEAK_DURATION_MANUAL);
      const initialColor = getSolarFlareLevelColor(initialClass);
      innerContent = `<br>${baseHtml}<br><span style="font-family: 'euro-bold', sans-serif; color: ${initialColor};">PEAK ${initialClass}<br><span style="display:inline-block; margin-top: var(--solar-flare-sublabel-peak-value-margin-top, 0vw);">${peakValDisplay}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--solar-flare-sublabel-peak-time-margin-top, 0vw); font-family: var(--solar-flare-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--solar-flare-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--solar-flare-sublabel-peak-duration-margin-top, 0vw); font-family: var(--solar-flare-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--solar-flare-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span></span>`;
    } else {
      innerContent = (isMobile ? SOLAR_FLARE_SUBLABEL_TEXT_MOBILE : SOLAR_FLARE_SUBLABEL_TEXT_DESKTOP);
    }
    sublabel.innerHTML = innerContent;
    if (SOLAR_FLARE_SUBLABEL_COLOR === 'auto') {
      sublabel.style.color = getSolarFlareLevelColor(initialClass);
    }
    col.appendChild(sublabel);
  }

  if (SOLAR_RADIATION_STORM_DIAL_ENABLED || SOLAR_FLARE_2_DIAL_ENABLED) {
    const dial2 = document.createElement('div');
    dial2.className = 'world-clock-dial celestial-clock-dial solar-radiation-storm-dial solar-flare-2-dial';
    dial2.id = 'solar-radiation-storm-dial';
    const titleText2 = (SOLAR_RADIATION_STORM_MODE === 'live') ? 'Live Solar Radiation Storm (NOAA SWPC GOES >=10 MeV Protons)' : 'Solar Radiation Storm Scale (Click to test levels)';
    dial2.setAttribute('title', titleText2);

    const initialClass2 = (SOLAR_RADIATION_STORM_MODE === 'live' && state.liveSolarRadiationStormData)
      ? state.liveSolarRadiationStormData.class
      : (state.activeSolarRadiationStormState?.class || SOLAR_RADIATION_STORM_CLASS_MANUAL);
    const initialVal2 = (SOLAR_RADIATION_STORM_MODE === 'live' && state.liveSolarRadiationStormData)
      ? state.liveSolarRadiationStormData.value
      : (state.activeSolarRadiationStormState?.value || SOLAR_RADIATION_STORM_VALUE_MANUAL);

    const labels2 = getSolarRadiationStormLabels(initialClass2);
    const displayVal2 = formatSolarRadiationStormValue(initialVal2);

    dial2.innerHTML = `
        <svg class="solar-radiation-storm-svg solar-flare-2-svg clock-timer-svg" viewBox="-5 -5 110 110">
          <!-- Main Dial (Current) -->
          <circle class="solar-radiation-storm-track solar-flare-2-track countdown-track" cx="50" cy="50" r="46" fill="none" />
          <circle class="solar-radiation-storm-progress solar-flare-2-progress countdown-progress" cx="50" cy="50" r="46" fill="none" />
          
          <!-- Peak Dial (Outer) -->
          <circle class="solar-radiation-storm-peak-track solar-flare-2-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--solar-radiation-storm-peak-track-stroke-width, 4);" />
          <circle class="solar-radiation-storm-peak-progress solar-flare-2-peak-progress countdown-progress" cx="50" cy="50" r="51" fill="none" style="stroke-dasharray: 320.442;" />
        </svg>
        <div class="solar-radiation-storm-content solar-flare-2-content">
          <div class="solar-radiation-storm-label solar-flare-2-label">
            <span class="solar-radiation-storm-label-line1 solar-flare-2-label-line1">${labels2.line1}</span>
            <span class="solar-radiation-storm-label-line2 solar-flare-2-label-line2">${labels2.line2}</span>
          </div>
          <div class="solar-radiation-storm-class solar-flare-2-class">${initialClass2}</div>
          <div class="solar-radiation-storm-value solar-flare-2-value">${displayVal2}</div>
        </div>
      `;

    if (SOLAR_RADIATION_STORM_CLICK_CYCLES_CLASSES) {
      dial2.addEventListener('click', handleSolarRadiationStormDialClick);
    }

    col.appendChild(dial2);

    if (SOLAR_RADIATION_STORM_SUBLABEL_ENABLED) {
      const sublabel2 = document.createElement('div');
      sublabel2.className = 'world-clock-label celestial-clock-label solar-radiation-storm-sublabel solar-flare-2-sublabel';
      sublabel2.id = 'solar-radiation-storm-sublabel';
      const impact2 = getSolarRadiationStormImpact(initialClass2, currentSolarRadiationStormTrend);
      let innerContent2 = '';
      if (SOLAR_RADIATION_STORM_SUBLABEL_MODE === 'dynamic') {
        const baseHtml2 = formatImpactSublabelHtml(impact2.arrow, impact2.text);
        const initialColor2 = getSolarRadiationStormLevelColor(initialClass2);
        const formattedPeakVal = formatSolarRadiationStormValue(SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL);
        const peakTimeDisplay2 = formatTimeSincePeak(SOLAR_RADIATION_STORM_PEAK_TIME_MANUAL, SOLAR_RADIATION_STORM_PEAK_TIME_MANUAL);
        const peakDurationDisplay2 = formatPeakDuration(SOLAR_RADIATION_STORM_PEAK_DURATION_MANUAL, SOLAR_RADIATION_STORM_PEAK_DURATION_MANUAL);
        const line2Text2 = `PEAK ${initialClass2}<br><span style="display:inline-block; margin-top: var(--solar-radiation-storm-sublabel-peak-value-margin-top, 0vw);">${formattedPeakVal}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--solar-radiation-storm-sublabel-peak-time-margin-top, 0vw); font-family: var(--solar-radiation-storm-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--solar-radiation-storm-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay2}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--solar-radiation-storm-sublabel-peak-duration-margin-top, 0vw); font-family: var(--solar-radiation-storm-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--solar-radiation-storm-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay2}</span>`;
        innerContent2 = `<br>${baseHtml2}<br><span style="display: inline-block; margin-top: var(--solar-radiation-storm-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${initialColor2};">${line2Text2}</span>`;
      } else {
        innerContent2 = (isMobile ? SOLAR_RADIATION_STORM_SUBLABEL_TEXT_MOBILE : SOLAR_RADIATION_STORM_SUBLABEL_TEXT_DESKTOP);
      }
      sublabel2.innerHTML = innerContent2;
      if (SOLAR_RADIATION_STORM_SUBLABEL_COLOR === 'auto') {
        sublabel2.style.color = getSolarRadiationStormLevelColor(initialClass2);
      }
      col.appendChild(sublabel2);
    }
  }

  if (SOLAR_FLARE_MODE === 'live' && !solarFlareLiveTimer) {
    fetchLiveSolarFlareData();
    solarFlareLiveTimer = setInterval(fetchLiveSolarFlareData, SOLAR_FLARE_AUTO_REFRESH_MS);
  }

  if (SOLAR_RADIATION_STORM_MODE === 'live' && !state.solarRadiationStormLiveTimer) {
    fetchLiveSolarRadiationStormData();
    state.solarRadiationStormLiveTimer = setInterval(fetchLiveSolarRadiationStormData, SOLAR_RADIATION_STORM_AUTO_REFRESH_MS);
  }

  requestAnimationFrame(() => {
    updateSolarFlareDial();
    if (SOLAR_RADIATION_STORM_DIAL_ENABLED || SOLAR_FLARE_2_DIAL_ENABLED) {
      updateSolarRadiationStormDial();
    }
  });

  return col;
}
