// =============================================================================
// forecast/bar-chart.js
// Overlapping bar chart, temperature pointer and day-0 lines.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { formatSlash } from '../core/settings.js';
import { CLOSE_HI_LO_DIFF_THRESHOLD_DESKTOP, CLOSE_HI_LO_DIFF_THRESHOLD_MOBILE, DAILY_BAR_SHADOW_BLUR_DESKTOP, DAILY_BAR_SHADOW_BLUR_MOBILE, DAILY_BAR_SHADOW_ENABLED, DAILY_BAR_SHADOW_HUE_SHIFT_DESKTOP, DAILY_BAR_SHADOW_HUE_SHIFT_MOBILE, DAILY_BAR_SHADOW_INCLUDE_LO_BAR, DAILY_BAR_SHADOW_LIGHTNESS_SCALE_DESKTOP, DAILY_BAR_SHADOW_LIGHTNESS_SCALE_MOBILE, DAILY_BAR_SHADOW_OFFSET_X_LEFT_DESKTOP, DAILY_BAR_SHADOW_OFFSET_X_LEFT_MOBILE, DAILY_BAR_SHADOW_OFFSET_X_RIGHT_DESKTOP, DAILY_BAR_SHADOW_OFFSET_X_RIGHT_MOBILE, DAILY_BAR_SHADOW_OPACITY_DESKTOP, DAILY_BAR_SHADOW_OPACITY_MOBILE, DAILY_BAR_SHADOW_SATURATION_DESKTOP, DAILY_BAR_SHADOW_SATURATION_MOBILE, DAY0_LINES_ANIMATE_WITH_BAR, DAY0_LINES_COLOR_MODE, DAY0_LINES_CUSTOM_COLOR, DAY0_LINES_ENABLED, DAY0_LINES_HEIGHT_DESKTOP, DAY0_LINES_HEIGHT_MOBILE, DAY0_LINES_OPACITY_DESKTOP, DAY0_LINES_OPACITY_MOBILE, LO_BAR_CLOSE_TEXT_Z_INDEX_DESKTOP, LO_BAR_CLOSE_TEXT_Z_INDEX_MOBILE, LO_BAR_CLOSE_Z_INDEX_DESKTOP, TEMP_POINTER_DEFAULT_COLOR, TEMP_POINTER_USE_CURRENT_COLOR, TEMP_POINTER_WIDTH_DESKTOP, TEMP_POINTER_WIDTH_MOBILE } from '../config/forecast-config.js';
import { DAY_LETTER_FONT_SIZE, MIN_TEMP_BAR_HEIGHT_VW } from '../config/hourly-config.js';
import { getTempColorBucketIndex, tempToColor } from '../ui/temp-colors.js';
import { parseHslString } from '../ui/color-utils.js';
import { prevHighTemps, prevLowTemps } from '../weather/display-state.js';

