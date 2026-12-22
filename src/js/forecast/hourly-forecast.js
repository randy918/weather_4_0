// =============================================================================
// forecast/hourly-forecast.js
// Hourly forecast and hourly gradients.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { HOURLY_BAR_SHADOW_BLUR_DESKTOP, HOURLY_BAR_SHADOW_BLUR_MOBILE, HOURLY_BAR_SHADOW_ENABLED, HOURLY_BAR_SHADOW_HUE_SHIFT_DESKTOP, HOURLY_BAR_SHADOW_HUE_SHIFT_MOBILE, HOURLY_BAR_SHADOW_LIGHTNESS_SCALE_DESKTOP, HOURLY_BAR_SHADOW_LIGHTNESS_SCALE_MOBILE, HOURLY_BAR_SHADOW_OFFSET_X_LEFT_DESKTOP, HOURLY_BAR_SHADOW_OFFSET_X_LEFT_MOBILE, HOURLY_BAR_SHADOW_OFFSET_X_RIGHT_DESKTOP, HOURLY_BAR_SHADOW_OFFSET_X_RIGHT_MOBILE, HOURLY_BAR_SHADOW_OFFSET_Y_DESKTOP, HOURLY_BAR_SHADOW_OFFSET_Y_MOBILE, HOURLY_BAR_SHADOW_OPACITY_DESKTOP, HOURLY_BAR_SHADOW_OPACITY_MOBILE, HOURLY_BAR_SHADOW_SATURATION_DESKTOP, HOURLY_BAR_SHADOW_SATURATION_MOBILE, HOURLY_BAR_SHADOW_SPREAD_DESKTOP, HOURLY_BAR_SHADOW_SPREAD_MOBILE, HOURLY_GRADIENTS_ENABLED, HOURLY_GRADIENT_OPACITY_BOTTOM_DESKTOP, HOURLY_GRADIENT_OPACITY_BOTTOM_MOBILE, HOURLY_GRADIENT_OPACITY_MID_DESKTOP, HOURLY_GRADIENT_OPACITY_MID_MOBILE, HOURLY_GRADIENT_OPACITY_TOP_DESKTOP, HOURLY_GRADIENT_OPACITY_TOP_MOBILE, MIN_RAIN_DISPLAY_THRESHOLD } from '../config/forecast-config.js';
import { applyWeatherCellVisuals, classifyWeatherCellVisuals } from '../weather-cells/cell-visuals.js';
import { WEATHER_IMAGE_SCROLL_SPEED_S } from '../config/layout-config.js';
import { initHourlyResizeObserver, resolveHourlyDayLabelRainOverlap, updateLowerGradientPosition } from '../ui/gradient-overlays.js';
import { DUAL_HOURLY_FONT_SIZE, DUAL_HOURLY_LEFT_OFFSET, DUAL_HOURLY_LINE_HEIGHT, DUAL_HOURLY_MIN_HEIGHT_VW, DUAL_HOURLY_ROW_GAP, DUAL_HOURLY_TOP_OFFSET, HOURLY_BAR_BORDER_RADIUS, HOURLY_DAY_LABEL_COLOR_DESKTOP, HOURLY_DAY_LABEL_COLOR_MOBILE, HOURLY_IMAGE_BORDER_RADIUS, HOURLY_LABEL_COLOR, HOURLY_MARGIN_BOTTOM, HOURLY_MARGIN_TOP, HOURLY_MERGE_SAME_TEMP_ENABLED, HOURLY_MERGE_SAME_WEATHER_ENABLED, HOURLY_MIN_HEIGHT_VW, HOURLY_NIGHT_LABEL_COLOR_DESKTOP, HOURLY_NIGHT_LABEL_COLOR_MOBILE, HOURLY_RAIN_FONT_SIZE, HOURLY_TEMP_COLOR, HOURLY_TEMP_FONT_SIZE, TEST_HOURLY_RAIN } from '../config/hourly-config.js';
import { getUpcomingHourly } from '../weather/weather-data.js';
import { getTempColorBucketIndex, tempToColor } from '../ui/temp-colors.js';
import { recordMissingAsset } from '../ui/missing-assets.js';
import { applyWorldClocksConfig } from '../clocks/world-clocks.js';
import { parseHslString } from '../ui/color-utils.js';
import { attachConditionTooltipEvents, formatWeatherCondition } from './condition-tooltip.js';

