// =============================================================================
// weather/weather-data.js
// Weather data helpers: upcoming hours, clock alignment, proxy URLs, fetch timeout.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { FIELDS, ONECALL_PROXY_URL } from './weather-data-config.js';

// Return only hourly forecast entries from the start of the current clock hour onward
export function getUpcomingHourly(data) {
  if (!data || !Array.isArray(data.hourly)) return [];
  const currentHourStartSec = Math.floor(Date.now() / 3600000) * 3600;
  return data.hourly.filter(h => (h?.dt || 0) >= currentHourStartSec);
}

// Advance cached/stale 48-hour payloads to the current clock hour so 24-hour bars,
// hourly rain squares, and current conditions never freeze on past hours
export function alignWeatherDataToNow(data) {
  if (!data || typeof data !== 'object') return data;
  const currentHourStartSec = Math.floor(Date.now() / 3600000) * 3600;

  if (Array.isArray(data.hourly) && data.hourly.length > 0) {
    const trimmedHourly = data.hourly.filter(h => (h?.dt || 0) >= currentHourStartSec);
    if (trimmedHourly.length > 0) {
      data.hourly = trimmedHourly;
    }
  }

  if (Array.isArray(data.daily) && data.daily.length > 0) {
    const todayMidnightMs = new Date().setHours(0, 0, 0, 0);
    const trimmedDaily = data.daily.filter(d => {
      if (typeof d?.dt !== 'number') return true;
      const dayDate = new Date(d.dt * 1000);
      const dayMidnightMs = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate()).getTime();
      return dayMidnightMs >= todayMidnightMs;
    });
    if (trimmedDaily.length > 0) {
      data.daily = trimmedDaily;
    }
  }

  // If data.current is from a past hour, promote the matching current-hour forecast slot
  if (data.current && typeof data.current.dt === 'number' && (currentHourStartSec - data.current.dt) >= 3600) {
    const currSlot = Array.isArray(data.hourly) ? data.hourly[0] : null;
    if (currSlot && Math.abs((currSlot.dt || 0) - currentHourStartSec) < 7200) {
      const preservedSunrise = data.daily?.[0]?.sunrise ?? data.current.sunrise;
      const preservedSunset = data.daily?.[0]?.sunset ?? data.current.sunset;
      data.current = Object.assign({}, data.current, currSlot, {
        sunrise: preservedSunrise,
        sunset: preservedSunset
      });
      console.info(
        `⏱️ Aligned cached weather payload forward to current hour (${new Date(currentHourStartSec * 1000).toLocaleTimeString()}).`
      );
    }
  }

  return data;
}

export function getProxyUrl() {
  // Use same-origin on randymillerportfolio.com / www.randymillerportfolio.com so iPhone Safari
  // skips cross-origin DNS/TLS handshakes and avoids any www vs non-www mismatch
  const host = (typeof window !== 'undefined' && window.location && window.location.hostname) || '';
  const baseUrl = host.endsWith('randymillerportfolio.com')
    ? `${window.location.origin}/api/onecall-proxy.php`
    : ONECALL_PROXY_URL;
  const minuteBucket = Math.floor(Date.now() / 60000);
  return `${baseUrl}?lat=${state.LAT}&lon=${state.LON}&units=imperial&_cb=${minuteBucket}`;
}

export function getUrl() {
  // include daily so we can show next-10-days highs
  return `https://api.openweathermap.org/data/3.0/onecall?lat=${state.LAT}&lon=${state.LON}&appid=${state.API_KEY}&units=imperial`;
}

export function setPlaceholders() {
  FIELDS.forEach(f => {
    const el = document.querySelector(f.selector);
    if (el) el.textContent = f.placeholder;
  });

  // Scrub any hardcoded placeholder temperatures (like 69° and 76°) from the HTML immediately
  document.querySelectorAll('.hiItem, .loItem').forEach(item => {
    item.innerHTML = '';
  });
}

// Helper: fetch with an AbortController timeout so slow/stalled mobile requests fail fast and fall back
export async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  if (typeof AbortController === 'undefined') {
    return fetch(url, options);
  }
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timerId);
  }
}
