// =============================================================================
// core/settings.js
// API key, home location, units, refresh interval and URL test flags.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from './state.js';

// 1. SETUP: Adjustable config
// NOTE: Replace "YOUR_PASTED_KEY_HERE" with your OpenWeather API key OR call Weather.setApiKey(key)
state.API_KEY = "d1a7fcdb2d6f38c6b216b37322444de9";
state.LAT = 36.10336; // Tulsa exact home Latitude (now mutable via Weather.setLatLon)
state.LON = -95.92734; // Tulsa exact home Longitude

state.displayUnit = 'F';

// Helper to render dual temperature slash in light font style with tight horizontal margin spacing
export const formatSlash = () => `<span style="font-family: 'light', sans-serif; margin: 0 -0.20vw;">/</span>`;

// Dynamic NWS radar station identifier (defaults to Tulsa's KINX)
state.currentRadarStation = 'KINX';

// Radar loop interval and index trackers
state.radarLoopIntervalId = null;
state.radarSweepIntervalId = null;
state.currentRadarFrameIndex = 0;
state.radarLoopCounter = 0;

// Track the last fetched city to prevent unnecessary API calls--
state.currentCityLat = null; 
state.currentCityLon = null;

// Refresh interval (default 5 minutes)
export const DEFAULT_REFRESH_MS = 5 * 60 * 1000;
state.currentRefreshMs = DEFAULT_REFRESH_MS;
export const urlParams = new URLSearchParams(window.location.search);
export const forceSnow = urlParams.get('snow') === 'true' || urlParams.get('snow') === '1' || urlParams.get('test_snow') === 'true';
export const forceRain = urlParams.get('rain') === 'true' || urlParams.get('rain') === '1' || urlParams.get('test_rain') === 'true';
export const forceStars = urlParams.get('stars') === 'true' || urlParams.get('stars') === '1' || urlParams.get('test_stars') === 'true';
// Automatically strip any leftover meteor test query parameters from browser URL address bar
if (urlParams.has('meteorLive') || urlParams.has('testMeteor') || urlParams.has('meteorCountdown') || urlParams.has('meteor') || urlParams.has('test_meteor_live') || urlParams.has('test_meteor_countdown')) {
  try {
    const cleanUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);
  } catch (e) {}
}

// --- CONFIG: Season Starts Test / Preview & Styling (JCV) ---
export const TEST_SHOW_SEASON_COUNTDOWN_PREVIEW = false; // EDITABLE: Set to true to force-show a countdown for testing

// --- CONFIG: Meteor Shower Test / Preview Toggles (JCV) ---
// Toggle either of these true to preview the meteor shower banner states:
state.TEST_SHOW_METEOR_COUNTDOWN_PREVIEW = false; // EDITABLE: Set true to test the 12-hour countdown warning banner ("Perseid Meteor Shower Coming in 4 hours")
state.TEST_SHOW_METEOR_LIVE_PREVIEW = false;      // EDITABLE: Set true to test the active viewing banner & 20X shooting stars ("Perseid Meteor Shower Occurring")
