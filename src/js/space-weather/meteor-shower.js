// =============================================================================
// space-weather/meteor-shower.js
// Meteor shower observability check.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { METEOR_SHOWER_COUNTDOWN_HOURS_DESKTOP, METEOR_SHOWER_COUNTDOWN_HOURS_MOBILE, METEOR_SHOWER_MAX_CLOUD_COVER_DESKTOP, METEOR_SHOWER_MAX_CLOUD_COVER_MOBILE, METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_1_DESKTOP, METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_1_MOBILE, METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_2_DESKTOP, METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_2_MOBILE, METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_1_DESKTOP, METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_1_MOBILE, METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_2_DESKTOP, METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_2_MOBILE, POPULAR_METEOR_SHOWERS } from '../starfield/starfield-config.js';

// Evaluates whether a popular annual meteor shower is observable and meets moon & cloud requirements
export function checkMeteorShowerConditions(data) {
  if (!data) return { active: false, state: null, shower: null };

  // Support Test Mode override: ONLY active if an explicit test toggle is true in code or console
  const effectiveTestMode = (() => {
    if (state.TEST_SHOW_METEOR_LIVE_PREVIEW || state.METEOR_SHOWER_TEST_MODE === 'occurring') {
      return 'occurring';
    }
    if (state.TEST_SHOW_METEOR_COUNTDOWN_PREVIEW || state.METEOR_SHOWER_TEST_MODE === 'coming') {
      return 'coming';
    }
    return null;
  })();

  if (effectiveTestMode === 'occurring') {
    const testShower = POPULAR_METEOR_SHOWERS[3]; // Perseid
    const nowSec = Math.floor(Date.now() / 1000);
    return {
      active: true,
      state: 'OCCURRING',
      shower: testShower,
      viewingStart: nowSec - 3600,
      viewingEnd: nowSec + 4 * 3600
    };
  } else if (effectiveTestMode === 'coming') {
    const testShower = POPULAR_METEOR_SHOWERS[3]; // Perseid
    const nowMs = Date.now();
    const targetTimeMs = nowMs + 4 * 3600 * 1000;
    return {
      active: true,
      state: 'COMING',
      shower: testShower,
      viewingStart: Math.floor(targetTimeMs / 1000),
      viewingEnd: Math.floor((targetTimeMs + 5 * 3600 * 1000) / 1000)
    };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const userLat = typeof state.LAT === 'number' ? state.LAT : (data.lat ?? 36.15);
  const now = new Date();
  const currentMonth = now.getMonth() + 1; // 1-12
  const currentDay = now.getDate(); // 1-31

  // Find any popular meteor shower active today/tonight in user's area
  const matchingShower = POPULAR_METEOR_SHOWERS.find(s => {
    // Check latitude coverage (Northern vs Southern hemisphere)
    if (userLat < s.minLat || userLat > s.maxLat) return false;

    // Check date range (allowing 1 day buffer around peak nights)
    if (currentMonth === s.peakMonth) {
      return (currentDay >= s.peakStartDay - 1 && currentDay <= s.peakEndDay + 1);
    }
    return false;
  });

  if (!matchingShower) {
    return { active: false, state: null, shower: null };
  }

  const isPhone = window.innerWidth < 768;
  const moonMin1 = isPhone ? METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_1_MOBILE : METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_1_DESKTOP;
  const moonMax1 = isPhone ? METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_1_MOBILE : METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_1_DESKTOP;
  const moonMin2 = isPhone ? METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_2_MOBILE : METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_2_DESKTOP;
  const moonMax2 = isPhone ? METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_2_MOBILE : METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_2_DESKTOP;
  const maxClouds = isPhone ? METEOR_SHOWER_MAX_CLOUD_COVER_MOBILE : METEOR_SHOWER_MAX_CLOUD_COVER_DESKTOP;
  const countdownHours = isPhone ? METEOR_SHOWER_COUNTDOWN_HOURS_MOBILE : METEOR_SHOWER_COUNTDOWN_HOURS_DESKTOP;
  const countdownWindowSec = countdownHours * 3600;

  // 1. Moon phase check: (0 <= phase <= 0.35) || (0.65 <= phase <= 1.0)
  // Avoid bright waxing/waning gibbous and full moon (0.35 - 0.65)
  const todayMoonPhase = data.daily?.[0]?.moon_phase;
  if (typeof todayMoonPhase === 'number') {
    const isMoonDark = (todayMoonPhase >= moonMin1 && todayMoonPhase <= moonMax1) ||
                       (todayMoonPhase >= moonMin2 && todayMoonPhase <= moonMax2);
    if (!isMoonDark) {
      // Moon too bright! Condition failed -> no banners
      return { active: false, state: null, shower: matchingShower };
    }
  }

  // 2. Nighttime & Cloud Cover Check
  const todaySunset = data.daily?.[0]?.sunset ?? data.current?.sunset;
  const todaySunrise = data.daily?.[0]?.sunrise ?? data.current?.sunrise;
  const tomorrowSunrise = data.daily?.[1]?.sunrise ?? (todaySunrise ? todaySunrise + 86400 : null);

  const isCurrentlyNight = (todaySunset && todaySunrise)
    ? (nowSec >= todaySunset || nowSec < todaySunrise)
    : (new Date().getHours() >= 20 || new Date().getHours() < 6);

  const currentClouds = data.current?.clouds ?? 0;

  // Check if OCCURRING right now: night + clear skies (<= 30% clouds)
  if (isCurrentlyNight && currentClouds <= maxClouds) {
    return {
      active: true,
      state: 'OCCURRING',
      shower: matchingShower,
      viewingStart: todaySunset || nowSec,
      viewingEnd: (nowSec < todaySunrise ? todaySunrise : tomorrowSunrise) || (nowSec + 4 * 3600)
    };
  }

  // Check upcoming hourly forecast for a clear viewing window
  const hourlyList = data.hourly || [];
  let firstClearHourSec = null;
  let clearHourEndSec = null;

  for (let i = 0; i < hourlyList.length; i++) {
    const h = hourlyList[i];
    if (!h || typeof h.dt !== 'number') continue;
    if (h.dt < nowSec) continue;

    const hDate = new Date(h.dt * 1000);
    const hHour = hDate.getHours();
    const isHourAtNight = (hHour >= 20 || hHour < 6);

    if (isHourAtNight && typeof h.clouds === 'number' && h.clouds <= maxClouds) {
      if (firstClearHourSec === null) {
        firstClearHourSec = h.dt;
        clearHourEndSec = h.dt + 3600;
      } else if (h.dt === clearHourEndSec) {
        clearHourEndSec = h.dt + 3600;
      }
    } else if (firstClearHourSec !== null) {
      break;
    }
  }

  if (firstClearHourSec !== null) {
    const diffSec = firstClearHourSec - nowSec;
    if (diffSec > 0 && diffSec <= countdownWindowSec) {
      return {
        active: true,
        state: 'COMING',
        shower: matchingShower,
        viewingStart: firstClearHourSec,
        viewingEnd: clearHourEndSec || (firstClearHourSec + 3 * 3600)
      };
    }
  }

  return { active: false, state: null, shower: matchingShower };
}
