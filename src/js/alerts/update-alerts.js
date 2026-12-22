// =============================================================================
// alerts/update-alerts.js
// Builds and refreshes all alert banners.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { TEST_SHOW_SEASON_COUNTDOWN_PREVIEW } from '../core/settings.js';
import { FALL_STARTS_ICON_TRANSFORM, TEST_SHOW_DST_COUNTDOWN_PREVIEW } from '../config/season-colors.js';
import { ALERT_ANIMATION_MS } from '../radar/radar-config.js';
import { METEOR_SHOWER_COMING_LABEL, METEOR_SHOWER_OCCURRING_LABEL } from '../starfield/starfield-config.js';
import { setMeteorShowerOccurring } from '../starfield/starfield.js';
import { ALERT_AIR_QUALITY_DISTORTION_DESKTOP, ALERT_AIR_QUALITY_DISTORTION_MOBILE, ALERT_DROP_ICON_TRANSFORM, GREAT_WEATHER_DAYLIGHT_BUFFER_HOURS, GREAT_WEATHER_HUMIDITY_MAX, GREAT_WEATHER_TEMP_MAX, GREAT_WEATHER_TEMP_MIN, GREAT_WEATHER_WIND_MAX, NICE_WEATHER_HUMIDITY_MAX, NICE_WEATHER_TEMP_MAX, NICE_WEATHER_TEMP_MIN, NICE_WEATHER_WIND_MAX, TEMP_CHANGE_ADVISORY_THRESHOLD, updateFloodDistortionScale } from '../config/hourly-config.js';
import { ALERT_COLORS, ALERT_ICONS } from '../config/alert-colors.js';
import { updateFragileElementsPosition } from '../layout/fragile-elements.js';
import { openAlertModal } from './alert-modal.js';
import { checkMeteorShowerConditions } from '../space-weather/meteor-shower.js';
import { getSpaceWeatherAlerts } from '../space-weather/space-weather-alerts.js';
import { fitSpaceWeatherBannerToOneLine } from './banner-fit.js';
import { broadcastActiveBanners } from './banner-broadcast.js';