// Update the overlapping bar chart (hiItem and loItem)
export function updateOverlappingBarChart(data) {
  // --- EDITABLE: Font size and line-height exclusively for F&C Dual Temp mode on the 8-day bars ---
  const DUAL_BAR_FONT_SIZE = '4vw'; // Shrunk from default so it fits the F/C text nicely
  const DUAL_BAR_LINE_HEIGHT = '0'; // Tighter line height for the dual numbers
  const DUAL_BAR_TOP_OFFSET = '-0.3vw'; // EDITABLE: Nudge F/C text up (negative) or down (positive)

  const hiItems = document.querySelectorAll('.hiItem');
  const loItems = document.querySelectorAll('.loItem');
  if (!hiItems.length || !loItems.length) return;

  // Safely find or create the day container and items
  let dayContainer = document.querySelector('.dayContainer:not(.forecast-images-container):not(.forecast-gradients-container):not(.forecast-images-wrapper)');
  let dayItems = document.querySelectorAll('.dayItem:not(.forecast-image-cell):not(.forecast-gradient-cell)');
  if (!dayContainer && dayItems.length === 0) {
    const dualContainer = document.querySelector('.dualContainer');
    if (dualContainer && dualContainer.parentNode) {
      dayContainer = document.createElement('div');
      dayContainer.className = 'dayContainer';
      // Insert directly after the dualContainer
      dualContainer.parentNode.insertBefore(dayContainer, dualContainer.nextSibling);

      for (let i = 0; i < 8; i++) {
        const el = document.createElement('div');
        el.className = 'dayItem';
        dayContainer.appendChild(el);
      }
      dayItems = document.querySelectorAll('.dayItem');
    }
  }
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const dailyData = data.daily || [];

  // Pre-extract the 8 daily UPPER (High) temperatures to determine 10° bucket steps across neighbor days
  const dailyHiTempsF = Array.from(hiItems).map((_, i) => {
    const d = dailyData[i];
    return (d && d.temp && typeof d.temp.max === 'number') ? Math.round(d.temp.max) : null;
  });

  // Build pure CSS linear-gradient vertical directional shadows directly on .hiItem and .loItem::after
  // (Zero extra child DOM elements, zero mix-blend-mode:multiply GPU buffers, zero bottom:-4vw overhang onto 8-day images)
  const buildDailyChromaticGradientSide = (targetTempF, isLeftwardFromRightEdge, mobile) => {
    const targetColor = tempToColor(targetTempF) || 'gray';
    const hsl = parseHslString(targetColor);
    const rawOffsetX = isLeftwardFromRightEdge
      ? (mobile ? DAILY_BAR_SHADOW_OFFSET_X_LEFT_MOBILE : DAILY_BAR_SHADOW_OFFSET_X_LEFT_DESKTOP)
      : (mobile ? DAILY_BAR_SHADOW_OFFSET_X_RIGHT_MOBILE : DAILY_BAR_SHADOW_OFFSET_X_RIGHT_DESKTOP);
    const rawBlur = mobile ? DAILY_BAR_SHADOW_BLUR_MOBILE : DAILY_BAR_SHADOW_BLUR_DESKTOP;
    const opacity = mobile ? DAILY_BAR_SHADOW_OPACITY_MOBILE : DAILY_BAR_SHADOW_OPACITY_DESKTOP;
    const sat = mobile ? DAILY_BAR_SHADOW_SATURATION_MOBILE : DAILY_BAR_SHADOW_SATURATION_DESKTOP;
    const lScale = mobile ? DAILY_BAR_SHADOW_LIGHTNESS_SCALE_MOBILE : DAILY_BAR_SHADOW_LIGHTNESS_SCALE_DESKTOP;
    const hShift = mobile ? DAILY_BAR_SHADOW_HUE_SHIFT_MOBILE : DAILY_BAR_SHADOW_HUE_SHIFT_DESKTOP;

    const absOffsetVw = Math.abs(parseFloat(rawOffsetX)) || (mobile ? 1.5 : 1.3);
    const blurVw = Math.abs(parseFloat(rawBlur)) || (mobile ? 1.8 : 1.5);
    const totalWidthVw = absOffsetVw + (blurVw * 0.85);

    const dir = isLeftwardFromRightEdge ? 'to left' : 'to right';
    const makeColorAtAlpha = (a) => {
      const clampedA = Math.max(0, Math.min(1, a)).toFixed(3);
      if (hsl) {
        const [h, , l] = hsl;
        const newH = (h + hShift + 360) % 360;
        // Match the visual depth of mix-blend-mode:multiply over the bar's own color using standard alpha compositing
        const darkL = Math.max(8, Math.min(48, Math.round(l * lScale * 0.52)));
        return `hsla(${newH}, ${sat}%, ${darkL}%, ${clampedA})`;
      }
      return `rgba(0, 0, 0, ${clampedA})`;
    };

    const s1 = (totalWidthVw * 0.25).toFixed(2);
    const s2 = (totalWidthVw * 0.50).toFixed(2);
    const s3 = (totalWidthVw * 0.75).toFixed(2);
    const s4 = totalWidthVw.toFixed(2);

    return `linear-gradient(${dir}, ${makeColorAtAlpha(opacity * 0.88)} 0vw, ${makeColorAtAlpha(opacity * 0.72)} ${s1}vw, ${makeColorAtAlpha(opacity * 0.44)} ${s2}vw, ${makeColorAtAlpha(opacity * 0.14)} ${s3}vw, transparent ${s4}vw)`;
  };

  const applyDailyBarShadows = (barEl, barTempF, castLeftwardFromRightEdge, castRightwardFromLeftEdge) => {
    if (!barEl) return;
    const existingClips = barEl.querySelectorAll('.daily-bar-shadow-clip');
    existingClips.forEach(el => el.remove());

    if (!DAILY_BAR_SHADOW_ENABLED || (!castLeftwardFromRightEdge && !castRightwardFromLeftEdge)) {
      barEl.style.setProperty('--daily-bar-shadow-bg-desktop', 'none');
      barEl.style.setProperty('--daily-bar-shadow-bg-mobile', 'none');
      return;
    }

    const desktopGrads = [];
    const mobileGrads = [];
    if (castLeftwardFromRightEdge) {
      desktopGrads.push(buildDailyChromaticGradientSide(barTempF, true, false));
      mobileGrads.push(buildDailyChromaticGradientSide(barTempF, true, true));
    }
    if (castRightwardFromLeftEdge) {
      desktopGrads.push(buildDailyChromaticGradientSide(barTempF, false, false));
      mobileGrads.push(buildDailyChromaticGradientSide(barTempF, false, true));
    }

    barEl.style.setProperty('--daily-bar-shadow-bg-desktop', desktopGrads.join(', '));
    barEl.style.setProperty('--daily-bar-shadow-bg-mobile', mobileGrads.join(', '));
  };

  // The API returns today (index 0) + 7 days = 8 days total.
  hiItems.forEach((item, index) => {
    const dayData = dailyData[index];
    if (!dayData || !dayData.temp) return;

    const hiTempF = Math.round(dayData.temp.max);
    const loTempF = Math.round(dayData.temp.min);

    // 10° color-change directional shadow decisions based strictly on the UPPER (High) temperature
    const currHiBucket = getTempColorBucketIndex(hiTempF);
    const prevHiTempF = index > 0 ? dailyHiTempsF[index - 1] : null;
    const nextHiTempF = index < dailyHiTempsF.length - 1 ? dailyHiTempsF[index + 1] : null;
    // Next day's upper temp is in a warmer 10° bucket -> cast shadow leftward along this bar's right inner edge
    const castLeftwardFromRightEdge = (nextHiTempF !== null) && (getTempColorBucketIndex(nextHiTempF) > currHiBucket);
    // Previous day's upper temp is in a warmer 10° bucket -> cast shadow rightward along this bar's left inner edge
    const castRightwardFromLeftEdge = (prevHiTempF !== null) && (getTempColorBucketIndex(prevHiTempF) > currHiBucket);

    const isPhone = window.innerWidth < 768;
    const closeThreshold = isPhone ? CLOSE_HI_LO_DIFF_THRESHOLD_MOBILE : CLOSE_HI_LO_DIFF_THRESHOLD_DESKTOP;
    const isCloseHiLo = (hiTempF - loTempF) <= closeThreshold;
    const loItem = loItems[index];

    if (isCloseHiLo) {
      item.classList.add('close-hi-lo');
      if (loItem) loItem.classList.add('close-hi-lo');
    } else {
      item.classList.remove('close-hi-lo');
      if (loItem) loItem.classList.remove('close-hi-lo');
    }
    
    const hiTempDisplay = state.displayUnit === 'C' ? Math.round((hiTempF - 32) * 5 / 9) : hiTempF;
    const loTempDisplay = state.displayUnit === 'C' ? Math.round((loTempF - 32) * 5 / 9) : loTempF;

    // Calculate height percentages based on dynamic temp range
    // Map temps to ratio: tempRangeMin = 0.0, tempRangeMax = 1.0
    const range = state.tempRangeMax - state.tempRangeMin;
    const hiRatio = Math.max(0, Math.min(1, range > 0 ? (hiTempF - state.tempRangeMin) / range : 0.5));
    const loRatio = Math.max(0, Math.min(1, range > 0 ? (loTempF - state.tempRangeMin) / range : 0.5));

    // Check for High temperature change animation (Index 0 to 7)
    const shouldAnimateHigh = prevHighTemps[index] !== null && prevHighTemps[index] !== hiTempF;

    if (shouldAnimateHigh) {
      // Stage 1: Animate height DOWN to the level of the corresponding "low" cell
      const oldHiTemp = prevHighTemps[index];
      const oldHiRatio = Math.max(0, Math.min(1, range > 0 ? (oldHiTemp - state.tempRangeMin) / range : 0.5));
      const oldHeightStr = `calc(${MIN_TEMP_BAR_HEIGHT_VW}vw + (100% - ${MIN_TEMP_BAR_HEIGHT_VW}vw) * ${oldHiRatio})`;
      const loHeightStr = `calc(${MIN_TEMP_BAR_HEIGHT_VW}vw + (100% - ${MIN_TEMP_BAR_HEIGHT_VW}vw) * ${loRatio})`;
      const targetHeightStr = `calc(${MIN_TEMP_BAR_HEIGHT_VW}vw + (100% - ${MIN_TEMP_BAR_HEIGHT_VW}vw) * ${hiRatio})`;

      // Instantly set to old height and bring high bar to front during animation so text is visible on top
      item.style.height = oldHeightStr;
      item.style.zIndex = '10'; // Bring in front of low bar (which is z-index 2)
      item.classList.add('animating-change');
      
      const setHiItemContent = (el, isDay0, html) => {
        if (isDay0) {
          const linesEl = el.querySelector('#day0-temp-lines');
          el.innerHTML = html;
          if (linesEl) {
            el.insertBefore(linesEl, el.firstChild);
          }
        } else {
          el.innerHTML = html;
        }
      };

      // Populate the OLD temperature text initially
      const oldHiTempDisplay = state.displayUnit === 'C' ? Math.round((oldHiTemp - 32) * 5 / 9) : oldHiTemp;
      if (state.displayUnit === 'BOTH') {
        const oldHiTempC = Math.round((oldHiTemp - 32) * 5 / 9);
        const colorStyle = oldHiTemp >= 100 ? 'color: hsl(30, 100%, 50%) !important;' : 'color: var(--theBrown);';
        const glyphCls = oldHiTemp >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
        setHiItemContent(item, index === 0, `<span class="fc-mode-text ${glyphCls}" style="font-family: 'boldcond', sans-serif; font-size: ${DUAL_BAR_FONT_SIZE} !important; line-height: ${DUAL_BAR_LINE_HEIGHT} !important; position: relative; z-index: var(--hi-bar-text-z-index, 25); top: ${DUAL_BAR_TOP_OFFSET}; ${colorStyle}">${oldHiTemp}${formatSlash()}${oldHiTempC}</span>`);
      } else {
        const colorStyle = oldHiTemp >= 100 ? 'style="color: hsl(30, 100%, 50%) !important; position: relative; z-index: var(--hi-bar-text-z-index, 25);"' : 'style="color: var(--theBrown); position: relative; z-index: var(--hi-bar-text-z-index, 25);"';
        const glyphCls = oldHiTemp >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
        setHiItemContent(item, index === 0, `<span ${colorStyle}><span style="display: inline; opacity: 0;">°</span><span class="${glyphCls}">${oldHiTempDisplay}°</span></span>`);
      }
      item.style.backgroundColor = tempToColor(oldHiTemp) || '';
      applyDailyBarShadows(item, oldHiTemp, castLeftwardFromRightEdge, castRightwardFromLeftEdge);
      item.style.opacity = '1';

      // Force reflow
      void item.offsetHeight;

      // Step 1: Animate height down to the low cell height (using setTimeout to ensure transition is registered)
      setTimeout(() => {
        item.style.height = loHeightStr;
        if (index === 0 && DAY0_LINES_ANIMATE_WITH_BAR) {
          animateDay0TempLinesDown();
        }
      }, 20);

      // Step 2: After 800ms, update the temp text/colors and animate back UP to the new temperature
      setTimeout(() => {
        // Update colors to match the new high temperature
        item.style.backgroundColor = tempToColor(hiTempF) || '';
        
        if (state.displayUnit === 'BOTH') {
          const hiTempC = Math.round((hiTempF - 32) * 5 / 9);
          const colorStyle = hiTempF >= 100 ? 'color: hsl(30, 100%, 50%) !important;' : 'color: var(--theBrown);';
          const glyphCls = hiTempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
          setHiItemContent(item, index === 0, `<span class="fc-mode-text ${glyphCls}" style="font-family: 'boldcond', sans-serif; font-size: ${DUAL_BAR_FONT_SIZE} !important; line-height: ${DUAL_BAR_LINE_HEIGHT} !important; position: relative; z-index: var(--hi-bar-text-z-index, 25); top: ${DUAL_BAR_TOP_OFFSET}; ${colorStyle}">${hiTempF}${formatSlash()}${hiTempC}</span>`);
        } else {
          const colorStyle = hiTempF >= 100 ? 'style="color: hsl(30, 100%, 50%) !important; position: relative; z-index: var(--hi-bar-text-z-index, 25);"' : 'style="color: var(--theBrown); position: relative; z-index: var(--hi-bar-text-z-index, 25);"';
          const glyphCls = hiTempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
          setHiItemContent(item, index === 0, `<span ${colorStyle}><span style="display: inline; opacity: 0;">°</span><span class="${glyphCls}">${hiTempDisplay}°</span></span>`);
        }
        applyDailyBarShadows(item, hiTempF, castLeftwardFromRightEdge, castRightwardFromLeftEdge);
        
        // Animate back up to the new high cell height
        item.style.height = targetHeightStr;
        if (index === 0 && DAY0_LINES_ANIMATE_WITH_BAR) {
          animateDay0TempLinesUp(data);
        }

        // Clean up transition property and restore z-index after completion (another 800ms)
        setTimeout(() => {
          item.classList.remove('animating-change');
          item.style.zIndex = ''; // Restore default (underneath low bar)
          if (index === 0) {
            if (DAY0_LINES_ANIMATE_WITH_BAR) {
              finishDay0TempLinesAnimation(data);
            }
            updateTempPointer(data);
          }
        }, 800);
      }, 820);

    } else {
      // Normal update (non-animated)
      item.style.height = `calc(${MIN_TEMP_BAR_HEIGHT_VW}vw + (100% - ${MIN_TEMP_BAR_HEIGHT_VW}vw) * ${hiRatio})`;
      const setHiItemContent = (el, isDay0, html) => {
        if (isDay0) {
          const linesEl = el.querySelector('#day0-temp-lines');
          el.innerHTML = html;
          if (linesEl) {
            el.insertBefore(linesEl, el.firstChild);
          }
        } else {
          el.innerHTML = html;
        }
      };
      if (state.displayUnit === 'BOTH') {
        const hiTempC = Math.round((hiTempF - 32) * 5 / 9);
        const colorStyle = hiTempF >= 100 ? 'color: hsl(30, 100%, 50%) !important;' : 'color: var(--theBrown);';
        const glyphCls = hiTempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
        setHiItemContent(item, index === 0, `<span class="fc-mode-text ${glyphCls}" style="font-family: 'boldcond', sans-serif; font-size: ${DUAL_BAR_FONT_SIZE} !important; line-height: ${DUAL_BAR_LINE_HEIGHT} !important; position: relative; z-index: var(--hi-bar-text-z-index, 25); top: ${DUAL_BAR_TOP_OFFSET}; ${colorStyle}">${hiTempF}${formatSlash()}${hiTempC}</span>`);
      } else {
        const colorStyle = hiTempF >= 100 ? 'style="color: hsl(30, 100%, 50%) !important; position: relative; z-index: var(--hi-bar-text-z-index, 25);"' : 'style="color: var(--theBrown); position: relative; z-index: var(--hi-bar-text-z-index, 25);"';
        const glyphCls = hiTempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
        setHiItemContent(item, index === 0, `<span ${colorStyle}><span style="display: inline; opacity: 0;">°</span><span class="${glyphCls}">${hiTempDisplay}°</span></span>`);
      }
      item.style.backgroundColor = tempToColor(hiTempF) || '';
      applyDailyBarShadows(item, hiTempF, castLeftwardFromRightEdge, castRightwardFromLeftEdge);
      item.style.opacity = '1';
      if (index === 0) {
        updateDay0TempLines(data);
      }
    }

    // Track the high temp
    prevHighTemps[index] = hiTempF;

    // Set height, text, and color for Low bars
    if (loItem) {
      const loTextZIndex = isCloseHiLo ? (isPhone ? LO_BAR_CLOSE_TEXT_Z_INDEX_MOBILE : LO_BAR_CLOSE_TEXT_Z_INDEX_DESKTOP) : 10;
      const shouldAnimateLow = prevLowTemps[index] !== null && prevLowTemps[index] !== loTempF;

      if (shouldAnimateLow) {
        // Stage 1: Animate height DOWN to nothing (0px)
        const oldLoTemp = prevLowTemps[index];
        const oldLoRatio = Math.max(0, Math.min(1, range > 0 ? (oldLoTemp - state.tempRangeMin) / range : 0.5));
        const oldLoHeightStr = `calc(${MIN_TEMP_BAR_HEIGHT_VW}vw + (100% - ${MIN_TEMP_BAR_HEIGHT_VW}vw) * ${oldLoRatio})`;
        const targetLoHeightStr = `calc(${MIN_TEMP_BAR_HEIGHT_VW}vw + (100% - ${MIN_TEMP_BAR_HEIGHT_VW}vw) * ${loRatio})`;

        // Instantly set to old height, set overflow to hidden to mask the text, and lift to z-index (on top of high bar)
        loItem.style.height = oldLoHeightStr;
        loItem.style.zIndex = isCloseHiLo ? String(LO_BAR_CLOSE_Z_INDEX_DESKTOP) : '11';
        loItem.style.overflow = 'hidden';
        loItem.classList.add('animating-change');

        // Populate the OLD temperature text initially
        const oldLoTempDisplay = state.displayUnit === 'C' ? Math.round((oldLoTemp - 32) * 5 / 9) : oldLoTemp;
        if (state.displayUnit === 'BOTH') {
          const oldLoTempC = Math.round((oldLoTemp - 32) * 5 / 9);
          const colorStyle = oldLoTemp >= 100 ? 'color: hsl(30, 100%, 50%) !important;' : 'color: var(--theBrown);';
          const glyphCls = oldLoTemp >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
          loItem.innerHTML = `<span class="fc-mode-text ${glyphCls}" style="font-family: 'boldcond', sans-serif; font-size: ${DUAL_BAR_FONT_SIZE} !important; line-height: ${DUAL_BAR_LINE_HEIGHT} !important; position: relative; z-index: ${loTextZIndex}; top: ${DUAL_BAR_TOP_OFFSET}; ${colorStyle}">${oldLoTemp}${formatSlash()}${oldLoTempC}</span>`;
        } else {
          const colorStyle = oldLoTemp >= 100 ? `style="color: hsl(30, 100%, 50%) !important; position: relative; z-index: ${loTextZIndex};"` : `style="color: var(--theBrown); position: relative; z-index: ${loTextZIndex};"`;
          const glyphCls = oldLoTemp >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
          loItem.innerHTML = `<span ${colorStyle}><span style="display: inline; opacity: 0;">°</span><span class="${glyphCls}">${oldLoTempDisplay}°</span></span>`;
        }
        const oldLoColor = tempToColor(oldLoTemp) || '';
        loItem.style.backgroundColor = oldLoColor;
        loItem.style.setProperty('--lo-item-bg', oldLoColor);
        if (DAILY_BAR_SHADOW_INCLUDE_LO_BAR) {
          applyDailyBarShadows(loItem, oldLoTemp, castLeftwardFromRightEdge, castRightwardFromLeftEdge);
        } else {
          applyDailyBarShadows(loItem, oldLoTemp, false, false);
        }
        loItem.style.opacity = '1';

        // Force reflow
        void loItem.offsetHeight;

        // Step 1: Animate height down to 0px (masking the text)
        setTimeout(() => {
          loItem.style.height = '0px';
        }, 20);

        // Step 2: After 800ms, update the temp text/colors and animate back UP to the new temperature
        setTimeout(() => {
          const newLoColor = tempToColor(loTempF) || '';
          loItem.style.backgroundColor = newLoColor;
          loItem.style.setProperty('--lo-item-bg', newLoColor);

          if (state.displayUnit === 'BOTH') {
            const loTempC = Math.round((loTempF - 32) * 5 / 9);
            const colorStyle = loTempF >= 100 ? 'color: hsl(30, 100%, 50%) !important;' : 'color: var(--theBrown);';
            const glyphCls = loTempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
            loItem.innerHTML = `<span class="fc-mode-text ${glyphCls}" style="font-family: 'boldcond', sans-serif; font-size: ${DUAL_BAR_FONT_SIZE} !important; line-height: ${DUAL_BAR_LINE_HEIGHT} !important; position: relative; z-index: ${loTextZIndex}; top: ${DUAL_BAR_TOP_OFFSET}; ${colorStyle}">${loTempF}${formatSlash()}${loTempC}</span>`;
          } else {
            const colorStyle = loTempF >= 100 ? `style="color: hsl(30, 100%, 50%) !important; position: relative; z-index: ${loTextZIndex};"` : `style="color: var(--theBrown); position: relative; z-index: ${loTextZIndex};"`;
            const glyphCls = loTempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
            loItem.innerHTML = `<span ${colorStyle}><span style="display: inline; opacity: 0;">°</span><span class="${glyphCls}">${loTempDisplay}°</span></span>`;
          }
          if (DAILY_BAR_SHADOW_INCLUDE_LO_BAR) {
            applyDailyBarShadows(loItem, loTempF, castLeftwardFromRightEdge, castRightwardFromLeftEdge);
          } else {
            applyDailyBarShadows(loItem, loTempF, false, false);
          }

          // Animate back up to the new low cell height
          loItem.style.height = targetLoHeightStr;

          // Clean up transition property, overflow and z-index after completion
          setTimeout(() => {
            loItem.classList.remove('animating-change');
            loItem.style.zIndex = '';
            loItem.style.overflow = '';
            if (index === 0) {
              updateTempPointer(data);
            }
          }, 800);
        }, 820);

      } else {
        // Normal update (non-animated)
        loItem.style.height = `calc(${MIN_TEMP_BAR_HEIGHT_VW}vw + (100% - ${MIN_TEMP_BAR_HEIGHT_VW}vw) * ${loRatio})`;
        
        if (state.displayUnit === 'BOTH') {
          const loTempC = Math.round((loTempF - 32) * 5 / 9);
          const colorStyle = loTempF >= 100 ? 'color: hsl(30, 100%, 50%) !important;' : 'color: var(--theBrown);';
          const glyphCls = loTempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
          loItem.innerHTML = `<span class="fc-mode-text ${glyphCls}" style="font-family: 'boldcond', sans-serif; font-size: ${DUAL_BAR_FONT_SIZE} !important; line-height: ${DUAL_BAR_LINE_HEIGHT} !important; position: relative; z-index: ${loTextZIndex}; top: ${DUAL_BAR_TOP_OFFSET}; ${colorStyle}">${loTempF}${formatSlash()}${loTempC}</span>`;
        } else {
          const colorStyle = loTempF >= 100 ? `style="color: hsl(30, 100%, 50%) !important; position: relative; z-index: ${loTextZIndex};"` : `style="color: var(--theBrown); position: relative; z-index: ${loTextZIndex};"`;
          const glyphCls = loTempF >= 100 ? 'temp-glyph-fill-100s' : 'temp-glyph-fill';
          loItem.innerHTML = `<span ${colorStyle}><span style="display: inline; opacity: 0;">°</span><span class="${glyphCls}">${loTempDisplay}°</span></span>`;
        }
        const normalLoColor = tempToColor(loTempF) || '';
        loItem.style.backgroundColor = normalLoColor;
        loItem.style.setProperty('--lo-item-bg', normalLoColor);
        if (DAILY_BAR_SHADOW_INCLUDE_LO_BAR) {
          applyDailyBarShadows(loItem, loTempF, castLeftwardFromRightEdge, castRightwardFromLeftEdge);
        } else {
          applyDailyBarShadows(loItem, loTempF, false, false);
        }
        loItem.style.opacity = '1';
      }
    }

    // Track the low temp
    prevLowTemps[index] = loTempF;

    // Set text for Day items
    if (dayItems[index] && dayData.dt) {
      const dateObj = new Date(dayData.dt * 1000);
      dayItems[index].innerHTML = `<span class="day-letter" style="font-size: ${DAY_LETTER_FONT_SIZE}; font-family: 'light', sans-serif; opacity: 1; font-weight: normal; color: white;">${dayNames[dateObj.getDay()]}</span> <span style="font-family: 'bold', sans-serif;">${dateObj.getDate()}</span>`;
    }
  });
}

