// =============================================================================
// weather/update-fields.js
// Writes the weather payload into all page fields.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { FIELDS } from './weather-data-config.js';
import { applyColor, tempToColor } from '../ui/temp-colors.js';
import { updateMoonPhase } from '../celestial/moon-phase.js';
import { getPersistentTrendDirection, updateBarometricGauge, updateSecondGauge, updateWindGauge } from '../gauges/gauges.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { updateRainBanner } from '../alerts/rain-banner.js';
import { updateFeelsLike } from '../current-conditions/feels-like.js';
import { updateWeatherDescription } from '../current-conditions/weather-description.js';
import { updateClockGridRow } from '../clocks/clock-grid-row.js';
import { updateDewpointDial, updateHumidityDial, updateUvDial } from '../dials/humidity-dewpoint-uv-dials.js';
import { updateDailySummary } from '../ui/daily-summary.js';
import { updateMoonDial, updateSunDial } from '../dials/sun-moon-dials.js';
import { createSimpleMonthIfMissing, updateSimpleMonthColor, updateSimpleMonthContent } from '../ui/simple-month.js';
import { updateCircularOverlay, updateWindDirectionArrow } from '../dials/wind-direction-arrow.js';

export function updateFields(data) {
  FIELDS.forEach(f => {
    const el = document.querySelector(f.selector);
    if (!el) return;
    try {
      const value = f.compute(data);
      if (value != null) {
        let displayText = f.format(value);

        // Add trend indicator (+/-) for current temperature
        if (f.name === 'current') {
          const tempRounded = Math.round(value);
          const trendDir = getPersistentTrendDirection('weather_trend_temp', tempRounded);
          if (trendDir === 'up') {
            displayText += '▲';
            console.log(`Temp trend: ▲ (${tempRounded}°)`);
          } else if (trendDir === 'down') {
            displayText += '▼';
            console.log(`Temp trend: ▼ (${tempRounded}°)`);
          } else {
            console.log(`Temp trend: blank/off (${tempRounded}°)`);
          }
        }

        el.innerHTML = displayText;
        // Apply color for temperature fields (after text is set so color applies to arrows too)
        if (f.name === 'current') applyColor(el, value, true);
        else if (['high','low'].includes(f.name)) applyColor(el, value, false);
        else el.style.removeProperty('color');

        // If this is the current temp, ensure a simple month label is present and color it
        if (f.name === 'current') {
          createSimpleMonthIfMissing();
          updateSimpleMonthContent();
          updateSimpleMonthColor(value);
        }
      } else {
        el.textContent = f.placeholder;
        el.style.removeProperty('color');
      }
    } catch (e) {
      console.error(`Error computing field ${f.name}:`, e);
      el.textContent = f.placeholder;
      el.style.removeProperty('color');
    }
  });
  
  // Update "Feels like" display
  updateFeelsLike(data);
  
  // Update weather description
  updateWeatherDescription(data);
  
  // Update clock grid row
  updateClockGridRow(data);

  // Update daily weather summary line
  updateDailySummary(data);

  // Update sun dial
  updateSunDial(data);

  // Update moon dial
  updateMoonDial(data);

  // Update wind gauge
  updateWindGauge(data);
  
  // Update barometric pressure gauge
  updateBarometricGauge(data);

  // Update wind speed dots row (Disabled since replaced by dials)
  // updateWindDotsRow(data);
  
  // Update humidity dial
  updateHumidityDial(data);
  
  // Update dewpoint dial
  updateDewpointDial(data);
  
  // Update UV dual dial
  updateUvDial(data);
  
  // Update sun position dots row (Disabled since replaced by dials)
  // updateSunDotsRow(data);
  
  // Update moon rise/set dots row (Disabled since replaced by dials)
  // updateMoonDotsRow(data);
  
  // Update second gauge
  updateSecondGauge(data);
  
  // Update moon phase
  updateMoonPhase(data);

  // Calculate wind direction
  // Fallback: If current wind is 0/calm, use the nearest hourly forecast to show prevailing direction
  let windDeg = data.current?.wind_deg;
  console.log('🧭 RAW API Wind Direction:', windDeg, '° | Wind Speed:', data.current?.wind_speed, 'mph | Full current data:', data.current);
  console.log('🧭 Current Wind Direction:', windDeg, '° (meteorological - direction FROM which wind blows)');
  if ((!windDeg || data.current?.wind_speed === 0) && data.hourly && data.hourly.length > 0) {
    // Find the closest hourly forecast in the future
    const now = Date.now() / 1000;
    const nextHour = data.hourly.find(h => h.dt > now);
    if (nextHour && nextHour.wind_deg) {
        const previousWindDeg = windDeg;
        windDeg = nextHour.wind_deg;
        console.log(`Current wind is calm/0°. Changed from ${previousWindDeg}° to hourly forecast: ${windDeg}°`);
    }
  }

  // Update wind direction arrow
  const windArrow = document.getElementById('wind-direction-arrow');
  const currentWindSpeed = data.current?.wind_speed || 0;
  
  if (windArrow) {
    updateWindDirectionArrow(data.current?.temp, windDeg, currentWindSpeed);
    
    if (currentWindSpeed >= 25) {
      const baseColor = tempToColor(data.current?.temp) || 'white';
      const activeColor = 'hsl(0, 90%, 55%)';
      windArrow.style.setProperty('--base-color', baseColor);
      windArrow.style.setProperty('--glow-color', activeColor);
      windArrow.classList.add('high-wind-active');
      // Let CSS animation handle background-color over time
      const colorDiv = windArrow.querySelector('.wind-arrow-color');
      if (colorDiv) colorDiv.style.backgroundColor = ''; // Clear inline color
    } else {
      windArrow.classList.remove('high-wind-active');
      const baseColor = tempToColor(data.current?.temp) || 'white';
      const colorDiv = windArrow.querySelector('.wind-arrow-color');
      if (colorDiv) colorDiv.style.backgroundColor = baseColor;
    }
  }

  // Update circular overlay (wind direction)
  updateCircularOverlay(data.current?.temp, windDeg);
  const circularOverlay = document.querySelector('.circular-overlay');
  if (circularOverlay) {
    if (currentWindSpeed >= 25) {
      const baseColor = tempToColor(data.current?.temp) || 'white';
      const activeColor = 'hsl(0, 90%, 55%)';
      circularOverlay.style.setProperty('--base-color', baseColor);
      circularOverlay.style.setProperty('--glow-color', activeColor);
      circularOverlay.style.backgroundColor = ''; // Clear inline color
      circularOverlay.classList.add('high-wind-active');
    } else {
      circularOverlay.classList.remove('high-wind-active');
      circularOverlay.style.backgroundColor = tempToColor(data.current?.temp) || 'white';
    }
  }

  // Update alert banners (tornado, thunderstorm, etc.)
  updateAlerts(data);
  
  // Update rain forecast banner (hourly rain %)
  updateRainBanner(data);
}
