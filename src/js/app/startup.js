// =============================================================================
// app/startup.js
// window.Weather API, initialization functions and startup calls.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { initScrollToTopButton } from '../ui/scroll-nav.js';
import { updateHourlyGradientOverlay } from '../ui/gradient-overlays.js';
import { alignWeatherDataToNow, setPlaceholders } from '../weather/weather-data.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateFields } from '../weather/update-fields.js';
import { updateWeatherDescription } from '../current-conditions/weather-description.js';
import { currentTempForDots, getDotsColors } from '../clocks/dots-countdown.js';
import { updateMissingAssetsDisplay } from '../ui/missing-assets.js';
import { createWorldClocksIfMissing } from '../clocks/world-clocks.js';
import { updateHourlyForecast } from '../forecast/hourly-forecast.js';
import { updateTempPointer } from '../forecast/bar-chart.js';
import { getLocalWeather } from '../weather/get-local-weather.js';
import { alignedTimeoutId, autoRefreshAligned, nextRefreshAt, startAutoRefresh, stopAutoRefresh } from '../weather/auto-refresh.js';

// Public helper for dev & testing
window.Weather = Object.assign(window.Weather || {}, {
  refresh: getLocalWeather,
  setApiKey: (key) => { state.API_KEY = key; },
  setLatLon: (lat, lon) => { 
    // If the hardware says you are within roughly 10 miles (10 mins) of Tulsa home,
    // override your GPS with your house coords to ensure the models stay completely identical.
    if (lat > 36.00 && lat < 36.20 && lon > -96.05 && lon < -95.80) {
      console.log('📍 Geolocation in Tulsa area detected — snapping to home coordinates');
      state.LAT = 36.10336;
      state.LON = -95.92734;
    } else {
      state.LAT = lat; 
      state.LON = lon; 
    }
  },
  getLatLon: () => ({ lat: state.LAT, lon: state.LON }), // Get current location
  setPlaceholders,
  startAutoRefresh,
  stopAutoRefresh,
  setRefreshInterval: (ms, alignToClock = false) => startAutoRefresh(ms, alignToClock),
  getRefreshInterval: () => state.currentRefreshMs,
  getTempColor: (temp) => tempToColor(temp),
  refreshDotColors: () => {
    const container = document.getElementById('refresh-spacer-container');
    if (container) {
      const colors = getDotsColors(currentTempForDots);
      const dots = container.querySelectorAll('.refresh-dot');
      for (let i = 0; i < dots.length; i++) {
        dots[i].style.backgroundColor = colors.active;
      }
      
      const btnFC = document.getElementById('btn-format-fc');
      if (btnFC) {
        if (btnFC.classList.contains('active-mode')) {
          if (state.displayUnit === 'F') {
            btnFC.innerHTML = `<span style="color: ${colors.active}; font-size: inherit; font-family: inherit;">F</span><span style="color: white; font-size: inherit; font-family: inherit;">/C</span>`;
          } else {
            btnFC.innerHTML = `<span style="color: white; font-size: inherit; font-family: inherit;">F/</span><span style="color: ${colors.active}; font-size: inherit; font-family: inherit;">C</span>`;
          }
        } else {
          btnFC.innerHTML = `<span style="color: white; font-size: inherit; font-family: inherit;">F/C</span>`;
        }
      }
      
      const btnBoth = document.getElementById('btn-format-both');
      if (btnBoth) {
        const activeColor = btnBoth.classList.contains('active-mode') ? colors.active : 'white';
        btnBoth.innerHTML = `<span style="color: ${activeColor}; font-size: inherit; font-family: inherit;">F&C</span>`;
      }
      console.log('[Dots] Manually refreshed dot colors to:', colors.active);
    }
  },
  isAutoRefreshing: () => !!(state.refreshTimerId || alignedTimeoutId),
  isAligned: () => !!autoRefreshAligned,
  getNextRefreshTime: () => (nextRefreshAt ? nextRefreshAt.toLocaleString() : null),
  getLastUpdated: () => {
    const el = document.getElementById('weather-last-updated');
    return el ? el.textContent.replace(/^Last updated:\s*/, '') : null;
  },
  clearMissingAssets: () => {
    localStorage.removeItem('missing_assets_todo');
    if (typeof updateMissingAssetsDisplay === 'function') updateMissingAssetsDisplay();
  }
});

