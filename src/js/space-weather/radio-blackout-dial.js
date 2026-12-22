// =============================================================================
// space-weather/radio-blackout-dial.js
// Radio blackout dial.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { RADIO_BLACKOUT_ARROW_MODE, RADIO_BLACKOUT_AUTO_REFRESH_MS, RADIO_BLACKOUT_CLASS_MANUAL, RADIO_BLACKOUT_CLICK_CYCLES_CLASSES, RADIO_BLACKOUT_COLOR_LEVEL_R0, RADIO_BLACKOUT_COLOR_LEVEL_R1, RADIO_BLACKOUT_COLOR_LEVEL_R2, RADIO_BLACKOUT_COLOR_LEVEL_R3, RADIO_BLACKOUT_COLOR_LEVEL_R4, RADIO_BLACKOUT_COLOR_LEVEL_R5, RADIO_BLACKOUT_COLOR_OVERRIDE, RADIO_BLACKOUT_IMPACT_LEVEL_R0_ARROW, RADIO_BLACKOUT_IMPACT_LEVEL_R0_TEXT, RADIO_BLACKOUT_IMPACT_LEVEL_R1_ARROW, RADIO_BLACKOUT_IMPACT_LEVEL_R1_TEXT, RADIO_BLACKOUT_IMPACT_LEVEL_R2_ARROW, RADIO_BLACKOUT_IMPACT_LEVEL_R2_TEXT, RADIO_BLACKOUT_IMPACT_LEVEL_R3_ARROW, RADIO_BLACKOUT_IMPACT_LEVEL_R3_TEXT, RADIO_BLACKOUT_IMPACT_LEVEL_R4_ARROW, RADIO_BLACKOUT_IMPACT_LEVEL_R4_TEXT, RADIO_BLACKOUT_IMPACT_LEVEL_R5_ARROW, RADIO_BLACKOUT_IMPACT_LEVEL_R5_TEXT, RADIO_BLACKOUT_LABEL_R0_LINE1, RADIO_BLACKOUT_LABEL_R0_LINE2, RADIO_BLACKOUT_LABEL_R1_LINE1, RADIO_BLACKOUT_LABEL_R1_LINE2, RADIO_BLACKOUT_LABEL_R2_LINE1, RADIO_BLACKOUT_LABEL_R2_LINE2, RADIO_BLACKOUT_LABEL_R3_LINE1, RADIO_BLACKOUT_LABEL_R3_LINE2, RADIO_BLACKOUT_LABEL_R4_LINE1, RADIO_BLACKOUT_LABEL_R4_LINE2, RADIO_BLACKOUT_LABEL_R5_LINE1, RADIO_BLACKOUT_LABEL_R5_LINE2, RADIO_BLACKOUT_MODE, RADIO_BLACKOUT_PEAK_DURATION_MANUAL, RADIO_BLACKOUT_PEAK_TIME_MANUAL, RADIO_BLACKOUT_SUBLABEL_COLOR, RADIO_BLACKOUT_SUBLABEL_ENABLED, RADIO_BLACKOUT_SUBLABEL_MODE, RADIO_BLACKOUT_SUBLABEL_TEXT_DESKTOP, RADIO_BLACKOUT_SUBLABEL_TEXT_MOBILE, RADIO_BLACKOUT_TWO_SIG_DIGITS, RADIO_BLACKOUT_UNIT, RADIO_BLACKOUT_VALUE_MANUAL, SOLAR_WIND_SPEED_AUTO_REFRESH_MS, SOLAR_WIND_SPEED_CLASS_MANUAL, SOLAR_WIND_SPEED_CLICK_CYCLES_CLASSES, SOLAR_WIND_SPEED_DIAL_ENABLED, SOLAR_WIND_SPEED_MODE, SOLAR_WIND_SPEED_PEAK_DURATION_MANUAL, SOLAR_WIND_SPEED_PEAK_TIME_MANUAL, SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL, SOLAR_WIND_SPEED_SUBLABEL_COLOR, SOLAR_WIND_SPEED_SUBLABEL_ENABLED, SOLAR_WIND_SPEED_SUBLABEL_MODE, SOLAR_WIND_SPEED_SUBLABEL_TEXT_DESKTOP, SOLAR_WIND_SPEED_SUBLABEL_TEXT_MOBILE, SOLAR_WIND_SPEED_UNIT_TEXT, SOLAR_WIND_SPEED_VALUE_MANUAL } from '../config/earth-world-clock-config.js';
import { formatImpactSublabelHtml, formatPeakDuration, formatTimeSincePeak, radioToNumericValue } from './solar-flare-dial.js';
import { fetchLiveSolarWindSpeedData, formatSolarWindSpeedDialValue, formatSolarWindSpeedValue, getSolarWindSpeedImpact, getSolarWindSpeedLabels, getSolarWindSpeedLevelColor, handleSolarWindSpeedDialClick, updateSolarWindSpeedDial } from './solar-wind-speed-dial.js';

