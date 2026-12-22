// =============================================================================
// weather/weather-data-config.js
// Weather data fields, storage keys and fetch state.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { formatSlash } from '../core/settings.js';
import { getUpcomingHourly } from './weather-data.js';

// Dynamic temperature range based on actual week's data
state.tempRangeMin = 1;  // Will be updated to (lowest low + 5°)
state.tempRangeMax = 100; // Will be updated to highest high

// Simple, declarative field config — add new metrics here
export const FIELDS = [
  {
    name: 'high',
    selector: '.weather__high',
    compute: (data) => {
      const next24 = getUpcomingHourly(data).slice(1, 25);
      const temps = next24.map(h => h.temp).filter(v => typeof v === 'number');
      return temps.length ? Math.max(...temps) : null;
    },
    format: v => {
      const f = Math.round(v);
      const c = Math.round((f - 32) * 5 / 9);
      return state.displayUnit === 'BOTH' 
        ? `<span class="fc-mode-text">${f}${formatSlash()}${c}hi</span>`
        : `<span class="fc-mode-text">${state.displayUnit === 'C' ? c : f}hi</span>`;
    },
    placeholder: '--°H'
  },
  {
    name: 'current',
    selector: '.weather__temp',
    compute: data => (typeof data.current?.temp === 'number' ? data.current.temp : null),
    format: v => {
      const f = Math.round(v);
      const c = Math.round((f - 32) * 5 / 9);
      return state.displayUnit === 'BOTH' 
        ? `<span class="fc-mode-text">${f}${formatSlash()}${c}</span>`
        : `<span class="fc-mode-text">${state.displayUnit === 'C' ? c : f}${state.displayUnit === 'C' ? 'C' : 'F'}</span>`;
    },
    placeholder: '--°F'
  },
  {
    name: 'low',
    selector: '.weather__low',
    compute: (data) => {
      // Get today's actual low from daily forecast
      const todayLow = data.daily?.[0]?.temp?.min;
      return typeof todayLow === 'number' ? todayLow : null;
    },
    format: v => {
      const f = Math.round(v);
      const c = Math.round((f - 32) * 5 / 9);
      return state.displayUnit === 'BOTH'
        ? `<span class="fc-mode-text">${f}${formatSlash()}${c}lo</span>`
        : `<span class="fc-mode-text">${state.displayUnit === 'C' ? c : f}lo</span>`;
    },
    placeholder: '--°lo'
  }
];

export const ONECALL_PROXY_URL = 'https://randymillerportfolio.com/api/onecall-proxy.php';
export const PROXY_FETCH_TIMEOUT_MS = 15000; // EDITABLE: 15s cellular-safe timeout for GoDaddy Sub-API (prevents iPhone 5G/LTE radio-wake aborts)
export const PROXY_MAX_STALE_SECONDS = 900; // EDITABLE: Max acceptable GoDaddy Sub-API cache age (15 min) before falling back to direct OpenWeather
export const DIRECT_OWM_429_COOLDOWN_MS = 30 * 60 * 1000; // EDITABLE: Pause direct OpenWeather retries for 30 min after HTTP 429 rate-limit
export const WEATHER_LAST_GOOD_STORAGE_KEY = 'weather_last_good_v1';
state.directOwmBlockedUntil = 0;
state.lastRenderedHourSec = 0;
state.lastWeatherFetchTs = 0;
state.lastWeatherFetchCoords = '';
state.inFlightWeatherPromise = null;