// Create and update dynamic alert banners from OpenWeather API
export function updateAlerts(data = {}) {
  const rawAlerts = (data && data.alerts) ? data.alerts : [];
  const now = Math.floor(Date.now() / 1000);
  
  // Deduplicate alerts by event name to prevent showing the exact same warning twice
  // (The National Weather Service often issues overlapping polygons for the same storm)
  const alerts = [];
  const seenEvents = new Set();
  rawAlerts.forEach(alert => {
    if (alert && alert.event) {
      // Skip alert if it has already expired
      const expiration = Number(alert.end);
      if (!isNaN(expiration) && expiration <= now) {
        return;
      }

      // Force uppercase and strip hidden spaces/newlines to guarantee reliable deduplication
      const normalizedEvent = alert.event.toUpperCase().trim();
      if (!seenEvents.has(normalizedEvent)) {
        seenEvents.add(normalizedEvent);
        alerts.push(alert);
      }
    }
  });

  // Add season countdown alerts if within 24 hours of starting
  const seasonEvents = {
    2025: {
      SPRING: "2025-03-20T09:01:00Z",
      SUMMER: "2025-06-20T22:42:00Z",
      FALL:   "2025-09-22T14:19:00Z",
      WINTER: "2025-12-21T10:03:00Z"
    },
    2026: {
      SPRING: "2026-03-20T14:02:00Z",
      SUMMER: "2026-06-21T07:42:00Z",
      FALL:   "2026-09-22T21:05:00Z",
      WINTER: "2026-12-21T19:50:00Z"
    },
    2027: {
      SPRING: "2027-03-20T19:59:00Z",
      SUMMER: "2027-06-21T13:42:00Z",
      FALL:   "2027-09-23T03:01:00Z",
      WINTER: "2027-12-21T01:42:00Z"
    },
    2028: {
      SPRING: "2028-03-20T01:45:00Z",
      SUMMER: "2028-06-20T19:41:00Z",
      FALL:   "2028-09-22T08:45:00Z",
      WINTER: "2028-12-21T07:33:00Z"
    },
    2029: {
      SPRING: "2029-03-20T07:37:00Z",
      SUMMER: "2029-06-21T01:29:00Z",
      FALL:   "2029-09-22T14:37:00Z",
      WINTER: "2029-12-21T13:13:00Z"
    },
    2030: {
      SPRING: "2030-03-20T13:28:00Z",
      SUMMER: "2030-06-21T07:30:00Z",
      FALL:   "2030-09-22T20:27:00Z",
      WINTER: "2030-12-21T19:09:00Z"
    }
  };

  // (TEST_SHOW_SEASON_COUNTDOWN_PREVIEW is defined at the top of the file as a JCV)

  const nowMs = Date.now();
  const nowYear = new Date().getUTCFullYear();
  const yearEvents = seasonEvents[nowYear];

  if (yearEvents) {
    const testPreviewActive = (() => {
      try {
        return new URLSearchParams(window.location.search).has('testSeason') || TEST_SHOW_SEASON_COUNTDOWN_PREVIEW;
      } catch(e) {
        return TEST_SHOW_SEASON_COUNTDOWN_PREVIEW;
      }
    })();

    for (let [seasonName, eventIsoStr] of Object.entries(yearEvents)) {
      let eventTimeMs = Date.parse(eventIsoStr);
      let diffMs = eventTimeMs - nowMs;

      // For testing/preview mode, if active, force the FALL starts countdown to be 19 hours away
      if (testPreviewActive && seasonName === 'FALL') {
        eventTimeMs = nowMs + 19 * 60 * 60 * 1000 + 120000; // 19 hours and 2 minutes
        diffMs = eventTimeMs - nowMs;
      }

      // Active only during the 24 hours countdown BEFORE the exact start of the season
      if (diffMs > 0 && diffMs <= 24 * 60 * 60 * 1000) {
        const diffMinutes = Math.ceil(diffMs / 60000);
        let countdownStr = "";
        
        if (diffMinutes >= 60) {
          const hours = Math.floor(diffMinutes / 60);
          countdownStr = `in ${hours} hour${hours > 1 ? 's' : ''}`;
        } else {
          countdownStr = `in ${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
        }

        const localTime = new Date(eventTimeMs);
        const localTimeStr = localTime.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric'
        }) + " at " + localTime.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });

        // Push season countdown to the alerts array
        alerts.push({
          event: `${seasonName} STARTS`,
          countdown: countdownStr,
          sender_name: "Astronomical Season Countdown",
          start: Math.floor(nowMs / 1000),
          end: Math.floor(eventTimeMs / 1000),
          description: `The astronomical beginning of ${seasonName.charAt(0) + seasonName.slice(1).toLowerCase()} is approaching:
            
• Exact Local Start: ${localTimeStr}
• Time Remaining: ${countdownStr}

Prepare for the seasonal transition!`
        });
      }
    }
  }

  // --- Daylight Saving Time Countdown ---
  const dstTestPreviewActive = (() => {
    try {
      return new URLSearchParams(window.location.search).has('testDST') || TEST_SHOW_DST_COUNTDOWN_PREVIEW;
    } catch(e) {
      return TEST_SHOW_DST_COUNTDOWN_PREVIEW;
    }
  })();

  // Helper to get 2nd Sunday in March and 1st Sunday in November
  const getDSTEvents = (year) => {
    // US DST Begins: 2nd Sunday in March at 2:00 AM local
    const marchFirst = new Date(year, 2, 1);
    const marchOffset = (7 - marchFirst.getDay()) % 7;
    const dstStartDay = 1 + marchOffset + 7;
    const dstStartMs = new Date(year, 2, dstStartDay, 2, 0, 0).getTime();

    // US DST Ends: 1st Sunday in November at 2:00 AM local
    const novFirst = new Date(year, 10, 1);
    const novOffset = (7 - novFirst.getDay()) % 7;
    const dstEndDay = 1 + novOffset;
    const dstEndMs = new Date(year, 10, dstEndDay, 2, 0, 0).getTime();

    return {
      "BEGINS": dstStartMs,
      "ENDS": dstEndMs
    };
  };

  const dstEvents = getDSTEvents(nowYear);

  for (let [eventType, eventTimeMs] of Object.entries(dstEvents)) {
    let diffMs = eventTimeMs - nowMs;

    if (dstTestPreviewActive && eventType === 'BEGINS') {
      eventTimeMs = nowMs + 19 * 60 * 60 * 1000 + 120000; // 19 hours and 2 minutes
      diffMs = eventTimeMs - nowMs;
    }

    // Active during the 24 hours countdown BEFORE the exact start of the DST change
    if (diffMs > 0 && diffMs <= 24 * 60 * 60 * 1000) {
      const diffMinutes = Math.ceil(diffMs / 60000);
      let countdownStr = "";
      
      if (diffMinutes >= 60) {
        const hours = Math.floor(diffMinutes / 60);
        countdownStr = `in ${hours} hour${hours > 1 ? 's' : ''}`;
      } else {
        countdownStr = `in ${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
      }

      const localTime = new Date(eventTimeMs);
      const localTimeStr = localTime.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      }) + " at " + localTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });

      alerts.push({
        event: `DST ${eventType}`,
        countdown: countdownStr,
        sender_name: "Daylight Saving Time Countdown",
        start: Math.floor(nowMs / 1000),
        end: Math.floor(eventTimeMs / 1000),
        description: `Daylight Saving Time ${eventType.toLowerCase()} soon:
          
• Exact Local Time: ${localTimeStr}
• Time Remaining: ${countdownStr}

Remember to adjust your clocks!`
      });
    }
  }

  // --- METEOR SHOWER LIVE EVENT & WARNING BANNER ---
  const meteorEvent = checkMeteorShowerConditions(data);
  if (meteorEvent && meteorEvent.active && meteorEvent.shower) {
    const shower = meteorEvent.shower;
    const viewingStart = meteorEvent.viewingStart;
    const viewingEnd = meteorEvent.viewingEnd;

    if (meteorEvent.state === 'OCCURRING') {
      setMeteorShowerOccurring(true);

      const localStartStr = new Date(viewingStart * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      const localEndStr = new Date(viewingEnd * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

      alerts.push({
        event: `${shower.name.toUpperCase()} ${METEOR_SHOWER_OCCURRING_LABEL}`,
        sender_name: "Astronomical Meteor Shower Alert",
        start: viewingStart,
        end: viewingEnd,
        description: `The ${shower.fullName} is currently active and visually observable under optimal clear, dark skies!

• Status: Prime visual viewing window open NOW
• Sky Conditions: Favorable (<= 30% cloud cover)
• Moon Illumination: Dark skies (minimal moonlight interference)
• Radiant Constellation: Look toward ${shower.radiant}
• Peak Activity: Up to ~${shower.peakRatePerHour} meteors per hour

${shower.description}

Viewing Tips:
Lie flat on your back away from city lights, allowing 20-30 minutes for your eyes to adjust to the darkness. No telescope or binoculars required—shooting stars streak across wide expanses of the night sky.`
      });
    } else if (meteorEvent.state === 'COMING') {
      setMeteorShowerOccurring(false);

      const diffSec = Math.max(0, viewingStart - now);
      const diffMinutes = Math.ceil(diffSec / 60);
      let countdownStr = "";
      if (diffMinutes >= 60) {
        const hours = Math.floor(diffMinutes / 60);
        countdownStr = `in ${hours} hour${hours > 1 ? 's' : ''}`;
      } else {
        countdownStr = `in ${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
      }

      const localTime = new Date(viewingStart * 1000);
      const localTimeStr = localTime.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      }) + " at " + localTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });

      alerts.push({
        event: `${shower.name.toUpperCase()} ${METEOR_SHOWER_COMING_LABEL}`,
        countdown: countdownStr,
        sender_name: "Astronomical Meteor Shower Alert",
        start: now,
        end: viewingStart,
        description: `The ${shower.fullName} is approaching prime viewing conditions in your area!

• Expected Viewing Window: Starts ${localTimeStr} (${countdownStr})
• Forecasted Skies: Clear (<= 30% cloud cover)
• Moon Illumination: Favorable dark skies
• Radiant Constellation: ${shower.radiant}
• Peak Activity: Up to ~${shower.peakRatePerHour} meteors per hour

${shower.description}

Prepare ahead: Scout a dark viewing location away from direct streetlights for the best viewing experience.`
      });
    }
  } else {
    setMeteorShowerOccurring(false);
  }

  // Check if Great / Nice Weather Advisory conditions are met (Using "Feels Like" temperature)
  const currentFeelsLike = data.current?.feels_like ?? data.current?.temp;
  const humidity = data.current?.humidity;
  const windSpeed = data.current?.wind_speed;
  const sunrise = data.daily?.[0]?.sunrise;
  const sunset = data.daily?.[0]?.sunset;
  const weatherId = data.current?.weather?.[0]?.id;
  const weatherDesc = data.current?.weather?.[0]?.description || '';
  
  // Extended daylight rule: Permits activation during daylight plus 1-hr twilight buffer (1hr before sunrise to 1hr after sunset).
  // Deep night (outside this window) is strictly blocked.
  const daylightBufferSec = GREAT_WEATHER_DAYLIGHT_BUFFER_HOURS * 3600;
  const isDaylightOrTwilight = (typeof sunrise === 'number' && typeof sunset === 'number') 
    ? (now >= (sunrise - daylightBufferSec) && now < (sunset + daylightBufferSec)) 
    : true; // fallback to true if sunrise/sunset timestamps are unavailable

  const hasPrecipitation = (typeof weatherId === 'number' && weatherId >= 200 && weatherId < 700) ||
                           (data.current?.rain && Object.keys(data.current.rain).length > 0) ||
                           (data.current?.snow && Object.keys(data.current.snow).length > 0);

  // Exclude fog, haze, smoke, or dust (weather IDs 701-781)
  const isBadAtmosphere = typeof weatherId === 'number' && weatherId >= 700 && weatherId < 800;

  // 1. GREAT WEATHER ADVISORY (Personal Ideal: Requires Cloud Shade / No harsh total sun)
  const isGreatWeather = 
    typeof currentFeelsLike === 'number' && 
    currentFeelsLike >= GREAT_WEATHER_TEMP_MIN && 
    currentFeelsLike <= GREAT_WEATHER_TEMP_MAX &&
    isDaylightOrTwilight &&
    typeof humidity === 'number' && 
    humidity < GREAT_WEATHER_HUMIDITY_MAX &&
    typeof windSpeed === 'number' && 
    windSpeed < GREAT_WEATHER_WIND_MAX &&
    weatherDesc.toLowerCase().trim() !== 'clear sky' && // Personal rule: Require cloud shade
    !isBadAtmosphere &&
    !hasPrecipitation;

  // 2. NICE WEATHER ADVISORY (Broader: Permits Clear Skies / Total Sun)
  const isNiceWeather = 
    typeof currentFeelsLike === 'number' && 
    currentFeelsLike >= NICE_WEATHER_TEMP_MIN && 
    currentFeelsLike <= NICE_WEATHER_TEMP_MAX &&
    isDaylightOrTwilight &&
    typeof humidity === 'number' && 
    humidity <= NICE_WEATHER_HUMIDITY_MAX &&
    typeof windSpeed === 'number' && 
    windSpeed <= NICE_WEATHER_WIND_MAX &&
    !isBadAtmosphere &&
    !hasPrecipitation;

  // Helper function to scan upcoming hourly forecasts and find when conditions break
  function getAdvisoryExpirationTimestamp(isGreatMode) {
    const maxExpiration = (typeof sunset === 'number') ? sunset + daylightBufferSec : null;
    if (!data.hourly || data.hourly.length === 0) return maxExpiration;

    const tempMin = isGreatMode ? GREAT_WEATHER_TEMP_MIN : NICE_WEATHER_TEMP_MIN;
    const tempMax = isGreatMode ? GREAT_WEATHER_TEMP_MAX : NICE_WEATHER_TEMP_MAX;
    const humMax  = isGreatMode ? GREAT_WEATHER_HUMIDITY_MAX : NICE_WEATHER_HUMIDITY_MAX;
    const windMax = isGreatMode ? GREAT_WEATHER_WIND_MAX : NICE_WEATHER_WIND_MAX;

    // Filter upcoming hourly blocks for today
    for (const h of data.hourly) {
      if (!h.dt || h.dt <= now) continue;

      // If forecast hour reaches or exceeds twilight end (sunset + 1hr), cap at twilight end
      if (maxExpiration && h.dt >= maxExpiration) {
        return maxExpiration;
      }

      const hFeelsLike = h.feels_like ?? h.temp;
      const hHum = h.humidity;
      const hWind = h.wind_speed;
      const hWeatherId = h.weather?.[0]?.id;
      const hWeatherDesc = h.weather?.[0]?.description || '';
      const hPop = h.pop || 0;

      const hPrecip = (typeof hWeatherId === 'number' && hWeatherId >= 200 && hWeatherId < 700) ||
                      (h.rain && Object.keys(h.rain).length > 0) ||
                      (h.snow && Object.keys(h.snow).length > 0) ||
                      hPop >= 0.3; // 30%+ rain chance counts as incoming rain

      const hBadAtmosphere = typeof hWeatherId === 'number' && hWeatherId >= 700 && hWeatherId < 800;

      let passes = 
        typeof hFeelsLike === 'number' && hFeelsLike >= tempMin && hFeelsLike <= tempMax &&
        typeof hHum === 'number' && hHum <= humMax &&
        typeof hWind === 'number' && hWind <= windMax &&
        !hBadAtmosphere &&
        !hPrecip;

      if (isGreatMode && hWeatherDesc.toLowerCase().trim() === 'clear sky') {
        passes = false;
      }

      // If conditions break in this upcoming hour, this hour's start time is when the advisory expires!
      if (!passes) {
        return h.dt;
      }
    }

    return maxExpiration;
  }

  if (isGreatWeather) {
    const displayFeelsLike = Math.round(currentFeelsLike);
    const displayHum = Math.round(humidity);
    const displayWind = Math.round(windSpeed);
    const endTimestamp = getAdvisoryExpirationTimestamp(true);
    const expireStr = endTimestamp
      ? new Date(endTimestamp * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
      : 'Sundown';

    alerts.push({
      event: "GREAT WEATHER ADVISORY",
      sender_name: "Local Observations",
      start: now,
      end: endTimestamp,
      description: `Current conditions are exceptionally pleasant:
• Feels Like: ${displayFeelsLike}°F
• Humidity: ${displayHum}%
• Wind Speed: ${displayWind} mph
• Sky: Cloud Shade
• Expires: ${expireStr}

Perfect shaded weather to head outdoors and enjoy the day!`
    });
  } else if (isNiceWeather) {
    const displayFeelsLike = Math.round(currentFeelsLike);
    const displayHum = Math.round(humidity);
    const displayWind = Math.round(windSpeed);
    const endTimestamp = getAdvisoryExpirationTimestamp(false);
    const expireStr = endTimestamp
      ? new Date(endTimestamp * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
      : 'Sundown';

    alerts.push({
      event: "NICE WEATHER ADVISORY",
      sender_name: "Local Observations",
      start: now,
      end: endTimestamp,
      description: `Current conditions are nice and pleasant:
• Feels Like: ${displayFeelsLike}°F
• Humidity: ${displayHum}%
• Wind Speed: ${displayWind} mph
• Expires: ${expireStr}

Great weather to head outdoors!`
    });
  }
  
  // Check for Temperature Drop/Rise Advisory (Tomorrow's High/Low differs 15+ from Today's High/Low)
  const todayDaily = data.daily?.[0];
  const tomorrowDaily = data.daily?.[1];

  if (todayDaily?.temp && tomorrowDaily?.temp) {
    const todayHigh = todayDaily.temp.max;
    const todayLow = todayDaily.temp.min;
    const tomorrowHigh = tomorrowDaily.temp.max;
    const tomorrowLow = tomorrowDaily.temp.min;

    if (
      typeof todayHigh === 'number' && typeof todayLow === 'number' &&
      typeof tomorrowHigh === 'number' && typeof tomorrowLow === 'number'
    ) {
      const diffHigh = tomorrowHigh - todayHigh;
      const diffLow = tomorrowLow - todayLow;

      const isHighDrop = diffHigh <= -TEMP_CHANGE_ADVISORY_THRESHOLD;
      const isHighRise = diffHigh >= TEMP_CHANGE_ADVISORY_THRESHOLD;
      const isLowDrop = diffLow <= -TEMP_CHANGE_ADVISORY_THRESHOLD;
      const isLowRise = diffLow >= TEMP_CHANGE_ADVISORY_THRESHOLD;

      const hasDrop = isHighDrop || isLowDrop;
      const hasRise = isHighRise || isLowRise;

      if (hasDrop || hasRise) {
        let eventTitle = "TEMPERATURE DROP ADVISORY";
        if (hasDrop && hasRise) {
          eventTitle = "TEMPERATURE DROP/RISE ADVISORY";
        } else if (hasRise) {
          eventTitle = "TEMPERATURE RISE ADVISORY";
        }

        const changesText = [];
        if (isHighDrop) {
          changesText.push(`• High Temperature: Drops by ${Math.abs(Math.round(diffHigh))}°F tomorrow (from ${Math.round(todayHigh)}°F to ${Math.round(tomorrowHigh)}°F)`);
        } else if (isHighRise) {
          changesText.push(`• High Temperature: Rises by ${Math.round(diffHigh)}°F tomorrow (from ${Math.round(todayHigh)}°F to ${Math.round(tomorrowHigh)}°F)`);
        }

        if (isLowDrop) {
          changesText.push(`• Low Temperature: Drops by ${Math.abs(Math.round(diffLow))}°F tomorrow (from ${Math.round(todayLow)}°F to ${Math.round(tomorrowLow)}°F)`);
        } else if (isLowRise) {
          changesText.push(`• Low Temperature: Rises by ${Math.round(diffLow)}°F tomorrow (from ${Math.round(todayLow)}°F to ${Math.round(tomorrowLow)}°F)`);
        }

        alerts.push({
          event: eventTitle,
          sender_name: "24-Hour Forecast Analysis",
          start: now,
          end: tomorrowDaily.sunset || (now + 86400),
          description: `Significant day-to-day temperature change expected tomorrow:

• Today's Forecast: High ${Math.round(todayHigh)}°F / Low ${Math.round(todayLow)}°F
• Tomorrow's Forecast: High ${Math.round(tomorrowHigh)}°F / Low ${Math.round(tomorrowLow)}°F

Noteworthy Temperature Changes (15°F+ Shift):
${changesText.join('\n')}

Plan ahead for shifting weather conditions tomorrow!`
        });
      }
    }
  }
  
  // EDITABLE preview mode: set to true to force-show test banners for TEMPERATURE DROP ADVISORY and TEMPERATURE RISE ADVISORY
  const TEST_SHOW_TEMP_ADVISORIES_PREVIEW = false; // Set to false for normal live operation
  const urlParams = new URLSearchParams(window.location.search);
  const showTempAdvisoriesPreview = TEST_SHOW_TEMP_ADVISORIES_PREVIEW || urlParams.get('temp_advisories') === 'true' || urlParams.get('test_alerts') === 'true';
  if (showTempAdvisoriesPreview) {
    alerts.push({
      event: "TEMPERATURE DROP ADVISORY",
      sender_name: "24-Hour Forecast Analysis",
      start: now,
      end: now + 86400,
      description: `Significant day-to-day temperature drop expected tomorrow:

• Today's Forecast: High 88°F / Low 68°F
• Tomorrow's Forecast: High 66°F / Low 51°F

Noteworthy Temperature Changes (15°F+ Shift):
• High Temperature: Drops by 22°F tomorrow (from 88°F to 66°F)
• Low Temperature: Drops by 17°F tomorrow (from 68°F to 51°F)

Plan ahead for significantly colder conditions tomorrow!`
    });

    alerts.push({
      event: "TEMPERATURE RISE ADVISORY",
      sender_name: "24-Hour Forecast Analysis",
      start: now,
      end: now + 86400,
      description: `Significant day-to-day temperature rise expected tomorrow:

• Today's Forecast: High 62°F / Low 45°F
• Tomorrow's Forecast: High 81°F / Low 62°F

Noteworthy Temperature Changes (15°F+ Shift):
• High Temperature: Rises by 19°F tomorrow (from 62°F to 81°F)
• Low Temperature: Rises by 17°F tomorrow (from 45°F to 62°F)

Plan ahead for significantly warmer conditions tomorrow!`
    });
  }
  

  
  // EDITABLE preview mode: set to true to force-show FLOOD WATCH banner for preview/testing
  const TEST_SHOW_FLOOD_WATCH_PREVIEW = false; // Set to false for normal live operation
  const showFloodWatchPreview = (TEST_SHOW_FLOOD_WATCH_PREVIEW || urlParams.get('flood_watch') === 'true' || urlParams.get('test_flood') === 'true')
    && !alerts.some(a => (a.event || '').toUpperCase().includes('FLOOD'));
  if (showFloodWatchPreview) {
    alerts.push({
      event: "FLOOD WATCH",
      sender_name: "National Weather Service",
      start: now,
      end: now + 36000,
      countdown: "expires 6:00 pm",
      description: `Flash flooding caused by excessive rainfall continues to be possible across the area.

• Flooding of rivers, creeks, streams, and other low-lying and flood-prone locations is possible.
• Streams may rise rapidly with heavy downpours.

Monitor local forecasts and be prepared to take action should Flash Flood Warnings be issued.`
    });
  }

  // Space Weather Alerts (for the worst two levels of each of the 6 dials: Level 4/M and Level 5/X)
  if (typeof getSpaceWeatherAlerts === 'function') {
    const swAlerts = getSpaceWeatherAlerts();
    swAlerts.forEach(swAlert => {
      if (!alerts.some(a => (a.event || '').toUpperCase().trim() === (swAlert.event || '').toUpperCase().trim())) {
        alerts.push(swAlert);
      }
    });
  }

  // Sort banners by expiration: soonest to expire appears closest to the top.
  // Alerts without a valid expiration timestamp (e.g. live space weather alerts) go to the bottom.
  alerts.sort((a, b) => {
    const endA = Number(a && a.end);
    const endB = Number(b && b.end);
    const sortA = (Number.isFinite(endA) && endA > 0) ? endA : Infinity;
    const sortB = (Number.isFinite(endB) && endB > 0) ? endB : Infinity;
    return sortA - sortB;
  });

  // Broadcast finalized live alerts to shared GoDaddy endpoint so MSD stays 100% in sync (single source of truth)
  broadcastActiveBanners(alerts);

  const container = document.getElementById('alerts-container');
  
  // Console logging to debug tornado watch
  console.log('🚨 ALERTS DEBUG - Raw alerts array:', alerts);
  console.log('🚨 ALERTS DEBUG - Number of alerts:', alerts.length);
  console.log('🚨 ALERTS DEBUG - Full data.alerts:', data.alerts);
  if (alerts.length > 0) {
    alerts.forEach((alert, index) => {
      console.log(`🚨 Alert ${index + 1}:`, {
        event: alert.event,
        sender_name: alert.sender_name,
        start: alert.start,
        end: alert.end,
        description: alert.description?.substring(0, 100) + '...',
        tags: alert.tags
      });
    });
  } else {
    console.log('🚨 ALERTS DEBUG - No alerts found in API data');
  }
  
  if (!container) return;
  
  if (alerts.length === 0) {
    container._lastAlertsSignature = '';
    const isAlreadyCollapsed = !container.style.height || container.style.height === '0vw';
    if (isAlreadyCollapsed) return; // Prevent unnecessary DOM updates
    container.style.overflow = 'hidden';
    container.style.height = '0vw';
    // Update fragile elements immediately as animation starts
    updateFragileElementsPosition();
    // Wait for slide up transition to finish before clearing DOM
    setTimeout(() => { if (container.style.height === '0vw') container.innerHTML = ''; }, ALERT_ANIMATION_MS);
    return;
  }
  
  // Stable DOM check: If alerts have not changed, SKIP destroying and recreating DOM!
  // This allows mouse clicks to land cleanly without being cancelled by DOM churn.
  const alertsSignature = JSON.stringify(alerts.map(a => ({
    event: a.event,
    spaceClass: a.spaceClass || '',
    color: a.color || '',
    end: a.end || '',
    countdown: a.countdown || '',
    desc: (a.description || '').slice(0, 50)
  })));

  if (container._lastAlertsSignature === alertsSignature && container.children.length === alerts.length) {
    return;
  }
  container._lastAlertsSignature = alertsSignature;

  const targetHeight = alerts.length * 10;
  const currentHeight = parseFloat(container.style.height) || 0;
  
  if (!container._hasDelegatedAlertClick) {
    container._hasDelegatedAlertClick = true;
    container.addEventListener('click', (e) => {
      const b = e.target.closest('.alert-banner');
      if (!b || !b._alertData) return;
      console.log('🚨 Delegated container click for:', b._alertData.alert?.event);
      openAlertModal(b._alertData.alert, b._alertData.color, b._alertData.icon);
    });
  }

  container.innerHTML = ''; // clear old alerts
  
  let prevBannerColor = null;
  
  alerts.forEach((alert, index) => {
    console.log('Alert data:', alert); // Debug: see what properties are available
    
    const banner = document.createElement('div');
    banner.className = 'alert-banner';
    banner.style.zIndex = 100 - index; // Ensure correct paint order for overlays
    
    // Determine background color based on alert name
    const eventName = alert.event.toUpperCase().trim();
    const isSpaceWeather = alert.isSpaceWeather || false;
    
    let bannerColor = alert.color || ALERT_COLORS["DEFAULT"];
    if (!alert.color) {
      for (const [key, color] of Object.entries(ALERT_COLORS)) {
        if (eventName.includes(key)) {
          bannerColor = color;
          break;
        }
      }
    }

    let bannerIcon = alert.icon || ALERT_ICONS["DEFAULT"];
    if (!alert.icon) {
      for (const [key, icon] of Object.entries(ALERT_ICONS)) {
        if (eventName.includes(key)) {
          bannerIcon = icon;
          break;
        }
      }
    }

    // Store alert metadata directly on banner for delegated handler
    banner._alertData = { alert, color: bannerColor, icon: bannerIcon };

    // Create the sibling background layer
    const bannerBg = document.createElement('div');
    bannerBg.className = 'alert-banner-bg';
    bannerBg.style.backgroundColor = bannerColor;

    banner.appendChild(bannerBg);

    // Unified direct modal open handler (like Doppler circle)
    const handleOpenModal = (e) => {
      if (e && e.type === 'touchend' && e.cancelable) {
        e.preventDefault();
      }
      if (e && e.stopPropagation) {
        e.stopPropagation();
      }
      console.log('🚨 Banner clicked! Opening modal for:', alert.event);
      openAlertModal(alert, bannerColor, bannerIcon);
    };

    banner.setAttribute('role', 'button');
    banner.setAttribute('tabindex', '0');
    banner.style.cursor = 'pointer';
    banner.style.pointerEvents = 'auto';
    banner.addEventListener('click', handleOpenModal);
    banner.addEventListener('touchend', handleOpenModal);
    banner.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpenModal(e);
      }
    });
    
    // Use custom SVG icon
    const svgSize = '7vw';
    const isTempDrop = eventName.includes('TEMPERATURE DROP');
    const isTempRise = !isTempDrop && eventName.includes('TEMPERATURE RISE');
    const isFallStarts = eventName.includes('FALL STARTS');
    const isNiceWeather = eventName.includes('NICE WEATHER');
    
    let iconTransform = '';
    if (isTempDrop) {
      iconTransform = `transform: translateY(var(--alert-temp-drop-icon-y-offset, 0vw)) ${ALERT_DROP_ICON_TRANSFORM};`;
    } else if (isTempRise) {
      iconTransform = `transform: translateY(var(--alert-temp-rise-icon-y-offset, 0vw));`;
    } else if (isFallStarts) {
      iconTransform = `transform: ${FALL_STARTS_ICON_TRANSFORM};`;
    } else if (isNiceWeather) {
      iconTransform = `transform: translateY(var(--alert-nice-weather-icon-y-offset, 0vw));`;
    } else if (isSpaceWeather) {
      iconTransform = `transform: translateY(var(--alert-space-weather-icon-y-offset, 0vw));`;
    }
    const bannerIconTransform = iconTransform ? ` ${iconTransform}` : '';
    
    const isFlood = eventName.includes('FLOOD');
    let iconFilterStyle = '';
    if (isFlood) {
      updateFloodDistortionScale();
      iconFilterStyle = 'filter: url(#flood-distortion); -webkit-filter: url(#flood-distortion); will-change: filter;';
    }

    let svgIcon = '';
    if (bannerIcon.startsWith('fa-')) {
      svgIcon = `
          <div class="alert-banner-icon${isFlood ? ' alert-flood-icon' : ''}" style="width: ${svgSize}; height: ${svgSize}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;${iconFilterStyle ? ' ' + iconFilterStyle : ''}${bannerIconTransform}">
            <i class="${bannerIcon}" style="font-size: calc(${svgSize} * 0.9); color: white;"></i>
          </div>
        `;
    } else {
      svgIcon = `
          <img class="alert-banner-icon${isFlood ? ' alert-flood-icon' : ''}" src="${bannerIcon}" style="width: ${svgSize}; height: ${svgSize}; flex-shrink: 0; display: block;${iconFilterStyle ? ' ' + iconFilterStyle : ''}${bannerIconTransform}" alt="Alert">
        `;
    }
    
    // Create the content container (sits above background)
    const bannerContent = document.createElement('div');
    bannerContent.className = 'alert-banner-content';
    
    if (eventName.includes('AIR QUALITY')) {
      const isMobile = window.innerWidth <= 767;
      const blurVal = 'var(--alert-air-quality-blur, 3.5px)';
      const distortionScale = isMobile ? ALERT_AIR_QUALITY_DISTORTION_MOBILE : ALERT_AIR_QUALITY_DISTORTION_DESKTOP;
      
      // Dynamically update the SVG displacement scale (degree of distortion)
      const displacementMap = document.getElementById('air-displacement-map');
      if (displacementMap) displacementMap.setAttribute('scale', distortionScale);

      // Chain the blur and the SVG filter together
      bannerContent.style.filter = `blur(${blurVal}) url(#air-quality-distortion)`;
      bannerContent.style.webkitFilter = `blur(${blurVal}) url(#air-quality-distortion)`;
    }

    const textWrapper = document.createElement('div');
    textWrapper.style.display = 'flex';
    textWrapper.style.flexDirection = 'column';
    textWrapper.style.justifyContent = 'center';
    textWrapper.style.alignItems = 'flex-start';
    if (isTempDrop) {
      textWrapper.style.transform = 'translateY(var(--alert-temp-drop-type-y-offset, 0vw))';
    } else if (isTempRise) {
      textWrapper.style.transform = 'translateY(var(--alert-temp-rise-type-y-offset, 0vw))';
    } else if (eventName.includes('NICE WEATHER')) {
      textWrapper.style.transform = 'translateY(var(--alert-nice-weather-type-y-offset, 0vw))';
    } else if (isSpaceWeather) {
      textWrapper.style.transform = 'translateY(var(--alert-space-weather-type-y-offset, 0vw))';
      textWrapper.style.whiteSpace = 'nowrap';
      textWrapper.style.flexShrink = '0';
    }

    const text = document.createElement('div');
    text.className = 'alert-text';
    if (isSpaceWeather) {
      text.style.whiteSpace = 'nowrap';
      text.style.flexShrink = '0';
    }
    
    // Format: "TORNADO WATCH expires 6:15 am" or "TEMPERATURE DROP ADVISORY tomorrow"
    let alertText = '';
    if (alert.spaceClass) {
      alertText += `<span class="alert-space-class">${alert.spaceClass}</span>`;
    }
    let eventTitle = alert.event.toUpperCase().replace(/\bBZ\b/g, '<span style="text-transform: none;">Bz</span>');
    if (alert.spaceClass) {
      const clsUpper = alert.spaceClass.toUpperCase();
      if (eventTitle.startsWith(clsUpper + ' ') || eventTitle.startsWith(clsUpper + '&NBSP;')) {
        eventTitle = eventTitle.replace(new RegExp(`^${clsUpper}(?:\\s|&nbsp;)+`, 'i'), '').trim();
      }
    }
    alertText += eventTitle;
    if (alert.countdown) {
      alertText += ` <span class="alert-expires">${alert.countdown}</span>`;
    } else if (eventName.includes('TEMPERATURE DROP') || eventName.includes('TEMPERATURE RISE')) {
      alertText += ` <span class="alert-expires">tomorrow</span>`;
    } else if (eventName.includes('METEOR SHOWER OCCURRING') || eventName.includes('METEOR SHOWER OCCURING')) {
      // Active visual meteor shower window: keep pure title as requested
    } else if (alert.end) {
      const endDate = new Date(alert.end * 1000); // Convert Unix timestamp to Date
      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(today.getDate() + 1);

      let dayLabel = '';
      if (endDate.toDateString() === today.toDateString()) {
        dayLabel = ''; // Expired/expires today
      } else if (endDate.toDateString() === tomorrow.toDateString()) {
        dayLabel = ' tomorrow';
      } else {
        dayLabel = ' ' + endDate.toLocaleDateString('en-US', { weekday: 'short' });
      }

      const hours = endDate.getHours();
      const minutes = endDate.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'pm' : 'am';
      const displayHours = hours % 12 || 12; // Convert 0 to 12 for midnight
      const expiresText = `expires ${displayHours}:${minutes} ${ampm}${dayLabel}`;
      alertText += ` <span class="alert-expires">${expiresText}</span>`;
      console.log(`Alert expires at: ${displayHours}:${minutes} ${ampm}${dayLabel}`);
    } else {
      console.log('Alert has no end property');
    }
    text.innerHTML = alertText; // Use innerHTML to support span tag
    textWrapper.appendChild(text);
    
    // Subtitle: succinctly say what the alert is (ONLY for Special Weather Statements)
    if (alert.description && eventName.includes('SPECIAL WEATHER STATEMENT')) {
      // Clean up messy NWS formatting (remove newlines, extra spaces)
      let cleanDesc = alert.description.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
      
      // Strip leading ellipses or redundant event names
      cleanDesc = cleanDesc.replace(/^\.+/, '').trim();
      const eventNameUpper = alert.event.toUpperCase();
      if (cleanDesc.toUpperCase().startsWith(eventNameUpper)) {
        cleanDesc = cleanDesc.substring(eventNameUpper.length).replace(/^\.+/, '').trim();
      }
      
      // Convert ALL CAPS to normal sentence case for readability
      if (cleanDesc.length > 0) {
        cleanDesc = cleanDesc.charAt(0).toUpperCase() + cleanDesc.slice(1).toLowerCase();
      }
      
      const subtext = document.createElement('div');
      subtext.style.fontSize = '1.76vw'; // 80% of previous size
      subtext.style.fontFamily = "'light', sans-serif";
      subtext.style.color = 'rgba(255, 255, 255, 0.85)';
      subtext.style.marginTop = '-0.2vw'; // EDITABLE: Gap ABOVE the alert subtext sentence
      subtext.style.display = '-webkit-box';
      subtext.style.webkitLineClamp = '2'; // Force exactly 2 lines
      subtext.style.webkitBoxOrient = 'vertical';
      subtext.style.whiteSpace = 'normal'; // Allow text to wrap
      subtext.style.overflow = 'hidden';
      subtext.style.maxWidth = '75vw';
      subtext.style.lineHeight = '2.2vw'; // Restored: Gap for the BANNER subtext (not the modal)
      subtext.textContent = cleanDesc;
      
      textWrapper.appendChild(subtext);
    }

    bannerContent.innerHTML = svgIcon;
    bannerContent.appendChild(textWrapper);
    banner.appendChild(bannerContent);

    if (isSpaceWeather) {
      banner.classList.add('alert-space-weather-banner');
      banner._bannerContent = bannerContent;
      banner._bannerText = text;
      fitSpaceWeatherBannerToOneLine(banner, bannerContent, text);
      requestAnimationFrame(() => {
        fitSpaceWeatherBannerToOneLine(banner, bannerContent, text);
      });
    }

    // Add top shadow (multiplies previous banner color inside this banner context)
    if (index > 0 && prevBannerColor) {
      const topShadow = document.createElement('div');
      topShadow.className = 'alert-banner-top-shadow';
      topShadow.style.setProperty('--prev-banner-color', prevBannerColor);
      banner.appendChild(topShadow);
    }
    
    // Add bottom shadow (projects downwards for overlapping below)
    const bottomShadow = document.createElement('div');
    bottomShadow.className = 'alert-banner-bottom-shadow';
    bottomShadow.style.setProperty('--banner-color', bannerColor);
    banner.appendChild(bottomShadow);
    
    container.appendChild(banner);
    
    prevBannerColor = bannerColor;
  });

  if (currentHeight !== targetHeight) {
    // Set fragile elements to current position (before adding new alerts height change)
    const currentRainHeight = parseFloat(document.getElementById('rain-forecast-banner')?.style.height) || 0;
    const startPushValue = `${currentHeight + currentRainHeight}vw`;
    const moon = document.getElementById('moon-phase-img');
    const descImg = document.getElementById('weather-desc-image');
    const windArrow = document.getElementById('wind-direction-arrow');
    const clockHands = document.getElementById('analog-clock');
    const baroGauge = document.getElementById('barometric-pressure-gauge');
    const gradientUpper = document.querySelector('.scrolling-gradient-overlay');
    const gradientLower = document.querySelector('.scrolling-gradient-overlay-lower');
    const starfieldContainer = document.getElementById('starfield-container');
    if (moon) moon.style.setProperty('--alert-push', startPushValue);
    if (descImg) descImg.style.setProperty('--alert-push', startPushValue);
    const descImgLeft = document.getElementById('weather-desc-image-left');
    if (descImgLeft) descImgLeft.style.setProperty('--alert-push', startPushValue);
    if (windArrow) windArrow.style.setProperty('--alert-push', startPushValue);
    if (clockHands) clockHands.style.setProperty('--alert-push', startPushValue);
    if (baroGauge) baroGauge.style.setProperty('--alert-push', startPushValue);
    if (gradientUpper) gradientUpper.style.setProperty('--alert-push', startPushValue);
    if (gradientLower) gradientLower.style.setProperty('--alert-push', startPushValue);
    if (starfieldContainer) starfieldContainer.style.setProperty('--alert-push', startPushValue);
    
    // Ensure starting height is explicitly set so it animates properly and hide overflow during transition
    container.style.overflow = 'hidden';
    container.style.height = `${currentHeight}vw`;

    // Use a tiny delay to guarantee the browser has painted the newly inserted HTML 
    // BEFORE expanding its height, physically forcing the CSS slide animation to trigger!
    setTimeout(() => {
      container.style.height = `${targetHeight}vw`;
      // Update fragile elements to final position as animation starts
      updateFragileElementsPosition();
      
      // After height animation is complete, make overflow visible so shadows show
      setTimeout(() => {
        if (parseFloat(container.style.height) > 0) {
          container.style.overflow = 'visible';
        }
      }, ALERT_ANIMATION_MS);
    }, 50);
  } else {
    container.style.overflow = 'visible';
  }
}
