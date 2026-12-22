// =============================================================================
// weather/get-local-weather.js
// Fetches and displays local weather.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { updateGradientOverlay, updateHourlyGradientOverlay } from '../ui/gradient-overlays.js';
import { refreshStarfieldTempColors, updateStarfieldMask, updateStarfieldOpacity } from '../starfield/starfield.js';
import { DIRECT_OWM_429_COOLDOWN_MS, PROXY_FETCH_TIMEOUT_MS, PROXY_MAX_STALE_SECONDS, WEATHER_LAST_GOOD_STORAGE_KEY } from './weather-data-config.js';
import { alignWeatherDataToNow, fetchWithTimeout, getProxyUrl, getUrl, setPlaceholders } from './weather-data.js';
import { setLoading, updateTempRange } from '../ui/temp-colors.js';
import { updateRainAnimationState, updateSnowAnimationState } from '../precipitation/precipitation.js';
import { updateFields } from './update-fields.js';
import { triggerOdometerStartupReveal } from '../current-conditions/odometer.js';
import { updateLastUpdated } from '../ui/last-updated.js';
import { createWorldClocksIfMissing } from '../clocks/world-clocks.js';
import { createEarthImageIfMissing, createSunImageIfMissing } from '../celestial/sun-earth-images.js';
import { updateRainItems } from '../forecast/daily-forecast.js';
import { updateHourlyForecast } from '../forecast/hourly-forecast.js';
import { updateOverlappingBarChart, updateTempPointer } from '../forecast/bar-chart.js';
import { updateForecastImages } from '../forecast/forecast-images.js';
import { updateCityDisplay } from '../ui/city-display.js';
import { determineRadarStatus, updateRadarStation } from '../radar/radar-loop.js';

