// =============================================================================
// dials/humidity-dewpoint-uv-dials.js
// Humidity, dewpoint and UV dials.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { formatSlash } from '../core/settings.js';
import { DEWPOINT_FUTURE_DOT_SIZE, DEWPOINT_FUTURE_HOURS, HUMIDITY_FUTURE_DOT_SIZE, HUMIDITY_FUTURE_HOURS } from '../rain/rain-config.js';
import { CLOCK_GRID_INNER_LABEL_FONT_FAMILY, CLOCK_GRID_INNER_LABEL_Y_OFFSET } from '../config/clock-grid-config.js';
import { isTulsaArea } from '../radar/radar-config.js';
import { BAROMETRIC_TREND_FONT_SIZE, BAROMETRIC_TREND_TOP_POS, DEWPOINT_DIAL_AVG, DEWPOINT_DIAL_MAX, DEWPOINT_DIAL_MIN, HUMIDITY_DIAL_MAX, HUMIDITY_DIAL_MIN, animateGauge, calcAboveBelowAverageProgress, getDynamicHumidityAverage } from '../gauges/gauge-helpers.js';
import { tempToColor } from '../ui/temp-colors.js';
import { getPersistentTrendDirection } from '../gauges/gauges.js';
import { getDotsColors } from '../clocks/dots-countdown.js';

