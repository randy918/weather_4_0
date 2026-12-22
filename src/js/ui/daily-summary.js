// =============================================================================
// ui/daily-summary.js
// Natural-language daily summary.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { updateLowerGradientPosition } from './gradient-overlays.js';
import { tempToColor } from './temp-colors.js';
import { TEXT_LINE_SHADOW_INNER_DESKTOP, TEXT_LINE_SHADOW_INNER_MOBILE } from '../current-conditions/weather-description.js';
import { applyTextLineShadows } from './text-shadows.js';

// --- Daily Weather Summary Line Config (DUAL Desktop & Mobile) ---
const DAILY_SUMMARY_WIDTH_DESKTOP = '45vw';            // EDITABLE Desktop: Centered block width in vw (e.g. '40vw', '50vw')
const DAILY_SUMMARY_WIDTH_MOBILE = '55vw';             // EDITABLE Mobile: Centered block width in vw (e.g. '70vw', '80vw')

const DAILY_SUMMARY_FONT_SIZE_DESKTOP = '3.6vw';       // EDITABLE Desktop: Font size (e.g. '1.6vw', '2vw', '3.6vw')
const DAILY_SUMMARY_FONT_SIZE_MOBILE = '4vw';          // EDITABLE Mobile: Font size (e.g. '4vw', '5vw', '3.5vw')

const DAILY_SUMMARY_LETTER_SPACING_DESKTOP = '-0.08vw';// EDITABLE Desktop: Kerning matching dial labels
const DAILY_SUMMARY_LETTER_SPACING_MOBILE = '0vw';  // EDITABLE Mobile: Kerning matching top text lines

const DAILY_SUMMARY_LINE_HEIGHT_DESKTOP = '1';         // EDITABLE Desktop: Line height / leading
const DAILY_SUMMARY_LINE_HEIGHT_MOBILE = '1.2';        // EDITABLE Mobile: Line height / leading

const DAILY_SUMMARY_MIN_HEIGHT_DESKTOP = '7.2vw';      // EDITABLE Desktop: Locks container height so the message length doesn't push/pull the clock dials up into the dopplers
const DAILY_SUMMARY_MIN_HEIGHT_MOBILE = '0vw';         // EDITABLE Mobile: Lock container height (0vw = natural flow)

const DAILY_SUMMARY_MARGIN_TOP_DESKTOP = '2.2vw';       // EDITABLE Desktop: Space ABOVE summary line (match DERIVED_DESC_MARGIN_BOTTOM_DESKTOP)
const DAILY_SUMMARY_MARGIN_TOP_MOBILE = '3.0vw';        // EDITABLE Mobile: Space ABOVE summary line (match DERIVED_DESC_MARGIN_BOTTOM_MOBILE)

const DAILY_SUMMARY_MARGIN_BOTTOM_DESKTOP = '-3vw';  // EDITABLE Desktop: Space BELOW summary line (match CLOCK_GRID_MARGIN_TOP_DESKTOP)
const DAILY_SUMMARY_MARGIN_BOTTOM_MOBILE = '3.0vw';      // EDITABLE Mobile: Space BELOW summary line (match CLOCK_GRID_MARGIN_TOP_MOBILE)

// Helper to polish machine-generated OpenWeather summaries into natural, smooth English
function formatNaturalSummary(text) {
  if (!text || typeof text !== 'string') return '';
  let s = text.trim();

  // Fix singular 'clear sky' -> 'clear skies'
  s = s.replace(/\bclear sky\b/gi, 'clear skies');

  // Fix clunky 'overcast clouds' -> 'overcast skies'
  s = s.replace(/\bovercast clouds\b/gi, 'overcast skies');

  // Fix robotic 'There will be' -> 'Expect'
  s = s.replace(/^There will be\b/i, 'Expect');

  // Ensure trailing period
  
  if (s && !/[.!?]$/.test(s)) {
    s += '.';
  }

  return s;
}

