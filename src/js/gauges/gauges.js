// =============================================================================
// gauges/gauges.js
// Wind, barometric and second gauges plus trend helpers.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { BAROMETER_FUTURE_DOT_SIZE, BAROMETER_FUTURE_HOURS, WIND_FUTURE_DOT_SIZE, WIND_FUTURE_HOURS } from '../rain/rain-config.js';
import { CLOCK_GRID_INNER_LABEL_FONT_FAMILY, CLOCK_GRID_INNER_LABEL_Y_OFFSET } from '../config/clock-grid-config.js';
import { BAROMETER_DIAL_AVG, BAROMETER_DIAL_MAX, BAROMETER_DIAL_MIN, BAROMETRIC_TREND_FONT_SIZE, BAROMETRIC_TREND_TOP_POS, WIND_TREND_OFFSET_Y, animateGauge, calcAboveBelowAverageProgress } from './gauge-helpers.js';
import { WIND_SPEED_HIGH_THRESHOLD_MPH } from '../config/wind-config.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateOdometer } from '../current-conditions/odometer.js';
import { deriveDarkerPairFromHsl, midpointHslColor, parseHslString } from '../ui/color-utils.js';
import { triggerWindSpeedSpinAnimation } from '../clocks/clock-hands.js';

// Helper function to persist trend directions (wind, barometer, dewpoint, temp)
// Keeps the last direction ('up' or 'down') until an opposite value change occurs.
// After 1 hour of identical values, the wedge automatically turns off (returns null).
export function getPersistentTrendDirection(key, currentValue, expiryMs = 60 * 60 * 1000) {
  if (typeof currentValue !== 'number' || isNaN(currentValue)) return null;

  const now = Date.now();
  let state = null;

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      state = JSON.parse(raw);
    }
  } catch (e) {
    state = null;
  }

  if (!state || typeof state.lastValue !== 'number') {
    state = {
      lastValue: currentValue,
      direction: null,
      lastChangedTs: now
    };
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (e) {}
    return null;
  }

  let direction = state.direction || null;
  let lastChangedTs = typeof state.lastChangedTs === 'number' ? state.lastChangedTs : now;

  if (currentValue > state.lastValue) {
    direction = 'up';
    lastChangedTs = now;
    state.lastValue = currentValue;
  } else if (currentValue < state.lastValue) {
    direction = 'down';
    lastChangedTs = now;
    state.lastValue = currentValue;
  } else {
    // Value has not changed. Turn off after 1 hour of same value
    if (now - lastChangedTs >= expiryMs) {
      direction = null;
    }
  }

  const updatedState = {
    lastValue: state.lastValue,
    direction: direction,
    lastChangedTs: lastChangedTs
  };

  try {
    localStorage.setItem(key, JSON.stringify(updatedState));
  } catch (e) {}

  return direction;
}

// Helper function to maintain a rolling timestamped history in localStorage
// and retrieve the recorded observation from up to 30 minutes ago (~30 min lookback)
function getHistoricalComparisonValue(key, currentValue, maxAgeMs = 30 * 60 * 1000) {
  if (typeof currentValue !== 'number' || isNaN(currentValue)) return currentValue;
  const now = Date.now();
  let history = [];
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      history = JSON.parse(raw);
      if (!Array.isArray(history)) history = [];
    }
  } catch (e) {
    history = [];
  }

  // Keep samples up to maxAgeMs (30 mins) + 5 min buffer
  const maxStorageAgeMs = maxAgeMs + 5 * 60 * 1000;
  history = history.filter(item => item && typeof item.ts === 'number' && typeof item.val === 'number' && (now - item.ts) <= maxStorageAgeMs);

  // Record current sample if empty or if last sample is at least 30s old
  const lastSample = history[history.length - 1];
  if (!lastSample || (now - lastSample.ts) >= 30 * 1000) {
    history.push({ ts: now, val: currentValue });
    try {
      localStorage.setItem(key, JSON.stringify(history));
    } catch (e) { /* noop */ }
  }

  // If we only have 1 sample in history, return current value (diff = 0)
  if (history.length <= 1) {
    return currentValue;
  }

  // Find the sample closest to targetTs (now - 30 minutes).
  // Exclude samples recorded less than 1 minute ago to ensure true lookback.
  const targetTs = now - maxAgeMs;
  let bestSample = null;
  let minDiff = Infinity;

  for (const sample of history) {
    const age = now - sample.ts;
    if (age < 60 * 1000 && history.length > 1) continue;

    const diff = Math.abs(sample.ts - targetTs);
    if (diff < minDiff) {
      minDiff = diff;
      bestSample = sample;
    }
  }

  return (bestSample && typeof bestSample.val === 'number') ? bestSample.val : currentValue;
}