// Update the humidity dial in grid cell #4 (index 3)
export function updateHumidityDial(data) {
  const humidity = data?.current?.humidity;
  const dewpoint = data?.current?.dew_point !== undefined ? Number(data.current.dew_point) : null;
  
  // Determine natural state based on day/night or just default to HUM
  // The user didn't specify day/night logic for HUM/DEW, but UV/DEW had it because UV is 0 at night.
  // For Humidity/Dew Point, let's just make Humidity the default natural state.
  const naturalState = 'HUM';
  const activeState = state.humidityDialForceState || naturalState;
  
  const itemEls = document.querySelectorAll('.clockGridItem-3');
  itemEls.forEach(itemEl => {
     itemEl.setAttribute('data-active-state', activeState);
     if (!itemEl.hasHumidityClickListener) {
        itemEl.hasHumidityClickListener = true;
        itemEl.style.cursor = 'pointer';
        itemEl.addEventListener('click', (e) => {
           e.stopPropagation();
           const currentState = itemEl.getAttribute('data-active-state');
           state.humidityDialForceState = (currentState === 'HUM') ? 'DEW' : 'HUM';
           
           if (window.humidityDialForceTimer) clearTimeout(window.humidityDialForceTimer);
           window.humidityDialForceTimer = setTimeout(() => {
              state.humidityDialForceState = null;
              if (typeof updateHumidityDial === 'function') {
                 updateHumidityDial(window.lastWeatherData);
              }
           }, 60000);
           
           updateHumidityDial(window.lastWeatherData || data);
        });
     }
  });

  const currentTemp = data?.current?.temp || null;
  const tempColor = currentTemp !== null ? tempToColor(currentTemp) : null;
  const activeColor = getDotsColors(currentTemp).active;
  
  const gridHumidityProgressEls = document.querySelectorAll('.clockGridItem-3 .countdown-progress');
  const gridHumidityTextEls = document.querySelectorAll('.clockGridItem-3 .grid-humidity-text');
  const labelEls = document.querySelectorAll('.label-title-3'); // Assuming label 3 is used for Humidity title
  const radius = 46;
  const circumference = 2 * Math.PI * radius; // ~289.0265
  const getRadius = (el) => 46;

  if (activeState === 'HUM') {
     if (typeof humidity !== 'number') return;
     const finalColor = tempColor || activeColor;
     
     let trendHtml = '';
     const humidityRounded = Math.round(humidity);
     const humidityTrend = getPersistentTrendDirection('weather_trend_humidity', humidityRounded);
     let iconClass = '';
     if (humidityTrend === 'up') iconClass = "fa-angle-up";
     else if (humidityTrend === 'down') iconClass = "fa-angle-down";
     
     if (iconClass) {
       trendHtml = `<div style="position: absolute; top: ${BAROMETRIC_TREND_TOP_POS}; width: 100%; text-align: center; font-size: ${BAROMETRIC_TREND_FONT_SIZE};"><i class="fa-solid ${iconClass}"></i></div>`;
     }
     
     const currentHumidityAvg = getDynamicHumidityAverage(data?.current?.dt);
     gridHumidityProgressEls.forEach(el => {
       if (finalColor) el.style.stroke = finalColor;
     });

     animateGauge(gridHumidityProgressEls, humidity, state.prevHumidity, HUMIDITY_DIAL_MIN, currentHumidityAvg, HUMIDITY_DIAL_MAX, getRadius);
     state.prevHumidity = humidity;
     
     gridHumidityTextEls.forEach(gridHumidityTextEl => {
       gridHumidityTextEl.innerHTML = `${trendHtml}${Math.round(humidity)}%<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">RH</span>`;
       if (finalColor) {
         gridHumidityTextEl.style.color = finalColor;
       }
     });

     const humidityDotContainers = document.querySelectorAll('.clockGridItem-3 .humidity-future-dot-container');
     const humidityDots = document.querySelectorAll('.clockGridItem-3 .humidity-future-dot');
     
     if (HUMIDITY_FUTURE_HOURS > 0 && data?.hourly && data.hourly.length >= HUMIDITY_FUTURE_HOURS) {
       const futureData = data.hourly[HUMIDITY_FUTURE_HOURS - 1];
       const futureHumidity = typeof futureData.humidity === 'number' ? futureData.humidity : humidity;
       const percent = calcAboveBelowAverageProgress(futureHumidity, HUMIDITY_DIAL_MIN, currentHumidityAvg, HUMIDITY_DIAL_MAX);
       
       const futureColor = currentTemp !== null && currentTemp !== undefined ? tempToColor(currentTemp + 10) : '#ffffff';
       
       humidityDotContainers.forEach(container => {
         container.style.transform = `rotate(${percent * 360}deg)`;
         container.style.display = 'block';
       });
       humidityDots.forEach(dot => {
         dot.setAttribute('r', HUMIDITY_FUTURE_DOT_SIZE);
         dot.style.fill = futureColor;
         dot.style.stroke = futureColor;
       });
     } else {
       humidityDotContainers.forEach(container => container.style.display = 'none');
     }

     labelEls.forEach(labelEl => {
        if (state.currentIsNight) {
           labelEl.innerHTML = `Humidity`;
           labelEl.style.color = finalColor || 'inherit';
        } else {
           let labelColor = 'inherit';
           if (dewpoint !== null) {
              const dewF = Math.round(dewpoint);
              if (state.displayUnit === 'BOTH') {
                 const dewC = Math.round((dewF - 32) * 5 / 9);
                 labelEl.innerHTML = `Dew Pt ${dewF}${formatSlash()}${dewC}°`;
              } else {
                 labelEl.innerHTML = `Dew Pt ${dewF}°`;
              }
              labelColor = tempToColor(dewpoint) || 'inherit';
           } else {
              labelEl.innerHTML = `Dew Pt --`;
           }
           labelEl.style.color = labelColor;
        }
        labelEl.style.textTransform = 'none';
     });
  } else {
     // DEW state
     const dewpointColor = dewpoint !== null ? tempToColor(dewpoint) : 'hsl(120, 80%, 40%)';
     const finalColor = tempColor || dewpointColor;

     gridHumidityProgressEls.forEach(el => {
       if (finalColor) el.style.stroke = finalColor;
     });
     
     if (dewpoint !== null) {
       animateGauge(gridHumidityProgressEls, dewpoint, state.prevDewpoint, DEWPOINT_DIAL_MIN, DEWPOINT_DIAL_AVG, DEWPOINT_DIAL_MAX, getRadius);
       state.prevDewpoint = dewpoint;
     } else {
       gridHumidityProgressEls.forEach(el => el.style.strokeDashoffset = circumference);
       state.prevDewpoint = null;
     }
     
     let trendHtml = '';
     if (dewpoint !== null) {
       const dewF = Math.round(dewpoint);
       const dewTrend = getPersistentTrendDirection('weather_trend_dewpoint', dewF);
       let iconClass = '';
       if (dewTrend === 'up') iconClass = "fa-angle-up";
       else if (dewTrend === 'down') iconClass = "fa-angle-down";
       if (iconClass) {
         trendHtml = `<div style="position: absolute; top: ${BAROMETRIC_TREND_TOP_POS}; width: 100%; text-align: center; font-size: ${BAROMETRIC_TREND_FONT_SIZE};"><i class="fa-solid ${iconClass}"></i></div>`;
       }
     }
     
     gridHumidityTextEls.forEach(gridHumidityTextEl => {
        if (dewpoint !== null) {
           const dewF = Math.round(dewpoint);
           let displayStr = '';
           const degSuffix = '°';
           
           if (state.displayUnit === 'BOTH') {
              const dewC = Math.round((dewF - 32) * 5 / 9);
              displayStr = `${dewF}${formatSlash()}${dewC}${degSuffix}`;
           } else {
              displayStr = `${state.displayUnit === 'C' ? Math.round((dewF - 32) * 5 / 9) : dewF}${degSuffix}`;
           }
           
           gridHumidityTextEl.innerHTML = `${trendHtml}${displayStr}<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">Td</span>`;
           gridHumidityTextEl.style.color = finalColor;
        } else {
           gridHumidityTextEl.innerHTML = `--<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">Td</span>`;
           gridHumidityTextEl.style.color = '#ffffff';
        }
     });
     
     const humidityDotContainers = document.querySelectorAll('.clockGridItem-3 .humidity-future-dot-container');
     const humidityDots = document.querySelectorAll('.clockGridItem-3 .humidity-future-dot');
     
     if (DEWPOINT_FUTURE_HOURS > 0 && data?.hourly && data.hourly.length >= DEWPOINT_FUTURE_HOURS) {
       const futureData = data.hourly[DEWPOINT_FUTURE_HOURS - 1];
       if (typeof futureData.dew_point === 'number') {
         const futureDewpoint = futureData.dew_point;
         const percent = calcAboveBelowAverageProgress(futureDewpoint, DEWPOINT_DIAL_MIN, DEWPOINT_DIAL_AVG, DEWPOINT_DIAL_MAX);
         
         const futureColor = currentTemp !== null && currentTemp !== undefined ? tempToColor(currentTemp + 10) : '#ffffff';
         
         humidityDotContainers.forEach(container => {
           container.style.transform = `rotate(${percent * 360}deg)`;
           container.style.display = 'block';
         });
         humidityDots.forEach(dot => {
           dot.setAttribute('r', DEWPOINT_FUTURE_DOT_SIZE);
           dot.style.fill = futureColor;
           dot.style.stroke = futureColor;
         });
       } else {
         humidityDotContainers.forEach(container => container.style.display = 'none');
       }
     } else {
       humidityDotContainers.forEach(container => container.style.display = 'none');
     }

     labelEls.forEach(labelEl => {
        if (typeof humidity === 'number') {
           labelEl.innerHTML = `${Math.round(humidity)}% RH`;
        } else {
           labelEl.innerHTML = `--% RH`;
        }
        labelEl.style.color = tempColor || 'inherit';
        labelEl.style.textTransform = 'none';
     });
  }
}