// Retain active Image() preload objects so iOS Safari JavaScriptCore GC never collects them before onload/onerror
export const _retainedImagePreloads = new Set();

// Helper to apply single-column or multi-column continuous temperature tinge to a gradient cell
export function applyGradientCellColors(gradCell, colors, topA, midA, botA, varPrefix) {
  const validColors = (colors || []).filter(Boolean);
  if (validColors.length === 0) return;

  const allSame = validColors.every(c => c === validColors[0]);
  if (allSame) {
    gradCell.classList.remove('multi-color-gradient');
    gradCell.style.removeProperty('background-image');
    gradCell.style.removeProperty('-webkit-mask-image');
    gradCell.style.removeProperty('mask-image');
    const baseColor = validColors[0];
    const hsl = parseHslString(baseColor);
    if (hsl) {
      const [h, s, l] = hsl;
      gradCell.style.setProperty(`${varPrefix}-gradient-top`, `hsla(${h}, ${s}%, ${l}%, ${topA})`);
      gradCell.style.setProperty(`${varPrefix}-gradient-mid`, `hsla(${h}, ${s}%, ${l}%, ${midA})`);
      gradCell.style.setProperty(`${varPrefix}-gradient-bottom`, `hsla(${h}, ${s}%, ${l}%, ${botA})`);
    } else {
      gradCell.style.setProperty(`${varPrefix}-gradient-top`, `color-mix(in srgb, ${baseColor} ${Math.round(topA * 100)}%, transparent)`);
      gradCell.style.setProperty(`${varPrefix}-gradient-mid`, `color-mix(in srgb, ${baseColor} ${Math.round(midA * 100)}%, transparent)`);
      gradCell.style.setProperty(`${varPrefix}-gradient-bottom`, `color-mix(in srgb, ${baseColor} ${Math.round(botA * 100)}%, transparent)`);
    }
  } else {
    const n = validColors.length;
    const stops = [];
    for (let k = 0; k < n; k++) {
      const startPct = k === 0 ? 0 : ((k + 0.25) / n) * 100;
      const endPct = k === n - 1 ? 100 : ((k + 0.75) / n) * 100;
      stops.push(`${validColors[k]} ${startPct.toFixed(2)}%`);
      stops.push(`${validColors[k]} ${endPct.toFixed(2)}%`);
    }
    gradCell.classList.add('multi-color-gradient');
    gradCell.style.backgroundImage = `linear-gradient(to right, ${stops.join(', ')})`;
    gradCell.style.setProperty(`${varPrefix}-mask-top`, `rgba(0, 0, 0, ${topA})`);
    gradCell.style.setProperty(`${varPrefix}-mask-mid`, `rgba(0, 0, 0, ${midA})`);
    gradCell.style.setProperty(`${varPrefix}-mask-bottom`, `rgba(0, 0, 0, ${botA})`);
  }
}