// EDITABLE: Update the temperature pointer position based on current temp
export function updateTempPointer(data) {
  const pointer = document.getElementById('temp-pointer');
  if (!pointer) return;

  const currentTemp = data?.current?.temp;
  const hiTemp = data?.daily?.[0]?.temp?.max;
  const loTemp = data?.daily?.[0]?.temp?.min;

  // Guard: Need all three values to position the pointer
  if (typeof currentTemp !== 'number' || typeof hiTemp !== 'number' || typeof loTemp !== 'number') {
    pointer.style.opacity = '0'; // Hide if data unavailable
    return;
  }

  // Get the first hi/lo cell elements (today's cells)
  const hiItem = document.querySelector('.hiItem-0');
  const loItem = document.querySelector('.loItem-0');
  if (!hiItem || !loItem) {
    pointer.style.opacity = '0';
    return;
  }

  // Get the container to calculate position relative to
  const dualContainer = document.querySelector('.dualContainer');
  if (!dualContainer) {
    pointer.style.opacity = '0';
    return;
  }

  // Temporarily disable transition for immediate positioning
  const hadTransition = pointer.style.transition;
  pointer.style.transition = 'none';
  
  // Force layout recalculation to ensure we get accurate measurements
  void hiItem.offsetHeight;
  void loItem.offsetHeight;
  void dualContainer.offsetHeight;

  // Calculate the vertical position of hi and lo items
  const containerRect = dualContainer.getBoundingClientRect();
  const hiRect = hiItem.getBoundingClientRect();
  const loRect = loItem.getBoundingClientRect();

  // The pointer should be positioned between the TOP of the lo bar and the TOP of the hi bar
  // Top of hi bar = where today's high temp is positioned
  // Top of lo bar = where today's low temp is positioned
  const hiTop = hiRect.top;
  const loTop = loRect.top;
  const barRange = loTop - hiTop; // Distance between the two tops (lo is below hi)

  // Calculate where current temp falls between today's lo and hi
  // If currentTemp = hiTemp, ratio = 1.0 (at hiTop)
  // If currentTemp = loTemp, ratio = 0.0 (at loTop)
  const tempRange = hiTemp - loTemp;
  let ratio = tempRange > 0 ? (currentTemp - loTemp) / tempRange : 0.5;
  
  console.log(`🎯 TEMP POINTER CALC - Current: ${currentTemp}°, Lo: ${loTemp}°, Hi: ${hiTemp}°`);
  console.log(`🎯 TEMP POINTER CALC - Temp Range: ${tempRange}°, Raw Ratio: ${ratio.toFixed(4)}`);
  console.log(`🎯 TEMP POINTER CALC - (${currentTemp} - ${loTemp}) / ${tempRange} = ${ratio.toFixed(4)}`);
  
  // Clamp ratio to 0-1 range (current temp might be outside hi/lo range)
  ratio = Math.max(0, Math.min(1, ratio));
  
  console.log(`🎯 TEMP POINTER CALC - Clamped Ratio: ${ratio.toFixed(4)}`);

  // Calculate position: start from loTop, move up by ratio * barRange
  // Check if bars are actively in the "dip down, dip back up" animation
  const isAnimating = hiItem.classList.contains('animating-change') || loItem.classList.contains('animating-change');
  const isDipCorrupted = (tempRange >= 3 && barRange <= 5);

  let pointerY;
  if (!isAnimating && !isDipCorrupted && barRange > 0) {
    // Normal state: Bars are at rest, calculate directly from rendered element tops
    // ratio = 0.0 means at loTop (today's low), ratio = 1.0 means at hiTop (today's high)
    pointerY = (loTop - containerRect.top) - (ratio * barRange);
  } else {
    // Animating or collapsed state: Calculate target position mathematically to prevent the pointer
    // from being dragged down to ~77° while the high bar dips down to the low bar
    const range = state.tempRangeMax - state.tempRangeMin;
    const clampedTemp = Math.max(loTemp, Math.min(hiTemp, currentTemp));
    const currentRatio = range > 0 ? (clampedTemp - state.tempRangeMin) / range : 0.5;
    const clampedRatio = Math.max(0, Math.min(1, currentRatio));

    const hiContainer = document.querySelector('.hiContainer');
    let availableHeight = 0;
    if (hiContainer) {
      const hiContainerStyle = window.getComputedStyle(hiContainer);
      const paddingTop = parseFloat(hiContainerStyle.paddingTop) || 0;
      const paddingBottom = parseFloat(hiContainerStyle.paddingBottom) || 0;
      availableHeight = hiContainer.clientHeight - paddingTop - paddingBottom;
    }
    if (availableHeight <= 0) {
      availableHeight = containerRect.height;
    }

    const minBarHeightPx = window.innerWidth * (MIN_TEMP_BAR_HEIGHT_VW / 100);
    const fullScalePx = Math.max(0, availableHeight - minBarHeightPx);
    const targetBarHeight = minBarHeightPx + fullScalePx * clampedRatio;
    const baselineY = (hiRect.bottom || loRect.bottom) - containerRect.top;
    pointerY = baselineY - targetBarHeight;
  }

  // Position the pointer
  // EDITABLE: Position pointer so its RIGHT edge aligns with right edge of today's temperature bar
  // Calculate width dynamically from configuration to avoid offsetWidth issues
  const isMobile = window.innerWidth <= 767;
  const widthStr = isMobile ? TEMP_POINTER_WIDTH_MOBILE : TEMP_POINTER_WIDTH_DESKTOP;
  const vwVal = parseFloat(widthStr) || 1.732;
  const pointerWidth = window.innerWidth * (vwVal / 100);
  const pointerLeft = (hiRect.right - containerRect.left) - pointerWidth;
  
  // Apply dynamic temp color to pointer if configured
  if (TEMP_POINTER_USE_CURRENT_COLOR) {
    const pointerColor = tempToColor(currentTemp);
    pointer.style.setProperty('--temp-pointer-color', pointerColor || TEMP_POINTER_DEFAULT_COLOR);
  } else {
    pointer.style.setProperty('--temp-pointer-color', TEMP_POINTER_DEFAULT_COLOR);
  }

  // Set position relative to dualContainer (center the pointer vertically on the calculated Y position)
  pointer.style.left = `${pointerLeft}px`;
  pointer.style.top = `${pointerY}px`;
  pointer.style.transform = 'translateY(-50%)'; // Center on the temp position
  pointer.style.opacity = '1'; // Show the pointer
  
  // Re-enable transition after a frame
  requestAnimationFrame(() => {
    pointer.style.transition = hadTransition || 'top 0.5s ease-out, opacity 0.3s ease';
  });

  console.log(`Temp pointer: current=${currentTemp}°, today's range=${loTemp}°-${hiTemp}°, ratio=${ratio.toFixed(2)}, Y=${pointerY.toFixed(1)}px, hiTop=${hiTop.toFixed(1)}, loTop=${loTop.toFixed(1)}, barRange=${barRange.toFixed(1)}`);
  console.log(`🎯 VISIBLE TEMPS - Hi Bar displays: ${hiItem.textContent}, Lo Bar displays: ${loItem.textContent}`);

  // Update Day 0 high box 10-degree horizontal lines
  updateDay0TempLines(data);
}