// Update the dewpoint dial in grid cell #5 (index 4)
export function updateDewpointDial(data) {
  // Deprecated: Mobile dewpoint dial (.clockGridItem-4) is now a dual dial
  // exactly like the desktop UV dial. Handled by updateUvDial().
}

export async function updateUvDial(data) {
  const uvIndex = data?.current?.uvi !== undefined ? Number(data.current.uvi) : null;
  
  let dailyPeakUv = null;
  let dbPeakUv = null;
  
  try {
    // 1. Ask the globally fetched Sky Database for the Peak!
    if (window.todaySkyRecord && window.todaySkyRecord.pk_uv_val !== undefined) {
       dbPeakUv = Number(window.todaySkyRecord.pk_uv_val);
    }
  } catch (e) {
    console.log("Failed to parse Peak UV from Sky DB", e);
  }
  
  // Determine the true peak for the day by taking the max of db recorded peak and current UV
  dailyPeakUv = Math.max(
    dbPeakUv !== null ? dbPeakUv : 0, 
    uvIndex !== null ? uvIndex : 0
  );
  
  if (dailyPeakUv === 0 && dbPeakUv === null && uvIndex === null) {
    dailyPeakUv = null;
  }
  
  // IMPORTANT: The UV PEAK function SHOULD ONLY work locally in Tulsa
  if (!isTulsaArea(state.LAT, state.LON)) {
    dailyPeakUv = null;
  }
  
  const itemEls = document.querySelectorAll('.clockGridItem-8, .clockGridItem-4');
  itemEls.forEach(itemEl => {
     itemEl.style.cursor = 'default';
     itemEl.removeAttribute('data-active-state');
  });
  
  const progressEls = document.querySelectorAll('.clockGridItem-8 .countdown-progress, .clockGridItem-4 .countdown-progress');
  const peakEls = document.querySelectorAll('.clockGridItem-8 .uv-peak-progress, .clockGridItem-4 .uv-peak-progress');
  const textEls = document.querySelectorAll('.clockGridItem-8 .grid-uv-text, .clockGridItem-4 .grid-uv-text');
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  
  function getUvColor(uv) {
     if (uv === null) return '#ffffff';
     
     let h, s = 90, l = 50;
     if (uv <= 3) {
         // Green (120) to Yellow (60)
         h = 120 - (uv / 3) * 60;
         l = 40 + (uv / 3) * 10; // Lightens from 40% to 50%
     } else if (uv <= 6) {
         // Yellow (60) to Orange (30)
         h = 60 - ((uv - 3) / 3) * 30;
     } else if (uv <= 8) {
         // Orange (30) to Red (0)
         h = 30 - ((uv - 6) / 2) * 30;
     } else if (uv <= 11) {
         // Red (0) to Purple (280, wrapping via 360)
         h = 360 - ((uv - 8) / 3) * 80;
     } else {
         h = 280; // Purple for extreme
     }
     return `hsl(${h}, ${s}%, ${l}%)`;
  }

  const labelEls = document.querySelectorAll('.label-title-8, .label-title-4');
  
  if (state.currentIsNight) {
    const dewpoint = data?.current?.dew_point !== undefined ? Number(data.current.dew_point) : null;
    const currentTemp = data?.current?.temp || null;
    const tempColor = currentTemp !== null ? tempToColor(currentTemp) : null;
    
    peakEls.forEach(el => el.style.display = 'none');
    
    const dewpointColor = dewpoint !== null ? tempToColor(dewpoint) : 'hsl(120, 80%, 40%)';
    const finalColor = tempColor || dewpointColor;

    progressEls.forEach(el => {
      if (finalColor) el.style.stroke = finalColor;
    });

    if (dewpoint !== null) {
      const getRadius = () => 46;
      animateGauge(progressEls, dewpoint, state.prevUvDialVal, DEWPOINT_DIAL_MIN, DEWPOINT_DIAL_AVG, DEWPOINT_DIAL_MAX, getRadius);
      state.prevUvDialVal = dewpoint;
    } else {
      progressEls.forEach(el => el.style.strokeDashoffset = circumference);
      state.prevUvDialVal = null;
    }

    let trendHtml = '';
    if (dewpoint !== null) {
      const dewF = Math.round(dewpoint);
      const dewTrend = getPersistentTrendDirection('weather_trend_dewpoint', dewF);
      let iconClass = '';
      if (dewTrend === 'up') iconClass = "fa-angle-up";
      else if (dewTrend === 'down') iconClass = "fa-angle-down";
      if (iconClass) {
        trendHtml = `<div style="position: absolute; top: ${BAROMETRIC_TREND_TOP_POS}; width: 100%; text-align: center; font-size: ${BAROMETRIC_TREND_FONT_SIZE};"><i class="fa-solid ${iconClass}"></i></div>`;
      }
    }

    textEls.forEach(gridUvTextEl => {
       if (dewpoint !== null) {
          const dewF = Math.round(dewpoint);
          let displayStr = '';
          const degSuffix = '°';
          if (state.displayUnit === 'BOTH') {
             const dewC = Math.round((dewF - 32) * 5 / 9);
             displayStr = `${dewF}${formatSlash()}${dewC}${degSuffix}`;
          } else {
             displayStr = `${state.displayUnit === 'C' ? Math.round((dewF - 32) * 5 / 9) : dewF}${degSuffix}`;
          }
          gridUvTextEl.innerHTML = `${trendHtml}${displayStr}<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">Td</span>`;
          gridUvTextEl.style.color = finalColor;
       } else {
          gridUvTextEl.innerHTML = `--<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">Td</span>`;
          gridUvTextEl.style.color = '#ffffff';
       }
    });

    labelEls.forEach(labelEl => {
       labelEl.innerHTML = `Dew Point`;
       labelEl.style.color = finalColor || 'inherit';
       labelEl.style.textTransform = 'none';
       labelEl.style.letterSpacing = 'var(--clock-grid-uv-label-letter-spacing)';
    });
    return;
  }

  const uvColor = getUvColor(uvIndex);
  progressEls.forEach(el => el.style.stroke = uvColor);
     
  if (dailyPeakUv !== null && dailyPeakUv > 0) {
    const peakColor = getUvColor(dailyPeakUv);
    peakEls.forEach(el => {
      el.style.display = '';
      el.style.stroke = peakColor;
      el.style.opacity = '1.0';
    });
    const getRadius = () => 51;
    animateGauge(peakEls, dailyPeakUv, state.prevUvPeakDialVal, 0, 5.5, 11, getRadius);
    state.prevUvPeakDialVal = dailyPeakUv;
  } else {
    const peakCircumference = 2 * Math.PI * 51;
    peakEls.forEach(el => {
      el.style.display = 'none';
      el.style.removeProperty('stroke');
      el.style.removeProperty('opacity');
      el.style.strokeDashoffset = peakCircumference;
    });
    state.prevUvPeakDialVal = null;
  }
     
  if (uvIndex !== null) {
    const getRadius = () => 46;
    animateGauge(progressEls, uvIndex, state.prevUvDialVal, 0, 5.5, 11, getRadius);
    state.prevUvDialVal = uvIndex;
  } else {
    progressEls.forEach(el => el.style.strokeDashoffset = circumference);
    state.prevUvDialVal = null;
  }
     
  textEls.forEach(gridUvTextEl => {
     if (uvIndex !== null) {
        const uvVal = (uvIndex === 0) ? '–.–' : uvIndex.toFixed(1);
        gridUvTextEl.innerHTML = `${uvVal}<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">UV</span>`;
        gridUvTextEl.style.color = uvColor;
     } else {
        gridUvTextEl.innerHTML = `–.–<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">UV</span>`;
        gridUvTextEl.style.color = '#ffffff';
     }
  });
     
  labelEls.forEach(labelEl => {
     if (dailyPeakUv !== null && dailyPeakUv > 0) {
        labelEl.innerHTML = `Peak UV ${dailyPeakUv.toFixed(1)}`;
        labelEl.style.color = getUvColor(dailyPeakUv);
     } else {
        labelEl.innerHTML = `UV Index`;
        labelEl.style.color = 'var(--temp-color, rgba(255,255,255,0.7))';
     }
     labelEl.style.textTransform = 'none';
     labelEl.style.letterSpacing = 'var(--clock-grid-uv-label-letter-spacing)';
  });
}
