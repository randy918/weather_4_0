// =============================================================================
// ui/gradient-overlays.js
// Scrolling upper/lower gradient overlays.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { getUpcomingHourly } from '../weather/weather-data.js';
import { tempToColor } from './temp-colors.js';

// ==========================================
// --- EDITABLE: Background Scrolling Gradients (JCV) ---
// ==========================================
const GRADIENT_BOTTOM_DESKTOP = '85.5vw';              // EDITABLE Desktop: 8-day forecast background gradient lower edge position
const GRADIENT_BOTTOM_MOBILE = '125.5vw';              // EDITABLE Mobile: 8-day forecast background gradient lower edge position

const GRADIENT_LOWER_BOTTOM_DESKTOP = '153vw';         // EDITABLE Desktop: 24-hour forecast background gradient lower edge fallback position
const GRADIENT_LOWER_BOTTOM_MOBILE = '206vw';          // EDITABLE Mobile: 24-hour forecast background gradient lower edge fallback position

// EDITABLE: Lower gradient overlay lowest border vertical offset (relative to 24 sky images bottom edge)
const GRADIENT_LOWER_BORDER_OFFSET_DESKTOP = '-4vw'; // EDITABLE Desktop: Adjust lowest border position (positive moves DOWN, negative moves UP)
const GRADIENT_LOWER_BORDER_OFFSET_MOBILE = '-4vw';  // EDITABLE Mobile: Adjust lowest border position (positive moves DOWN, negative moves UP)

// EDITABLE: Scrolling Gradient Overlay configuration (Non-phone version: iPad, desktop)
const GRADIENT_NON_PHONE = {
  bottom: GRADIENT_BOTTOM_DESKTOP,
  height: '45vw',
  midpoint: '70%',
  midOpacity: '0.65',
  lowerBottom: GRADIENT_LOWER_BOTTOM_DESKTOP, // Fallback bottom before 24 sky images render
  lowerHeight: '38vw',
  lowerMidpoint: '90%',
  lowerMidOpacity: '0.65',
  lowerBorderOffset: GRADIENT_LOWER_BORDER_OFFSET_DESKTOP
};

// EDITABLE: Scrolling Gradient Overlay configuration (Phone version only)
const GRADIENT_PHONE = {
  bottom: GRADIENT_BOTTOM_MOBILE,
  height: '45vw',
  midpoint: '70%',
  midOpacity: '0.65',
  lowerBottom: GRADIENT_LOWER_BOTTOM_MOBILE, // Fallback bottom before 24 sky images render
  lowerHeight: '38vw',
  lowerMidpoint: '90%',
  lowerMidOpacity: '0.65',
  lowerBorderOffset: GRADIENT_LOWER_BORDER_OFFSET_MOBILE
};

let lastCalculatedLowerTop = '';

export function updateLowerGradientPosition() {
  const isPhone = window.innerWidth < 768;
  const config = isPhone ? GRADIENT_PHONE : GRADIENT_NON_PHONE;
  const offsetStr = isPhone ? GRADIENT_LOWER_BORDER_OFFSET_MOBILE : GRADIENT_LOWER_BORDER_OFFSET_DESKTOP;
  const offsetVal = parseFloat(offsetStr) || 0;
  
  const lowerBottomVal = parseFloat(config.lowerBottom || (isPhone ? 196 : 154));
  const lowerHeightVal = parseFloat(config.lowerHeight) || 38;
  
  const lowerBottomVwNum = lowerBottomVal + offsetVal;
  const lowerTopVwNum = lowerBottomVwNum - lowerHeightVal;
  
  const lowerTopVw = `${lowerTopVwNum.toFixed(2)}vw`;
  const lowerBottomVw = `${lowerBottomVwNum.toFixed(2)}vw`;

  if (lastCalculatedLowerTop !== lowerTopVw) {
    lastCalculatedLowerTop = lowerTopVw;
    document.documentElement.style.setProperty('--gradient-lower-top', lowerTopVw);
    document.documentElement.style.setProperty('--gradient-lower-bottom', lowerBottomVw);
    document.documentElement.style.setProperty('--gradient-lower-border-offset', offsetStr);
  }
}

