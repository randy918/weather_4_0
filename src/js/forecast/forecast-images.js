// =============================================================================
// forecast/forecast-images.js
// Forecast images and gauge placement.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { FORECAST_GRADIENTS_ENABLED, FORECAST_GRADIENT_OPACITY_BOTTOM_DESKTOP, FORECAST_GRADIENT_OPACITY_BOTTOM_MOBILE, FORECAST_GRADIENT_OPACITY_MID_DESKTOP, FORECAST_GRADIENT_OPACITY_MID_MOBILE, FORECAST_GRADIENT_OPACITY_TOP_DESKTOP, FORECAST_GRADIENT_OPACITY_TOP_MOBILE, FORECAST_MERGE_SAME_WEATHER_ENABLED } from '../config/forecast-config.js';
import { TEST_SNOW_CELLS_SHOW_ALL_THREE } from '../weather-cells/snow-cell-config.js';
import { applyWeatherCellVisuals, classifyWeatherCellVisuals } from '../weather-cells/cell-visuals.js';
import { WEATHER_IMAGE_SCROLL_SPEED_S } from '../config/layout-config.js';
import { tempToColor } from '../ui/temp-colors.js';
import { recordMissingAsset } from '../ui/missing-assets.js';
import { attachConditionTooltipEvents, formatWeatherCondition } from './condition-tooltip.js';
import { _retainedImagePreloads, applyGradientCellColors } from './hourly-forecast.js';