/* --- Radio Blackout (R-Scale) Dial Component --- */
const RADIO_BLACKOUT_TEST_LEVELS = [
  { class: 'R0', value: 0.2 },
  { class: 'R1', value: 1.5 },
  { class: 'R2', value: 2.8 },
  { class: 'R3', value: 6.5 },
  { class: 'R4', value: 16.0 },
  { class: 'R5', value: 32.0 }
];
let currentRadioBlackoutTestIndex = 2; // Default R2 2.8 (matches mockup)
state.activeRadioBlackoutState = (RADIO_BLACKOUT_MODE === 'live') ? null : { class: RADIO_BLACKOUT_CLASS_MANUAL, value: RADIO_BLACKOUT_VALUE_MANUAL };
state.liveRadioBlackoutData = null;
let radioBlackoutLiveTimer = null;

function getRadioBlackoutImpact(rClass, trendDir) {
  const upper = String(rClass || 'R0').toUpperCase();
  let defaultArrow = 'down';
  let text = 'All Bands Clear';
  switch (upper) {
    case 'R0': defaultArrow = RADIO_BLACKOUT_IMPACT_LEVEL_R0_ARROW; text = RADIO_BLACKOUT_IMPACT_LEVEL_R0_TEXT; break;
    case 'R1': defaultArrow = RADIO_BLACKOUT_IMPACT_LEVEL_R1_ARROW; text = RADIO_BLACKOUT_IMPACT_LEVEL_R1_TEXT; break;
    case 'R2': defaultArrow = RADIO_BLACKOUT_IMPACT_LEVEL_R2_ARROW; text = RADIO_BLACKOUT_IMPACT_LEVEL_R2_TEXT; break;
    case 'R3': defaultArrow = RADIO_BLACKOUT_IMPACT_LEVEL_R3_ARROW; text = RADIO_BLACKOUT_IMPACT_LEVEL_R3_TEXT; break;
    case 'R4': defaultArrow = RADIO_BLACKOUT_IMPACT_LEVEL_R4_ARROW; text = RADIO_BLACKOUT_IMPACT_LEVEL_R4_TEXT; break;
    case 'R5': defaultArrow = RADIO_BLACKOUT_IMPACT_LEVEL_R5_ARROW; text = RADIO_BLACKOUT_IMPACT_LEVEL_R5_TEXT; break;
    default:   defaultArrow = 'down'; text = 'All Bands Clear'; break;
  }
  const arrow = (RADIO_BLACKOUT_ARROW_MODE === 'trend')
    ? (trendDir || state.currentRadioBlackoutTrend || defaultArrow)
    : defaultArrow;
  return { arrow, text };
}

function getRadioBlackoutLabels(rClass) {
  const upper = String(rClass || 'R0').toUpperCase();
  switch (upper) {
    case 'R0': return { line1: RADIO_BLACKOUT_LABEL_R0_LINE1, line2: RADIO_BLACKOUT_LABEL_R0_LINE2 };
    case 'R1': return { line1: RADIO_BLACKOUT_LABEL_R1_LINE1, line2: RADIO_BLACKOUT_LABEL_R1_LINE2 };
    case 'R2': return { line1: RADIO_BLACKOUT_LABEL_R2_LINE1, line2: RADIO_BLACKOUT_LABEL_R2_LINE2 };
    case 'R3': return { line1: RADIO_BLACKOUT_LABEL_R3_LINE1, line2: RADIO_BLACKOUT_LABEL_R3_LINE2 };
    case 'R4': return { line1: RADIO_BLACKOUT_LABEL_R4_LINE1, line2: RADIO_BLACKOUT_LABEL_R4_LINE2 };
    case 'R5': return { line1: RADIO_BLACKOUT_LABEL_R5_LINE1, line2: RADIO_BLACKOUT_LABEL_R5_LINE2 };
    default:   return { line1: 'RADIO', line2: 'BLACKOUT' };
  }
}