// Hide any new-day label ("Mon", "Tue", etc.) under a blue "12" if any blue rain inch square overlaps it
export function resolveHourlyDayLabelRainOverlap() {
  const dayLabels = document.querySelectorAll('.hourly-day-label');
  if (!dayLabels.length) return;

  const rainCells = Array.from(document.querySelectorAll('.hourly-rain-cell'));
  const activeRainCells = rainCells.filter(cell => cell.dataset.hasRain === 'true' || parseFloat(cell.style.opacity) > 0);

  dayLabels.forEach(dayLabel => {
    const colIndex = parseInt(dayLabel.dataset.colIndex ?? '-1', 10);

    // If no active rain cells exist anywhere, always show the day label
    if (activeRainCells.length === 0) {
      dayLabel.style.display = 'block';
      return;
    }

    // If the same column directly under "12" has a rain square, rain always has priority
    if (colIndex >= 0 && rainCells[colIndex] && (rainCells[colIndex].dataset.hasRain === 'true' || parseFloat(rainCells[colIndex].style.opacity) > 0)) {
      dayLabel.style.display = 'none';
      return;
    }

    // Temporarily display to measure actual bounding box against any active rain squares
    dayLabel.style.display = 'block';
    const dayRect = dayLabel.getBoundingClientRect();

    let overlapsRain = false;
    if (dayRect.width > 0 && dayRect.height > 0) {
      for (const rainCell of activeRainCells) {
        const rainRect = rainCell.getBoundingClientRect();
        if (rainRect.width <= 0 || rainRect.height <= 0) continue;
        const horizOverlap = dayRect.right > (rainRect.left - 1) && dayRect.left < (rainRect.right + 1);
        const vertOverlap = dayRect.bottom > (rainRect.top - 1) && dayRect.top < (rainRect.bottom + 1);
        if (horizOverlap && vertOverlap) {
          overlapsRain = true;
          break;
        }
      }
    } else if (colIndex >= 0) {
      // Fallback before layout measurement: check adjacent columns (colIndex - 1, colIndex, colIndex + 1)
      for (let c = Math.max(0, colIndex - 1); c <= Math.min(rainCells.length - 1, colIndex + 1); c++) {
        if (rainCells[c] && (rainCells[c].dataset.hasRain === 'true' || parseFloat(rainCells[c].style.opacity) > 0)) {
          overlapsRain = true;
          break;
        }
      }
    }

    if (overlapsRain) {
      dayLabel.style.display = 'none';
    }
  });
}

let hourlyResizeObserver = null;
export function initHourlyResizeObserver() {
  if (typeof ResizeObserver === 'undefined') return;
  const target = document.querySelector('.hourly-images-container');
  if (!target) return;
  if (hourlyResizeObserver) {
    hourlyResizeObserver.disconnect();
  }
  hourlyResizeObserver = new ResizeObserver(() => {
    updateLowerGradientPosition();
    resolveHourlyDayLabelRainOverlap();
  });
  hourlyResizeObserver.observe(target);
  const wrapper = document.getElementById('hourly-forecast-wrapper');
  if (wrapper) hourlyResizeObserver.observe(wrapper);
}