// Attempt to get user's location, with a graceful fallback to the default.
function initWeatherWithGeolocation() {
  // Start initial fetch immediately with default location (Tulsa) so startup loader dismisses in < 1 second
  startAutoRefresh();

  if (navigator.geolocation) {
    console.log('Geolocation is available. Attempting to get user location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Success! User granted permission.
        const lat = position.coords.latitude;
        const lon = position.coords.longitude; 
        console.log(`Geolocation success! Using Lat: ${lat}, Lon: ${lon}`);
        const prevLat = state.LAT;
        const prevLon = state.LON;
        Weather.setLatLon(lat, lon);
        if (Math.abs(state.LAT - prevLat) > 0.0001 || Math.abs(state.LON - prevLon) > 0.0001) {
          startAutoRefresh(); // Only re-fetch if coordinates actually changed (prevents redundant 0.5s DOM tear-down in Tulsa)
        }
      },
      (error) => {
        // Error or permission denied. Already running with default location.
        console.warn(`Geolocation failed (Code ${error.code}): ${error.message}. Continuing with default location.`);
      },
      {
        enableHighAccuracy: false, // Lower battery usage, usually good enough
        timeout: 5000,           // 5 seconds to respond
        maximumAge: 600000       // Accept a cached position up to 10 minutes old
      }
    );
  } else {
    // Geolocation is not supported by this browser.
    console.warn('Geolocation is not supported by this browser. Continuing with default location.');
  }
}

function initRadarInteractions() {
  const rightEl = document.getElementById('weather-desc-image');
  const leftEl = document.getElementById('weather-desc-image-left');
  
  if (rightEl) {
    rightEl.style.cursor = 'pointer';
    rightEl.addEventListener('mouseenter', () => {
      if (!window.matchMedia('(hover: hover)').matches) return;
      state.rightRadarHovered = true;
      if (state.lastWeatherData) {
        updateWeatherDescription(state.lastWeatherData);
      }
    });
    rightEl.addEventListener('mouseleave', () => {
      if (!window.matchMedia('(hover: hover)').matches) return;
      state.rightRadarHovered = false;
      if (state.lastWeatherData) {
        updateWeatherDescription(state.lastWeatherData);
      }
    });
  }
  
  if (leftEl) {
    leftEl.style.cursor = 'pointer';
    leftEl.addEventListener('mouseenter', () => {
      if (!window.matchMedia('(hover: hover)').matches) return;
      state.leftRadarHovered = true;
      if (state.lastWeatherData) {
        updateWeatherDescription(state.lastWeatherData);
      }
    });
    leftEl.addEventListener('mouseleave', () => {
      if (!window.matchMedia('(hover: hover)').matches) return;
      state.leftRadarHovered = false;
      if (state.lastWeatherData) {
        updateWeatherDescription(state.lastWeatherData);
      }
    });
  }
}

function initBarChartInteractions() {
  const hiContainer = document.querySelector('.hiContainer');
  const loContainer = document.querySelector('.loContainer');
  if (hiContainer) hiContainer.style.pointerEvents = 'none';
  if (loContainer) loContainer.style.pointerEvents = 'none';

  document.querySelectorAll('.hiItem, .loItem').forEach(item => {
    item.style.pointerEvents = 'auto';
  });
}

// Initialize placeholders immediately, then start auto-refresh
setPlaceholders();
if (typeof createWorldClocksIfMissing === 'function') createWorldClocksIfMissing();
if (typeof updateMissingAssetsDisplay === 'function') updateMissingAssetsDisplay(); // Show list immediately if it existed from a previous session
initWeatherWithGeolocation();
initRadarInteractions();
initBarChartInteractions();
if (typeof initScrollToTopButton === 'function') initScrollToTopButton();
// Add this at the very end of your file
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    const repositionPointers = () => {
      if (state.lastWeatherData) {
        updateTempPointer(state.lastWeatherData);
        setTimeout(() => { if (state.lastWeatherData) updateTempPointer(state.lastWeatherData); }, 250);
        setTimeout(() => { if (state.lastWeatherData) updateTempPointer(state.lastWeatherData); }, 600);
      }
    };

    const ageMs = state.lastWeatherFetchTs ? (Date.now() - state.lastWeatherFetchTs) : Infinity;
    if (ageMs < state.currentRefreshMs && state.lastWeatherData) {
      console.log(`Tab visible — weather data still fresh (${Math.round(ageMs / 1000)}s old < ${Math.round(state.currentRefreshMs / 1000)}s), skipping extra fetch.`);
      const currentHourStartSec = Math.floor(Date.now() / 3600000) * 3600;
      if (state.lastRenderedHourSec && currentHourStartSec > state.lastRenderedHourSec) {
        state.lastRenderedHourSec = currentHourStartSec;
        alignWeatherDataToNow(state.lastWeatherData);
        try { updateHourlyGradientOverlay(state.lastWeatherData); } catch (e) {}
        try { updateFields(state.lastWeatherData); } catch (e) {}
        try { updateHourlyForecast(state.lastWeatherData); } catch (e) {}
      }
      repositionPointers();
      return;
    }

    console.log("Tab active after interval — refreshing weather & resetting 5-min timer.");
    const wasAligned = autoRefreshAligned;
    startAutoRefresh(state.currentRefreshMs, wasAligned);
    if (state.inFlightWeatherPromise) {
      state.inFlightWeatherPromise.then(repositionPointers);
    } else {
      repositionPointers();
    }
  }
});