function getRadioBlackoutLevelColor(rClass) {
  if (RADIO_BLACKOUT_COLOR_OVERRIDE !== null && RADIO_BLACKOUT_COLOR_OVERRIDE !== undefined) {
    if (typeof RADIO_BLACKOUT_COLOR_OVERRIDE === 'number') {
      return tempToColor(RADIO_BLACKOUT_COLOR_OVERRIDE) || 'hsl(30, 100%, 50%)';
    }
    return RADIO_BLACKOUT_COLOR_OVERRIDE;
  }
  const upper = String(rClass || 'R0').toUpperCase();
  let setting;
  switch (upper) {
    case 'R0': setting = RADIO_BLACKOUT_COLOR_LEVEL_R0; break;
    case 'R1': setting = RADIO_BLACKOUT_COLOR_LEVEL_R1; break;
    case 'R2': setting = RADIO_BLACKOUT_COLOR_LEVEL_R2; break;
    case 'R3': setting = RADIO_BLACKOUT_COLOR_LEVEL_R3; break;
    case 'R4': setting = RADIO_BLACKOUT_COLOR_LEVEL_R4; break;
    case 'R5': setting = RADIO_BLACKOUT_COLOR_LEVEL_R5; break;
    default:   setting = RADIO_BLACKOUT_COLOR_LEVEL_R0; break;
  }
  if (typeof setting === 'number') {
    return tempToColor(setting) || 'hsl(30, 100%, 50%)';
  }
  return setting || 'hsl(30, 100%, 50%)';
}

function calculateRadioBlackoutFraction(rClass, rValue) {
  const cls = String(rClass || 'R0').toUpperCase();
  const val = parseFloat(rValue) || 0.0;

  // 6 scale ranges across 360 degrees [0.0 to 1.0]
  // R2 at 2.8db lands at ~0.40 (144 deg from 6 o'clock = 10:48 on clock face, matching mockup)
  const ranges = {
    R0: { min: 0.00, max: 0.16, valMin: 0.0, valMax: 1.0 },
    R1: { min: 0.16, max: 0.33, valMin: 1.0, valMax: 2.5 },
    R2: { min: 0.33, max: 0.50, valMin: 2.0, valMax: 4.0 },
    R3: { min: 0.50, max: 0.67, valMin: 4.0, valMax: 15.0 },
    R4: { min: 0.67, max: 0.84, valMin: 15.0, valMax: 25.0 },
    R5: { min: 0.84, max: 1.00, valMin: 25.0, valMax: 40.0 }
  };
  const range = ranges[cls] || ranges['R2'];
  const span = range.valMax - range.valMin;
  const normalized = span > 0 ? Math.max(0, Math.min(1.0, (val - range.valMin) / span)) : 0.5;
  return range.min + (normalized * (range.max - range.min));
}

