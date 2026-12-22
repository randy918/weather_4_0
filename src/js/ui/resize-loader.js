// =============================================================================
// ui/resize-loader.js
// Resize loader overlay and resize handling.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { DAY0_LINES_OPACITY_DESKTOP, DAY0_LINES_OPACITY_MOBILE, DAY0_LINES_Z_INDEX_DESKTOP, DAY0_LINES_Z_INDEX_MOBILE, HI_BAR_TEXT_Z_INDEX_DESKTOP, HI_BAR_TEXT_Z_INDEX_MOBILE } from '../config/forecast-config.js';
import { applyRadarBasemapConfig } from '../radar/radar-config.js';
import { CIRCLE_CELL_TOP_DESKTOP, CIRCLE_CELL_TOP_MOBILE, FRAGILE_ELEMENTS_Y_OFFSET_DESKTOP, FRAGILE_ELEMENTS_Y_OFFSET_MOBILE } from '../config/layout-config.js';
import { applyScrollTopButtonConfig } from './scroll-nav.js';
import { updateFeelsLike } from '../current-conditions/feels-like.js';
import { updateDailySummary } from './daily-summary.js';
import { updateVersionDisplay } from './version-display.js';
import { updateWorldClockHands } from '../clocks/world-clocks.js';
import { updateHourlyGradients } from '../forecast/hourly-forecast.js';
import { updateDay0TempLines, updateTempPointer } from '../forecast/bar-chart.js';
import { updateForecastImages } from '../forecast/forecast-images.js';

// --- CONFIG: Resize Loader Overlay ---
// Fade the pulsing startup logo back over the UI at the START of a resize,
// then fade it out once resizing has stopped and the DOM has re-settled.
const RESIZE_LOADER_FADE_IN_MS  = 120;   // EDITABLE: How fast the loader fades IN when resize begins (ms)
const RESIZE_LOADER_DEBOUNCE_MS = 350;   // EDITABLE: How long after the last resize event before fading OUT (ms)
const RESIZE_LOADER_FADE_OUT_MS = 600;   // EDITABLE: How fast the loader fades OUT after resizing stops (ms)
const RESIZE_LOADER_DOM_DELAY_MS = 100;  // EDITABLE: Delay before re-running DOM repositioning (ms)

let _resizeLoaderDebounceTimer = null;
let _resizeLoaderVisible = false; // Guard: only show once per resize sequence

function _showResizeLoader() {
  if (_resizeLoaderVisible) return; // Already showing — don't reset opacity on every mousemove
  const loader = document.getElementById('startup-loader');
  if (!loader) return;
  _resizeLoaderVisible = true;
  // Un-hide from display:none, snap to transparent, then fade to fully opaque
  loader.style.setProperty('transition', 'none', 'important');
  loader.style.setProperty('display', 'flex', 'important');
  loader.style.setProperty('opacity', '0', 'important');
  void loader.offsetWidth; // Force reflow so the browser registers opacity:0 before animating
  loader.style.setProperty('transition', `opacity ${RESIZE_LOADER_FADE_IN_MS}ms ease-in-out`, 'important');
  loader.style.setProperty('opacity', '1', 'important');
}

function _hideResizeLoader() {
  _resizeLoaderVisible = false;
  const loader = document.getElementById('startup-loader');
  if (!loader) return;
  loader.style.setProperty('transition', `opacity ${RESIZE_LOADER_FADE_OUT_MS}ms ease-in-out`, 'important');
  loader.style.setProperty('opacity', '0', 'important');
  setTimeout(() => { loader.style.setProperty('display', 'none', 'important'); }, RESIZE_LOADER_FADE_OUT_MS);
}

// Hide the orrery while resizing — must use display:none, NOT visibility:hidden.
// visibility:hidden keeps all will-change compositor layers alive and composited on the GPU.
// display:none is the only way to actually destroy those layers and stop all repaint work.
function _hideOrreryDuringResize() {
  const orrery = document.getElementById('orrery-section');
  if (orrery) orrery.style.setProperty('display', 'none', 'important');
}

function _restoreOrreryAfterResize() {
  const orrery = document.getElementById('orrery-section');
  if (orrery) orrery.style.removeProperty('display');
}


// Reposition temperature pointer and wind arrow on window resize
let _lastResizeWindowWidth = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === _lastResizeWindowWidth) {
     return; // Ignore height-only resizes on mobile (address bar hide/show)
  }
  _lastResizeWindowWidth = window.innerWidth;

  const isMobile = window.innerWidth <= 767;

  // Fade in the loader on the FIRST event of a resize sequence to cover mid-reflow jank,
  // and immediately kill the orrery's GPU repaint (vw drop-shadow layers are expensive every frame)
  _showResizeLoader();
  _hideOrreryDuringResize();

  // Debounce: clear any pending settle timer and restart it
  if (_resizeLoaderDebounceTimer) clearTimeout(_resizeLoaderDebounceTimer);

  _resizeLoaderDebounceTimer = setTimeout(() => {
    // CSS variable repositioning (lightweight — runs immediately inside debounce)
    if (typeof updateWorldClockHands === 'function') updateWorldClockHands();
    if (typeof applyScrollTopButtonConfig === 'function') applyScrollTopButtonConfig();
    if (typeof applyRadarBasemapConfig === 'function') applyRadarBasemapConfig();
    document.documentElement.style.setProperty('--circle-cell-top', isMobile ? CIRCLE_CELL_TOP_MOBILE : CIRCLE_CELL_TOP_DESKTOP);
    document.documentElement.style.setProperty('--fragile-y-offset', isMobile ? FRAGILE_ELEMENTS_Y_OFFSET_MOBILE : FRAGILE_ELEMENTS_Y_OFFSET_DESKTOP);
    document.documentElement.style.setProperty('--day0-lines-opacity', isMobile ? DAY0_LINES_OPACITY_MOBILE : DAY0_LINES_OPACITY_DESKTOP);
    document.documentElement.style.setProperty('--day0-lines-z-index', isMobile ? DAY0_LINES_Z_INDEX_MOBILE : DAY0_LINES_Z_INDEX_DESKTOP);
    document.documentElement.style.setProperty('--hi-bar-text-z-index', isMobile ? HI_BAR_TEXT_Z_INDEX_MOBILE : HI_BAR_TEXT_Z_INDEX_DESKTOP);

    if (state.lastWeatherData) {
      setTimeout(() => {
        updateTempPointer(state.lastWeatherData);
        updateDay0TempLines(state.lastWeatherData);
        updateForecastImages(state.lastWeatherData);
        updateHourlyGradients(state.lastWeatherData);
        updateDailySummary(state.lastWeatherData);
        updateVersionDisplay();
        updateFeelsLike(state.lastWeatherData);
        // updateWindDotsRow(lastWeatherData); // Reposition wind arrow

        // Restore orrery and fade out loader now that layout is settled
        _restoreOrreryAfterResize();
        _hideResizeLoader();
      }, RESIZE_LOADER_DOM_DELAY_MS);
    } else {
      _restoreOrreryAfterResize();
      _hideResizeLoader();
    }
  }, RESIZE_LOADER_DEBOUNCE_MS);
});
