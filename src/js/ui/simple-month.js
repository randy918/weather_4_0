// =============================================================================
// ui/simple-month.js
// Image luminance text color, main clock reset and simple month label.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { triggerSpaceshipRiseAnimation } from '../spaceship/spaceship.js';
import { DOPPLER_OVERRIDE_DURATION_MS } from '../radar/radar-config.js';
import { WEATHER_CIRCLES_NIGHT_IMAGE, WEATHER_CIRCLES_NIGHT_IMAGE_FORCE_CLEAR } from '../config/layout-config.js';
import { updateWeatherDescription } from '../current-conditions/weather-description.js';
import { CELESTIAL_ROTATION_ON_REFRESH } from '../config/sun-config.js';
import { setAnimatedGradientFromTemp } from './color-utils.js';
import { getLocalWeather } from '../weather/get-local-weather.js';
import { autoRefreshAligned, startAutoRefresh, stopAutoRefresh } from '../weather/auto-refresh.js';
import { triggerClockHandsSpinAnimation } from '../clocks/clock-hands.js';

/* --- Helper functions for dynamic text coloring --- */
// Pre-calculated average image luminance map (0-255 scale) for instant 0-latency lookup
const IMAGE_LUMINANCE_MAP = {
  'dark-desc-broken-clouds.jpg': 38.1,
  'dark-desc-clear-sky.jpg': 20.3,
  'dark-desc-light-rain.jpg': 46.0,
  'dark-desc-moderate-rain.jpg': 26.4,
  'dark-desc-overcast-clouds.jpg': 75.2,
  'desc-broken-clouds.jpg': 201.1,
  'desc-clear-sky.jpg': 141.9,
  'desc-few-clouds.jpg': 152.2,
  'desc-fog.jpg': 194.8,
  'desc-haze.jpg': 194.8,
  'desc-heavy-intensity-rain.jpg': 61.8,
  'desc-light-rain.jpg': 139.2,
  'desc-mist.jpg': 194.8,
  'desc-moderate-rain.jpg': 130.8,
  'desc-overcast-clouds.jpg': 179.8,
  'desc-rem.jpg': 142.0,
  'desc-scattered-clouds.jpg': 171.6,
  'desc-thunderstorm-with-heavy-rain.jpg': 61.8,
  'desc-thunderstorm-with-rain.jpg': 130.8,
  'desc-thunderstorm.jpg': 90.0,
  'desc-very-heavy-rain.jpg': 61.8
};

const dynamicLuminanceCache = {};

// Dynamically analyze luminance of unlisted/custom images via offscreen canvas
function analyzeImageLuminance(imagePath, filename) {
  if (IMAGE_LUMINANCE_MAP[filename] !== undefined || dynamicLuminanceCache[filename] !== undefined) {
    return;
  }
  const img = new Image();
  img.crossOrigin = 'Anonymous';
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 32, 32);
      const imgData = ctx.getImageData(0, 0, 32, 32).data;
      let totalLum = 0;
      const count = imgData.length / 4;
      for (let i = 0; i < imgData.length; i += 4) {
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        totalLum += (0.299 * r + 0.587 * g + 0.114 * b);
      }
      const avgLum = totalLum / count;
      dynamicLuminanceCache[filename] = avgLum;
      console.log(`📸 Dynamic image luminance for ${filename}: ${avgLum.toFixed(1)} / 255 => ${avgLum > 115 ? 'DEEP BLUE' : 'WHITE'}`);
      updateSimpleMonthColors();
    } catch (e) {
      /* CORS or canvas read error fallback */
    }
  };
  img.onerror = () => {
    // If dark version fails to load for a new condition, fall back to analyzing day version
    if (filename.startsWith('dark-') && state.currentBaseFileName && filename !== state.currentBaseFileName) {
      analyzeImageLuminance(`img/${state.currentBaseFileName}`, state.currentBaseFileName);
    }
  };
  img.src = imagePath;
}

export function getCurrentTextColor() {
  if (!state.currentBaseFileName) {
    return 'white';
  }

  let activeFileName = state.currentBaseFileName;
  if (state.currentIsNight) {
    activeFileName = WEATHER_CIRCLES_NIGHT_IMAGE_FORCE_CLEAR ? 'dark-desc-clear-sky.jpg' : ('dark-' + state.currentBaseFileName);
  }

  let lum = IMAGE_LUMINANCE_MAP[activeFileName];
  if (lum === undefined) {
    lum = dynamicLuminanceCache[activeFileName];
  }

  if (lum === undefined) {
    // If not in map or cache, attempt dynamic analysis and check day fallback in the meantime
    const imgPath = state.currentIsNight ? (WEATHER_CIRCLES_NIGHT_IMAGE_FORCE_CLEAR ? WEATHER_CIRCLES_NIGHT_IMAGE : `img/dark-${state.currentBaseFileName}`) : `img/${state.currentBaseFileName}`;
    analyzeImageLuminance(imgPath, activeFileName);
    lum = IMAGE_LUMINANCE_MAP[state.currentBaseFileName];
  }

  // Threshold 115 / 255 (~45% lightness):
  // If average brightness is light (> 115), choose deep blue ('rgb(33, 57, 157)')
  // If average brightness is dark (<= 115), choose white ('white')
  if (lum !== undefined && lum > 115) {
    return 'rgb(33, 57, 157)';
  }

  return 'white';
}