export function formatRadioBlackoutValue(rValue) {
  if (typeof rValue !== 'number') {
    const parsed = parseFloat(rValue);
    if (isNaN(parsed)) return `${rValue}${RADIO_BLACKOUT_UNIT}`;
    rValue = parsed;
  }
  let formatted;
  if (RADIO_BLACKOUT_TWO_SIG_DIGITS) {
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
  return `${formatted}${RADIO_BLACKOUT_UNIT}`;
}

export function updateRadioBlackoutDial() {
  const dial = document.getElementById('radio-blackout-dial');
  if (!dial) return;

  let rClass = 'R2';
  let rValue = 2.8;

  if (state.activeRadioBlackoutState) {
    rClass = state.activeRadioBlackoutState.class;
    rValue = state.activeRadioBlackoutState.value;
  } else if (RADIO_BLACKOUT_MODE === 'live' && state.liveRadioBlackoutData) {
    rClass = state.liveRadioBlackoutData.class;
    rValue = state.liveRadioBlackoutData.value;
  } else {
    rClass = RADIO_BLACKOUT_CLASS_MANUAL;
    rValue = RADIO_BLACKOUT_VALUE_MANUAL;
  }

  const labels = getRadioBlackoutLabels(rClass);
  const color = getRadioBlackoutLevelColor(rClass);
  const fraction = calculateRadioBlackoutFraction(rClass, rValue);

  let dailyPeakFraction = fraction;
  let dailyPeakColor = color;
  let dailyPeakClass = rClass;
  let dailyPeakValue = rValue;
  let dailyPeakTime = (state.activeRadioBlackoutState && state.activeRadioBlackoutState.peakTime)
    || (state.liveRadioBlackoutData && state.liveRadioBlackoutData.peakTime)
    || RADIO_BLACKOUT_PEAK_TIME_MANUAL;
  let dailyPeakDuration = (state.activeRadioBlackoutState && state.activeRadioBlackoutState.peakDuration)
    || (state.liveRadioBlackoutData && state.liveRadioBlackoutData.peakDurationMins)
    || RADIO_BLACKOUT_PEAK_DURATION_MANUAL;
  const isLive = RADIO_BLACKOUT_MODE === 'live' && !state.activeRadioBlackoutState;

  if (isLive) {
    try {
      if (window.todaySkyRecord && window.todaySkyRecord.pk_r_cls) {
         dailyPeakClass = String(window.todaySkyRecord.pk_r_cls).trim(); // e.g. "R2"
         dailyPeakValue = window.todaySkyRecord.pk_r_val || 0.1; // e.g. 2.8
         dailyPeakColor = getRadioBlackoutLevelColor(dailyPeakClass);
         dailyPeakFraction = calculateRadioBlackoutFraction(dailyPeakClass, dailyPeakValue);
         if (window.todaySkyRecord.pk_r_time) {
           dailyPeakTime = window.todaySkyRecord.pk_r_time;
         }
         if (typeof window.todaySkyRecord.pk_r_dur_mins !== 'undefined') {
           dailyPeakDuration = window.todaySkyRecord.pk_r_dur_mins;
         }
         
         if (state.liveRadioBlackoutData && fraction > dailyPeakFraction) {
            dailyPeakFraction = fraction;
            dailyPeakColor = color;
            dailyPeakClass = rClass;
            dailyPeakValue = rValue;
            dailyPeakTime = state.liveRadioBlackoutData.peakTime || state.liveRadioBlackoutData.timeTag || dailyPeakTime;
            window.todaySkyRecord.pk_r_cls = rClass;
            window.todaySkyRecord.pk_r_val = rValue;
            if (dailyPeakTime) window.todaySkyRecord.pk_r_time = dailyPeakTime;
         }
      } else if (state.liveRadioBlackoutData) {
         if (!window.todaySkyRecord) window.todaySkyRecord = {};
         window.todaySkyRecord.pk_r_cls = rClass;
         window.todaySkyRecord.pk_r_val = rValue;
         if (state.liveRadioBlackoutData.peakTime || state.liveRadioBlackoutData.timeTag) {
           window.todaySkyRecord.pk_r_time = state.liveRadioBlackoutData.peakTime || state.liveRadioBlackoutData.timeTag;
           dailyPeakTime = window.todaySkyRecord.pk_r_time;
         }
      }
    } catch(e) {
      console.log("Failed to parse Radio Blackout Peak from Sky DB", e);
    }
  }

  // Circumference for r=46 is 2 * PI * 46 = 289.027
  const circumference = 289.027;
  const strokeOffset = circumference * (1 - fraction);
  
  // Circumference for peak track (r=51) is 2 * Math.PI * 51 = 320.442
  const peakCircumference = 320.442;
  const peakStrokeOffset = peakCircumference * (1 - dailyPeakFraction);

  const line1El = dial.querySelector('.radio-blackout-label-line1');
  const line2El = dial.querySelector('.radio-blackout-label-line2');
  const classEl = dial.querySelector('.radio-blackout-class');
  const valueEl = dial.querySelector('.radio-blackout-value');

  if (line1El && line1El.textContent !== labels.line1) line1El.textContent = labels.line1;
  if (line2El && line2El.textContent !== labels.line2) line2El.textContent = labels.line2;
  if (classEl && classEl.textContent !== rClass) classEl.textContent = rClass;
  const displayVal = formatRadioBlackoutValue(rValue);
  if (valueEl && valueEl.textContent !== displayVal) valueEl.textContent = displayVal;

  dial.style.setProperty('--radio-blackout-current-color', color);
  
  const newOffsetStr = strokeOffset.toFixed(2);
  
  if (!dial.hasOwnProperty('_targetOffset')) {
    dial._targetOffset = newOffsetStr;
    dial.style.setProperty('--radio-blackout-stroke-offset', newOffsetStr);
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
      dial.style.setProperty('--radio-blackout-stroke-offset', isHigher ? '0' : circumference.toFixed(2));
      dial._animTimeout = setTimeout(() => {
        dial.style.setProperty('--radio-blackout-stroke-offset', newOffsetStr);
        dial._animTimeout = null;
      }, 800);
    } else {
      dial.style.setProperty('--radio-blackout-stroke-offset', newOffsetStr);
    }
  }

  dial.style.setProperty('--radio-blackout-peak-color', dailyPeakColor);
  dial.style.setProperty('--radio-blackout-peak-stroke-offset', peakStrokeOffset.toFixed(2));
  
  const peakEl = dial.querySelector('.radio-blackout-peak-progress');
  const peakTrackEl = dial.querySelector('.radio-blackout-peak-track');
  if (peakEl) {
      peakEl.style.display = ''; 
      peakEl.style.opacity = '1.0'; 
  }
  if (peakTrackEl) {
      peakTrackEl.style.display = ''; 
  }

  if (RADIO_BLACKOUT_SUBLABEL_ENABLED) {
    const sublabelEl = document.getElementById('radio-blackout-sublabel');
    if (sublabelEl) {
      if (RADIO_BLACKOUT_SUBLABEL_MODE === 'dynamic') {
        const impact = getRadioBlackoutImpact(rClass, state.currentRadioBlackoutTrend);
        let baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
        if (RADIO_BLACKOUT_SUBLABEL_COLOR === 'auto') {
          baseHtml = `<span style="color: ${color};">${baseHtml}</span>`;
        }
        const peakValDisplay = formatRadioBlackoutValue(dailyPeakValue);
        const peakTimeDisplay = formatTimeSincePeak(dailyPeakTime, RADIO_BLACKOUT_PEAK_TIME_MANUAL);
        const peakDurationDisplay = formatPeakDuration(dailyPeakDuration, RADIO_BLACKOUT_PEAK_DURATION_MANUAL);
        sublabelEl.innerHTML = `<br>${baseHtml}<br><span style="display: inline-block; margin-top: var(--radio-blackout-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${dailyPeakColor};">PEAK ${dailyPeakClass}<br><span style="display:inline-block; margin-top: var(--radio-blackout-sublabel-peak-value-margin-top, 0vw);">${peakValDisplay}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--radio-blackout-sublabel-peak-time-margin-top, 0vw); font-family: var(--radio-blackout-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--radio-blackout-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--radio-blackout-sublabel-peak-duration-margin-top, 0vw); font-family: var(--radio-blackout-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--radio-blackout-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span></span>`;
      }
      if (RADIO_BLACKOUT_SUBLABEL_COLOR === 'auto') {
        sublabelEl.style.color = color;
      }
      sublabelEl.style.opacity = '1';
    }
  }

  if (typeof updateAlerts === 'function') updateAlerts(state.lastWeatherData || {});
}

