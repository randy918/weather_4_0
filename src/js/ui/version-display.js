// =============================================================================
// ui/version-display.js
// Upper-left version badge.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { handleVersionSpaceshipToggle } from '../spaceship/spaceship.js';
import { tempToColor } from './temp-colors.js';
import { TOP_LEFT_VERSION_ENABLED, TOP_LEFT_VERSION_FONT_FAMILY, TOP_LEFT_VERSION_FONT_SIZE_DESKTOP, TOP_LEFT_VERSION_FONT_SIZE_MOBILE, TOP_LEFT_VERSION_LEFT_DESKTOP, TOP_LEFT_VERSION_LEFT_MOBILE, TOP_LEFT_VERSION_LETTER_SPACING_DESKTOP, TOP_LEFT_VERSION_LETTER_SPACING_MOBILE, TOP_LEFT_VERSION_OPACITY_DESKTOP, TOP_LEFT_VERSION_OPACITY_MOBILE, TOP_LEFT_VERSION_PREFIX, TOP_LEFT_VERSION_TOP_DESKTOP, TOP_LEFT_VERSION_TOP_MOBILE, TOP_LEFT_VERSION_Z_INDEX, VERSION_COLOR_OVERRIDE, VERSION_FONT_FAMILY, VERSION_FONT_SIZE_DESKTOP, VERSION_FONT_SIZE_MOBILE, VERSION_LETTER_SPACING_DESKTOP, VERSION_LETTER_SPACING_MOBILE, VERSION_MARGIN_BOTTOM_DESKTOP, VERSION_MARGIN_BOTTOM_MOBILE, VERSION_MARGIN_TOP_DESKTOP, VERSION_MARGIN_TOP_MOBILE, VERSION_OPACITY } from '../config/footer-config.js';
import { VERSION_DATE, VERSION_NUMBER, VERSION_PREFIX } from '../config/version.js';
import { currentTempForDots } from '../clocks/dots-countdown.js';

// Helper to render and update the passive version number indicator (positioned between F/C and Last Updated)
// Format relative age label from VERSION_DATE (mirrors MSD dashboard rules in Title Case)
function formatVersionDateRelationship(versionDateStr) {
  const parts = String(versionDateStr || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return 'Today';
  }

  const [y, m, d] = parts;
  const now = new Date();
  const updatedMidnight = new Date(y, m - 1, d);
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.max(0, Math.round((todayMidnight - updatedMidnight) / 86400000));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays <= 30) return `${diffDays} Days Ago`;
  if (diffDays <= 365) {
    const months = Number((diffDays / 30.4375).toFixed(1)).toString();
    return `${months} ${months === '1' ? 'Month' : 'Months'} Ago`;
  }
  const years = Number((diffDays / 365.25).toFixed(1)).toString();
  return `${years} ${years === '1' ? 'Year' : 'Years'} Ago`;
}