// Update the wind gauge with wind speed and gust data
export function updateWindGauge(data) {
  const windSpeed = data?.current?.wind_speed || 0;
  const rawWindGust = data?.current?.wind_gust || windSpeed;
  const windGust = (rawWindGust - windSpeed >= 5) ? rawWindGust : windSpeed;
  
  if (state.lastWindSpeed !== null && windSpeed !== state.lastWindSpeed) {
    triggerWindSpeedSpinAnimation();
  }
  state.lastWindSpeed = windSpeed;
  
  const currentTemp = data?.current?.temp || null;
  
  let trendHtml = '';
  const windSpeedRounded = Math.round(windSpeed);
  const windTrend = getPersistentTrendDirection('weather_trend_wind', windSpeedRounded);
  let iconClass = '';
  if (windTrend === 'up') {
    iconClass = "fa-angle-up";
  } else if (windTrend === 'down') {
    iconClass = "fa-angle-down";
  }

  // Determine whether stem is pointing upwards (above the middle) or downwards (below the middle)
  const windDeg = parseFloat(data?.current?.wind_deg);
  const ARROW_OFFSET = 0;
  const displayDeg = !isNaN(windDeg) ? (windDeg + ARROW_OFFSET) : 0;
  const normalizedDeg = ((displayDeg % 360) + 360) % 360;
  const isStemAboveMiddle = (normalizedDeg <= 90 || normalizedDeg >= 270);
  const positionAttr = isStemAboveMiddle ? 'bottom' : 'top';
  
  if (iconClass && windSpeed < WIND_SPEED_HIGH_THRESHOLD_MPH) {
    trendHtml = `<div style="position: absolute; ${positionAttr}: ${WIND_TREND_OFFSET_Y}; width: 100%; text-align: center; font-size: ${BAROMETRIC_TREND_FONT_SIZE};"><i class="fa-solid ${iconClass}"></i></div>`;
  }
  
  const maxWindMph = 60;
  const speedPercent = Math.min((windSpeed / maxWindMph) * 100, 100);
  const gustPercent = Math.min((windGust / maxWindMph) * 100, 100);
  
  // Future prediction dot for wind speed
  const windDotContainers = document.querySelectorAll('.wind-future-dot-container');
  const windDots = document.querySelectorAll('.wind-future-dot');
  
  if (WIND_FUTURE_HOURS > 0 && data?.hourly && data.hourly.length >= WIND_FUTURE_HOURS) {
    const futureData = data.hourly[WIND_FUTURE_HOURS - 1];
    const futureWindSpeed = futureData.wind_speed || windSpeed;
    const futureSpeedPercent = Math.min((futureWindSpeed / maxWindMph) * 100, 100);
    
    const futureColor = currentTemp !== null ? tempToColor(currentTemp + 10) : '#ffffff';
    
    windDotContainers.forEach(container => {
      container.style.transform = `rotate(${(futureSpeedPercent / 100) * 360}deg)`;
      container.style.display = 'block';
    });
    windDots.forEach(dot => {
      dot.setAttribute('r', WIND_FUTURE_DOT_SIZE);
      dot.style.fill = futureColor;
      dot.style.stroke = futureColor;
    });
  } else {
    windDotContainers.forEach(container => container.style.display = 'none');
  }
  
  // Get the base temperature color for the "data" side of the bar,
  // and derive a darker companion color (matching the animated background helpers)
  let tempColor = null;
  let darkerBgColor = null;
  let brighterGustColor = null;
  let gustTempColor = null;
  
  if (currentTemp !== null) {
    tempColor = tempToColor(currentTemp);
    gustTempColor = tempToColor(currentTemp + 10);
    if (tempColor) {
      const parsed = parseHslString(tempColor);
      if (parsed) {
        const [h, s, l] = parsed;
        const pair = deriveDarkerPairFromHsl(h, s, l) || [];
        // Use a shade exactly between the two darker variants so the
        // gauge tail feels like a true midpoint of the background pair.
        darkerBgColor = midpointHslColor(pair[0], pair[1]) || pair[0] || pair[1] || null;
        // Create a brighter variant of the temp color for gusts that
        // peek out beyond the main wind-speed bar.
        const brighterL = Math.min(l + 18, 92);
        brighterGustColor = `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${brighterL.toFixed(1)}%)`;
      }
    }
  }
  
  // Update the visual bars
  const speedBar = document.querySelector('.wind-gauge__speed');
  const gustBar = document.querySelector('.wind-gauge__gust');
  const tempFill = document.querySelector('.wind-gauge__temp-fill');
  const speedLabel = document.querySelector('.wind-gauge__speed-label');
  
  if (speedBar) {
    speedBar.style.width = `${speedPercent}%`;
    if (tempColor) {
      // Data side (wind speed) uses the current temperature color
      speedBar.style.background = tempColor;
    }
  }
  
  if (gustBar) {
    gustBar.style.width = `${gustPercent}%`;
    if (tempColor) {
      // Gust overlay uses a brighter version of the temp color so
      // any portion extending beyond the main bar glows a bit.
      gustBar.style.background = brighterGustColor || tempColor;
    }
  }
  
  // Use the darker derived shade for the remaining (background) portion
  if (tempFill) {
    tempFill.style.backgroundColor = darkerBgColor || tempColor || '';
  }
  
  // Update the speed label
  if (speedLabel) {
    speedLabel.textContent = `${Math.round(windSpeed)}mph`;
  }
  
  // Update the text labels
  const windValueEl = document.querySelector('.wind-value');
  const gustValueEl = document.querySelector('.gust-value');
  
  if (windValueEl) {
    windValueEl.textContent = Math.round(windSpeed);
  }
  
  if (gustValueEl) {
    gustValueEl.textContent = Math.round(windGust);
  }
  // Update the wind speed progress and track rings in grid cell #3 (0 to 60 mph scale)
  const gridWindProgressEls = document.querySelectorAll('.clockGridItem-2 .countdown-progress');
  const gridWindTrackEls = document.querySelectorAll('.clockGridItem-2 .countdown-track');
  const radius = 46;
  const circumference = 2 * Math.PI * radius; // ~289
  
  const percentSpeed = Math.max(0, Math.min(1, windSpeed / maxWindMph));
  const percentGust = Math.max(0, Math.min(1, windGust / maxWindMph));

  gridWindProgressEls.forEach(gridWindProgressEl => {
    const dashOffset = circumference * (1 - percentSpeed);
    gridWindProgressEl.style.strokeDashoffset = dashOffset;
    if (tempColor) {
      gridWindProgressEl.style.stroke = tempColor;
    }
  });

  // Update fading gust progress arc (from speed to gust)
  const gridGustProgressEls = document.querySelectorAll('.clockGridItem-2 .gust-progress');
  gridGustProgressEls.forEach(gridGustProgressEl => {
    const length = Math.max(0, (percentGust - percentSpeed) * circumference);
    const dashOffset = - (percentSpeed * circumference);
    if (length > 0) {
      gridGustProgressEl.style.display = '';
      gridGustProgressEl.style.strokeDasharray = `${length}, ${circumference}`;
      gridGustProgressEl.style.strokeDashoffset = dashOffset;
      if (gustTempColor) {
        gridGustProgressEl.style.stroke = gustTempColor;
      } else if (tempColor) {
        gridGustProgressEl.style.stroke = tempColor;
      }
    } else {
      gridGustProgressEl.style.display = 'none';
    }
  });
  
  gridWindTrackEls.forEach(gridWindTrackEl => {
    const gapLength = percentGust * circumference;
    const trackLength = circumference * (1 - percentGust);
    gridWindTrackEl.style.strokeDasharray = `0, ${gapLength.toFixed(3)}, ${trackLength.toFixed(3)}, ${circumference.toFixed(3)}`;
    gridWindTrackEl.style.strokeDashoffset = '0';
  });

  // Update the gust-dot positioning at the point indicating gust speed
  const gustDotEls = document.querySelectorAll('.clockGridItem-2 .gust-dot');
  gustDotEls.forEach(gustDotEl => {
    gustDotEl.style.display = 'none';
  });
  
  const gridWindSpeedTextEls = document.querySelectorAll('.clockGridItem-2 .grid-wind-speed-text');
  gridWindSpeedTextEls.forEach(gridWindSpeedTextEl => {
    let odometerContainer = gridWindSpeedTextEl.querySelector('.wind-odometer-container');
    if (!odometerContainer) {
      gridWindSpeedTextEl.innerHTML = `
          <div class="trend-container"></div>
          <span class="wind-odometer-container odometer-number" style="display: inline-flex; position: relative;"></span>
        `;
      odometerContainer = gridWindSpeedTextEl.querySelector('.wind-odometer-container');
    }
    gridWindSpeedTextEl.querySelector('.trend-container').innerHTML = trendHtml;
    updateOdometer(odometerContainer, String(Math.round(windSpeed)));
    
    if (tempColor) {
      gridWindSpeedTextEl.style.color = tempColor;
    }

    if (windSpeed >= WIND_SPEED_HIGH_THRESHOLD_MPH) {
      gridWindSpeedTextEl.style.setProperty('font-size', 'calc(var(--item-current-size) * var(--wind-speed-high-multiplier))', 'important');
    } else {
      gridWindSpeedTextEl.style.removeProperty('font-size');
    }
  });
  
  console.log(`Wind updated: Speed ${Math.round(windSpeed)} mph (${speedPercent.toFixed(1)}%), Gust ${Math.round(windGust)} mph (${gustPercent.toFixed(1)}%)`);
}