export function updateSimpleMonthColors() {
  const color = getCurrentTextColor();
  
  const el = document.getElementById('simple-month');
  if (el) {
    el.style.color = color;
  }
  
  const elLeft = document.getElementById('simple-month-left');
  if (elLeft) {
    elLeft.style.color = color;
  }
}

export function handleTimeDialReset(e) {
  e.stopPropagation();
  console.log('🔄 Time dial clicked - resetting API timer & forcing refresh...');
  
  const wasAligned = autoRefreshAligned;
  stopAutoRefresh();
  triggerClockHandsSpinAnimation();
  triggerSpaceshipRiseAnimation();
  if (CELESTIAL_ROTATION_ON_REFRESH && typeof window.triggerCelestialRotations === 'function') {
    window.triggerCelestialRotations();
  }
  if (wasAligned) {
    getLocalWeather();
  }
  startAutoRefresh(state.currentRefreshMs, wasAligned);
  
  const targets = document.querySelectorAll('.clockGridItem-0, #analog-clock');
  targets.forEach(target => {
    const applyTransition = (opacityVal) => {
      target.style.setProperty('transition', 'opacity 0.5s ease-out', 'important');
      target.style.setProperty('opacity', opacityVal, 'important');
    };
    
    requestAnimationFrame(() => applyTransition('0.15'));
    setTimeout(() => {
      requestAnimationFrame(() => applyTransition('1.0'));
    }, 500);
  });
}

export function createSimpleMonthIfMissing() {
  if (!document.getElementById('simple-month')) {
    const el = document.createElement('div');
    el.id = 'simple-month';
    el.className = 'simple-month';
    el.setAttribute('aria-hidden', 'true');
    
    // Place it perfectly centered over the top right side-scrolling graphic
    el.style.position = 'absolute';
    el.style.top = '0';
    el.style.left = '0';
    el.style.width = '100%';
    el.style.height = '100%';
    el.style.display = 'flex';
    el.style.justifyContent = 'center';
    el.style.alignItems = 'center';
    el.style.gap = '0'; // Gap removed here, space is now handled via margin on the month span
    el.style.color = getCurrentTextColor();
    el.style.fontSize = '5.20vw'; // Made 25% bigger (from 4.16vw)
    el.style.zIndex = '10';
    el.style.textShadow = 'none';
    
    // Disable pointer events on clock text overlay so click propagates to parent circle
    el.style.pointerEvents = 'none';
    
    const descImage = document.getElementById('weather-desc-image');
    if (descImage) {
      descImage.appendChild(el);
      
      // Attach click listener to parent container (covers both radar & image modes)
      descImage.style.cursor = 'pointer';
      descImage.style.pointerEvents = 'auto';
      descImage.addEventListener('click', (e) => {
        e.stopPropagation();
        state.SHOW_DOPPLER_RADAR_RIGHT = !state.SHOW_DOPPLER_RADAR_RIGHT;
        state.USER_DOPPLER_OVERRIDE_RIGHT = state.SHOW_DOPPLER_RADAR_RIGHT;
        state.rightRadarHovered = false; // Reset hover state on click to prevent immediate peek inversion
        console.log(`🔄 Right circle clicked. Manual Override: ${state.SHOW_DOPPLER_RADAR_RIGHT ? 'FORCING DOPPLER' : 'FORCING TIME'} (Natural state is: ${state.AUTO_DOPPLER_RADAR_RIGHT ? 'DOPPLER' : 'TIME'})`);
        
        if (state.rightDopplerOverrideTimerId) {
          clearTimeout(state.rightDopplerOverrideTimerId);
        }
        
        state.rightDopplerOverrideTimerId = setTimeout(() => {
          state.USER_DOPPLER_OVERRIDE_RIGHT = null;
          state.SHOW_DOPPLER_RADAR_RIGHT = state.AUTO_DOPPLER_RADAR_RIGHT;
          state.rightDopplerOverrideTimerId = null;
          console.log(`⏳ Right circle override expired. Reverting to natural state: ${state.AUTO_DOPPLER_RADAR_RIGHT ? 'DOPPLER' : 'TIME'}`);
          updateWeatherDescription(state.lastWeatherData || {});
        }, DOPPLER_OVERRIDE_DURATION_MS);
        
        updateWeatherDescription(state.lastWeatherData || {});
      });
    } else {
      (document.querySelector('main.content') || document.body).appendChild(el);
    }
  }

  if (!document.getElementById('simple-month-left')) {
    const elLeft = document.createElement('div');
    elLeft.id = 'simple-month-left';
    elLeft.className = 'simple-month';
    elLeft.setAttribute('aria-hidden', 'true');
    
    // Place it perfectly centered over the top left side-scrolling graphic
    elLeft.style.position = 'absolute';
    elLeft.style.top = '0';
    elLeft.style.left = '0';
    elLeft.style.width = '100%';
    elLeft.style.height = '100%';
    elLeft.style.display = 'flex';
    elLeft.style.justifyContent = 'center';
    elLeft.style.alignItems = 'center';
    elLeft.style.gap = '0';
    elLeft.style.color = getCurrentTextColor();
    elLeft.style.fontSize = 'var(--left-time-size, 5.59vw)'; // Made 4% smaller (from 5.82vw)
    elLeft.style.zIndex = '10';
    elLeft.style.textShadow = 'none';
    
    // Disable pointer events on clock text overlay so click propagates to parent circle
    elLeft.style.pointerEvents = 'none';
    
    const descImageLeft = document.getElementById('weather-desc-image-left');
    if (descImageLeft) {
      descImageLeft.appendChild(elLeft);
      
      // Attach click listener to parent container (covers both radar & image modes)
      descImageLeft.style.cursor = 'pointer';
      descImageLeft.style.pointerEvents = 'auto';
      descImageLeft.addEventListener('click', (e) => {
        e.stopPropagation();
        state.SHOW_DOPPLER_RADAR_LEFT = !state.SHOW_DOPPLER_RADAR_LEFT;
        state.USER_DOPPLER_OVERRIDE_LEFT = state.SHOW_DOPPLER_RADAR_LEFT;
        state.leftRadarHovered = false; // Reset hover state on click to prevent immediate peek inversion
        console.log(`🔄 Left circle clicked. Manual Override: ${state.SHOW_DOPPLER_RADAR_LEFT ? 'FORCING DOPPLER' : 'FORCING TIME'} (Natural state is: ${state.AUTO_DOPPLER_RADAR_LEFT ? 'DOPPLER' : 'TIME'})`);
        
        if (state.leftDopplerOverrideTimerId) {
          clearTimeout(state.leftDopplerOverrideTimerId);
        }
        
        state.leftDopplerOverrideTimerId = setTimeout(() => {
          state.USER_DOPPLER_OVERRIDE_LEFT = null;
          state.SHOW_DOPPLER_RADAR_LEFT = state.AUTO_DOPPLER_RADAR_LEFT;
          state.leftDopplerOverrideTimerId = null;
          console.log(`⏳ Left circle override expired. Reverting to natural state: ${state.AUTO_DOPPLER_RADAR_LEFT ? 'DOPPLER' : 'TIME'}`);
          updateWeatherDescription(state.lastWeatherData || {});
        }, DOPPLER_OVERRIDE_DURATION_MS);
        
        updateWeatherDescription(state.lastWeatherData || {});
      });
    }
  }
}