function handleRadioBlackoutDialClick(e) {
  if (e) e.stopPropagation();
  const prevNumeric = state.activeRadioBlackoutState
    ? radioToNumericValue(state.activeRadioBlackoutState.class, state.activeRadioBlackoutState.value)
    : (state.liveRadioBlackoutData ? (state.liveRadioBlackoutData.value || radioToNumericValue(state.liveRadioBlackoutData.class, state.liveRadioBlackoutData.value)) : radioToNumericValue(RADIO_BLACKOUT_CLASS_MANUAL, RADIO_BLACKOUT_VALUE_MANUAL));

  if (RADIO_BLACKOUT_MODE === 'live') {
    if (!RADIO_BLACKOUT_CLICK_CYCLES_CLASSES) {
      fetchLiveRadioBlackoutData();
      return;
    }
    currentRadioBlackoutTestIndex = (currentRadioBlackoutTestIndex + 1) % (RADIO_BLACKOUT_TEST_LEVELS.length + 1);
    if (currentRadioBlackoutTestIndex === RADIO_BLACKOUT_TEST_LEVELS.length) {
      // Return to live feed
      state.activeRadioBlackoutState = null;
      if (state.liveRadioBlackoutData) {
        state.currentRadioBlackoutTrend = state.liveRadioBlackoutData.trend || 'down';
        updateRadioBlackoutDial();
      }
      fetchLiveRadioBlackoutData();
    } else {
      state.activeRadioBlackoutState = RADIO_BLACKOUT_TEST_LEVELS[currentRadioBlackoutTestIndex];
      const nextNumeric = radioToNumericValue(state.activeRadioBlackoutState.class, state.activeRadioBlackoutState.value);
      state.currentRadioBlackoutTrend = (nextNumeric >= prevNumeric) ? 'up' : 'down';
      updateRadioBlackoutDial();
    }
    return;
  }
  if (!RADIO_BLACKOUT_CLICK_CYCLES_CLASSES) return;
  currentRadioBlackoutTestIndex = (currentRadioBlackoutTestIndex + 1) % RADIO_BLACKOUT_TEST_LEVELS.length;
  state.activeRadioBlackoutState = RADIO_BLACKOUT_TEST_LEVELS[currentRadioBlackoutTestIndex];
  const nextNumeric = radioToNumericValue(state.activeRadioBlackoutState.class, state.activeRadioBlackoutState.value);
  state.currentRadioBlackoutTrend = (nextNumeric >= prevNumeric) ? 'up' : 'down';
  updateRadioBlackoutDial();
}

