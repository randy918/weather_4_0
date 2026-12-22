// =============================================================================
// current-conditions/feels-like.js
// Feels-like temperature display.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';
import { CURRENT_TEMP_BOTTOM_MARGIN_DESKTOP, CURRENT_TEMP_BOTTOM_MARGIN_MOBILE, CURRENT_TEMP_DEGREE_X_OFFSET_DESKTOP, CURRENT_TEMP_DEGREE_X_OFFSET_MOBILE, CURRENT_TEMP_DEGREE_Y_OFFSET_DESKTOP, CURRENT_TEMP_DEGREE_Y_OFFSET_MOBILE, CURRENT_TEMP_OPTICAL_CENTERING, CURRENT_TEMP_TOP_MARGIN_DESKTOP, CURRENT_TEMP_TOP_MARGIN_MOBILE, CURRENT_TEMP_TOP_SIZE_DESKTOP, CURRENT_TEMP_TOP_SIZE_DUAL_DESKTOP, CURRENT_TEMP_TOP_SIZE_DUAL_MOBILE, CURRENT_TEMP_TOP_SIZE_MOBILE, CURRENT_TEMP_X_OFFSET_DESKTOP, CURRENT_TEMP_X_OFFSET_MOBILE, CURRENT_TEMP_Y_OFFSET_DESKTOP, CURRENT_TEMP_Y_OFFSET_MOBILE, FEELS_LIKE_BOTTOM_MARGIN_DESKTOP, FEELS_LIKE_BOTTOM_MARGIN_MOBILE, FEELS_LIKE_CORE_TEMP_SIZE_DESKTOP, FEELS_LIKE_CORE_TEMP_SIZE_DUAL_DESKTOP, FEELS_LIKE_CORE_TEMP_SIZE_DUAL_MOBILE, FEELS_LIKE_CORE_TEMP_SIZE_MOBILE, FEELS_LIKE_DIFF_THRESHOLD, FEELS_LIKE_FIRST_TEMP_LEADING_SPACE, FEELS_LIKE_TEMP_SIZE_DESKTOP, FEELS_LIKE_TEMP_SIZE_DUAL_DESKTOP, FEELS_LIKE_TEMP_SIZE_DUAL_MOBILE, FEELS_LIKE_TEMP_SIZE_MOBILE, FEELS_LIKE_TEXT_SIZE_DESKTOP, FEELS_LIKE_TEXT_SIZE_DUAL_DESKTOP, FEELS_LIKE_TEXT_SIZE_DUAL_MOBILE, FEELS_LIKE_TEXT_SIZE_MOBILE, FEELS_LIKE_TOP_MARGIN_DESKTOP, FEELS_LIKE_TOP_MARGIN_MOBILE, FEELS_LIKE_VAL_Y_OFFSET, FEELS_LIKE_Y_OFFSET_DESKTOP, FEELS_LIKE_Y_OFFSET_MOBILE, triggerOdometerSpin, updateOdometer } from './odometer.js';