let lastSimpleMonthStr = '';

export function updateSimpleMonthContent() {
  try {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    let month = '';
    let day = 1;
    let dayOfWeek = '';
    if (typeof Temporal !== 'undefined' && Temporal.Now && Temporal.Now.plainDateISO) {
      const pd = Temporal.Now.plainDateISO();
      month = months[(pd.month || 1) - 1] || '';
      day = pd.day || 1;
      dayOfWeek = days[pd.dayOfWeek % 7] || '';
    } else {
      const d = new Date();
      month = months[d.getMonth()];
      day = d.getDate();
      dayOfWeek = days[d.getDay()];
    }
    
    const newStr = `${month} ${day} ${dayOfWeek}`;
    const color = getCurrentTextColor();
         
    const el = document.getElementById('simple-month');
    if (el) {
      el.style.color = color;
    }
    
    if (newStr === lastSimpleMonthStr) return; // Only update DOM if the date actually rolled over
    lastSimpleMonthStr = newStr;
    
    if (el) {
      el.innerHTML = `<div style="transform: scaleX(0.90); transform-origin: center; display: flex; align-items: baseline;"><span style="font-family: 'light', sans-serif; font-weight: normal; color: inherit; letter-spacing: -0.31vw; margin-right: 0.94vw;">${month}</span><span style="font-family: 'bold', sans-serif; font-weight: normal; color: inherit; letter-spacing: -0.31vw; margin-right: 0.94vw;">${day}</span><span style="font-family: 'light', sans-serif; font-weight: normal; color: inherit; letter-spacing: -0.31vw;">${dayOfWeek}</span></div>`;
    }
    // Left circle date update removed as it now displays the current digital time with seconds instead.
  } catch (e) { /* noop */ }
}

export function updateSimpleMonthColor(temp) {
  // Intentionally leaving the simple-month text WHITE as requested.
  // The color replacement logic is removed.

  // Also update the animated background to complement the current temp color
  try { setAnimatedGradientFromTemp(temp); } catch (e) { /* noop */ }
}