// Create and update the 8 side-scrolling image cells for the 8-day forecast
// and the duplicate row of low-temperature reflection gradient cells
export function updateForecastImages(data) {
  let wrapper = document.querySelector('.forecast-images-wrapper');
  let container = document.querySelector('.forecast-images-container');
  let gradContainer = document.querySelector('.forecast-gradients-container');
  
  if (!wrapper || !container) {
    const dayContainer = document.querySelector('.dayContainer:not(.forecast-images-container):not(.forecast-gradients-container):not(.forecast-images-wrapper)');
    if (dayContainer && dayContainer.parentNode) {
      if (!wrapper) {
        wrapper = document.createElement('div');
        wrapper.className = 'forecast-images-wrapper';
      }

      if (!container) {
        container = document.createElement('div');
        container.className = 'forecast-images-container';
      }
      if (!container.parentNode || container.parentNode !== wrapper) {
        wrapper.appendChild(container);
      }

      if (FORECAST_GRADIENTS_ENABLED && !gradContainer) {
        gradContainer = document.createElement('div');
        gradContainer.className = 'forecast-gradients-container';
        wrapper.appendChild(gradContainer);
      }
      
      if (!wrapper.parentNode) {
        dayContainer.parentNode.insertBefore(wrapper, dayContainer);
      }
    }
  } else if (FORECAST_GRADIENTS_ENABLED && !gradContainer && wrapper) {
    gradContainer = document.createElement('div');
    gradContainer.className = 'forecast-gradients-container';
    wrapper.appendChild(gradContainer);
  }
  
  if (!container) return;
  
  // Update the images mapping from API description
  const dailyData = (data?.daily || []).slice(0, 8);
  
  // Console report: 8-day descriptions from API
  console.log('📅 === 8-Day DAILY Weather Descriptions ===');
  dailyData.forEach((day, index) => {
    const description = day?.weather?.[0]?.description || 'N/A';
    console.log(`   Day ${index + 1}: ${description}`);
  });
  console.log('==========================================');
  
  function getForecastDayImagePath(dayData) {
    if (dayData && dayData.weather && dayData.weather[0] && dayData.weather[0].description) {
      const description = dayData.weather[0].description;
      const fileName = 'desc-' + description.toLowerCase().replace(/\s+/g, '-') + '.jpg';
      return 'img/' + fileName;
    }
    return 'img/desc-rem.jpg';
  }

  // Optional preview mode: display all 3 snow states side-by-side in the first 3 daily cells
  const SNOW_PREVIEW_SLOTS = [
    { intensity: 'light',  key: 'snow:light',  label: 'Light Snow' },
    { intensity: 'medium', key: 'snow:medium', label: 'Medium Snow' },
    { intensity: 'heavy',  key: 'snow:heavy',  label: 'Heavy Snow' }
  ];

  // Optional preview mode: display all 4 rain states side-by-side in the 8-day row
  const RAIN_PREVIEW_SLOTS = [
    { intensity: 'light',   key: 'rain:light',   label: 'Light Rain' },
    { intensity: 'medium',  key: 'rain:medium',  label: 'Moderate Rain' },
    { intensity: 'heavy',   key: 'rain:heavy',   label: 'Heavy Rain' },
    { intensity: 'extreme', key: 'rain:extreme', label: 'Very Heavy Rain' }
  ];
  // Optional preview mode: display Freezing Rain (rising white crack density) + Rain & Snow
  const FREEZING_PREVIEW_SLOTS = [
    { visuals: classifyWeatherCellVisuals('light freezing rain', 511), label: 'Light Freezing Rain' },
    { visuals: classifyWeatherCellVisuals('freezing rain', 511), label: 'Freezing Rain' },
    { visuals: classifyWeatherCellVisuals('heavy freezing rain', 511), label: 'Heavy Freezing Rain' },
    { visuals: classifyWeatherCellVisuals('rain and snow', 616), label: 'Rain and Snow' }
  ];
  const RAIN_SNOW_PREVIEW_SLOTS = [
    { visuals: classifyWeatherCellVisuals('light rain and snow', 615), label: 'Light Rain and Snow' },
    { visuals: classifyWeatherCellVisuals('rain and snow', 616), label: 'Rain and Snow' }
  ];

  const previewSlots = [];
  if (TEST_SNOW_CELLS_SHOW_ALL_THREE) {
    SNOW_PREVIEW_SLOTS.forEach(s => previewSlots.push({
      visuals: { freezingRainState: null, mixedState: null, snowState: s, rainState: null, key: s.key },
      label: s.label
    }));
  }
  if (state.TEST_RAIN_CELLS_SHOW_ALL_FOUR) {
    RAIN_PREVIEW_SLOTS.forEach(r => previewSlots.push({
      visuals: { freezingRainState: null, mixedState: null, snowState: null, rainState: r, key: r.key },
      label: r.label
    }));
  }
  if (state.TEST_FREEZING_RAIN_CELLS_DEMO) {
    FREEZING_PREVIEW_SLOTS.forEach(f => previewSlots.push(f));
  } else if (state.TEST_RAIN_AND_SNOW_DEMO) {
    RAIN_SNOW_PREVIEW_SLOTS.forEach(m => previewSlots.push(m));
  }

  const imageGroups = [];
  dailyData.forEach((dayData, index) => {
    let desc = (dayData && dayData.weather && dayData.weather[0] && dayData.weather[0].description) ? dayData.weather[0].description : '';
    const weatherId = dayData?.weather?.[0]?.id;
    let visuals = classifyWeatherCellVisuals(desc, weatherId);
    if (index < previewSlots.length) {
      visuals = previewSlots[index].visuals;
      desc = previewSlots[index].label;
    }
    const imgPath = visuals.key || getForecastDayImagePath(dayData);
    const lastGroup = imageGroups[imageGroups.length - 1];
    if (FORECAST_MERGE_SAME_WEATHER_ENABLED && lastGroup && lastGroup.imgPath === imgPath) {
      lastGroup.span += 1;
    } else {
      imageGroups.push({
        startIndex: index,
        span: 1,
        imgPath: imgPath,
        description: desc,
        visuals: visuals
      });
    }
  });

  container.innerHTML = '';
  imageGroups.forEach(group => {
    const cell = document.createElement('div');
    cell.className = 'forecast-image-cell';
    cell.style.gridColumn = `${group.startIndex + 1} / span ${group.span}`;

    const formattedDesc = formatWeatherCondition(group.description);
    if (formattedDesc) {
      attachConditionTooltipEvents(cell, formattedDesc);
    }

    if (!applyWeatherCellVisuals(cell, group.visuals, group.span, 'forecast')) {
      const imgPath = group.imgPath || 'img/desc-rem.jpg';
      // Assign backgroundImage synchronously BEFORE starting animation or appending to DOM
      // so iOS Safari always uploads the background texture even if detached Image() preloads are GC'd
      cell.style.backgroundImage = `url('${imgPath}')`;

      // Side-scrolling animation
      const randomDelay = -Math.random() * WEATHER_IMAGE_SCROLL_SPEED_S;
      cell.style.setProperty('animation', `scroll-weather-bg ${WEATHER_IMAGE_SCROLL_SPEED_S}s linear infinite`, 'important');
      cell.style.setProperty('animation-delay', `${randomDelay}s`, 'important');

      if (imgPath !== 'img/desc-rem.jpg') {
        const imgPreload = new Image();
        _retainedImagePreloads.add(imgPreload);
        imgPreload.onload = () => {
          _retainedImagePreloads.delete(imgPreload);
        };
        imgPreload.onerror = () => {
          _retainedImagePreloads.delete(imgPreload);
          cell.style.backgroundImage = `url('img/desc-rem.jpg')`;
          recordMissingAsset(imgPath);
        };
        imgPreload.src = imgPath;
      }
    }
    container.appendChild(cell);
  });

  // Update the 8-day low temp reflection gradient tinges (merged to match imageGroups)
  if (gradContainer) {
    if (FORECAST_GRADIENTS_ENABLED) {
      gradContainer.style.display = '';
      gradContainer.innerHTML = '';
      const isMobile = window.innerWidth <= 767;
      const topA = isMobile ? FORECAST_GRADIENT_OPACITY_TOP_MOBILE : FORECAST_GRADIENT_OPACITY_TOP_DESKTOP;
      const midA = isMobile ? FORECAST_GRADIENT_OPACITY_MID_MOBILE : FORECAST_GRADIENT_OPACITY_MID_DESKTOP;
      const botA = isMobile ? FORECAST_GRADIENT_OPACITY_BOTTOM_MOBILE : FORECAST_GRADIENT_OPACITY_BOTTOM_DESKTOP;

      imageGroups.forEach(group => {
        const gradCell = document.createElement('div');
        gradCell.className = `forecast-gradient-cell forecast-gradient-cell-${group.startIndex}`;
        gradCell.style.gridColumn = `${group.startIndex + 1} / span ${group.span}`;

        const groupColors = [];
        for (let k = 0; k < group.span; k++) {
          const dayData = dailyData[group.startIndex + k];
          const loTemp = dayData?.temp?.min;
          if (typeof loTemp === 'number') {
            groupColors.push(tempToColor(Math.round(loTemp)));
          }
        }
        applyGradientCellColors(gradCell, groupColors, topA, midA, botA, '--cell');
        gradContainer.appendChild(gradCell);
      });
    } else {
      gradContainer.style.display = 'none';
    }
  }
}

// Ensure the wind / humidity gauges sit directly under the 7-day dates row
function placeGaugesBelowDaysDates() {
  try {
    const dates = document.getElementById('weather-days-dates');
    if (!dates || !dates.parentNode) return;

    const parent = dates.parentNode;
    const windGauge = document.querySelector('.wind-gauge-container');
    const secondGauge = document.querySelector('.second-gauge-container');

    if (!windGauge && !secondGauge) return;

    // Insert gauges immediately after the dates row: dates -> wind -> second
    const afterDates = dates.nextSibling;
    if (secondGauge) parent.insertBefore(secondGauge, afterDates);
    if (windGauge) parent.insertBefore(windGauge, secondGauge || afterDates);
  } catch (e) {
    console.warn('Unable to reposition gauges under dates row:', e);
  }
}
