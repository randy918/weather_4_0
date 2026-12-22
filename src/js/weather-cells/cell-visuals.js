// =============================================================================
// weather-cells/cell-visuals.js
// Chooses which animated weather cell (snow, rain, freezing rain, mixed) each hour gets.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { applySnowWeatherCell, clearSnowWeatherCell, getSnowCellState } from './snow-cell.js';
import { applyRainWeatherCell, clearRainWeatherCell, getRainCellState } from './rain-cell.js';
import { FREEZING_RAIN_CELL_ENABLED } from './freezing-rain-config.js';
import { applyFreezingRainWeatherCell, clearFreezingRainWeatherCell } from './freezing-rain-cell.js';

// Classify OpenWeather mixed "rain and snow" (IDs 615/616 or both 'rain' & 'snow' in description)
export function getRainAndSnowCellState(description, weatherId) {
  const desc = (description || '').toLowerCase().trim();
  const id = typeof weatherId === 'number' ? weatherId : null;
  const isMixedId = id === 615 || id === 616 || id === 611 || id === 612 || id === 613;
  const isMixedDesc = (desc.includes('rain') && desc.includes('snow')) || desc.includes('wintry mix') || desc.includes('sleet');
  if (!isMixedId && !isMixedDesc) return null;

  let intensity = 'medium';
  if (id === 615 || id === 612 || desc.includes('light')) {
    intensity = 'light';
  } else if (desc.includes('heavy')) {
    intensity = 'heavy';
  }

  const rainIntensity = intensity === 'heavy' ? 'heavy' : intensity === 'light' ? 'light' : 'medium';
  return {
    intensity,
    key: `rain-snow:${intensity}`,
    snowState: { intensity, key: `snow:${intensity}` },
    rainState: { intensity: rainIntensity, key: `rain:${rainIntensity}` }
  };
}

// Classify OpenWeather freezing rain (ID 511 or 'freezing rain' / 'freezing drizzle' / 'ice pellets' / 'glaze')
function getFreezingRainCellState(description, weatherId) {
  if (!FREEZING_RAIN_CELL_ENABLED) return null;
  const desc = (description || '').toLowerCase().trim();
  const id = typeof weatherId === 'number' ? weatherId : null;
  const isFreezingId = id === 511;
  const isFreezingDesc =
    desc.includes('freezing rain') ||
    desc.includes('freezing drizzle') ||
    desc.includes('ice pellets') ||
    desc.includes('glaze') ||
    (desc.includes('freezing') && (desc.includes('rain') || desc.includes('drizzle')));
  if (!isFreezingId && !isFreezingDesc) return null;

  let intensity = 'medium';
  if (desc.includes('light') || desc.includes('drizzle')) {
    intensity = 'light';
  } else if (desc.includes('heavy') || desc.includes('extreme') || desc.includes('severe')) {
    intensity = 'heavy';
  }

  return {
    intensity,
    key: `freezing-rain:${intensity}`
  };
}

// Unified classifier for all animated precipitation cells
export function classifyWeatherCellVisuals(description, weatherId) {
  const freezingRainState = getFreezingRainCellState(description, weatherId);
  if (freezingRainState) {
    return { freezingRainState, mixedState: null, snowState: null, rainState: null, key: freezingRainState.key };
  }
  const mixedState = getRainAndSnowCellState(description, weatherId);
  if (mixedState) {
    return { freezingRainState: null, mixedState, snowState: null, rainState: null, key: mixedState.key };
  }
  const snowState = getSnowCellState(description, weatherId);
  if (snowState) {
    return { freezingRainState: null, mixedState: null, snowState, rainState: null, key: snowState.key };
  }
  const rainState = getRainCellState(description, weatherId);
  if (rainState) {
    return { freezingRainState: null, mixedState: null, snowState: null, rainState, key: rainState.key };
  }
  return { freezingRainState: null, mixedState: null, snowState: null, rainState: null, key: null };
}

export function clearAllAnimatedWeatherCells(el) {
  if (!el) return;
  clearSnowWeatherCell(el);
  clearRainWeatherCell(el);
  clearFreezingRainWeatherCell(el);
  el.classList.remove('rain-and-snow-cell');
  delete el.dataset.mixedStateKey;
}

// Render BOTH animated snow and animated rain simultaneously for "Rain and Snow"
export function applyRainAndSnowWeatherCell(el, mixedState, span = 1, variant = 'forecast') {
  if (!el || !mixedState) return;
  const isMobile = window.innerWidth <= 767;
  const targetKey = `mixed:${mixedState.key}:${span}:${variant}:${isMobile ? 'm' : 'd'}`;

  if (
    el.dataset.mixedStateKey === targetKey &&
    el.querySelector('.snow-cell-canvas, .snow-cell-stage') &&
    el.querySelector('.rain-cell-canvas')
  ) {
    return;
  }

  clearAllAnimatedWeatherCells(el);
  el.dataset.mixedStateKey = targetKey;
  el.classList.add('rain-and-snow-cell');

  applyRainWeatherCell(el, mixedState.rainState, span, variant, { preserveSnow: true, preserveMixed: true });
  applySnowWeatherCell(el, mixedState.snowState, span, variant, { preserveRain: true, preserveMixed: true });
}

export function applyWeatherCellVisuals(el, visuals, span = 1, variant = 'forecast') {
  if (!el || !visuals) return false;
  if (visuals.freezingRainState) {
    applyFreezingRainWeatherCell(el, visuals.freezingRainState, span, variant);
    return true;
  }
  if (visuals.mixedState) {
    applyRainAndSnowWeatherCell(el, visuals.mixedState, span, variant);
    return true;
  }
  if (visuals.snowState) {
    applySnowWeatherCell(el, visuals.snowState, span, variant);
    return true;
  }
  if (visuals.rainState) {
    applyRainWeatherCell(el, visuals.rainState, span, variant);
    return true;
  }
  return false;
}
