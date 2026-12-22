// =============================================================================
// weather/auto-refresh.js
// Aligned auto-refresh timer.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { DEFAULT_REFRESH_MS } from '../core/settings.js';
import { triggerSpaceshipRiseAnimation } from '../spaceship/spaceship.js';
import { CELESTIAL_ROTATION_ON_REFRESH } from '../config/sun-config.js';
import { getLocalWeather } from './get-local-weather.js';
import { startCountdownGauge, stopCountdownGauge, triggerClockHandsSpinAnimation } from '../clocks/clock-hands.js';

// Auto-refresh control (supports clock-aligned scheduling)
export let alignedTimeoutId = null;
let heartbeatIntervalId = null;
export let nextRefreshAt = null;
export let autoRefreshAligned = false;

function computeDelayToNextTick(intervalMs) {
  // If interval is an exact number of minutes, align on minute boundaries (local time)
  if (intervalMs % 60000 === 0) {
    const intervalMin = intervalMs / 60000;
    const now = new Date();
    const minute = now.getMinutes();
    const sec = now.getSeconds();
    const ms = now.getMilliseconds();
    const minutesToAdd = (intervalMin - (minute % intervalMin)) % intervalMin;
    const next = new Date(now);
    next.setMinutes(minute + minutesToAdd);
    next.setSeconds(0);
    next.setMilliseconds(0);
    let delay = next - now;
    if (delay <= 0) delay += intervalMs;
    return delay;
  }

  // Otherwise align by epoch multiples (works for arbitrary ms intervals)
  const nowMs = Date.now();
  const mod = nowMs % intervalMs;
  return intervalMs - mod;
}

export function startAutoRefresh(intervalMs = DEFAULT_REFRESH_MS, alignToClock = false) {
  stopAutoRefresh();
  state.currentRefreshMs = intervalMs;
  autoRefreshAligned = !!alignToClock;

  if (autoRefreshAligned) {
    const delay = computeDelayToNextTick(state.currentRefreshMs);
    nextRefreshAt = new Date(Date.now() + delay);
    alignedTimeoutId = setTimeout(() => {
      alignedTimeoutId = null;
      console.info('Aligned timeout fired — running fetch now.');
      getLocalWeather();
      triggerClockHandsSpinAnimation();
  triggerSpaceshipRiseAnimation();
      if (CELESTIAL_ROTATION_ON_REFRESH && typeof window.triggerCelestialRotations === 'function') {
        window.triggerCelestialRotations();
      }
      // schedule regular intervals after the aligned first run
      state.refreshTimerId = setInterval(() => {
        getLocalWeather();
        triggerClockHandsSpinAnimation();
  triggerSpaceshipRiseAnimation();
        if (CELESTIAL_ROTATION_ON_REFRESH && typeof window.triggerCelestialRotations === 'function') {
          window.triggerCelestialRotations();
        }
        nextRefreshAt = new Date(Date.now() + state.currentRefreshMs);
      }, state.currentRefreshMs);
      nextRefreshAt = new Date(Date.now() + state.currentRefreshMs);
    }, delay);

    // Heartbeat guard: check every 5s in case setTimeout is delayed (background throttling)
    heartbeatIntervalId = setInterval(() => {
      if (!nextRefreshAt) return;
      const now = Date.now();
      if (now >= nextRefreshAt.getTime()) {
        console.warn('Heartbeat detected missed aligned tick — forcing immediate refresh.');
        if (alignedTimeoutId) { clearTimeout(alignedTimeoutId); alignedTimeoutId = null; }
        getLocalWeather();
        triggerClockHandsSpinAnimation();
  triggerSpaceshipRiseAnimation();
        if (CELESTIAL_ROTATION_ON_REFRESH && typeof window.triggerCelestialRotations === 'function') {
          window.triggerCelestialRotations();
        }
        if (!state.refreshTimerId) {
          state.refreshTimerId = setInterval(() => {
            getLocalWeather();
            triggerClockHandsSpinAnimation();
  triggerSpaceshipRiseAnimation();
            if (CELESTIAL_ROTATION_ON_REFRESH && typeof window.triggerCelestialRotations === 'function') {
              window.triggerCelestialRotations();
            }
            nextRefreshAt = new Date(Date.now() + state.currentRefreshMs);
          }, state.currentRefreshMs);
        }
        nextRefreshAt = new Date(Date.now() + state.currentRefreshMs);
      }
    }, 5000);

    console.info(`Weather auto-refresh (aligned) started. First fetch in ${Math.round(delay/1000)}s at ${nextRefreshAt.toLocaleString()}. Interval: ${Math.round(state.currentRefreshMs/1000)}s`);
    startCountdownGauge();
  } else {
    // Unaligned: fetch immediately then schedule
    getLocalWeather();
    state.refreshTimerId = setInterval(() => {
      getLocalWeather();
      triggerClockHandsSpinAnimation();
  triggerSpaceshipRiseAnimation();
      if (CELESTIAL_ROTATION_ON_REFRESH && typeof window.triggerCelestialRotations === 'function') {
        window.triggerCelestialRotations();
      }
      nextRefreshAt = new Date(Date.now() + state.currentRefreshMs);
    }, state.currentRefreshMs);
    nextRefreshAt = new Date(Date.now() + state.currentRefreshMs);

    console.info(`Weather auto-refresh started: every ${Math.round(state.currentRefreshMs/1000)}s`);
    startCountdownGauge();
  }
}

export function stopAutoRefresh() {
  if (state.refreshTimerId) {
    clearInterval(state.refreshTimerId);
    state.refreshTimerId = null;
  }
  if (alignedTimeoutId) {
    clearTimeout(alignedTimeoutId);
    alignedTimeoutId = null;
  }
  if (heartbeatIntervalId) {
    clearInterval(heartbeatIntervalId);
    heartbeatIntervalId = null;
  }
  stopCountdownGauge();
  nextRefreshAt = null;
  autoRefreshAligned = false;
  console.info('Weather auto-refresh stopped');
}

// Ensure we clear timers on unload
window.addEventListener('beforeunload', stopAutoRefresh);