export async function getLocalWeather() {

// 1. GUARD: Stop if hidden
if (document.visibilityState === 'hidden') {
    console.log("Tab hidden, skipping weather update to save API calls.");
    return; // <--- THIS IS CRITICAL. It stops the function here.
}

// 2. GUARD: Coalesce overlapping concurrent triggers for the same coordinates
const coordKey = `${state.LAT},${state.LON}`;
if (state.inFlightWeatherPromise && state.lastWeatherFetchCoords === coordKey) {
  console.log('⏳ Weather fetch already in flight — sharing active request.');
  return state.inFlightWeatherPromise;
}

  // quick guard for missing API key
  if (!state.API_KEY || state.API_KEY.includes('YOUR_PASTED_KEY_HERE')) {
    console.warn('OpenWeather API key is missing. Set API_KEY in js/weather.js or call Weather.setApiKey(yourKey).');
    setPlaceholders();
    return;
  }

  state.lastWeatherFetchCoords = coordKey;
  state.inFlightWeatherPromise = (async () => {
  setLoading(true);

  try {
    if (state.radarLoopIntervalId) {
      clearInterval(state.radarLoopIntervalId);
      state.radarLoopIntervalId = null;
    }
    if (state.radarSweepIntervalId) {
      clearInterval(state.radarSweepIntervalId);
      state.radarSweepIntervalId = null;
    }
    // Run NWS radar station lookup, RainViewer metadata, and OneCall weather fetch in parallel
    // so a slow radar/NWS endpoint on mobile cellular never blocks the weather UI
    const radarStationPromise = updateRadarStation(state.LAT, state.LON);

    const rainViewerPromise = (async () => {
      try {
        console.log('Fetching RainViewer map data...');
        const rvRes = await fetchWithTimeout('https://api.rainviewer.com/public/weather-maps.json', {}, 4000);
        if (rvRes.ok) {
          state.latestRainViewerData = await rvRes.json();
          console.log('RainViewer map data fetched successfully.');
        } else {
          console.warn(`RainViewer API returned status: ${rvRes.status}`);
        }
      } catch (e) {
        console.warn('Failed to fetch RainViewer map data:', e);
      }
    })();

    // Try shared GoDaddy Sub-API cache first (5-min buffer shared with MSD), with automatic direct fallback
    let data = null;
    let staleProxyFallback = null;
    console.log(`Fetching weather for LAT: ${state.LAT}, LON: ${state.LON}`);
    try {
      const proxyRes = await fetchWithTimeout(getProxyUrl(), {}, PROXY_FETCH_TIMEOUT_MS);
      if (proxyRes.ok) {
        const proxyJson = await proxyRes.json();
        if (proxyJson && proxyJson.current) {
          const p = proxyJson._proxy;
          if (p && p.cache_status === 'STALE_FALLBACK') {
            // GoDaddy proxy already attempted OpenWeather upstream and served its cached 48-hour forecast;
            // accept it here (0 extra direct OneCall requests!) and let alignWeatherDataToNow advance it to the current hour.
            data = proxyJson;
            console.warn(
              `☁️ Weather GoDaddy Sub-API: STALE_FALLBACK (age ${p.cache_age_seconds}s) — advancing cached 48-hour forecast locally without extra direct OneCall call.`
            );
          } else {
            const currentAgeSec = typeof proxyJson.current.dt === 'number'
              ? Math.floor(Date.now() / 1000) - proxyJson.current.dt
              : 0;
            const proxyAgeSec = (p && typeof p.cache_age_seconds === 'number')
              ? p.cache_age_seconds
              : currentAgeSec;
            const isProxyStale =
              proxyAgeSec > PROXY_MAX_STALE_SECONDS ||
              currentAgeSec > PROXY_MAX_STALE_SECONDS;

            if (isProxyStale) {
              staleProxyFallback = proxyJson;
              console.warn(
                `⚠️ GoDaddy Sub-API cache appears frozen (age ${proxyAgeSec}s > ${PROXY_MAX_STALE_SECONDS}s) — falling back to direct OpenWeather.`
              );
            } else {
              data = proxyJson;
              if (p) {
                console.log(
                  `☁️ Weather GoDaddy Sub-API: ${p.cache_status} (age ${p.cache_age_seconds}s) | ` +
                  `Calls today: ${p.calls_today}/${p.daily_limit} (${p.calls_remaining} left)`
                );
              }
            }
          }
        }
      }
    } catch (proxyErr) {
      console.warn('GoDaddy Sub-API unreachable, falling back to direct OpenWeather:', proxyErr);
    }

    if (!data) {
      if (staleProxyFallback && Date.now() < state.directOwmBlockedUntil) {
        console.info('⏸️ Direct OpenWeather is in 429 cooldown — advancing GoDaddy cached 48-hour forecast to current hour.');
        data = staleProxyFallback;
      } else {
        try {
          const url = getUrl();
          const res = await fetchWithTimeout(url, { cache: 'no-store' }, 8000);
          if (!res.ok) {
            if (res.status === 429) {
              state.directOwmBlockedUntil = Date.now() + DIRECT_OWM_429_COOLDOWN_MS;
            }
            throw new Error(`HTTP ${res.status} ${res.statusText}`);
          }
          data = await res.json();
        } catch (directErr) {
          if (staleProxyFallback) {
            console.warn('Direct OpenWeather fallback also failed; advancing GoDaddy cached 48-hour forecast to current hour:', directErr);
            data = staleProxyFallback;
          } else {
            // Last-resort iPhone cellular/offline recovery: restore last good payload from localStorage
            try {
              const savedRaw = localStorage.getItem(WEATHER_LAST_GOOD_STORAGE_KEY);
              if (savedRaw) {
                const savedJson = JSON.parse(savedRaw);
                if (savedJson && savedJson.current) {
                  console.warn('📱 Network/API unavailable on startup — restoring last saved weather snapshot from localStorage:', directErr);
                  data = savedJson;
                }
              }
            } catch (storageErr) {}
            if (!data) {
              throw directErr;
            }
          }
        }
      }
    }

    // Persist latest valid payload to localStorage for instant iPhone cellular/offline resilience
    try {
      if (data && data.current) {
        localStorage.setItem(WEATHER_LAST_GOOD_STORAGE_KEY, JSON.stringify(data));
      }
    } catch (storageSaveErr) {}

    // Trim any expired past hours & promote current-hour forecast if payload was served from cache
    alignWeatherDataToNow(data);
    state.lastRenderedHourSec = Math.floor(Date.now() / 3600000) * 3600;
    state.lastWeatherFetchTs = Date.now();
    window._weatherStartupRetryCount = 0;

    await Promise.allSettled([radarStationPromise, rainViewerPromise]);

    // Determine if radar mode should be active based on canvas check and/or OpenWeather data
    try {
      const radarStatus = await determineRadarStatus(data);
      state.AUTO_DOPPLER_RADAR_LEFT = radarStatus.left;
      state.AUTO_DOPPLER_RADAR_RIGHT = radarStatus.right;
      state.SHOW_DOPPLER_RADAR_LEFT = state.USER_DOPPLER_OVERRIDE_LEFT !== null ? state.USER_DOPPLER_OVERRIDE_LEFT : state.AUTO_DOPPLER_RADAR_LEFT;
      state.SHOW_DOPPLER_RADAR_RIGHT = state.USER_DOPPLER_OVERRIDE_RIGHT !== null ? state.USER_DOPPLER_OVERRIDE_RIGHT : state.AUTO_DOPPLER_RADAR_RIGHT;
      console.log(`📡 Dynamic Radar Status decided - Left: ${state.SHOW_DOPPLER_RADAR_LEFT ? 'ENABLED' : 'DISABLED'} (Natural/Auto is: ${state.AUTO_DOPPLER_RADAR_LEFT ? 'DOPPLER' : 'TIME'}, Override is: ${state.USER_DOPPLER_OVERRIDE_LEFT !== null ? (state.USER_DOPPLER_OVERRIDE_LEFT ? 'FORCED DOPPLER' : 'FORCED TIME') : 'NONE'}), Right: ${state.SHOW_DOPPLER_RADAR_RIGHT ? 'ENABLED' : 'DISABLED'} (Natural/Auto is: ${state.AUTO_DOPPLER_RADAR_RIGHT ? 'DOPPLER' : 'TIME'}, Override is: ${state.USER_DOPPLER_OVERRIDE_RIGHT !== null ? (state.USER_DOPPLER_OVERRIDE_RIGHT ? 'FORCED DOPPLER' : 'FORCED TIME') : 'NONE'})`);
    } catch (e) {
      console.warn('Error determining dynamic radar status, defaulting to false:', e);
      state.AUTO_DOPPLER_RADAR_LEFT = false;
      state.AUTO_DOPPLER_RADAR_RIGHT = false;
      state.SHOW_DOPPLER_RADAR_LEFT = state.USER_DOPPLER_OVERRIDE_LEFT !== null ? state.USER_DOPPLER_OVERRIDE_LEFT : false;
      state.SHOW_DOPPLER_RADAR_RIGHT = state.USER_DOPPLER_OVERRIDE_RIGHT !== null ? state.USER_DOPPLER_OVERRIDE_RIGHT : false;
    }
    
    // Store data for resize repositioning and component styling (like clock hands)
    window.lastWeatherData = data;
    state.lastWeatherData = data; // Set the module-scoped variable as well for format buttons!
    
    // Isolate each cosmetic/range helper so no single failure can skip rendering the forecast UI on mobile
    try { updateTempRange(data); } catch (e) { console.warn('Error in updateTempRange:', e); }
    try { updateGradientOverlay(data); } catch (e) { console.warn('Error in updateGradientOverlay:', e); }
    try { updateHourlyGradientOverlay(data); } catch (e) { console.warn('Error in updateHourlyGradientOverlay:', e); }
    try { updateRainAnimationState(data); } catch (e) { console.warn('Error in updateRainAnimationState:', e); }
    try { updateSnowAnimationState(data); } catch (e) { console.warn('Error in updateSnowAnimationState:', e); }
    try {
      updateStarfieldOpacity(data);
      if (typeof refreshStarfieldTempColors === 'function') {
        refreshStarfieldTempColors(data);
      }
      if (typeof updateStarfieldMask === 'function') {
        setTimeout(updateStarfieldMask, 200);
      }
    } catch (e) { console.warn('Error in starfield update:', e); }
    
    try {
      updateFields(data);
    } catch (e) {
      console.warn('Error updating fields:', e);
    }

    // Fetch and display city name based on current LAT/LON
    updateCityDisplay(state.LAT, state.LON, data);

    // update the overlapping bar chart (today + 7 days)
    try {
      updateHourlyForecast(data);
    } catch(e) {
      console.warn('Error updating hourly forecast:', e);
    }

    try {
      updateOverlappingBarChart(data);
      // Position pointer after a small delay to ensure bars are rendered
      setTimeout(() => updateTempPointer(data), 100);
      // Safety updates after 8-day bar animation stages (820ms dip down, 1620ms dip up)
      setTimeout(() => updateTempPointer(data), 850);
      setTimeout(() => updateTempPointer(data), 1650);
    } catch(e) {
      console.warn('Error updating overlapping bar chart:', e);
    }

    // update the 8-cell forecast images
    try {
      updateForecastImages(data);
    } catch(e) {
      console.warn('Error updating forecast images:', e);
    }

    // update the next-7-days rows
    try {
      // REMOVED: updateDaysHighs(data);  // Temperature highs dots row
      // REMOVED: updateDaysRain(data);   // Rain dots row
      updateRainItems(data);              // Update static rainContainer cells (KEEP)
      // REMOVED: updateDaysLows(data);   // Temperature lows dots row
      // REMOVED: updateDaysDates(data);  // Date labels row (s19 m20 etc) - removed per user request
      // REMOVED: placeGaugesBelowDaysDates();  // Wind/humidity gauges
      
      // Remove date labels and other rows below the dayContainer
      const rowsToRemove = [
        'weather-days-dates',
        'weather-days-highs',
        'weather-days-rain',
        'weather-days-lows'
      ];
      rowsToRemove.forEach(id => {
        const el = document.getElementById(id);
        if (el && el.parentNode) {
          el.parentNode.removeChild(el);
        }
      });
    } catch(e) {
      console.warn('Error updating days UI:', e);
    }

    // Draw the Earth & Sun images, World Clocks, and Last Updated text last, after the grid has expanded
    createEarthImageIfMissing();
    createWorldClocksIfMissing();
    createSunImageIfMissing();

    const now = new Date();
    console.info('Weather updated:', now.toISOString());
    updateLastUpdated(now);
    
    // Smoothly fade them in now that they are safely pushed to the bottom
    setTimeout(() => {
      const worldClocks = document.getElementById('world-clocks-row-wrapper');
      if (worldClocks) worldClocks.style.opacity = '1';
      const sun = document.getElementById('sun-image-container');
      if (sun) sun.style.opacity = 'var(--sun-image-opacity, 1)';
      const sunsRow = document.getElementById('suns-row-wrapper');
      if (sunsRow) sunsRow.style.opacity = '1';
      const sunRight = document.getElementById('sun-image-container-right');
      if (sunRight) sunRight.style.opacity = 'var(--sun-image-opacity, 1)';
      const sunColLeft = document.getElementById('sun-col-left');
      if (sunColLeft) sunColLeft.style.opacity = '1';
      const sunColRight = document.getElementById('sun-col-right');
      if (sunColRight) sunColRight.style.opacity = '1';
      const earth = document.getElementById('earth-image-container');
      if (earth) earth.style.opacity = '1';
      const lastUpd = document.getElementById('weather-last-updated');
      if (lastUpd) lastUpd.style.opacity = '1';
      const locSwitcher = document.getElementById('weather-location-switcher');
      if (locSwitcher) locSwitcher.style.opacity = '1';
      
      const descImg = document.getElementById('weather-desc-image');
      if (descImg) descImg.style.opacity = '1';
      const descImgLeft = document.getElementById('weather-desc-image-left');
      if (descImgLeft) descImgLeft.style.opacity = '1';
      
      // The math is done! Force the inline transition to bypass any CSS conflicts
      const loader = document.getElementById('startup-loader');
      if (loader) {
        void loader.offsetWidth; // Force a browser reflow
        loader.style.setProperty('transition', 'opacity 1.5s ease-in-out', 'important');
        loader.style.setProperty('opacity', '0', 'important');
        setTimeout(() => { loader.style.setProperty('display', 'none', 'important'); }, 1500);
      }
      triggerOdometerStartupReveal();
      
      // Update visual debug overlay (To enable for future debugging, uncomment the line below)
      // try { updateDebugPanel(data); } catch(e) {}
    }, 150);

  } catch (err) {
    console.error('Error fetching weather:', err);
    setPlaceholders();
    
    // Even if weather API fails on a cold device, still render Sun, Earth & 6 NOAA Solar Gauges
    try {
      createEarthImageIfMissing();
      createWorldClocksIfMissing();
      createSunImageIfMissing();
      const sunsRow = document.getElementById('suns-row-wrapper');
      if (sunsRow) sunsRow.style.opacity = '1';
      const sun = document.getElementById('sun-image-container');
      if (sun) sun.style.opacity = 'var(--sun-image-opacity, 1)';
      const sunColLeft = document.getElementById('sun-col-left');
      if (sunColLeft) sunColLeft.style.opacity = '1';
      const sunColRight = document.getElementById('sun-col-right');
      if (sunColRight) sunColRight.style.opacity = '1';
      const earth = document.getElementById('earth-image-container');
      if (earth) earth.style.opacity = '1';
    } catch (celestialErr) {}

    // Hide loader even if the API completely fails so we aren't trapped
    const loader = document.getElementById('startup-loader');
    if (loader) {
      void loader.offsetWidth;
      loader.style.setProperty('transition', 'opacity 1.5s ease-in-out', 'important');
      loader.style.setProperty('opacity', '0', 'important');
      setTimeout(() => { loader.style.setProperty('display', 'none', 'important'); }, 1500);
    }
    triggerOdometerStartupReveal();

    // Stepped startup retries on iPhone cellular cold-start (3s, 10s, 25s) until weather loads
    const retryDelays = [3000, 10000, 25000];
    const attemptIdx = window._weatherStartupRetryCount || 0;
    if (!state.lastWeatherData && !window._weatherStartupRetryScheduled && attemptIdx < retryDelays.length) {
      window._weatherStartupRetryScheduled = true;
      window._weatherStartupRetryCount = attemptIdx + 1;
      const delayMs = retryDelays[attemptIdx];
      console.warn(`Scheduling automatic weather startup retry #${attemptIdx + 1} in ${delayMs / 1000}s...`);
      setTimeout(() => {
        window._weatherStartupRetryScheduled = false;
        getLocalWeather();
      }, delayMs);
    }
  } finally {
    state.inFlightWeatherPromise = null;
    setLoading(false);
  }
  })();

  return state.inFlightWeatherPromise;
}