async function fetchLiveRadioBlackoutData() {
  if (RADIO_BLACKOUT_MODE !== 'live') return;
  try {
    const response = await fetch('https://services.swpc.noaa.gov/json/goes/primary/xrays-6-hour.json', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) return;
    const primaryReadings = data.filter(d => d.energy === '0.1-0.8nm' && typeof d.flux === 'number');
    const latest = primaryReadings[primaryReadings.length - 1];
    if (!latest) return;
    const flux = latest.flux;

    let cls = 'R0';
    let val = 0.2;

    if (flux < 1e-5) {
      cls = 'R0';
      val = Math.max(0.1, Math.min(0.9, (flux / 1e-5) * 0.8 + 0.1));
    } else if (flux < 5e-5) {
      cls = 'R1';
      val = 1.0 + ((flux - 1e-5) / 4e-5) * 1.5;
    } else if (flux < 1e-4) {
      cls = 'R2';
      val = 2.5 + ((flux - 5e-5) / 5e-5) * 2.5;
    } else if (flux < 1e-3) {
      cls = 'R3';
      val = 5.0 + ((flux - 1e-4) / 9e-4) * 10.0;
    } else if (flux < 2e-3) {
      cls = 'R4';
      val = 15.0 + ((flux - 1e-3) / 1e-3) * 10.0;
    } else {
      cls = 'R5';
      val = 25.0 + Math.min(15.0, ((flux - 2e-3) / 1e-3) * 10.0);
    }

    // Determine live trend by comparing latest reading against recent previous readings in the time-series
    let liveTrend = state.currentRadioBlackoutTrend || 'down';
    for (let i = primaryReadings.length - 2; i >= 0; i--) {
      const diff = flux - primaryReadings[i].flux;
      if (Math.abs(diff) > 1e-10) {
        liveTrend = diff > 0 ? 'up' : 'down';
        break;
      }
    }
    state.currentRadioBlackoutTrend = liveTrend;
    try {
      localStorage.setItem('weather_trend_radio_blackout', JSON.stringify({ flux, trend: liveTrend, time: Date.now() }));
    } catch (e) {}

    let peakReading = latest;
    for (let i = 0; i < primaryReadings.length; i++) {
      if (primaryReadings[i].flux >= peakReading.flux) {
        peakReading = primaryReadings[i];
      }
    }

    state.liveRadioBlackoutData = {
      class: cls,
      value: parseFloat(val.toFixed(1)),
      flux: flux,
      trend: liveTrend,
      timeTag: latest.time_tag || null,
      peakTime: peakReading.time_tag || latest.time_tag || null
    };
    updateRadioBlackoutDial();
  } catch (err) {
    console.warn('Unable to fetch live radio blackout data from NOAA SWPC:', err);
  }
}

