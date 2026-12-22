// =============================================================================
// clocks/dots-countdown.js
// Refresh dots countdown row.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateFields } from '../weather/update-fields.js';
import { DOTS_COUNT, DOT_COLOR_ACTIVE, DOT_COLOR_INACTIVE, DOT_GAP, REFRESH_DOTS_RIGHT_GAP_VW, TEMP_BTN_BORDER_RADIUS, TEMP_BTN_FONT_FAMILY, TEMP_BTN_FONT_SIZE, TEMP_BTN_GAP, TEMP_BTN_PADDING } from '../config/sun-config.js';
import { updateDewpointDial } from '../dials/humidity-dewpoint-uv-dials.js';
import { parseHslString } from '../ui/color-utils.js';
import { updateHourlyForecast } from '../forecast/hourly-forecast.js';
import { updateOverlappingBarChart, updateTempPointer } from '../forecast/bar-chart.js';

// Store the current temperature for use by countdown updates
export let currentTempForDots = null;

export function initDotsCountdown(currentTemp) {
  // Store temperature for use by countdown updates
  if (typeof currentTemp === 'number' && !Number.isNaN(currentTemp)) {
    currentTempForDots = currentTemp;
  }
  
  // Add styles for the pulse animation if not already present
  if (!document.getElementById('refresh-dots-style')) {
    const style = document.createElement('style');
    style.id = 'refresh-dots-style';
    style.textContent = `
        @keyframes refresh-dot-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(0.6); opacity: 0.6; }
        }
        .refresh-dot.pulsing {
          animation: refresh-dot-pulse 1s ease-in-out infinite;
        }
      `;
    document.head.appendChild(style);
  }

  let container = document.getElementById('refresh-spacer-container');
  const colors = getDotsColors(currentTemp);
  
  // Hot-reload fix: if DOTS_COUNT is changed, clear out the old dots so they instantly rebuild!
  const currentDots = container ? container.querySelectorAll('.refresh-dot').length : 0;
  if (container && currentDots !== DOTS_COUNT) {
    container.querySelectorAll('.refresh-dot').forEach(d => d.remove());
  }

  if (!container) {
    container = document.createElement('div');
    container.id = 'refresh-spacer-container';
    container.style.display = 'flex';
    container.style.justifyContent = 'flex-start';  // Align left to make room on the right
    container.style.paddingLeft = '0.2vw'; // Keep left edge perfectly aligned with sun/moon rows below it
    container.style.boxSizing = 'border-box';
    container.style.alignItems = 'center';
    container.style.gap = DOT_GAP;
    container.style.margin = '3vw 0 2.75vw'; // Top and bottom spacing, 0 on sides
    container.style.flexWrap = 'nowrap';
  }

  // ALWAYS apply width to support live hot-reloading tweaks
  container.style.width = `calc(100vw - ${REFRESH_DOTS_RIGHT_GAP_VW}vw)`;
  container.style.position = 'relative'; // ALWAYS ensure it's relative to hold the buttons
  
  // Removed dot generation to hide the dot timer line
  
  // --- Append format buttons ---
  let btnContainer = document.getElementById('temp-format-buttons');
  if (!btnContainer) {
    btnContainer = document.createElement('div');
    btnContainer.id = 'temp-format-buttons';
    
    const btn1 = document.createElement('button');
    btn1.id = 'btn-format-fc';
    btn1.className = 'temp-btn active-mode'; // Default active mode
    
    const btn2 = document.createElement('button');
    btn2.id = 'btn-format-both';
    btn2.className = 'temp-btn';
    btn2.textContent = 'F&C';
    
    // Simple toggle logic for the mode colors
    btn1.addEventListener('click', () => {
      const wasActive = btn1.classList.contains('active-mode');
      btn1.classList.add('active-mode');
      btn2.classList.remove('active-mode');
      
      if (wasActive) {
        // Toggle between F and C if already active
        state.displayUnit = state.displayUnit === 'F' ? 'C' : 'F';
      } else {
        // Switching from F&C back to F/C defaults to F
        state.displayUnit = 'F';
      }
      
      if (state.lastWeatherData) {
        updateFields(state.lastWeatherData);
        updateHourlyForecast(state.lastWeatherData);
        updateOverlappingBarChart(state.lastWeatherData);
        updateDewpointDial(state.lastWeatherData);
        setTimeout(() => updateTempPointer(state.lastWeatherData), 50);
        setTimeout(() => updateTempPointer(state.lastWeatherData), 850);
        setTimeout(() => updateTempPointer(state.lastWeatherData), 1650);
      }
      if (window.Weather && window.Weather.refreshDotColors) {
        window.Weather.refreshDotColors();
      }
    });
    
    btn2.addEventListener('click', () => {
      if (state.displayUnit === 'BOTH') {
        state.displayUnit = 'F';
        btn2.classList.remove('active-mode');
        btn1.classList.add('active-mode');
      } else {
        state.displayUnit = 'BOTH';
        btn2.classList.add('active-mode');
        btn1.classList.remove('active-mode');
      }
      
      if (state.lastWeatherData) {
        updateFields(state.lastWeatherData);
        updateHourlyForecast(state.lastWeatherData);
        updateOverlappingBarChart(state.lastWeatherData);
        updateDewpointDial(state.lastWeatherData);
        setTimeout(() => updateTempPointer(state.lastWeatherData), 50);
        setTimeout(() => updateTempPointer(state.lastWeatherData), 850);
        setTimeout(() => updateTempPointer(state.lastWeatherData), 1650);
      }
      if (window.Weather && window.Weather.refreshDotColors) {
        window.Weather.refreshDotColors();
      }
    });
    
    btnContainer.appendChild(btn1);
    btnContainer.appendChild(btn2);
  }

  // Position/Append format buttons below location switcher in mainContainer
  const locSwitcher = document.getElementById('weather-location-switcher');
  const versionEl = document.getElementById('weather-version');
  const lastUpdatedEl = document.getElementById('weather-last-updated');
  const targetParent = document.querySelector('main.content') || document.querySelector('main') || document.body;
  
  if (locSwitcher && locSwitcher.parentNode === targetParent) {
    if (locSwitcher.nextSibling !== btnContainer) {
      targetParent.insertBefore(btnContainer, locSwitcher.nextSibling);
    }
  } else if (versionEl && versionEl.parentNode === targetParent) {
    targetParent.insertBefore(btnContainer, versionEl);
  } else if (lastUpdatedEl && lastUpdatedEl.parentNode === targetParent) {
    targetParent.insertBefore(btnContainer, lastUpdatedEl);
  } else {
    if (btnContainer.parentNode !== targetParent) {
      targetParent.appendChild(btnContainer);
    }
  }
  
  // Update Button Styles (for live hot-reloading)--
  btnContainer.style.position = 'relative';
  btnContainer.style.zIndex = '9999'; // FORCE ABOVE ALL OTHER OVERLAYS
  btnContainer.style.left = 'auto';
  btnContainer.style.top = 'auto';
  btnContainer.style.marginTop = '2vw';
  btnContainer.style.transform = 'none';
  btnContainer.style.display = 'flex';
  btnContainer.style.justifyContent = 'center';
  btnContainer.style.alignItems = 'center';
  btnContainer.style.gap = TEMP_BTN_GAP;
  btnContainer.style.width = '100%';
  btnContainer.style.paddingBottom = '0vw'; // Padding handled cleanly by version margin-top
  
  const btns = btnContainer.querySelectorAll('.temp-btn');
  if (btns.length >= 2) {
    if (!btns[0].id) btns[0].id = 'btn-format-fc';
    if (!btns[1].id) btns[1].id = 'btn-format-both';
  }

  btns.forEach(btn => {
    btn.style.backgroundColor = 'transparent'; // see through
    btn.style.border = 'none';
    btn.style.borderRadius = TEMP_BTN_BORDER_RADIUS;
    btn.style.fontSize = TEMP_BTN_FONT_SIZE;
    btn.style.fontFamily = TEMP_BTN_FONT_FAMILY;
    btn.style.padding = TEMP_BTN_PADDING;
    btn.style.cursor = 'pointer';
    btn.style.outline = 'none';
    btn.style.whiteSpace = 'nowrap';
  });
  
  const btnFC = btnContainer.querySelector('#btn-format-fc');
  if (btnFC) {
    if (btnFC.classList.contains('active-mode')) {
      if (state.displayUnit === 'F') {
        btnFC.innerHTML = `<span style="color: ${colors.active}; font-size: inherit; font-family: inherit;">F</span><span style="color: white; font-size: inherit; font-family: inherit;">/C</span>`;
      } else {
        btnFC.innerHTML = `<span style="color: white; font-size: inherit; font-family: inherit;">F/</span><span style="color: ${colors.active}; font-size: inherit; font-family: inherit;">C</span>`;
      }
    } else {
      btnFC.innerHTML = `<span style="color: white; font-size: inherit; font-family: inherit;">F/C</span>`;
    }
  }
  
  const btnBoth = btnContainer.querySelector('#btn-format-both');
  if (btnBoth) {
    const activeColor = btnBoth.classList.contains('active-mode') ? colors.active : 'white';
    btnBoth.innerHTML = `<span style="color: ${activeColor}; font-size: inherit; font-family: inherit;">F&C</span>`;
  }
  
  // Ensure it's placed right below the daily weather summary (if it exists),
  // otherwise below the duplicate line (or description line).
  const summaryEl = document.getElementById('daily-weather-summary');
  const dupEl = document.getElementById('weather-description-duplicate');
  const descEl = document.getElementById('weather-description');
  
  // We want dots to go AFTER the summary line, if it exists. Otherwise after the duplicate line (or description line).
  const targetEl = summaryEl || dupEl || descEl;
  if (targetEl && targetEl.parentNode && targetEl.nextSibling !== container) {
    targetEl.parentNode.insertBefore(container, targetEl.nextSibling);
  }
}