// EDITABLE: Update horizontal lines depicting every 10° on Day 0 high temperature box
export function updateDay0TempLines(data) {
  let linesContainer = document.getElementById('day0-temp-lines');
  if (!DAY0_LINES_ENABLED) {
    if (linesContainer) linesContainer.innerHTML = '';
    return;
  }

  const currentTemp = data?.current?.temp;
  const hiTemp = data?.daily?.[0]?.temp?.max;
  const loTemp = data?.daily?.[0]?.temp?.min;

  if (typeof currentTemp !== 'number' || typeof hiTemp !== 'number' || typeof loTemp !== 'number') {
    if (linesContainer) linesContainer.innerHTML = '';
    return;
  }

  const hiItem = document.querySelector('.hiItem-0');
  const loItem = document.querySelector('.loItem-0');
  const dualContainer = document.querySelector('.dualContainer');
  if (!hiItem || !loItem || !dualContainer) return;

  if (hiItem.classList.contains('animating-change') && DAY0_LINES_ANIMATE_WITH_BAR) {
    return; // Do not interrupt active up/down animation
  }

  if (!linesContainer) {
    linesContainer = document.createElement('div');
    linesContainer.id = 'day0-temp-lines';
    linesContainer.className = 'day0-temp-lines';
    hiItem.insertBefore(linesContainer, hiItem.firstChild);
  } else if (!hiItem.contains(linesContainer)) {
    hiItem.insertBefore(linesContainer, hiItem.firstChild);
  }

  const containerRect = dualContainer.getBoundingClientRect();
  const hiRect = hiItem.getBoundingClientRect();
  const loRect = loItem.getBoundingClientRect();

  const hiTop = hiRect.top;
  const loTop = loRect.top;
  let barRange = loTop - hiTop;
  const tempRange = hiTemp - loTemp;

  if (tempRange <= 0) {
    linesContainer.innerHTML = '';
    return;
  }

  // Mathematical fallback if DOM layout measurements are not yet settled (barRange <= 0)
  if (barRange <= 0 || containerRect.height <= 0) {
    const range = state.tempRangeMax - state.tempRangeMin;
    const hiRatio = range > 0 ? (hiTemp - state.tempRangeMin) / range : 0.5;
    const loRatio = range > 0 ? (loTemp - state.tempRangeMin) / range : 0.5;
    const minHeightPx = window.innerWidth * (MIN_TEMP_BAR_HEIGHT_VW / 100);
    const availableH = (containerRect.height || (window.innerWidth * 0.35)) - minHeightPx;
    const targetHiHeight = minHeightPx + availableH * hiRatio;
    const loHeight = minHeightPx + availableH * loRatio;
    barRange = Math.max(1, targetHiHeight - loHeight);
  }

  const isMobile = window.innerWidth <= 767;
  const lineHeight = isMobile ? DAY0_LINES_HEIGHT_MOBILE : DAY0_LINES_HEIGHT_DESKTOP;
  const lineOpacity = isMobile ? DAY0_LINES_OPACITY_MOBILE : DAY0_LINES_OPACITY_DESKTOP;

  // The color of the horizontal line
  let defaultLineColor;
  if (DAY0_LINES_CUSTOM_COLOR) {
    defaultLineColor = DAY0_LINES_CUSTOM_COLOR;
  } else if (DAY0_LINES_COLOR_MODE === 'current_minus_10') {
    defaultLineColor = tempToColor(currentTemp - 10) || 'white';
  } else if (DAY0_LINES_COLOR_MODE === 'current_plus_10') {
    defaultLineColor = tempToColor(currentTemp + 10) || 'white';
  } else {
    defaultLineColor = tempToColor(currentTemp) || 'white';
  }

  // Depict every 10 degrees within today's range (e.g. 80, 90, 100)
  const isCelsius = state.displayUnit === 'C';
  const displayLo = isCelsius ? (loTemp - 32) * 5 / 9 : loTemp;
  const displayHi = isCelsius ? (hiTemp - 32) * 5 / 9 : hiTemp;

  const startStep = Math.ceil(displayLo / 10) * 10;
  const endStep = Math.floor(displayHi / 10) * 10;

  const targetSteps = [];
  for (let s = startStep; s <= endStep; s += 10) {
    targetSteps.push(s);
  }

  // Reuse or recreate line elements
  let lineElements = Array.from(linesContainer.querySelectorAll('.day0-temp-line'));
  if (lineElements.length !== targetSteps.length) {
    linesContainer.innerHTML = '';
    lineElements = targetSteps.map(deg => {
      const line = document.createElement('div');
      line.className = `day0-temp-line day0-temp-line-${deg}`;
      linesContainer.appendChild(line);
      return line;
    });
  }

  targetSteps.forEach((deg, i) => {
    const line = lineElements[i];
    if (!line) return;

    const tempF = isCelsius ? (deg * 9 / 5) + 32 : deg;
    const ratio = Math.max(0, Math.min(1, (tempF - loTemp) / tempRange));
    const lineY = (1 - ratio) * barRange;

    let lineColor = defaultLineColor;
    if (DAY0_LINES_COLOR_MODE === 'line_temp') {
      lineColor = tempToColor(tempF) || defaultLineColor;
    } else if (DAY0_LINES_COLOR_MODE === 'line_temp_minus_10') {
      lineColor = tempToColor(tempF - 10) || defaultLineColor;
    } else if (DAY0_LINES_COLOR_MODE === 'line_temp_plus_10') {
      lineColor = tempToColor(tempF + 10) || defaultLineColor;
    }

    line.classList.remove('animating-change');
    line.style.left = '0';
    line.style.width = '100%';
    line.style.top = `${lineY}px`;
    line.style.height = lineHeight;
    line.style.transform = 'translateY(-50%)';
    line.style.backgroundColor = lineColor;
    line.style.opacity = String(lineOpacity);
    line.style.setProperty('opacity', String(lineOpacity));
    line.setAttribute('data-temp', deg);
    line.title = `${deg}°`;
  });

  // Ensure the temperature text span in hiItem sits above the lines
  const span = hiItem.querySelector('span');
  if (span) {
    span.style.position = 'relative';
    span.style.zIndex = 'var(--hi-bar-text-z-index, 25)';
  }
}