// Update the barometric pressure gauge
export function updateBarometricGauge(data) {
  const pressureEls = document.querySelectorAll('.barometric-text');
  const pressureFills = document.querySelectorAll('.barometric-fill');
  const pressureDotContainers = document.querySelectorAll('.barometric-future-dot-container');
  const pressureDots = document.querySelectorAll('.barometric-future-dot');
  
  // OpenWeather provides pressure in hPa. Typical sea level range is 950 to 1050.
  const pressure = data?.current?.pressure || 1013; 
  const currentTemp = data?.current?.temp;
  
  // Calculate and position the future prediction dot
  if (BAROMETER_FUTURE_HOURS > 0 && data?.hourly && data.hourly.length >= BAROMETER_FUTURE_HOURS) {
    const futureData = data.hourly[BAROMETER_FUTURE_HOURS - 1];
    const futurePressure = futureData.pressure || pressure;
    const percent = calcAboveBelowAverageProgress(futurePressure, BAROMETER_DIAL_MIN, BAROMETER_DIAL_AVG, BAROMETER_DIAL_MAX);
    
    const futureColor = currentTemp !== null && currentTemp !== undefined ? tempToColor(currentTemp + 10) : '#ffffff';
    
    pressureDotContainers.forEach(container => {
      container.style.transform = `rotate(${percent * 360}deg)`;
      container.style.display = 'block';
    });
    pressureDots.forEach(dot => {
      dot.setAttribute('r', BAROMETER_FUTURE_DOT_SIZE);
      dot.style.fill = futureColor;
      dot.style.stroke = futureColor;
    });
  } else {
    pressureDotContainers.forEach(container => container.style.display = 'none');
  }
  
  // Determine persistent trend arrow for barometer
  let trendHtml = '';
  const pressureRounded = Math.round(pressure);
  const pressureTrend = getPersistentTrendDirection('weather_trend_barometer', pressureRounded);

  let iconClass = '';
  let transformStyle = '';

  if (pressureTrend === 'up') {
    iconClass = "fa-angle-up";
  } else if (pressureTrend === 'down') {
    iconClass = "fa-angle-down";
  }

  if (iconClass) {
    trendHtml = `<div style="position: absolute; top: ${BAROMETRIC_TREND_TOP_POS}; width: 100%; text-align: center; font-size: ${BAROMETRIC_TREND_FONT_SIZE};"><i class="fa-solid ${iconClass}" style="${transformStyle}"></i></div>`;
  }

  pressureEls.forEach(el => {
    // Scale dynamic inner elements if it's placed inside the smaller grid circle!
    const isGrid = el.closest('.grid-barometric-pressure') !== null;
    const unitFontSize = isGrid ? '1.1vw' : '1.5vw';
    el.innerHTML = `${trendHtml}${Math.round(pressure)}<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">hPa</span>`;
  });

  if (pressureFills.length > 0) {
    const getRadius = (el) => el.closest('.grid-barometric-pressure') !== null ? 46 : 45;
    animateGauge(pressureFills, pressure, state.prevPressure, BAROMETER_DIAL_MIN, BAROMETER_DIAL_AVG, BAROMETER_DIAL_MAX, getRadius);
    state.prevPressure = pressure;
    
    // Inherit the color of the current temperature
    if (currentTemp !== null && currentTemp !== undefined) {
      const color = tempToColor(currentTemp);
      if (color) {
        pressureFills.forEach(fill => {
          fill.style.stroke = color;
        });
        pressureEls.forEach(el => {
          el.style.color = color;
        });
      }
    }
  }
}