// Helper to robustly get the active and inactive dot colors based on the current temperature
export function getDotsColors(currentTemp) {
  let active = DOT_COLOR_ACTIVE;
  let inactive = DOT_COLOR_INACTIVE;
  
  let color = null;
  
  // 1. Use directly passed temperature (most reliable)
  if (typeof currentTemp === 'number' && !Number.isNaN(currentTemp)) {
    color = tempToColor(currentTemp);
    console.log('[Dots] Using passed temperature:', currentTemp, '°F →', color);
  }
  // 2. Try CSS variable (set when current temperature is displayed)
  else {
    const rootColor = document.documentElement.style.getPropertyValue('--temp-color');
    if (rootColor && rootColor.trim() !== '') {
      color = rootColor.trim();
      console.log('[Dots] Using --temp-color from CSS variable:', color);
    } else {
      // 3. Fallback to calculating from stored temperature
      try {
        const lastTempStr = localStorage.getItem('weather_last_temp_raw');
        if (lastTempStr !== null) {
          const temp = parseFloat(lastTempStr);
          if (!Number.isNaN(temp)) {
            color = tempToColor(temp);
            console.log('[Dots] Calculated color from localStorage temp:', temp, '°F →', color);
          }
        }
      } catch(e) {
        console.log('[Dots] Error reading temp from localStorage:', e);
      }
    }
  }
  
  if (color) {
    active = color;
    // Parse HSL to create matching inactive color with 15% opacity
    const parsed = parseHslString(color);
    if (parsed) {
      inactive = `hsla(${parsed[0]}, ${parsed[1]}%, ${parsed[2]}%, 0.15)`;
    }
  } else {
    console.log('[Dots] No temperature color found, using defaults:', active);
  }
  
  return { active, inactive };
}