// EDITABLE: Animate Day 0 10° lines down to low cell top during bar dip animation
function animateDay0TempLinesDown() {
  if (!DAY0_LINES_ENABLED || !DAY0_LINES_ANIMATE_WITH_BAR) return;
  const linesContainer = document.getElementById('day0-temp-lines');
  const hiItem = document.querySelector('.hiItem-0');
  const loItem = document.querySelector('.loItem-0');
  if (!linesContainer || !hiItem || !loItem) return;

  const loRect = loItem.getBoundingClientRect();
  const hiRect = hiItem.getBoundingClientRect();
  const collapseY = Math.max(0, loRect.top - hiRect.top);

  const lines = linesContainer.querySelectorAll('.day0-temp-line');
  lines.forEach(line => {
    line.classList.add('animating-change');
    line.style.top = `${collapseY}px`;
    line.style.opacity = '0';
  });
}

// EDITABLE: Animate Day 0 10° lines expanding up from low cell top in sync with bar rising
function animateDay0TempLinesUp(data) {
  if (!DAY0_LINES_ENABLED || !DAY0_LINES_ANIMATE_WITH_BAR) return;
  let linesContainer = document.getElementById('day0-temp-lines');
  const hiItem = document.querySelector('.hiItem-0');
  const loItem = document.querySelector('.loItem-0');
  const dualContainer = document.querySelector('.dualContainer');
  if (!hiItem || !loItem || !dualContainer) return;

  const currentTemp = data?.current?.temp;
  const hiTemp = data?.daily?.[0]?.temp?.max;
  const loTemp = data?.daily?.[0]?.temp?.min;
  if (typeof currentTemp !== 'number' || typeof hiTemp !== 'number' || typeof loTemp !== 'number') return;

  if (!linesContainer) {
    updateDay0TempLines(data);
    return;
  }
  if (!hiItem.contains(linesContainer)) {
    hiItem.insertBefore(linesContainer, hiItem.firstChild);
  }

  const containerRect = dualContainer.getBoundingClientRect();
  const loRect = loItem.getBoundingClientRect();
  const hiRect = hiItem.getBoundingClientRect();

  const tempRange = hiTemp - loTemp;
  if (tempRange <= 0) return;

  const range = state.tempRangeMax - state.tempRangeMin;
  const hiRatio = range > 0 ? (hiTemp - state.tempRangeMin) / range : 0.5;
  const loRatio = range > 0 ? (loTemp - state.tempRangeMin) / range : 0.5;
  const minHeightPx = window.innerWidth * (MIN_TEMP_BAR_HEIGHT_VW / 100);
  const availableH = containerRect.height - minHeightPx;
  const targetHiHeight = minHeightPx + availableH * hiRatio;
  const loHeight = minHeightPx + availableH * loRatio;
  const targetBarRange = Math.max(1, targetHiHeight - loHeight);

  const isMobile = window.innerWidth <= 767;
  const lineHeight = isMobile ? DAY0_LINES_HEIGHT_MOBILE : DAY0_LINES_HEIGHT_DESKTOP;

  let defaultLineColor;
  if (DAY0_LINES_CUSTOM_COLOR) {
    defaultLineColor = DAY0_LINES_CUSTOM_COLOR;
  } else if (DAY0_LINES_COLOR_MODE === 'current_minus_10') {
    defaultLineColor = tempToColor(currentTemp - 10) || 'white';
  } else if (DAY0_LINES_COLOR_MODE === 'current_plus_10') {
    defaultLineColor = tempToColor(currentTemp + 10) || 'white';
  } else {
    defaultLineColor = tempToColor(currentTemp) || 'white';
  }

  const isCelsius = state.displayUnit === 'C';
  const displayLo = isCelsius ? (loTemp - 32) * 5 / 9 : loTemp;
  const displayHi = isCelsius ? (hiTemp - 32) * 5 / 9 : hiTemp;
  const startStep = Math.ceil(displayLo / 10) * 10;
  const endStep = Math.floor(displayHi / 10) * 10;
  const targetSteps = [];
  for (let s = startStep; s <= endStep; s += 10) {
    targetSteps.push(s);
  }

  // Rebuild line elements if count changed
  let lineElements = Array.from(linesContainer.querySelectorAll('.day0-temp-line'));
  if (lineElements.length !== targetSteps.length) {
    linesContainer.innerHTML = '';
    lineElements = targetSteps.map(deg => {
      const line = document.createElement('div');
      line.className = `day0-temp-line day0-temp-line-${deg}`;
      linesContainer.appendChild(line);
      return line;
    });
  }

  // Prepare lines at collapse position first without animation
  targetSteps.forEach((deg, i) => {
    const line = lineElements[i];
    if (!line) return;
    line.classList.remove('animating-change');
    line.style.left = '0';
    line.style.width = '100%';
    line.style.height = lineHeight;
    line.style.transform = 'translateY(-50%)';
    line.style.top = `${targetBarRange}px`;
    line.style.opacity = '0';

    const tempF = isCelsius ? (deg * 9 / 5) + 32 : deg;
    let lineColor = defaultLineColor;
    if (DAY0_LINES_COLOR_MODE === 'line_temp') {
      lineColor = tempToColor(tempF) || defaultLineColor;
    } else if (DAY0_LINES_COLOR_MODE === 'line_temp_minus_10') {
      lineColor = tempToColor(tempF - 10) || defaultLineColor;
    } else if (DAY0_LINES_COLOR_MODE === 'line_temp_plus_10') {
      lineColor = tempToColor(tempF + 10) || defaultLineColor;
    }
    line.style.backgroundColor = lineColor;
    line.setAttribute('data-temp', deg);
    line.title = `${deg}°`;
  });

  // Force reflow so starting positions are registered before transitioning
  void linesContainer.offsetHeight;

  // Transition to target positions
  targetSteps.forEach((deg, i) => {
    const line = lineElements[i];
    if (!line) return;

    const tempF = isCelsius ? (deg * 9 / 5) + 32 : deg;
    const ratio = Math.max(0, Math.min(1, (tempF - loTemp) / tempRange));
    const targetLineY = (1 - ratio) * targetBarRange;

    const lineOpacity = isMobile ? DAY0_LINES_OPACITY_MOBILE : DAY0_LINES_OPACITY_DESKTOP;
    line.classList.add('animating-change');
    line.style.top = `${targetLineY}px`;
    line.style.opacity = String(lineOpacity);
    line.style.setProperty('opacity', String(lineOpacity));
  });
}

// EDITABLE: Cleanup after animation completes
function finishDay0TempLinesAnimation(data) {
  const linesContainer = document.getElementById('day0-temp-lines');
  if (linesContainer) {
    linesContainer.querySelectorAll('.day0-temp-line').forEach(line => {
      line.classList.remove('animating-change');
    });
  }
  updateDay0TempLines(data);
}