// Update the second gauge (humidity display)
export function updateSecondGauge(data) {
  const humidity = data?.current?.humidity || 0;
  const currentTemp = data?.current?.temp || null;
  
  // Calculate percentage (0-100% scale for humidity)
  const humidityPercent = Math.min(humidity, 100);
  
  // Derive humidity color from temperature (darker version)
  let humidityColor = 'hsl(210, 80%, 35%)'; // default dark blue
  let tempColor = null;
  let darkerBgColor = null;
  
  if (currentTemp !== null) {
    tempColor = tempToColor(currentTemp);
    if (tempColor) {
      const parsed = parseHslString(tempColor);
      if (parsed) {
        const [h, s, l] = parsed;
    const pair = deriveDarkerPairFromHsl(h, s, l) || [];
    // Use a midpoint shade between the two darker variants so the
    // humidity gauge tail visually matches the animated background.
    darkerBgColor = midpointHslColor(pair[0], pair[1]) || pair[0] || pair[1] || null;
      }
    }
  }
  
  const speedBar = document.querySelector('.second-gauge__speed');
  const humidityBar = document.querySelector('.second-gauge__gust');
  const tempFill = document.querySelector('.second-gauge__temp-fill');
  const humidityLabel = document.querySelector('.second-gauge__humidity-label');
  
  // Hide/remove the speed bar (not used)
  if (speedBar) {
    speedBar.style.width = '0%';
  }
  
  // Set humidity bar
  if (humidityBar) {
    humidityBar.style.width = `${humidityPercent}%`;
    // Data side (humidity) uses the current temperature color
    if (tempColor) {
      humidityBar.style.background = tempColor;
    }
  }
  
  // Use the darker derived shade for the remaining (background) portion
  if (tempFill) {
    tempFill.style.backgroundColor = darkerBgColor || tempColor || '';
  }
  
  // Update the humidity label
  if (humidityLabel) {
    humidityLabel.textContent = `${Math.round(humidity)}%`;
  }
  
  console.log(`Humidity updated: ${humidity}% (${humidityPercent}%)`);
}
