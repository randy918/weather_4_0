// =============================================================================
// ui/city-display.js
// City name display.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from './temp-colors.js';

// Fetch and display the city name from OpenWeather Reverse Geocoding API
export async function updateCityDisplay(lat, lon, data = null) {
  const id = 'weather-city-name';
  let el = document.getElementById(id);
  
  // --- EDITABLE: City Name Display Attributes (Desktop & Mobile) ---
  const CITY_FONT_SIZE_DESKTOP = '5vw';          // EDITABLE Desktop: City name font size
  const CITY_FONT_SIZE_MOBILE = '5vw';           // EDITABLE Mobile: City name font size
  const CITY_FONT_FAMILY = "'light', sans-serif";// EDITABLE: Base font family (e.g., 'light', 'bold', 'Weather')
  const CITY_MARGIN_TOP_DESKTOP = '2vw';         // EDITABLE Desktop: Space ABOVE the city name
  const CITY_MARGIN_TOP_MOBILE = '2vw';          // EDITABLE Mobile: Space ABOVE the city name
  const CITY_MARGIN_BOTTOM_DESKTOP = '-1.5vw';   // EDITABLE Desktop: Space BELOW the city name
  const CITY_MARGIN_BOTTOM_MOBILE = '0vw';    // EDITABLE Mobile: Space BELOW the city name
  const CITY_LETTER_SPACING_DESKTOP = '-0.05vw'; // EDITABLE Desktop: Gap between letters
  const CITY_LETTER_SPACING_MOBILE = '-0.05vw';  // EDITABLE Mobile: Gap between letters

  const isMobile = window.innerWidth <= 767;
  const cityFontSize = isMobile ? CITY_FONT_SIZE_MOBILE : CITY_FONT_SIZE_DESKTOP;
  const cityMarginTop = isMobile ? CITY_MARGIN_TOP_MOBILE : CITY_MARGIN_TOP_DESKTOP;
  const cityMarginBottom = isMobile ? CITY_MARGIN_BOTTOM_MOBILE : CITY_MARGIN_BOTTOM_DESKTOP;
  const cityLetterSpacing = isMobile ? CITY_LETTER_SPACING_MOBILE : CITY_LETTER_SPACING_DESKTOP;

  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.style.textAlign = 'center';
    el.style.color = 'white';
    el.style.opacity = '0.85';
    
    // Find a good place to insert it (just above the feels-like line)
    const feelsLike = document.getElementById('weather-feels-like');
    if (feelsLike && feelsLike.parentNode) {
      feelsLike.parentNode.insertBefore(el, feelsLike);
    } else {
      // Fallbacks
      const target = document.querySelector('.container__high') || document.querySelector('.weather__temp');
      if (target && target.parentNode) {
        target.parentNode.insertBefore(el, target);
      } else {
        // Ensure it gets pushed by alerts by placing it at the bottom, not the very top
        (document.querySelector('main.content') || document.body).appendChild(el);
      }
    }
  }
  
  // Apply editable styles every time to support hot-reloading tweaks (or 'medium' for 100-109 temp range)
  const tempVal = data?.current?.temp ?? state.lastWeatherData?.current?.temp;
  const is100s = typeof tempVal === 'number' && tempVal >= 100 && tempVal < 110;
  el.style.fontFamily = is100s ? "'medium', sans-serif" : CITY_FONT_FAMILY;
  el.style.fontSize = cityFontSize;
  el.style.marginTop = cityMarginTop;
  el.style.marginBottom = cityMarginBottom;
  el.style.letterSpacing = cityLetterSpacing;
  el.style.transform = 'translateX(var(--middle-text-x-offset, 0vw))';

  // Apply color associated strictly with current temperature + 10
  if (data && data.current && typeof data.current.temp === 'number') {
    const currentTemp = data.current.temp;
    const cityColor = tempToColor(currentTemp + 10);
    if (cityColor) {
      el.style.color = cityColor;
    }
  } else {
    el.style.color = 'white';
  }

  // Only fetch if coordinates have changed to save API calls
  if (state.currentCityLat === lat && state.currentCityLon === lon) return;

  // Helper to format fallback coordinates: e.g., "36.15° N, 95.99° W"
  const setFallbackLocation = () => {
    const latStr = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;
    el.textContent = `${latStr}, ${lonStr}`;
  };

  try {
    const url = `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${state.API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    
    if (data && data.length > 0 && data[0].name) {
      el.textContent = data[0].name; // Just the city name (e.g., "Tulsa")
    } else {
      // No city found for these coordinates
      setFallbackLocation();
    }
    state.currentCityLat = lat;
    state.currentCityLon = lon;
  } catch (e) {
    console.error('Error fetching city name:', e);
    setFallbackLocation();
  }
}