export function buildRadioBlackoutColumn() {
  const isMobile = window.innerWidth <= 767;
  const col = document.createElement('div');
  col.className = 'world-clock-column celestial-clock-column celestial-clock-column-right radio-blackout-column';
  col.id = 'celestial-clock-right';

  const dial = document.createElement('div');
  dial.className = 'world-clock-dial celestial-clock-dial radio-blackout-dial';
  dial.id = 'radio-blackout-dial';
  const titleText = (RADIO_BLACKOUT_MODE === 'live') ? 'Live Radio Blackout Scale (NOAA SWPC R-Scale)' : 'Radio Blackout Scale (Click to test levels)';
  dial.setAttribute('title', titleText);

  const initialClass = (RADIO_BLACKOUT_MODE === 'live' && state.liveRadioBlackoutData)
    ? state.liveRadioBlackoutData.class
    : (state.activeRadioBlackoutState?.class || RADIO_BLACKOUT_CLASS_MANUAL);
  const initialVal = (RADIO_BLACKOUT_MODE === 'live' && state.liveRadioBlackoutData)
    ? state.liveRadioBlackoutData.value
    : (state.activeRadioBlackoutState?.value || RADIO_BLACKOUT_VALUE_MANUAL);
  const labels = getRadioBlackoutLabels(initialClass);
  const displayVal = formatRadioBlackoutValue(initialVal);

  dial.innerHTML = `
      <svg class="radio-blackout-svg clock-timer-svg" viewBox="-5 -5 110 110">
        <!-- Main Dial (Current) -->
        <circle class="radio-blackout-track countdown-track" cx="50" cy="50" r="46" fill="none" />
        <circle class="radio-blackout-progress countdown-progress" cx="50" cy="50" r="46" fill="none" />
        
        <!-- Peak Dial (Outer) -->
        <circle class="radio-blackout-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--clock-grid-stroke-width, 4);" />
        <circle class="radio-blackout-peak-progress countdown-progress" cx="50" cy="50" r="51" fill="none" style="stroke-dasharray: 320.442;" />
      </svg>
      <div class="radio-blackout-content">
        <div class="radio-blackout-label">
          <span class="radio-blackout-label-line1">${labels.line1}</span>
          <span class="radio-blackout-label-line2">${labels.line2}</span>
        </div>
        <div class="radio-blackout-class">${initialClass}</div>
        <div class="radio-blackout-value">${displayVal}</div>
      </div>
    `;

  if (RADIO_BLACKOUT_CLICK_CYCLES_CLASSES) {
    dial.addEventListener('click', handleRadioBlackoutDialClick);
  }

  col.appendChild(dial);

  if (RADIO_BLACKOUT_SUBLABEL_ENABLED) {
    const sublabel = document.createElement('div');
    sublabel.className = 'world-clock-label celestial-clock-label radio-blackout-sublabel';
    sublabel.id = 'radio-blackout-sublabel';
    const impact = getRadioBlackoutImpact(initialClass, state.currentRadioBlackoutTrend);
    let innerContent = '';
    if (RADIO_BLACKOUT_SUBLABEL_MODE === 'dynamic') {
      const baseHtml = formatImpactSublabelHtml(impact.arrow, impact.text);
      const peakValDisplay = formatRadioBlackoutValue(initialVal);
      const peakTimeDisplay = formatTimeSincePeak(RADIO_BLACKOUT_PEAK_TIME_MANUAL, RADIO_BLACKOUT_PEAK_TIME_MANUAL);
      const peakDurationDisplay = formatPeakDuration(RADIO_BLACKOUT_PEAK_DURATION_MANUAL, RADIO_BLACKOUT_PEAK_DURATION_MANUAL);
      const initialColor = getRadioBlackoutLevelColor(initialClass);
      innerContent = `<br>${baseHtml}<br><span style="font-family: 'euro-bold', sans-serif; color: ${initialColor};">PEAK ${initialClass}<br><span style="display:inline-block; margin-top: var(--radio-blackout-sublabel-peak-value-margin-top, 0vw);">${peakValDisplay}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--radio-blackout-sublabel-peak-time-margin-top, 0vw); font-family: var(--radio-blackout-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--radio-blackout-sublabel-peak-time-font-size, inherit);">${peakTimeDisplay}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--radio-blackout-sublabel-peak-duration-margin-top, 0vw); font-family: var(--radio-blackout-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--radio-blackout-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplay}</span></span>`;
    } else {
      innerContent = (isMobile ? RADIO_BLACKOUT_SUBLABEL_TEXT_MOBILE : RADIO_BLACKOUT_SUBLABEL_TEXT_DESKTOP);
    }
    sublabel.innerHTML = innerContent;
    if (RADIO_BLACKOUT_SUBLABEL_COLOR === 'auto') {
      sublabel.style.color = getRadioBlackoutLevelColor(initialClass);
    }
    col.appendChild(sublabel);
  }

  if (SOLAR_WIND_SPEED_DIAL_ENABLED) {
    const dialSpeed = document.createElement('div');
    dialSpeed.className = 'world-clock-dial celestial-clock-dial solar-wind-speed-dial';
    dialSpeed.id = 'solar-wind-speed-dial';
    const titleTextSpeed = (SOLAR_WIND_SPEED_MODE === 'live') ? 'Live Solar Wind Speed (NOAA DSCOVR/ACE)' : 'Solar Wind Speed (Click to test levels)';
    dialSpeed.setAttribute('title', titleTextSpeed);

    const initialClassSpeed = (SOLAR_WIND_SPEED_MODE === 'live' && state.liveSolarWindSpeedData)
      ? state.liveSolarWindSpeedData.class
      : (state.activeSolarWindSpeedState?.class || SOLAR_WIND_SPEED_CLASS_MANUAL);
    const initialValSpeed = (SOLAR_WIND_SPEED_MODE === 'live' && state.liveSolarWindSpeedData)
      ? state.liveSolarWindSpeedData.value
      : (state.activeSolarWindSpeedState?.value || SOLAR_WIND_SPEED_VALUE_MANUAL);
    const labelsSpeed = getSolarWindSpeedLabels(initialClassSpeed);
    const displayValSpeed = formatSolarWindSpeedDialValue(initialValSpeed);

    dialSpeed.innerHTML = `
        <svg class="solar-wind-speed-svg clock-timer-svg" viewBox="-5 -5 110 110">
          <!-- Main Dial (Current) -->
          <circle class="solar-wind-speed-track countdown-track" cx="50" cy="50" r="46" fill="none" />
          <circle class="solar-wind-speed-progress countdown-progress" cx="50" cy="50" r="46" fill="none" />
          
          <!-- Peak Dial (Outer) -->
          <circle class="solar-wind-speed-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--clock-grid-stroke-width, 4);" />
          <circle class="solar-wind-speed-peak-progress countdown-progress" cx="50" cy="50" r="51" fill="none" style="stroke-dasharray: 320.442;" />
        </svg>
        <div class="solar-wind-speed-content">
          <div class="solar-wind-speed-label">
            <span class="solar-wind-speed-label-line1">${labelsSpeed.line1}</span>
            <span class="solar-wind-speed-label-line2">${labelsSpeed.line2}</span>
          </div>
          <div class="solar-wind-speed-class">${initialClassSpeed}</div>
          <div class="solar-wind-speed-value">${displayValSpeed}</div>
          <div class="solar-wind-speed-unit">${SOLAR_WIND_SPEED_UNIT_TEXT}</div>
        </div>
      `;

    if (SOLAR_WIND_SPEED_CLICK_CYCLES_CLASSES) {
      dialSpeed.addEventListener('click', handleSolarWindSpeedDialClick);
    }

    col.appendChild(dialSpeed);

    if (SOLAR_WIND_SPEED_SUBLABEL_ENABLED) {
      const sublabelSpeed = document.createElement('div');
      sublabelSpeed.className = 'world-clock-label celestial-clock-label solar-wind-speed-sublabel';
      sublabelSpeed.id = 'solar-wind-speed-sublabel';
      const impactSpeed = getSolarWindSpeedImpact(initialClassSpeed, state.currentSolarWindSpeedTrend);
      let innerContentSpeed = '';
      if (SOLAR_WIND_SPEED_SUBLABEL_MODE === 'dynamic') {
        const baseHtmlSpeed = formatImpactSublabelHtml(impactSpeed.arrow, impactSpeed.text);
        const initialColorSpeed = getSolarWindSpeedLevelColor(initialClassSpeed);
        const formattedPeakVal = formatSolarWindSpeedValue(SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL);
        const peakTimeDisplaySpeed = formatTimeSincePeak(SOLAR_WIND_SPEED_PEAK_TIME_MANUAL, SOLAR_WIND_SPEED_PEAK_TIME_MANUAL);
        const peakDurationDisplaySpeed = formatPeakDuration(SOLAR_WIND_SPEED_PEAK_DURATION_MANUAL, SOLAR_WIND_SPEED_PEAK_DURATION_MANUAL);
        const line2TextSpeed = `PEAK ${initialClassSpeed}<br><span style="display:inline-block; margin-top: var(--solar-wind-speed-sublabel-peak-value-margin-top, 0vw);">${formattedPeakVal}</span><br><span class="peak-time-since" style="display:inline-block; margin-top: var(--solar-wind-speed-sublabel-peak-time-margin-top, 0vw); font-family: var(--solar-wind-speed-sublabel-peak-time-font-family, 'euro-light', sans-serif); font-size: var(--solar-wind-speed-sublabel-peak-time-font-size, inherit);">${peakTimeDisplaySpeed}</span><br><span class="peak-duration" style="display:inline-block; margin-top: var(--solar-wind-speed-sublabel-peak-duration-margin-top, 0vw); font-family: var(--solar-wind-speed-sublabel-peak-duration-font-family, 'euro-light', sans-serif); font-size: var(--solar-wind-speed-sublabel-peak-duration-font-size, inherit);">${peakDurationDisplaySpeed}</span>`;
        innerContentSpeed = `<br>${baseHtmlSpeed}<br><span style="display: inline-block; margin-top: var(--solar-wind-speed-sublabel-peak-margin-top, 0vw); font-family: 'euro-bold', sans-serif; color: ${initialColorSpeed};">${line2TextSpeed}</span>`;
      } else {
        innerContentSpeed = (isMobile ? SOLAR_WIND_SPEED_SUBLABEL_TEXT_MOBILE : SOLAR_WIND_SPEED_SUBLABEL_TEXT_DESKTOP);
      }
      sublabelSpeed.innerHTML = innerContentSpeed;
      if (SOLAR_WIND_SPEED_SUBLABEL_COLOR === 'auto') {
        sublabelSpeed.style.color = getSolarWindSpeedLevelColor(initialClassSpeed);
      }
      col.appendChild(sublabelSpeed);
    }
  }

  if (RADIO_BLACKOUT_MODE === 'live' && !radioBlackoutLiveTimer) {
    fetchLiveRadioBlackoutData();
    radioBlackoutLiveTimer = setInterval(fetchLiveRadioBlackoutData, RADIO_BLACKOUT_AUTO_REFRESH_MS);
  }

  if (SOLAR_WIND_SPEED_MODE === 'live' && !state.solarWindSpeedLiveTimer) {
    fetchLiveSolarWindSpeedData();
    state.solarWindSpeedLiveTimer = setInterval(fetchLiveSolarWindSpeedData, SOLAR_WIND_SPEED_AUTO_REFRESH_MS);
  }

  requestAnimationFrame(() => {
    updateRadioBlackoutDial();
    if (SOLAR_WIND_SPEED_DIAL_ENABLED) {
      updateSolarWindSpeedDial();
    }
  });

  return col;
}
