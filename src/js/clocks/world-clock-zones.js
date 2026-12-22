// =============================================================================
// clocks/world-clock-zones.js
// World clock time zones and formatters.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { CELESTIAL_DIAL_LEFT_TIMEZONE, CELESTIAL_DIAL_RIGHT_TIMEZONE, WORLD_CLOCK_USER_TIMEZONE_OVERRIDE } from '../config/earth-world-clock-config.js';

/* --- World Clocks Row (Pacific, Mountain, Central, Eastern, UK) --- */
export const WORLD_CLOCK_ZONES = [
  { id: 'pacific', name: 'Pacific', timeZone: 'America/Los_Angeles' },
  { id: 'mountain', name: 'Mountain', timeZone: 'America/Denver' },
  { id: 'central', name: 'Central', timeZone: 'America/Chicago' },
  { id: 'eastern', name: 'Eastern', timeZone: 'America/New_York' },
  { id: 'uk', name: 'UK', timeZone: 'Europe/London' }
];

export function getUserTimezoneZoneId() {
  if (WORLD_CLOCK_USER_TIMEZONE_OVERRIDE) {
    return WORLD_CLOCK_USER_TIMEZONE_OVERRIDE;
  }
  let userTz = '';
  try {
    userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch (e) {
    userTz = '';
  }

  // Direct and common regional matches for the 5 zones:
  if (/Chicago|Menominee|Winnipeg|Rainy_River|Rankin_Inlet|Resolute|Matamoros|Ojinaga|Monterrey|Mexico_City|Central/i.test(userTz)) {
    return 'central';
  }
  if (/New_York|Detroit|Louisville|Monticello|Indianapolis|Vincennes|Winamac|Marengo|Petersburg|Vevay|Toronto|Montreal|Iqaluit|Nassau|Havana|Eastern/i.test(userTz)) {
    return 'eastern';
  }
  if (/Denver|Phoenix|Boise|Edmonton|Cambridge_Bay|Yellowknife|Inuvik|Chihuahua|Hermosillo|Mountain/i.test(userTz)) {
    return 'mountain';
  }
  if (/Los_Angeles|Vancouver|Tijuana|Dawson|Whitehorse|Pacific/i.test(userTz)) {
    return 'pacific';
  }
  if (/London|Belfast|Guernsey|Jersey|Isle_of_Man|Dublin/i.test(userTz)) {
    return 'uk';
  }

  // Fallback: match by current local wall-clock hour & minute against zones
  try {
    const now = new Date();
    const userHour = now.getHours();
    const userMinute = now.getMinutes();
    for (const zone of WORLD_CLOCK_ZONES) {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone.timeZone, hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(now);
      const zH = parseInt(parts.find(p => p.type === 'hour')?.value, 10) % 24;
      const zM = parseInt(parts.find(p => p.type === 'minute')?.value, 10);
      if (zH === userHour && Math.abs(zM - userMinute) <= 1) {
        return zone.id;
      }
    }
  } catch (e) {}

  // Fallback if weather data has timezone
  if (window.lastWeatherData && window.lastWeatherData.timezone) {
    const weatherTz = window.lastWeatherData.timezone;
    if (/Chicago|Central/i.test(weatherTz)) return 'central';
    if (/New_York|Detroit|Eastern/i.test(weatherTz)) return 'eastern';
    if (/Denver|Mountain/i.test(weatherTz)) return 'mountain';
    if (/Los_Angeles|Pacific/i.test(weatherTz)) return 'pacific';
    if (/London/i.test(weatherTz)) return 'uk';
  }

  return null;
}

export const worldClockFormatters = WORLD_CLOCK_ZONES.map(z => {
  const hourFormatter = new Intl.DateTimeFormat('en-US', { timeZone: z.timeZone, hour: 'numeric', hour12: false });
  const timeFormatter = new Intl.DateTimeFormat('en-US', { timeZone: z.timeZone, hour: 'numeric', minute: '2-digit', hour12: true });
  return {
    id: z.id,
    name: z.name,
    timeZone: z.timeZone,
    formatter: hourFormatter,
    hourFormatter,
    timeFormatter
  };
});

export const celestialClockFormatters = [
  {
    id: 'celestial-left',
    dialId: 'world-clock-dial-celestial-left',
    timeId: 'world-clock-time-celestial-left',
    getTimeZone: () => CELESTIAL_DIAL_LEFT_TIMEZONE,
    matchZoneId: 'pacific'
  },
  {
    id: 'celestial-right',
    dialId: 'world-clock-dial-celestial-right',
    timeId: 'world-clock-time-celestial-right',
    getTimeZone: () => CELESTIAL_DIAL_RIGHT_TIMEZONE,
    matchZoneId: 'uk'
  }
];