// Create and update "Feels like" element
export function updateFeelsLike(data) {
  const id = 'weather-feels-like';
  let el = document.getElementById(id);
  
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.style.textAlign = 'center';
    el.style.width = 'max-content'; // Allows us to measure its exact physical text width
    el.style.fontFamily = "'Weather', sans-serif";
    el.style.fontWeight = '200';
    el.style.fontSize = '4vw';
    el.style.lineHeight = '1';
    el.style.color = 'inherit';
    el.style.opacity = '0.85';
    el.style.textShadow = '0 2px 6px rgba(0, 0, 0, 0.6), 0 4px 12px rgba(0, 0, 0, 0.4)';
    
    const secondGauge = document.querySelector('.second-gauge-container');
    if (secondGauge && secondGauge.parentNode) {
      secondGauge.parentNode.insertBefore(el, secondGauge.nextSibling);
    } else {
      const windGauge = document.querySelector('.wind-gauge-container');
      if (windGauge && windGauge.parentNode) {
        windGauge.parentNode.insertBefore(el, windGauge);
      } else {
        (document.querySelector('main.content') || document.body).appendChild(el);
      }
    }
  }
  
  if (!el._odometerClickBound) {
    el._odometerClickBound = true;
    el.style.cursor = 'pointer';
    el.setAttribute('title', 'Click to roll odometer');
    el.addEventListener('click', () => {
      triggerOdometerSpin(el);
    });
  }
  
  const feelsLike = data?.current?.feels_like;
  const currentTemp = data?.current?.temp;

  // Check whether feels-like is significant (FEELS_LIKE_DIFF_THRESHOLD degrees away from current temp)
  const hasSignificantFeelsLike = typeof feelsLike === 'number' && 
                                 typeof currentTemp === 'number' && 
                                 Math.abs(Math.round(feelsLike) - Math.round(currentTemp)) >= FEELS_LIKE_DIFF_THRESHOLD;

  const isPhone = window.innerWidth < 768;

  // 1. Spacing & Margins: strictly choose between Standalone config and Feels-Like config
  const activeTopMargin = hasSignificantFeelsLike
    ? (isPhone ? FEELS_LIKE_TOP_MARGIN_MOBILE : FEELS_LIKE_TOP_MARGIN_DESKTOP)
    : (isPhone ? CURRENT_TEMP_TOP_MARGIN_MOBILE : CURRENT_TEMP_TOP_MARGIN_DESKTOP);

  const activeBottomMargin = hasSignificantFeelsLike
    ? (isPhone ? FEELS_LIKE_BOTTOM_MARGIN_MOBILE : FEELS_LIKE_BOTTOM_MARGIN_DESKTOP)
    : (isPhone ? CURRENT_TEMP_BOTTOM_MARGIN_MOBILE : CURRENT_TEMP_BOTTOM_MARGIN_DESKTOP);

  const activeYOffset = hasSignificantFeelsLike
    ? (isPhone ? FEELS_LIKE_Y_OFFSET_MOBILE : FEELS_LIKE_Y_OFFSET_DESKTOP)
    : (isPhone ? CURRENT_TEMP_Y_OFFSET_MOBILE : CURRENT_TEMP_Y_OFFSET_DESKTOP);

  const activeXOffset = hasSignificantFeelsLike
    ? '0vw'
    : (isPhone ? CURRENT_TEMP_X_OFFSET_MOBILE : CURRENT_TEMP_X_OFFSET_DESKTOP);

  const degreeX = isPhone ? CURRENT_TEMP_DEGREE_X_OFFSET_MOBILE : CURRENT_TEMP_DEGREE_X_OFFSET_DESKTOP;
  const degreeY = isPhone ? CURRENT_TEMP_DEGREE_Y_OFFSET_MOBILE : CURRENT_TEMP_DEGREE_Y_OFFSET_DESKTOP;

  // Always apply styling so hot-reloading works
  el.style.margin = `0 auto`;
  el.style.marginTop = activeTopMargin;
  el.style.marginBottom = activeBottomMargin;
  el.style.paddingTop = '0px';
  el.style.paddingBottom = '0px';
  el.style.setProperty('--feels-like-y-offset', activeYOffset);
  el.style.setProperty('--feels-like-val-y-offset', FEELS_LIKE_VAL_Y_OFFSET);
  el.style.setProperty('--current-temp-top-size-desktop', CURRENT_TEMP_TOP_SIZE_DESKTOP);
  el.style.setProperty('--current-temp-top-size-mobile', CURRENT_TEMP_TOP_SIZE_MOBILE);
  el.style.setProperty('--current-temp-top-size-dual-desktop', CURRENT_TEMP_TOP_SIZE_DUAL_DESKTOP);
  el.style.setProperty('--current-temp-top-size-dual-mobile', CURRENT_TEMP_TOP_SIZE_DUAL_MOBILE);
  el.style.setProperty('--current-temp-top-margin-desktop', CURRENT_TEMP_TOP_MARGIN_DESKTOP);
  el.style.setProperty('--current-temp-top-margin-mobile', CURRENT_TEMP_TOP_MARGIN_MOBILE);
  el.style.setProperty('--current-temp-bottom-margin-desktop', CURRENT_TEMP_BOTTOM_MARGIN_DESKTOP);
  el.style.setProperty('--current-temp-bottom-margin-mobile', CURRENT_TEMP_BOTTOM_MARGIN_MOBILE);
  el.style.setProperty('--current-temp-x-offset', activeXOffset);
  el.style.setProperty('--current-temp-y-offset-desktop', CURRENT_TEMP_Y_OFFSET_DESKTOP);
  el.style.setProperty('--current-temp-y-offset-mobile', CURRENT_TEMP_Y_OFFSET_MOBILE);
  el.style.setProperty('--current-temp-degree-x', degreeX);
  el.style.setProperty('--current-temp-degree-y', degreeY);

  el.style.setProperty('--feels-like-top-margin-desktop', FEELS_LIKE_TOP_MARGIN_DESKTOP);
  el.style.setProperty('--feels-like-top-margin-mobile', FEELS_LIKE_TOP_MARGIN_MOBILE);
  el.style.setProperty('--feels-like-bottom-margin-desktop', FEELS_LIKE_BOTTOM_MARGIN_DESKTOP);
  el.style.setProperty('--feels-like-bottom-margin-mobile', FEELS_LIKE_BOTTOM_MARGIN_MOBILE);
  el.style.setProperty('--feels-like-y-offset-desktop', FEELS_LIKE_Y_OFFSET_DESKTOP);
  el.style.setProperty('--feels-like-y-offset-mobile', FEELS_LIKE_Y_OFFSET_MOBILE);
  el.style.setProperty('--feels-like-core-temp-size-desktop', FEELS_LIKE_CORE_TEMP_SIZE_DESKTOP);
  el.style.setProperty('--feels-like-core-temp-size-mobile', FEELS_LIKE_CORE_TEMP_SIZE_MOBILE);
  el.style.setProperty('--feels-like-temp-size-desktop', FEELS_LIKE_TEMP_SIZE_DESKTOP);
  el.style.setProperty('--feels-like-temp-size-mobile', FEELS_LIKE_TEMP_SIZE_MOBILE);
  const currentTempX = hasSignificantFeelsLike
    ? `var(--middle-text-x-offset, 0vw)`
    : `calc(var(--middle-text-x-offset, 0vw) + var(--current-temp-x-offset, 0vw))`;
  el.style.transform = `translate(${currentTempX}, var(--feels-like-y-offset, 0vw))`;
  
  if (typeof currentTemp === 'number' || typeof feelsLike === 'number') {
    // --- EDITABLE: "feels like" text styles ---
    // Default View (Single Temp)
    const FEELS_LIKE_LETTER_SPACING_DEFAULT = '-.225vw';
    const FEELS_LIKE_MARGIN_LEFT_DEFAULT = '.5vw';  // EDITABLE: Space BEFORE "feels like"
    const FEELS_LIKE_MARGIN_RIGHT_DEFAULT = '0.8vw'; // EDITABLE: Space AFTER "feels like" (before number)
    const FEELS_LIKE_TEMP_LETTER_SPACING_DEFAULT = '-0.08vw'; // EDITABLE: Kerning for feels-like temp value
    const FEELS_LIKE_HUNDREDS_ONE_LETTER_SPACING_DEFAULT = '-0.25vw'; // EDITABLE: Additional kerning for the "first 1" in hundreds
    
    // F&C View (Dual Temp)
    const FEELS_LIKE_LETTER_SPACING_DUAL = '-.225vw';
    const FEELS_LIKE_MARGIN_LEFT_DUAL = '1vw';  // EDITABLE: Space BEFORE "feels like"
    const FEELS_LIKE_MARGIN_RIGHT_DUAL = '0.8vw'; // EDITABLE: Space AFTER "feels like" (before number)
    const FEELS_LIKE_TEMP_LETTER_SPACING_DUAL = '-0.08vw'; // EDITABLE: Kerning for feels-like temp value
    const FEELS_LIKE_HUNDREDS_ONE_LETTER_SPACING_DUAL = '-0.25vw'; // EDITABLE: Additional kerning for the "first 1" in hundreds

    const dynamicColor = (typeof feelsLike === 'number' ? tempToColor(feelsLike) : null) || 'inherit';
    
    // Check difference based on rounded display values (Disabled: glow turned off as requested)
    let isHotGlow = false;
    const glowClass = isHotGlow ? 'feels-like-temp-val' : '';
    
    // Derive a brighter color for the glow to ensure high visibility on a dark background
    let glowColor = dynamicColor;
    if (isHotGlow && dynamicColor.startsWith('hsl(')) {
      const match = dynamicColor.match(/hsl\(([\d.]+),\s*([\d.]+)%,\s*([\d.]+)%\)/);
      if (match) {
        const h = parseFloat(match[1]);
        const s = parseFloat(match[2]);
        const l = parseFloat(match[3]);
        const glowL = Math.max(l, 62); // Ensure at least 62% lightness for bright neon contrast
        glowColor = `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${glowL.toFixed(1)}%)`;
      }
    }
    
    const glowStyle = isHotGlow ? `--feels-glow-color: ${glowColor};` : '';
    
    // Ensure sub-containers exist inside el
    let currentTempContainer = el.querySelector('.feels-like-current-temp');
    let labelEl = el.querySelector('.feels-like-label');
    let feelsLikeContainer = el.querySelector('.feels-like-val-container');

    if (!currentTempContainer || !labelEl || !feelsLikeContainer) {
      el.innerHTML = '<span class="feels-like-current-temp"></span><span class="feels-like-label"></span><span class="feels-like-val-container"></span>';
      currentTempContainer = el.querySelector('.feels-like-current-temp');
      labelEl = el.querySelector('.feels-like-label');
      feelsLikeContainer = el.querySelector('.feels-like-val-container');
    }

    // Update labelEl (only show if feels like is significant)
    if (hasSignificantFeelsLike) {
      const labelSize = state.displayUnit === 'BOTH'
        ? (isPhone ? FEELS_LIKE_TEXT_SIZE_DUAL_MOBILE : FEELS_LIKE_TEXT_SIZE_DUAL_DESKTOP)
        : (isPhone ? FEELS_LIKE_TEXT_SIZE_MOBILE : FEELS_LIKE_TEXT_SIZE_DESKTOP);

      labelEl.style.display = 'inline';
      labelEl.style.fontFamily = "'light', sans-serif";
      labelEl.style.fontWeight = 'normal';
      labelEl.style.fontSize = labelSize;
      labelEl.style.letterSpacing = state.displayUnit === 'BOTH' ? FEELS_LIKE_LETTER_SPACING_DUAL : FEELS_LIKE_LETTER_SPACING_DEFAULT;
      labelEl.style.marginLeft = state.displayUnit === 'BOTH' ? FEELS_LIKE_MARGIN_LEFT_DUAL : FEELS_LIKE_MARGIN_LEFT_DEFAULT;
      labelEl.style.marginRight = state.displayUnit === 'BOTH' ? FEELS_LIKE_MARGIN_RIGHT_DUAL : FEELS_LIKE_MARGIN_RIGHT_DEFAULT;
      labelEl.style.color = 'inherit';
      labelEl.textContent = 'feels like';
    } else {
      labelEl.style.display = 'none';
      labelEl.textContent = '';
    }

    const currClr = typeof currentTemp === 'number' ? (tempToColor(currentTemp) || 'white') : 'white';

    // Update Current Temp Container
    if (typeof currentTemp === 'number') {
      const isPhone = window.innerWidth < 768;
      let currentTempTopSize;
      if (hasSignificantFeelsLike) {
        currentTempTopSize = state.displayUnit === 'BOTH'
          ? (isPhone ? FEELS_LIKE_CORE_TEMP_SIZE_DUAL_MOBILE : FEELS_LIKE_CORE_TEMP_SIZE_DUAL_DESKTOP)
          : (isPhone ? FEELS_LIKE_CORE_TEMP_SIZE_MOBILE : FEELS_LIKE_CORE_TEMP_SIZE_DESKTOP);
      } else {
        currentTempTopSize = state.displayUnit === 'BOTH'
          ? (isPhone ? CURRENT_TEMP_TOP_SIZE_DUAL_MOBILE : CURRENT_TEMP_TOP_SIZE_DUAL_DESKTOP)
          : (isPhone ? CURRENT_TEMP_TOP_SIZE_MOBILE : CURRENT_TEMP_TOP_SIZE_DESKTOP);
      }
      currentTempContainer.style.display = 'inline-flex';
      currentTempContainer.style.fontFamily = state.displayUnit === 'BOTH' ? "'boldcond', sans-serif" : "'bold', sans-serif";
      currentTempContainer.style.setProperty('font-size', currentTempTopSize, 'important');
      currentTempContainer.style.color = currClr;
      currentTempContainer.style.transition = 'color 0.5s ease';
      
      if (!hasSignificantFeelsLike && CURRENT_TEMP_OPTICAL_CENTERING) {
        currentTempContainer.classList.add('optical-center-digits');
      } else {
        currentTempContainer.classList.remove('optical-center-digits');
      }
      
      let currentText = '';
      if (state.displayUnit === 'BOTH') {
        const cF = Math.round(currentTemp);
        const cC = Math.round((currentTemp - 32) * 5 / 9);
        currentText = `${cF}/${cC}`;
      } else {
        const displayCurrent = state.displayUnit === 'C' ? (currentTemp - 32) * 5 / 9 : currentTemp;
        currentText = `${Math.round(displayCurrent)}°`;
      }
      if (hasSignificantFeelsLike && FEELS_LIKE_FIRST_TEMP_LEADING_SPACE) {
        currentText = ' ' + currentText;
      }
      updateOdometer(currentTempContainer, currentText);
    } else {
      currentTempContainer.style.display = 'none';
      currentTempContainer.innerHTML = '';
    }

    // Update Feels Like Container (only show if feels like is significant)
    if (hasSignificantFeelsLike) {
      const feelsLikeTempSize = state.displayUnit === 'BOTH'
        ? (isPhone ? FEELS_LIKE_TEMP_SIZE_DUAL_MOBILE : FEELS_LIKE_TEMP_SIZE_DUAL_DESKTOP)
        : (isPhone ? FEELS_LIKE_TEMP_SIZE_MOBILE : FEELS_LIKE_TEMP_SIZE_DESKTOP);

      feelsLikeContainer.style.display = 'inline-flex';
      if (glowClass) {
        if (!feelsLikeContainer.classList.contains(glowClass)) feelsLikeContainer.className = `feels-like-val-container ${glowClass}`;
      } else {
        feelsLikeContainer.className = 'feels-like-val-container';
      }
      if (glowStyle) {
        feelsLikeContainer.style.setProperty('--feels-glow-color', glowColor);
      }
      feelsLikeContainer.style.transform = `translateY(var(--feels-like-val-y-offset, 0vw))`;
      feelsLikeContainer.style.fontFamily = state.displayUnit === 'BOTH' ? "'boldcond', sans-serif" : "'bold', sans-serif";
      feelsLikeContainer.style.fontSize = feelsLikeTempSize;
      
      const activeSpacing = state.displayUnit === 'BOTH' ? FEELS_LIKE_TEMP_LETTER_SPACING_DUAL : FEELS_LIKE_TEMP_LETTER_SPACING_DEFAULT;
      feelsLikeContainer.style.letterSpacing = activeSpacing;
      el.style.setProperty('--feels-like-temp-letter-spacing', activeSpacing);

      const activeHundredsOneSpacing = state.displayUnit === 'BOTH' ? FEELS_LIKE_HUNDREDS_ONE_LETTER_SPACING_DUAL : FEELS_LIKE_HUNDREDS_ONE_LETTER_SPACING_DEFAULT;
      el.style.setProperty('--hundreds-one-margin-right', activeHundredsOneSpacing);

      feelsLikeContainer.style.color = dynamicColor;
      feelsLikeContainer.style.transition = 'color 0.5s ease';
      
      let feelsLikeText = '';
      if (state.displayUnit === 'BOTH') {
        const fF = Math.round(feelsLike);
        const fC = Math.round((feelsLike - 32) * 5 / 9);
        feelsLikeText = `${fF}/${fC}`;
      } else {
        const displayFeelsLike = state.displayUnit === 'C' ? (feelsLike - 32) * 5 / 9 : feelsLike;
        feelsLikeText = `${Math.round(displayFeelsLike)}°`;
      }
      updateOdometer(feelsLikeContainer, feelsLikeText);
    } else {
      feelsLikeContainer.style.display = 'none';
      feelsLikeContainer.innerHTML = '';
    }

    el.style.color = tempToColor(currentTemp) || 'inherit';
  } else {
    el.textContent = '';
  }
}
