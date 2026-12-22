// =============================================================================
// ui/location-switcher.js
// Location switcher (Tulsa / Traverse City).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { LOCATION_ACTIVE_COLOR, LOCATION_ACTIVE_OPACITY, LOCATION_FONT_FAMILY, LOCATION_GROUP_MARGIN_BOTTOM, LOCATION_GROUP_MARGIN_TOP, LOCATION_HOVER_OPACITY, LOCATION_INACTIVE_COLOR, LOCATION_INACTIVE_OPACITY, LOCATION_ITEM_MARGIN_BOTTOM, LOCATION_ITEM_MARGIN_TOP, LOCATION_LETTER_SPACING, LOCATION_SWITCHER_CONFIG, LOCATION_TYPESIZE } from '../config/footer-config.js';
import { createOrrerySectionIfMissing } from '../orrery/orrery-section.js';
import { getLocalWeather } from '../weather/get-local-weather.js';

// Render and update location switcher items (Tulsa, Traverse City, etc.) above Last Updated text
export function updateLocationSwitcherDisplay() {
  const id = 'weather-location-switcher';
  let container = document.getElementById(id);
  const lastUpdatedEl = document.getElementById('weather-last-updated');
  const mainContainer = document.querySelector('main.content') || document.querySelector('main') || document.body;

  if (!container) {
    container = document.createElement('div');
    container.id = id;
    container.style.position = 'relative';
    container.style.width = '100%';
    container.style.textAlign = 'center';
    container.style.zIndex = '15';
    container.style.opacity = '1';
    container.style.transition = 'opacity 1s ease';
  } else {
    container.style.opacity = '1';
  }

  // Determine active location font family for 100-109 temperature range
  const tempVal = state.lastWeatherData?.current?.temp;
  const is100s = typeof tempVal === 'number' && tempVal >= 100 && tempVal < 110;
  const activeLocationFont = is100s ? "'medium', sans-serif" : LOCATION_FONT_FAMILY;

  // Set CSS custom properties for CSS accessibility
  document.documentElement.style.setProperty('--location-group-margin-top', LOCATION_GROUP_MARGIN_TOP);
  document.documentElement.style.setProperty('--location-group-margin-bottom', LOCATION_GROUP_MARGIN_BOTTOM);
  document.documentElement.style.setProperty('--location-item-margin-top', LOCATION_ITEM_MARGIN_TOP);
  document.documentElement.style.setProperty('--location-item-margin-bottom', LOCATION_ITEM_MARGIN_BOTTOM);
  document.documentElement.style.setProperty('--location-typesize', LOCATION_TYPESIZE);
  document.documentElement.style.setProperty('--location-letter-spacing', LOCATION_LETTER_SPACING);
  document.documentElement.style.setProperty('--location-font-family', activeLocationFont);
  document.documentElement.style.setProperty('--location-active-color', LOCATION_ACTIVE_COLOR);
  document.documentElement.style.setProperty('--location-inactive-color', LOCATION_INACTIVE_COLOR);

  // Ensure container is inserted directly in mainContainer, below the orrery section or celestial row spacer (#sun-image-spacer) or #suns-row-wrapper
  createOrrerySectionIfMissing();
  const orrerySec = document.getElementById('orrery-section');
  const sunSpacer = document.getElementById('sun-image-spacer');
  const sunsRow = document.getElementById('suns-row-wrapper');
  const singleSunCol = document.querySelector('.sun-column.single-mode');
  const earthSpacer = document.getElementById('earth-image-spacer');
  const earthContainer = document.getElementById('earth-image-container');
  const worldClocks = document.getElementById('world-clocks-row-wrapper');

  let rowAnchor = null;
  if (orrerySec && orrerySec.parentNode === mainContainer) {
    rowAnchor = orrerySec;
  } else if (sunSpacer && sunSpacer.parentNode === mainContainer) {
    rowAnchor = sunSpacer;
  } else if (sunsRow && sunsRow.parentNode === mainContainer) {
    rowAnchor = sunsRow;
  } else if (singleSunCol && singleSunCol.parentNode === mainContainer) {
    rowAnchor = singleSunCol;
  } else if (earthSpacer && earthSpacer.parentNode === mainContainer) {
    rowAnchor = earthSpacer;
  } else if (earthContainer && earthContainer.parentNode === mainContainer) {
    rowAnchor = earthContainer;
  } else if (worldClocks && worldClocks.parentNode === mainContainer) {
    rowAnchor = worldClocks;
  }

  if (rowAnchor && rowAnchor.parentNode === mainContainer) {
    if (rowAnchor.nextSibling !== container) {
      mainContainer.insertBefore(container, rowAnchor.nextSibling);
    }
  } else if (container.parentNode !== mainContainer) {
    mainContainer.appendChild(container);
  }

  container.style.marginTop = LOCATION_GROUP_MARGIN_TOP;
  container.style.marginBottom = LOCATION_GROUP_MARGIN_BOTTOM;

  // Clear and build location items for high future-proof flexibility
  container.innerHTML = '';
  LOCATION_SWITCHER_CONFIG.forEach(loc => {
    const cityEl = document.createElement('div');
    cityEl.className = 'location-switcher-item';
    cityEl.textContent = loc.name;

    // Check if location matches current lat/lon
    const isActive = Math.abs(state.LAT - loc.lat) < 0.1 && Math.abs(state.LON - loc.lon) < 0.1;

    cityEl.style.fontSize = LOCATION_TYPESIZE;
    cityEl.style.fontFamily = activeLocationFont;
    cityEl.style.letterSpacing = LOCATION_LETTER_SPACING;
    cityEl.style.marginTop = LOCATION_ITEM_MARGIN_TOP;
    cityEl.style.marginBottom = LOCATION_ITEM_MARGIN_BOTTOM;
    cityEl.style.cursor = 'pointer';
    cityEl.style.transition = 'all 0.25s ease';
    cityEl.style.color = isActive ? LOCATION_ACTIVE_COLOR : LOCATION_INACTIVE_COLOR;
    cityEl.style.opacity = isActive ? LOCATION_ACTIVE_OPACITY : LOCATION_INACTIVE_OPACITY;

    cityEl.addEventListener('mouseenter', () => {
      const currentlyActive = Math.abs(state.LAT - loc.lat) < 0.1 && Math.abs(state.LON - loc.lon) < 0.1;
      if (!currentlyActive) {
        cityEl.style.opacity = LOCATION_HOVER_OPACITY;
        cityEl.style.color = 'white';
      }
    });

    cityEl.addEventListener('mouseleave', () => {
      const currentlyActive = Math.abs(state.LAT - loc.lat) < 0.1 && Math.abs(state.LON - loc.lon) < 0.1;
      if (!currentlyActive) {
        cityEl.style.opacity = LOCATION_INACTIVE_OPACITY;
        cityEl.style.color = LOCATION_INACTIVE_COLOR;
      }
    });

    cityEl.addEventListener('click', () => {
      console.log(`📍 Switching location to: ${loc.name} (${loc.lat}, ${loc.lon})`);
      state.LAT = loc.lat;
      state.LON = loc.lon;
      getLocalWeather(); // Re-fetch weather data & update display
    });

    container.appendChild(cityEl);
  });
}
