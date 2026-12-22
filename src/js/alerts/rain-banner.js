// =============================================================================
// alerts/rain-banner.js
// Rain-coming banner and rain cells.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { MIN_RAIN_DISPLAY_THRESHOLD } from '../config/forecast-config.js';
import { ALERT_ANIMATION_MS } from '../radar/radar-config.js';
import { updateLowerGradientPosition } from '../ui/gradient-overlays.js';
import { RAIN_BANNER_BLUE, RAIN_BANNER_FONT_SIZE_HOUR, RAIN_BANNER_FONT_SIZE_PERCENT, RAIN_BANNER_HEIGHT_VW } from '../config/hourly-config.js';
import { updateFragileElementsPosition } from '../layout/fragile-elements.js';

// Initialize rain banner container
export function initRainBannerContainer() {
  if (document.getElementById('rain-forecast-banner')) return;
  
  const container = document.createElement('div');
  container.id = 'rain-forecast-banner';
  container.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'height') {
      updateLowerGradientPosition();
    }
  });
  
  // Insert after alerts container
  const alertsContainer = document.getElementById('alerts-container');
  if (alertsContainer && alertsContainer.parentNode) {
    alertsContainer.parentNode.insertBefore(container, alertsContainer.nextSibling);
  } else {
    document.body.insertBefore(container, document.body.firstChild);
  }
}

// Create and update rain forecast banner (hourly rain % for next 8 hours)
export function updateRainBanner(data) {
  const containerId = 'rain-forecast-banner';
  let container = document.getElementById(containerId);
  if (!container) return; // Should always exist after init
  
  // Get current hour and next 7 hours (8 cells total), filtering out any past hours
  const currentHourStartSec = Math.floor(Date.now() / 3600000) * 3600;
  const hourlyData = (data.hourly || []).filter(h => (h.dt || 0) >= currentHourStartSec);
  const rainHours = hourlyData.slice(0, 8).map((hour, index) => {
    const pop = (typeof hour.pop === 'number') ? hour.pop : 0;
    const percent = Math.round(pop * 100);
    const dt = hour.dt || 0;
    const isCurrentHour = Math.abs(dt - currentHourStartSec) < 3600;
    let rainMm = (hour.rain && typeof hour.rain === 'object' && hour.rain['1h']) ? hour.rain['1h'] : (typeof hour.rain === 'number' ? hour.rain : 0);
    let rainInches = (rainMm / 25.4);
    let rainDisplay = rainInches >= MIN_RAIN_DISPLAY_THRESHOLD ? rainInches.toFixed(2).replace(/^0+/, '') + '"' : '0"';
    return { percent, dt, index, isCurrentHour, rainDisplay };
  });
  
  // Check if there's any measurable rain to show that meets our threshold
  // parseFloat(h.rainDisplay) will be 0 if the rain was beneath the MIN_RAIN_DISPLAY_THRESHOLD
  const hasRain = rainHours.some(h => h.percent > 0 && parseFloat(h.rainDisplay) > 0);
  
  if (!hasRain) {
    const isAlreadyCollapsed = !container.style.height || container.style.height === '0vw';
    if (isAlreadyCollapsed) return; // Prevent unnecessary DOM updates
    
    // No rain, slide banner up and hide
    container.style.height = '0vw';
    // Update fragile elements immediately as animation starts
    updateFragileElementsPosition();
    setTimeout(() => { 
      if (container.style.height === '0vw') container.innerHTML = ''; 
    }, ALERT_ANIMATION_MS);
    return;
  }
  
  // Check if banner is already showing
  const isAlreadyShowing = container.style.height === `${RAIN_BANNER_HEIGHT_VW}vw`;
  
  // If already showing, just update cells without animation
  if (isAlreadyShowing) {
    container.innerHTML = '';
    const inner = document.createElement('div');
    inner.className = 'rain-forecast-inner';
    rainHours.forEach((hour, index) => {
      const cell = createRainCell(hour, index);
      inner.appendChild(cell);
    });
    container.appendChild(inner);
    return;
  }
  
  // Banner is hidden, animate it down
  // Clear existing cells and ensure starting hidden
  container.innerHTML = '';
  container.style.height = '0vw';
  
  // Set fragile elements to current position (before adding this banner height)
  // This ensures they start at the right position before animating
  const currentAlertsHeight = parseFloat(document.getElementById('alerts-container')?.style.height) || 0;
  const startPushValue = `${currentAlertsHeight}vw`;
  
  const inner = document.createElement('div');
  inner.className = 'rain-forecast-inner';
  // Build cells
  rainHours.forEach((hour, index) => {
    const cell = createRainCell(hour, index);
    inner.appendChild(cell);
  });
  container.appendChild(inner);
  
  // Set starting position for fragile elements
  const moon = document.getElementById('moon-phase-img');
  const descImg = document.getElementById('weather-desc-image');
  const windArrow = document.getElementById('wind-direction-arrow');
  const clockHands = document.getElementById('analog-clock');
  const baroGauge = document.getElementById('barometric-pressure-gauge');
  if (moon) moon.style.setProperty('--alert-push', startPushValue);
  if (descImg) descImg.style.setProperty('--alert-push', startPushValue);
  const descImgLeft = document.getElementById('weather-desc-image-left');
  if (descImgLeft) descImgLeft.style.setProperty('--alert-push', startPushValue);
  if (windArrow) windArrow.style.setProperty('--alert-push', startPushValue);
  if (clockHands) clockHands.style.setProperty('--alert-push', startPushValue);
  if (baroGauge) baroGauge.style.setProperty('--alert-push', startPushValue);
  
  // Use requestAnimationFrame to ensure browser has painted, then animate
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      container.style.height = `${RAIN_BANNER_HEIGHT_VW}vw`;
      // Update fragile elements to final position as animation starts
      updateFragileElementsPosition();
    });
  });
}