// Create and update daily weather summary line between Sweltering and the first dial row
export function updateDailySummary(data) {
  let summaryText = formatNaturalSummary(data?.daily?.[0]?.summary || '');
  
  let el = document.getElementById('daily-weather-summary');

  if (!el) {
    el = document.createElement('div');
    el.id = 'daily-weather-summary';
    el.className = 'daily-weather-summary';

    el.style.textAlign = 'center';
    el.style.fontFamily = "'light', sans-serif";
    el.style.textTransform = 'none';
    el.style.boxSizing = 'border-box';
    el.style.pointerEvents = 'none';
    el.style.textWrap = 'balance';
  }

  // Determine current layout (Mobile <= 767px vs Desktop)
  const isMobile = window.innerWidth <= 767;

  const width = isMobile ? DAILY_SUMMARY_WIDTH_MOBILE : DAILY_SUMMARY_WIDTH_DESKTOP;
  const fontSize = isMobile ? DAILY_SUMMARY_FONT_SIZE_MOBILE : DAILY_SUMMARY_FONT_SIZE_DESKTOP;
  const letterSpacing = isMobile ? DAILY_SUMMARY_LETTER_SPACING_MOBILE : DAILY_SUMMARY_LETTER_SPACING_DESKTOP;
  const lineHeight = isMobile ? DAILY_SUMMARY_LINE_HEIGHT_MOBILE : DAILY_SUMMARY_LINE_HEIGHT_DESKTOP;
  const marginTop = isMobile ? DAILY_SUMMARY_MARGIN_TOP_MOBILE : DAILY_SUMMARY_MARGIN_TOP_DESKTOP;
  const marginBottom = isMobile ? DAILY_SUMMARY_MARGIN_BOTTOM_MOBILE : DAILY_SUMMARY_MARGIN_BOTTOM_DESKTOP;

  // Apply DUAL properties dynamically (100% controlled by JS constants)
  el.style.width = width;
  el.style.maxWidth = width;
  el.style.fontSize = fontSize;
  el.style.letterSpacing = letterSpacing;
  el.style.lineHeight = lineHeight;
  el.style.margin = `${marginTop} auto ${marginBottom}`;
  el.style.minHeight = isMobile ? DAILY_SUMMARY_MIN_HEIGHT_MOBILE : DAILY_SUMMARY_MIN_HEIGHT_DESKTOP;
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
  el.style.justifyContent = 'center';

  // Apply font-family override for 100-109 temperature range
  const tempVal = data?.current?.temp ?? state.lastWeatherData?.current?.temp;
  const is100s = typeof tempVal === 'number' && tempVal >= 100 && tempVal < 110;
  const summaryFont = is100s ? "'medium', sans-serif" : "'light', sans-serif";
  el.style.setProperty('--daily-summary-font-family', summaryFont);

  // Position directly between Sweltering (#weather-description-duplicate or #weather-description) and the first dial row
  const swelteringTarget = document.getElementById('weather-description-duplicate') ||
                           document.getElementById('weather-description');

  const firstDialRow = document.getElementById('clock-grid-container') ||
                       document.querySelector('.clockGridContainer8') ||
                       document.querySelector('.clockGridContainer4') ||
                       document.querySelector('.clockGridContainer') ||
                       document.getElementById('refresh-spacer-container');

  if (swelteringTarget && swelteringTarget.parentNode) {
    if (el.previousSibling !== swelteringTarget) {
      swelteringTarget.parentNode.insertBefore(el, swelteringTarget.nextSibling);
    }
  } else if (firstDialRow && firstDialRow.parentNode) {
    if (el.nextSibling !== firstDialRow) {
      firstDialRow.parentNode.insertBefore(el, firstDialRow);
    }
  } else {
    (document.querySelector('main.content') || document.body).appendChild(el);
  }

  if (summaryText) {
    el.textContent = summaryText;
    el.style.display = 'block'; // Changed from flex to block to allow text wrapping for tokenization

    const isMobile = window.innerWidth <= 767;
    const shadowValue = isMobile ? TEXT_LINE_SHADOW_INNER_MOBILE : TEXT_LINE_SHADOW_INNER_DESKTOP;
    applyTextLineShadows(el, shadowValue);

    // Calculate layout push dynamically (including margins)
    const marginTopVal = parseFloat(isMobile ? DAILY_SUMMARY_MARGIN_TOP_MOBILE : DAILY_SUMMARY_MARGIN_TOP_DESKTOP) || 0;
    const marginBottomVal = parseFloat(isMobile ? DAILY_SUMMARY_MARGIN_BOTTOM_MOBILE : DAILY_SUMMARY_MARGIN_BOTTOM_DESKTOP) || 0;
    const vwToPx = window.innerWidth / 100;
    const marginTopPx = marginTopVal * vwToPx;
    const marginBottomPx = marginBottomVal * vwToPx;
    const pushPx = el.offsetHeight + marginTopPx + marginBottomPx;
    
    document.documentElement.style.setProperty('--daily-summary-push', `${pushPx}px`);
  } else {
    el.style.display = 'none';
    document.documentElement.style.setProperty('--daily-summary-push', '0px');
  }

  requestAnimationFrame(() => {
    updateLowerGradientPosition();
  });

  // Apply color associated strictly with current temperature + 10
  const currentTemp = data?.current?.temp;
  if (typeof currentTemp === 'number') {
    const summaryColor = tempToColor(currentTemp + 10);
    if (summaryColor) {
      el.style.color = summaryColor;
    }
  }
}