export function updateVersionDisplay(temp = null) {
  const id = 'weather-version';
  let el = document.getElementById(id);
  const mainContainer = document.querySelector('main') || document.body;

  const isMobile = window.innerWidth <= 767;
  const versionFontSize = isMobile ? VERSION_FONT_SIZE_MOBILE : VERSION_FONT_SIZE_DESKTOP;
  const versionMarginTop = isMobile ? VERSION_MARGIN_TOP_MOBILE : VERSION_MARGIN_TOP_DESKTOP;
  const versionMarginBottom = isMobile ? VERSION_MARGIN_BOTTOM_MOBILE : VERSION_MARGIN_BOTTOM_DESKTOP;
  const versionLetterSpacing = isMobile ? VERSION_LETTER_SPACING_MOBILE : VERSION_LETTER_SPACING_DESKTOP;

  // Set CSS custom properties on documentElement for styling & JCV responsiveness
  document.documentElement.style.setProperty('--weather-version-font-size-desktop', VERSION_FONT_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--weather-version-font-size-mobile', VERSION_FONT_SIZE_MOBILE);
  document.documentElement.style.setProperty('--weather-version-margin-top-desktop', VERSION_MARGIN_TOP_DESKTOP);
  document.documentElement.style.setProperty('--weather-version-margin-top-mobile', VERSION_MARGIN_TOP_MOBILE);
  document.documentElement.style.setProperty('--weather-version-margin-bottom-desktop', VERSION_MARGIN_BOTTOM_DESKTOP);
  document.documentElement.style.setProperty('--weather-version-margin-bottom-mobile', VERSION_MARGIN_BOTTOM_MOBILE);
  document.documentElement.style.setProperty('--weather-version-letter-spacing-desktop', VERSION_LETTER_SPACING_DESKTOP);
  document.documentElement.style.setProperty('--weather-version-letter-spacing-mobile', VERSION_LETTER_SPACING_MOBILE);
  document.documentElement.style.setProperty('--weather-version-font-family', VERSION_FONT_FAMILY);

  // Determine current temperature color
  let tempVal = (typeof temp === 'number' && !Number.isNaN(temp)) ? temp : (state.lastWeatherData?.current?.temp ?? currentTempForDots);
  if (typeof tempVal !== 'number' || Number.isNaN(tempVal)) {
    try {
      const stored = localStorage.getItem('weather_last_temp_raw');
      if (stored !== null) {
        const parsed = parseFloat(stored);
        if (!Number.isNaN(parsed)) tempVal = parsed;
      }
    } catch (e) {}
  }

  let color = VERSION_COLOR_OVERRIDE;
  if (!color) {
    if (typeof tempVal === 'number' && !Number.isNaN(tempVal)) {
      color = tempToColor(tempVal);
    } else {
      const rootColor = document.documentElement.style.getPropertyValue('--temp-color');
      if (rootColor && rootColor.trim() !== '') {
        color = rootColor.trim();
      } else {
        color = 'white';
      }
    }
  }
  document.documentElement.style.setProperty('--weather-version-color', color);

  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.className = 'weather-version';
    el.style.position = 'relative';
    el.style.width = '100%';
    el.style.textAlign = 'center';
    el.style.zIndex = '15';
    el.style.pointerEvents = 'auto';
    el.style.cursor = 'pointer';
    el.style.transition = 'color 0.5s ease, opacity 1s ease';
    el.addEventListener('click', handleVersionSpaceshipToggle);
  }

  el.textContent = `${VERSION_PREFIX}${VERSION_NUMBER}`;
  if (typeof document !== 'undefined') {
    document.title = `${VERSION_NUMBER} Weather`;
  }
  el.style.fontFamily = VERSION_FONT_FAMILY;
  el.style.fontSize = versionFontSize;
  el.style.letterSpacing = versionLetterSpacing;
  el.style.marginTop = versionMarginTop;
  el.style.marginBottom = versionMarginBottom;
  el.style.color = color;
  el.style.opacity = VERSION_OPACITY;

  // Position correctly in DOM: after #temp-format-buttons (or #weather-location-switcher) in mainContainer
  const btnContainer = document.getElementById('temp-format-buttons');
  const locSwitcher = document.getElementById('weather-location-switcher');
  const lastUpdatedEl = document.getElementById('weather-last-updated');
  const anchor = (btnContainer && btnContainer.parentNode === mainContainer) ? btnContainer :
                 ((locSwitcher && locSwitcher.parentNode === mainContainer) ? locSwitcher : null);

  if (anchor && anchor.parentNode === mainContainer) {
    if (anchor.nextSibling !== el) {
      mainContainer.insertBefore(el, anchor.nextSibling);
    }
  } else if (lastUpdatedEl && lastUpdatedEl.parentNode === mainContainer) {
    if (lastUpdatedEl.previousSibling !== el) {
      mainContainer.insertBefore(el, lastUpdatedEl);
    }
  } else if (el.parentNode !== mainContainer) {
    mainContainer.appendChild(el);
  }

  // Upper-left version number badge (curr temp color, 'light' font, lowers with --alert-push)
  document.documentElement.style.setProperty('--top-left-version-top-desktop', TOP_LEFT_VERSION_TOP_DESKTOP);
  document.documentElement.style.setProperty('--top-left-version-top-mobile', TOP_LEFT_VERSION_TOP_MOBILE);
  document.documentElement.style.setProperty('--top-left-version-left-desktop', TOP_LEFT_VERSION_LEFT_DESKTOP);
  document.documentElement.style.setProperty('--top-left-version-left-mobile', TOP_LEFT_VERSION_LEFT_MOBILE);
  document.documentElement.style.setProperty('--top-left-version-font-size-desktop', TOP_LEFT_VERSION_FONT_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--top-left-version-font-size-mobile', TOP_LEFT_VERSION_FONT_SIZE_MOBILE);
  document.documentElement.style.setProperty('--top-left-version-font-family', TOP_LEFT_VERSION_FONT_FAMILY);
  document.documentElement.style.setProperty('--top-left-version-letter-spacing-desktop', TOP_LEFT_VERSION_LETTER_SPACING_DESKTOP);
  document.documentElement.style.setProperty('--top-left-version-letter-spacing-mobile', TOP_LEFT_VERSION_LETTER_SPACING_MOBILE);
  document.documentElement.style.setProperty('--top-left-version-opacity-desktop', TOP_LEFT_VERSION_OPACITY_DESKTOP);
  document.documentElement.style.setProperty('--top-left-version-opacity-mobile', TOP_LEFT_VERSION_OPACITY_MOBILE);
  document.documentElement.style.setProperty('--top-left-version-z-index', TOP_LEFT_VERSION_Z_INDEX);

  let topLeftEl = document.getElementById('top-left-version');
  if (TOP_LEFT_VERSION_ENABLED) {
    if (!topLeftEl) {
      topLeftEl = document.createElement('div');
      topLeftEl.id = 'top-left-version';
      topLeftEl.className = 'top-left-version';
      const currentPush = document.documentElement.style.getPropertyValue('--alert-push') || '0vw';
      topLeftEl.style.setProperty('--alert-push', currentPush);
      document.body.appendChild(topLeftEl);
    }
    const dateRelLabel = formatVersionDateRelationship(VERSION_DATE);
    topLeftEl.textContent = `${TOP_LEFT_VERSION_PREFIX}${VERSION_NUMBER}  ${dateRelLabel}`;
    topLeftEl.style.color = color;
  } else if (topLeftEl) {
    topLeftEl.remove();
  }
}