// Helper function to create a rain forecast cell
function createRainCell(hour, index) {
  const cell = document.createElement('div');
  cell.className = 'rain-forecast-cell';
  
  // Check if rainDisplay evaluates to 0 inches
  const hasMeasurableRain = parseFloat(hour.rainDisplay) > 0;
  
  // Calculate opacity directly from rain percentage
  // Opacity = percentage / 100
  let cellOpacity = 0;
  if (hasMeasurableRain && hour.percent > 0) {
    cellOpacity = hour.percent / 100;
    // Uncomment below to add a minimum floor for visibility:
    // cellOpacity = Math.max(hour.percent / 100, RAIN_BANNER_MIN_OPACITY);
  }
  
  // Format hour text
  let hourText = '';
  if (hour.isCurrentHour) {
    hourText = 'Now';
  } else {
    const date = new Date(hour.dt * 1000);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12 || 12;
    const minutesStr = minutes.toString().padStart(2, '0');
    hourText = `${hours}:${minutesStr}${ampm}`;
  }
  
  // Check if rain is 1 inch or more to change color
  const isHeavyRain = parseFloat(hour.rainDisplay) >= 1;
  const cellBgColor = isHeavyRain ? 'hsl(0, 90%, 35%)' : RAIN_BANNER_BLUE;

  cell.style.cssText = `
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background-color: ${cellBgColor};
      opacity: ${hasMeasurableRain ? cellOpacity : 0};
      visibility: ${hasMeasurableRain ? 'visible' : 'hidden'};
      color: white;
      text-align: center;
      line-height: 1.1;
      padding: 0.5vw;
      box-sizing: border-box;
      position: relative;
      overflow: hidden;
    `;
  
  // Only add text if there's measurable rain
  if (hasMeasurableRain) {
    const hourLine = document.createElement('div');
    hourLine.style.cssText = `
        font-family: 'light', sans-serif;
        font-weight: normal;
        font-size: ${RAIN_BANNER_FONT_SIZE_HOUR};
        color: white;
        position: relative;
        z-index: 2;
      `;
    hourLine.textContent = hourText;
    
    const percentLine = document.createElement('div');
    percentLine.style.cssText = `
        font-family: 'bold', sans-serif;
        font-weight: 900;
        font-size: ${RAIN_BANNER_FONT_SIZE_PERCENT};
        color: white;
        position: relative;
        z-index: 2;
      `;
    percentLine.textContent = `${hour.rainDisplay}`;

    // Create a darkening top shadow (starts at 65% opacity and fades down 2vw to 0)
    const topShadow = document.createElement('div');
    topShadow.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 2vw;
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), transparent);
        pointer-events: none;
        z-index: 1;
      `;
    
    cell.appendChild(topShadow);
    cell.appendChild(hourLine);
    cell.appendChild(percentLine);
    cell.title = `${hour.rainDisplay} of rain at ${hourText}`;
  }
  
  return cell;
}