function applyGradientProperties() {
  const isPhone = window.innerWidth < 768;
  const config = isPhone ? GRADIENT_PHONE : GRADIENT_NON_PHONE;
  
  document.documentElement.style.setProperty('--gradient-bottom', config.bottom);
  document.documentElement.style.setProperty('--gradient-height', config.height);
  document.documentElement.style.setProperty('--gradient-midpoint', config.midpoint);
  document.documentElement.style.setProperty('--gradient-mid-opacity', config.midOpacity);
  document.documentElement.style.setProperty('--gradient-lower-height', config.lowerHeight);
  document.documentElement.style.setProperty('--gradient-lower-midpoint', config.lowerMidpoint);
  document.documentElement.style.setProperty('--gradient-lower-mid-opacity', config.lowerMidOpacity);
  document.documentElement.style.setProperty('--gradient-lower-border-offset', isPhone ? GRADIENT_LOWER_BORDER_OFFSET_MOBILE : GRADIENT_LOWER_BORDER_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--gradient-lower-bottom-fallback', config.lowerBottom);

  updateLowerGradientPosition();
}

// Initial apply
applyGradientProperties();

// Debounced resize: gradient recalculation runs once after dragging stops, not on every frame
let _gradientResizeDebounceTimer = null;
const GRADIENT_RESIZE_DEBOUNCE_MS = 300; // EDITABLE
window.addEventListener('resize', () => {
  if (_gradientResizeDebounceTimer) clearTimeout(_gradientResizeDebounceTimer);
  _gradientResizeDebounceTimer = setTimeout(applyGradientProperties, GRADIENT_RESIZE_DEBOUNCE_MS);
});

export function updateGradientOverlay(data) {
  const dailyData = (data.daily || []).slice(0, 8); // Need up to 8 days
  if (!dailyData.length) return;

  const colorStats = {};

  dailyData.forEach(day => {
    const maxTemp = day.temp?.max;
    if (typeof maxTemp === 'number') {
      const roundedTemp = Math.round(maxTemp);
      const color = tempToColor(maxTemp);
      if (color) {
        if (!colorStats[color]) {
          colorStats[color] = { count: 0, highestTemp: -Infinity };
        }
        colorStats[color].count++;
        if (roundedTemp > colorStats[color].highestTemp) {
          colorStats[color].highestTemp = roundedTemp;
        }
      }
    }
  });

  let popularColor = null;
  let maxCount = -1;
  let tieBreakerTemp = -Infinity;

  Object.keys(colorStats).forEach(color => {
    const stats = colorStats[color];
    if (stats.count > maxCount) {
      maxCount = stats.count;
      popularColor = color;
      tieBreakerTemp = stats.highestTemp;
    } else if (stats.count === maxCount) {
      // Tie breaker: higher numbered color (higher temperature)
      if (stats.highestTemp > tieBreakerTemp) {
        popularColor = color;
        tieBreakerTemp = stats.highestTemp;
      }
    }
  });

  if (popularColor) {
    const transparentColor = popularColor.replace('hsl(', 'hsla(').replace(')', ', 0)');
    
    const isPhone = window.innerWidth < 768;
    const config = isPhone ? GRADIENT_PHONE : GRADIENT_NON_PHONE;
    const overlayMidOpacity = config.midOpacity;
    const midpointColor = popularColor.replace('hsl(', 'hsla(').replace(')', `, ${overlayMidOpacity})`);
    const midpointPercent = config.midpoint;

    const overlay = document.querySelector('.scrolling-gradient-overlay');
    if (overlay) {
      // Create 3-color gradient: 0% opacity at top, configured setup at midpoint, 0% opacity at bottom
      document.documentElement.style.setProperty('--gradient-overlay-color', popularColor);
      document.documentElement.style.setProperty('--gradient-overlay-transparent', transparentColor);
      overlay.style.backgroundImage = `linear-gradient(to bottom, ${transparentColor} 0%, ${midpointColor} ${midpointPercent}, ${transparentColor} 100%)`;
    }
  }
}

export function updateHourlyGradientOverlay(data) {
  const hourlyData = getUpcomingHourly(data).slice(0, 24); // Need up to 24 upcoming hours
  if (!hourlyData.length) return;

  const colorStats = {};

  hourlyData.forEach(hour => {
    const temp = hour.temp;
    if (typeof temp === 'number') {
      const roundedTemp = Math.round(temp);
      const color = tempToColor(temp);
      if (color) {
        if (!colorStats[color]) {
          colorStats[color] = { count: 0, highestTemp: -Infinity };
        }
        colorStats[color].count++;
        if (roundedTemp > colorStats[color].highestTemp) {
          colorStats[color].highestTemp = roundedTemp;
        }
      }
    }
  });

  let popularColor = null;
  let maxCount = -1;
  let tieBreakerTemp = -Infinity;

  Object.keys(colorStats).forEach(color => {
    const stats = colorStats[color];
    if (stats.count > maxCount) {
      maxCount = stats.count;
      popularColor = color;
      tieBreakerTemp = stats.highestTemp;
    } else if (stats.count === maxCount) {
      // Tie breaker: higher numbered color (higher temperature)
      if (stats.highestTemp > tieBreakerTemp) {
        popularColor = color;
        tieBreakerTemp = stats.highestTemp;
      }
    }
  });

  if (popularColor) {
    const transparentColor = popularColor.replace('hsl(', 'hsla(').replace(')', ', 0)');
    
    const isPhone = window.innerWidth < 768;
    const config = isPhone ? GRADIENT_PHONE : GRADIENT_NON_PHONE;
    const overlayMidOpacity = config.lowerMidOpacity;
    const midpointColor = popularColor.replace('hsl(', 'hsla(').replace(')', `, ${overlayMidOpacity})`);
    const midpointPercent = config.lowerMidpoint;

    const overlay = document.querySelector('.scrolling-gradient-overlay-lower');
    if (overlay) {
      // Create 3-color gradient: 0% opacity at top, configured setup at midpoint, 0% opacity at bottom
      document.documentElement.style.setProperty('--gradient-overlay-lower-color', popularColor);
      document.documentElement.style.setProperty('--gradient-overlay-lower-transparent', transparentColor);
      overlay.style.backgroundImage = `linear-gradient(to bottom, ${transparentColor} 0%, ${midpointColor} ${midpointPercent}, ${transparentColor} 100%)`;
    }
  }
}