// Create and update the 24-hour forecast row
export function updateHourlyForecast(data) {
  const containerId = 'hourly-forecast-wrapper';
  let wrapper = document.getElementById(containerId);
  
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.id = containerId;
    wrapper.className = 'hourly-forecast-wrapper';
    
    wrapper.style.marginTop = HOURLY_MARGIN_TOP;
    wrapper.style.marginBottom = HOURLY_MARGIN_BOTTOM;
    
    const dualContainer = document.querySelector('.dualContainer');
    if (dualContainer) {
      dualContainer.style.removeProperty('margin-top'); // Restore original CSS margin since it's back on top
    }
    
    // Insert below the daily forecast (after rain spacer or rain container)
    const rainSpacer = document.getElementById('rain-spacer') || document.querySelector('.rainContainer') || dualContainer;
    if (rainSpacer && rainSpacer.parentNode) {
      rainSpacer.parentNode.insertBefore(wrapper, rainSpacer.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(wrapper);
    }
  }
  
  wrapper.innerHTML = '';
  
  const hourlyData = getUpcomingHourly(data).slice(0, 24);
  if (hourlyData.length === 0) return;
  
  const temps = hourlyData
    .filter(h => typeof h.temp === 'number')
    .map(h => Math.round(h.temp));
  const hourlyMax = temps.length ? Math.max(...temps) : 0;
  const hourlyMin = temps.length ? Math.min(...temps) : 0;
  const range = hourlyMax - hourlyMin;
  
  const barsContainer = document.createElement('div');
  barsContainer.className = 'hourly-bars-container';
  
  const imagesWrapper = document.createElement('div');
  imagesWrapper.className = 'hourly-images-wrapper';

  const imagesContainer = document.createElement('div');
  imagesContainer.className = 'hourly-images-container';

  // Helper to extract weather image path for an hour
  function getHourlyImagePath(hour) {
    if (hour && hour.weather && hour.weather[0] && hour.weather[0].description) {
      const desc = hour.weather[0].description;
      const baseFileName = 'desc-' + desc.toLowerCase().replace(/\s+/g, '-') + '.jpg';
      return 'img/' + baseFileName;
    }
    return 'img/desc-rem.jpg';
  }

  // Build image groups for adjacent hours with identical weather
  const imageGroups = [];
  hourlyData.forEach((hour, index) => {
    const desc = (hour.weather && hour.weather[0] && hour.weather[0].description) ? hour.weather[0].description : '';
    const weatherId = hour?.weather?.[0]?.id;
    const visuals = classifyWeatherCellVisuals(desc, weatherId);
    const imgPath = visuals.key || getHourlyImagePath(hour);
    const lastGroup = imageGroups[imageGroups.length - 1];
    if (HOURLY_MERGE_SAME_WEATHER_ENABLED && lastGroup && lastGroup.imgPath === imgPath) {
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

  imageGroups.forEach(group => {
    const imgCell = document.createElement('div');
    imgCell.className = 'hourly-image';
    imgCell.style.borderRadius = HOURLY_IMAGE_BORDER_RADIUS;
    imgCell.style.gridColumn = `${group.startIndex + 1} / span ${group.span}`;

    const formattedDesc = formatWeatherCondition(group.description);
    if (formattedDesc) {
      attachConditionTooltipEvents(imgCell, formattedDesc);
    }

    if (!applyWeatherCellVisuals(imgCell, group.visuals, group.span, 'hourly')) {
      // Side-scrolling animation
      const randomDelay = -Math.random() * WEATHER_IMAGE_SCROLL_SPEED_S;
      imgCell.style.setProperty('animation', `scroll-weather-bg ${WEATHER_IMAGE_SCROLL_SPEED_S}s linear infinite`, 'important');
      imgCell.style.setProperty('animation-delay', `${randomDelay}s`, 'important');

      const imgPath = group.imgPath || 'img/desc-rem.jpg';
      // Assign backgroundImage synchronously so iOS Safari paints the texture immediately when animation starts
      imgCell.style.backgroundImage = `url('${imgPath}')`;
      if (imgPath !== 'img/desc-rem.jpg') {
        const imgPreload = new Image();
        _retainedImagePreloads.add(imgPreload);
        imgPreload.onload = () => {
          _retainedImagePreloads.delete(imgPreload);
        };
        imgPreload.onerror = () => {
          _retainedImagePreloads.delete(imgPreload);
          imgCell.style.backgroundImage = `url('img/desc-rem.jpg')`;
          recordMissingAsset(imgPath);
        };
        imgPreload.src = imgPath;
      }
    }
    imagesContainer.appendChild(imgCell);
  });

  let gradientsContainer = null;
  if (HOURLY_GRADIENTS_ENABLED) {
    gradientsContainer = document.createElement('div');
    gradientsContainer.className = 'hourly-gradients-container';

    const isMobile = window.innerWidth <= 767;
    const topA = isMobile ? HOURLY_GRADIENT_OPACITY_TOP_MOBILE : HOURLY_GRADIENT_OPACITY_TOP_DESKTOP;
    const midA = isMobile ? HOURLY_GRADIENT_OPACITY_MID_MOBILE : HOURLY_GRADIENT_OPACITY_MID_DESKTOP;
    const botA = isMobile ? HOURLY_GRADIENT_OPACITY_BOTTOM_MOBILE : HOURLY_GRADIENT_OPACITY_BOTTOM_DESKTOP;

    imageGroups.forEach(group => {
      const gradCell = document.createElement('div');
      gradCell.className = `hourly-gradient-cell hourly-gradient-cell-${group.startIndex}`;
      gradCell.style.borderRadius = HOURLY_IMAGE_BORDER_RADIUS;
      gradCell.style.gridColumn = `${group.startIndex + 1} / span ${group.span}`;
      gradCell.dataset.startIndex = group.startIndex;
      gradCell.dataset.span = group.span;

      const groupColors = [];
      for (let k = 0; k < group.span; k++) {
        const hour = hourlyData[group.startIndex + k];
        const tempF = typeof hour?.temp === 'number' ? Math.round(hour.temp) : 0;
        groupColors.push(tempToColor(tempF));
      }
      applyGradientCellColors(gradCell, groupColors, topA, midA, botA, '--hourly-cell');
      gradientsContainer.appendChild(gradCell);
    });
  }
  
  const labelsContainer = document.createElement('div');
  labelsContainer.className = 'hourly-labels-container';
  
  const rainContainer = document.createElement('div');
  rainContainer.className = 'hourly-rain-container';

  // 1. Build and render combined temperature bars for adjacent hours with the same temperature
  const tempBarGroups = [];
  hourlyData.forEach((hour, index) => {
    const tempF = typeof hour.temp === 'number' ? Math.round(hour.temp) : 0;
    const tempC = Math.round((tempF - 32) * 5 / 9);
    const tempDisplay = state.displayUnit === 'C' ? tempC : tempF;
    const lastGroup = tempBarGroups[tempBarGroups.length - 1];
    if (HOURLY_MERGE_SAME_TEMP_ENABLED && lastGroup && lastGroup.tempDisplay === tempDisplay) {
      lastGroup.span += 1;
    } else {
      tempBarGroups.push({
        startIndex: index,
        span: 1,
        tempF: tempF,
        tempC: tempC,
        tempDisplay: tempDisplay
      });
    }
  });

  // Dynamically select the minimum height based on the current mode
  const minHeightVW = state.displayUnit === 'BOTH' ? DUAL_HOURLY_MIN_HEIGHT_VW : HOURLY_MIN_HEIGHT_VW;

  tempBarGroups.forEach((barGroup, groupIdx) => {
    const { startIndex, span, tempF, tempC, tempDisplay } = barGroup;
    const isCombo = span > 1;
    const rawRatio = range > 0 ? (tempF - hourlyMin) / range : 0.5;
    const ratio = Math.max(0, Math.min(1, rawRatio));
    const barColor = tempToColor(tempF) || 'gray';
    const currBucket = getTempColorBucketIndex(tempF);

    const bar = document.createElement('div');
    bar.className = isCombo ? 'hourly-bar hourly-bar-combo' : 'hourly-bar';
    bar.style.gridColumn = `${startIndex + 1} / span ${span}`;
    bar.style.height = `calc(${minHeightVW}vw + (100% - ${minHeightVW}vw) * ${ratio})`;
    bar.style.backgroundColor = barColor;
    bar.style.setProperty('--hourly-bar-bg', barColor);
    bar.style.setProperty('--hourly-bar-fill-z', String(10 + currBucket * 2));
    bar.style.setProperty('--hourly-bar-shadow-z', String(10 + currBucket * 2 + 1));
    bar.style.fontSize = HOURLY_TEMP_FONT_SIZE;
    bar.style.color = HOURLY_TEMP_COLOR;
    bar.style.borderRadius = HOURLY_BAR_BORDER_RADIUS;

    if (state.displayUnit === 'BOTH') {
      if (isCombo) {
        bar.style.paddingLeft = '0';
      }
      const colorStyle = tempF >= 100 ? 'color: hsl(30, 100%, 50%) !important;' : '';
      const glyphCls = tempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
      const scaleStyle = (!isCombo && tempF >= 100) ? `transform: scaleX(0.7) !important; transform-origin: center; ${colorStyle}` : colorStyle;
      const leftOffset = isCombo ? '0vw' : DUAL_HOURLY_LEFT_OFFSET;
      const topLabel = isCombo
        ? `<span style="font-size: ${DUAL_HOURLY_FONT_SIZE} !important;"><span style="opacity: 0; visibility: hidden;" aria-hidden="true">°</span><span class="${glyphCls}" style="font-size: ${DUAL_HOURLY_FONT_SIZE} !important;">${tempF}°</span></span>`
        : `<span class="${glyphCls}" style="font-size: ${DUAL_HOURLY_FONT_SIZE} !important;">${tempF}</span>`;
      const botLabel = isCombo
        ? `<span style="font-size: ${DUAL_HOURLY_FONT_SIZE} !important;"><span style="opacity: 0; visibility: hidden;" aria-hidden="true">°</span><span class="${glyphCls}" style="font-size: ${DUAL_HOURLY_FONT_SIZE} !important;">${tempC}°</span></span>`
        : `<span class="${glyphCls}" style="font-size: ${DUAL_HOURLY_FONT_SIZE} !important;">${tempC}</span>`;
      bar.innerHTML = `<span class="fc-mode-text" style="font-family: 'boldcond', sans-serif; display: inline-flex !important; flex-direction: column; align-items: center; justify-content: center; gap: ${DUAL_HOURLY_ROW_GAP}; font-size: ${DUAL_HOURLY_FONT_SIZE} !important; line-height: ${DUAL_HOURLY_LINE_HEIGHT} !important; position: relative; top: ${DUAL_HOURLY_TOP_OFFSET}; left: ${leftOffset}; ${scaleStyle}">${topLabel}${botLabel}</span>`;
    } else {
      bar.style.paddingLeft = '0';
      const colorStyle = tempF >= 100 ? 'color: hsl(30, 100%, 50%) !important;' : '';
      const glyphCls = tempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
      const scaleStyle = (!isCombo && tempF >= 100)
        ? `transform: scaleX(0.7) !important; transform-origin: center; display: block !important; width: 100% !important; text-align: center !important; position: relative !important; left: -0.3vw !important; ${colorStyle}`
        : `display: block !important; width: 100% !important; text-align: center !important; ${colorStyle}`;
      const labelHtml = isCombo
        ? `<span style="opacity: 0; visibility: hidden;" aria-hidden="true">°</span><span class="${glyphCls}">${tempDisplay}°</span>`
        : `<span class="${glyphCls}">${tempDisplay}</span>`;
      bar.innerHTML = `<span class="fc-mode-text" style="font-family: 'bold', sans-serif; font-size: ${HOURLY_TEMP_FONT_SIZE} !important; ${scaleStyle}">${labelHtml}</span>`;
    }

    // 10° color-change directional shadows:
    // Rendered strictly inside the shadowed cell itself (inset) so the gap between cells stays untouched
    if (HOURLY_BAR_SHADOW_ENABLED) {
      const prevGroup = groupIdx > 0 ? tempBarGroups[groupIdx - 1] : null;
      const nextGroup = groupIdx < tempBarGroups.length - 1 ? tempBarGroups[groupIdx + 1] : null;

      const buildChromaticShadowCss = (targetTempF, isLeft) => {
        const targetColor = tempToColor(targetTempF) || barColor;
        const hsl = parseHslString(targetColor);
        const buildForMode = (mobile) => {
          const offsetX = isLeft
            ? (mobile ? HOURLY_BAR_SHADOW_OFFSET_X_LEFT_MOBILE : HOURLY_BAR_SHADOW_OFFSET_X_LEFT_DESKTOP)
            : (mobile ? HOURLY_BAR_SHADOW_OFFSET_X_RIGHT_MOBILE : HOURLY_BAR_SHADOW_OFFSET_X_RIGHT_DESKTOP);
          const offsetY = mobile ? HOURLY_BAR_SHADOW_OFFSET_Y_MOBILE : HOURLY_BAR_SHADOW_OFFSET_Y_DESKTOP;
          const blur = mobile ? HOURLY_BAR_SHADOW_BLUR_MOBILE : HOURLY_BAR_SHADOW_BLUR_DESKTOP;
          const spread = mobile ? HOURLY_BAR_SHADOW_SPREAD_MOBILE : HOURLY_BAR_SHADOW_SPREAD_DESKTOP;
          const opacity = mobile ? HOURLY_BAR_SHADOW_OPACITY_MOBILE : HOURLY_BAR_SHADOW_OPACITY_DESKTOP;
          const sat = mobile ? HOURLY_BAR_SHADOW_SATURATION_MOBILE : HOURLY_BAR_SHADOW_SATURATION_DESKTOP;
          const lScale = mobile ? HOURLY_BAR_SHADOW_LIGHTNESS_SCALE_MOBILE : HOURLY_BAR_SHADOW_LIGHTNESS_SCALE_DESKTOP;
          const hShift = mobile ? HOURLY_BAR_SHADOW_HUE_SHIFT_MOBILE : HOURLY_BAR_SHADOW_HUE_SHIFT_DESKTOP;

          let shadowColorStr = `rgba(0, 0, 0, ${opacity})`;
          if (hsl) {
            const [h, , l] = hsl;
            const newH = (h + hShift + 360) % 360;
            const newL = Math.max(12, Math.min(65, Math.round(l * lScale)));
            shadowColorStr = `hsla(${newH}, ${sat}%, ${newL}%, ${opacity})`;
          }
          return `inset ${offsetX} ${offsetY} ${blur} ${spread} ${shadowColorStr}`;
        };
        return {
          desktop: buildForMode(false),
          mobile: buildForMode(true)
        };
      };

      // When color steps UP going right (nextGroup is warmer), cast shadow to the left (along this cell's right inner edge)
      if (nextGroup && getTempColorBucketIndex(nextGroup.tempF) > currBucket) {
        const shadowLeftEl = document.createElement('div');
        shadowLeftEl.className = 'hourly-bar-shadow hourly-bar-shadow-left';
        const shadows = buildChromaticShadowCss(tempF, true);
        shadowLeftEl.style.setProperty('--hourly-bar-shadow-left-desktop', shadows.desktop);
        shadowLeftEl.style.setProperty('--hourly-bar-shadow-left-mobile', shadows.mobile);
        bar.appendChild(shadowLeftEl);
      }

      // When color steps DOWN going right (prevGroup is warmer), cast shadow to the right (along this cell's left inner edge)
      if (prevGroup && getTempColorBucketIndex(prevGroup.tempF) > currBucket) {
        const shadowRightEl = document.createElement('div');
        shadowRightEl.className = 'hourly-bar-shadow hourly-bar-shadow-right';
        const shadows = buildChromaticShadowCss(tempF, false);
        shadowRightEl.style.setProperty('--hourly-bar-shadow-right-desktop', shadows.desktop);
        shadowRightEl.style.setProperty('--hourly-bar-shadow-right-mobile', shadows.mobile);
        bar.appendChild(shadowRightEl);
      }
    }

    barsContainer.appendChild(bar);
  });
  
  const isMobileLabel = window.innerWidth <= 767;
  const nightBlueColor = isMobileLabel ? HOURLY_NIGHT_LABEL_COLOR_MOBILE : HOURLY_NIGHT_LABEL_COLOR_DESKTOP;
  const dayLabelColor = isMobileLabel ? HOURLY_DAY_LABEL_COLOR_MOBILE : HOURLY_DAY_LABEL_COLOR_DESKTOP;

  hourlyData.forEach((hour, index) => {
    // Extract live API data
    let pop = typeof hour.pop === 'number' ? hour.pop : 0;
    let rainMm = (hour.rain && typeof hour.rain === 'object' && hour.rain['1h']) ? hour.rain['1h'] : (typeof hour.rain === 'number' ? hour.rain : 0);
    
    // STAGE 1: Override with fake passing storm if testing is enabled
    if (TEST_HOURLY_RAIN) {
        if (index > 4 && index < 15) {
          pop = Math.sin((index - 4) / 10 * Math.PI); // Creates a smooth bell curve from 0 to 1
          rainMm = pop * 4.5; // Maxes out around 0.17 inches
        } else {
          pop = 0;
          rainMm = 0;
        }
    }
    
    // 3. Label
    const label = document.createElement('div');
    label.className = 'hourly-label';
    
    const isNightLabel = hour.weather && hour.weather[0] && hour.weather[0].icon.includes('n');
    const labelColor = isNightLabel ? nightBlueColor : HOURLY_LABEL_COLOR;
    label.style.setProperty('color', labelColor, 'important');
    
    const dateObj = new Date(hour.dt * 1000);
    let hr = dateObj.getHours();
    hr = hr % 12 || 12;
    
    label.innerHTML = `<span class="time-hour" style="font-family: 'bold', sans-serif; font-size: inherit !important; color: inherit !important;">${hr}</span>`;

    // Where there is a blue "12", place the 3-letter new day ("Mon", "Tue", etc.) underneath it
    if (hr === 12 && isNightLabel) {
      const dayDateObj = dateObj.getHours() >= 12
        ? new Date(hour.dt * 1000 + 12 * 3600 * 1000)
        : dateObj;
      const newDayShort = dayDateObj.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);
      const daySpan = document.createElement('span');
      daySpan.className = 'hourly-day-label';
      daySpan.dataset.colIndex = String(index);
      daySpan.textContent = newDayShort;
      daySpan.style.setProperty('color', dayLabelColor, 'important');
      if (index === 0) {
        daySpan.style.left = '0';
        daySpan.style.transform = 'none';
      } else if (index === hourlyData.length - 1) {
        daySpan.style.left = 'auto';
        daySpan.style.right = '0';
        daySpan.style.transform = 'none';
      }
      label.appendChild(daySpan);
    }

    labelsContainer.appendChild(label);
    
    // 4. Rain Cell
    const rainCell = document.createElement('div');
    rainCell.className = 'hourly-rain-cell';
    rainCell.style.fontSize = HOURLY_RAIN_FONT_SIZE;
    rainCell.style.color = '#ffffff'; // Strictly enforce white color inline
    
    const rainInches = rainMm / 25.4;
    const formatted = rainInches.toFixed(2);
    
    if (rainInches >= MIN_RAIN_DISPLAY_THRESHOLD) {
        // Opacity is based on PoP (with a minimum of 0.15 so it's readable)
        rainCell.dataset.hasRain = 'true';
        rainCell.style.opacity = Math.max(0.15, pop);
        rainCell.innerHTML = `<span class="rain-text">${formatted.replace(/^0\./, '.')}"</span>`;
    } else {
        // Completely hide cells under the threshold to keep the UI clean
        rainCell.dataset.hasRain = 'false';
        rainCell.style.opacity = 0;
    }
    rainContainer.appendChild(rainCell);
  });
  
  imagesWrapper.appendChild(imagesContainer);
  if (gradientsContainer) {
    imagesWrapper.appendChild(gradientsContainer);
  }

  wrapper.appendChild(barsContainer);
  wrapper.appendChild(imagesWrapper);
  wrapper.appendChild(labelsContainer);
  wrapper.appendChild(rainContainer);

  // Hide the day label ("Mon", "Tue", etc.) if any blue rain inch square overlaps it
  resolveHourlyDayLabelRainOverlap();

  // Update hourly rain state & refresh world clocks margin to respond to presence/absence of blue rain boxes
  if (typeof applyWorldClocksConfig === 'function') {
    applyWorldClocksConfig();
  }

  updateLowerGradientPosition();
  requestAnimationFrame(() => {
    resolveHourlyDayLabelRainOverlap();
    updateLowerGradientPosition();
    initHourlyResizeObserver();
  });
}

// Update hourly reflection gradient colors on resize or data change
export function updateHourlyGradients(data) {
  const gradContainer = document.querySelector('.hourly-gradients-container');
  if (!gradContainer) return;
  if (!HOURLY_GRADIENTS_ENABLED) {
    gradContainer.style.display = 'none';
    return;
  }
  gradContainer.style.display = '';
  const gradCells = gradContainer.querySelectorAll('.hourly-gradient-cell');
  const hourlyData = getUpcomingHourly(data).slice(0, 24);
  const isMobile = window.innerWidth <= 767;
  const topA = isMobile ? HOURLY_GRADIENT_OPACITY_TOP_MOBILE : HOURLY_GRADIENT_OPACITY_TOP_DESKTOP;
  const midA = isMobile ? HOURLY_GRADIENT_OPACITY_MID_MOBILE : HOURLY_GRADIENT_OPACITY_MID_DESKTOP;
  const botA = isMobile ? HOURLY_GRADIENT_OPACITY_BOTTOM_MOBILE : HOURLY_GRADIENT_OPACITY_BOTTOM_DESKTOP;

  gradCells.forEach((gradCell, index) => {
    const startIndex = parseInt(gradCell.dataset.startIndex ?? index, 10);
    const span = parseInt(gradCell.dataset.span ?? 1, 10);
    const groupColors = [];
    for (let k = 0; k < span; k++) {
      const hour = hourlyData[startIndex + k];
      if (!hour) continue;
      const tempF = typeof hour.temp === 'number' ? Math.round(hour.temp) : 0;
      groupColors.push(tempToColor(tempF));
    }
    applyGradientCellColors(gradCell, groupColors, topA, midA, botA, '--hourly-cell');
  });
}
