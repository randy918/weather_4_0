// =============================================================================
// clocks/world-clocks.js
// World clock columns and hands.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { MIN_RAIN_DISPLAY_THRESHOLD } from '../config/forecast-config.js';
import { TEST_HOURLY_RAIN } from '../config/hourly-config.js';
import { getUpcomingHourly } from '../weather/weather-data.js';
import { tempToColor } from '../ui/temp-colors.js';
import { CELESTIAL_DIALS_ENABLED, SOLAR_FLARE_DIAL_ENABLED, WORLD_CLOCKS_ENABLED, WORLD_CLOCKS_GAP_DESKTOP, WORLD_CLOCKS_GAP_MOBILE, WORLD_CLOCKS_MARGIN_BOTTOM_DESKTOP, WORLD_CLOCKS_MARGIN_BOTTOM_MOBILE, WORLD_CLOCKS_MARGIN_TOP_DESKTOP, WORLD_CLOCKS_MARGIN_TOP_MOBILE, WORLD_CLOCKS_MARGIN_TOP_NO_RAIN_DESKTOP, WORLD_CLOCKS_MARGIN_TOP_NO_RAIN_MOBILE, WORLD_CLOCKS_NO_RAIN_OFFSET_DESKTOP, WORLD_CLOCKS_NO_RAIN_OFFSET_MOBILE, WORLD_CLOCKS_WIDTH_DESKTOP, WORLD_CLOCKS_WIDTH_MOBILE, WORLD_CLOCK_HANDS_COLOR_MODE, WORLD_CLOCK_LABEL_ENABLED, WORLD_CLOCK_LABEL_GAP_DESKTOP, WORLD_CLOCK_LABEL_GAP_MOBILE, WORLD_CLOCK_LABEL_LAYOUT_DESKTOP, WORLD_CLOCK_LABEL_LAYOUT_MOBILE, WORLD_CLOCK_LABEL_LINE_GAP_DESKTOP, WORLD_CLOCK_LABEL_LINE_GAP_MOBILE, WORLD_CLOCK_LABEL_MARGIN_TOP_DESKTOP, WORLD_CLOCK_LABEL_MARGIN_TOP_MOBILE, WORLD_CLOCK_LABEL_SHOW_TIME, WORLD_CLOCK_LABEL_SPACES, WORLD_CLOCK_NAME_COLOR_DESKTOP, WORLD_CLOCK_NAME_COLOR_MOBILE, WORLD_CLOCK_NAME_FONT_FAMILY_DESKTOP, WORLD_CLOCK_NAME_FONT_FAMILY_MOBILE, WORLD_CLOCK_NAME_FONT_SIZE_DESKTOP, WORLD_CLOCK_NAME_FONT_SIZE_MOBILE, WORLD_CLOCK_NAME_LETTER_SPACING_DESKTOP, WORLD_CLOCK_NAME_LETTER_SPACING_MOBILE, WORLD_CLOCK_NAME_OPACITY_DESKTOP, WORLD_CLOCK_NAME_OPACITY_MOBILE, WORLD_CLOCK_SIZE_DESKTOP, WORLD_CLOCK_SIZE_MOBILE, WORLD_CLOCK_TIME_COLOR_DESKTOP, WORLD_CLOCK_TIME_COLOR_MOBILE, WORLD_CLOCK_TIME_FONT_FAMILY_DESKTOP, WORLD_CLOCK_TIME_FONT_FAMILY_MOBILE, WORLD_CLOCK_TIME_FONT_SIZE_DESKTOP, WORLD_CLOCK_TIME_FONT_SIZE_MOBILE, WORLD_CLOCK_TIME_LETTER_SPACING_DESKTOP, WORLD_CLOCK_TIME_LETTER_SPACING_MOBILE, WORLD_CLOCK_TIME_OPACITY_DESKTOP, WORLD_CLOCK_TIME_OPACITY_MOBILE, WORLD_CLOCK_TRACK_COLOR_DESKTOP, WORLD_CLOCK_TRACK_COLOR_MOBILE, WORLD_CLOCK_TRACK_WIDTH_DESKTOP, WORLD_CLOCK_TRACK_WIDTH_MOBILE, WORLD_CLOCK_USER_TIMEZONE_TRACK_COLOR_DESKTOP, WORLD_CLOCK_USER_TIMEZONE_TRACK_COLOR_MOBILE } from '../config/earth-world-clock-config.js';
import { applySunImageConfig } from '../celestial/apply-celestial-config.js';
import { handleTimeDialReset } from '../ui/simple-month.js';
import { WORLD_CLOCK_ZONES, celestialClockFormatters, getUserTimezoneZoneId, worldClockFormatters } from './world-clock-zones.js';
import { updateSolarFlareDial } from '../space-weather/solar-flare-dial.js';

// Track if hourly blue rain boxes are currently rendered in DOM
let hasHourlyRainBoxesState = false;

function checkHasHourlyRainBoxes() {
  // 1. Check DOM if hourly rain cells are present with visible text or opacity
  const rainCells = document.querySelectorAll('.hourly-rain-cell');
  if (rainCells && rainCells.length > 0) {
    for (const cell of rainCells) {
      if (cell.querySelector('.rain-text') || (parseFloat(cell.style.opacity) > 0)) {
        return true;
      }
    }
    return false;
  }
  // 2. Check tracked state if available
  if (typeof hasHourlyRainBoxesState === 'boolean') {
    return hasHourlyRainBoxesState;
  }
  // 3. Fallback to weather data if available
  if (typeof state.lastWeatherData !== 'undefined' && state.lastWeatherData && Array.isArray(state.lastWeatherData.hourly)) {
    return getUpcomingHourly(state.lastWeatherData).slice(0, 24).some((hour, index) => {
      let pop = typeof hour.pop === 'number' ? hour.pop : 0;
      let rainMm = (hour.rain && typeof hour.rain === 'object' && hour.rain['1h']) ? hour.rain['1h'] : (typeof hour.rain === 'number' ? hour.rain : 0);
      if (typeof TEST_HOURLY_RAIN !== 'undefined' && TEST_HOURLY_RAIN) {
        if (index > 4 && index < 15) {
          pop = Math.sin((index - 4) / 10 * Math.PI);
          rainMm = pop * 4.5;
        } else {
          pop = 0;
          rainMm = 0;
        }
      }
      return (rainMm / 25.4) >= (typeof MIN_RAIN_DISPLAY_THRESHOLD !== 'undefined' ? MIN_RAIN_DISPLAY_THRESHOLD : 0.05);
    });
  }
  return false;
}

export function applyWorldClocksConfig() {
  const isMobile = window.innerWidth <= 767;
  document.documentElement.style.setProperty('--world-clocks-width-desktop', WORLD_CLOCKS_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--world-clocks-width-mobile', WORLD_CLOCKS_WIDTH_MOBILE);
  document.documentElement.style.setProperty('--world-clocks-width', isMobile ? WORLD_CLOCKS_WIDTH_MOBILE : WORLD_CLOCKS_WIDTH_DESKTOP);

  document.documentElement.style.setProperty('--world-clocks-gap-desktop', WORLD_CLOCKS_GAP_DESKTOP);
  document.documentElement.style.setProperty('--world-clocks-gap-mobile', WORLD_CLOCKS_GAP_MOBILE);
  document.documentElement.style.setProperty('--world-clocks-gap', isMobile ? WORLD_CLOCKS_GAP_MOBILE : WORLD_CLOCKS_GAP_DESKTOP);

  const isAutoDesktop = !WORLD_CLOCK_SIZE_DESKTOP || WORLD_CLOCK_SIZE_DESKTOP === 'auto';
  const isAutoMobile = !WORLD_CLOCK_SIZE_MOBILE || WORLD_CLOCK_SIZE_MOBILE === 'auto';

  const dialSizeDesktop = isAutoDesktop 
    ? 'calc((var(--world-clocks-width-desktop, 90vw) - (4 * var(--world-clocks-gap-desktop, 2.9vw))) / 5)' 
    : WORLD_CLOCK_SIZE_DESKTOP;
  const dialSizeMobile = isAutoMobile 
    ? 'calc((var(--world-clocks-width-mobile, 90vw) - (4 * var(--world-clocks-gap-mobile, 1.875vw))) / 5)' 
    : WORLD_CLOCK_SIZE_MOBILE;
  const dialSizeActive = (isMobile ? isAutoMobile : isAutoDesktop)
    ? 'calc((var(--world-clocks-width) - (4 * var(--world-clocks-gap))) / 5)'
    : (isMobile ? WORLD_CLOCK_SIZE_MOBILE : WORLD_CLOCK_SIZE_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-size-desktop', dialSizeDesktop);
  document.documentElement.style.setProperty('--world-clock-size-mobile', dialSizeMobile);
  document.documentElement.style.setProperty('--world-clock-size', dialSizeActive);

  const hasRain = checkHasHourlyRainBoxes();
  const parseVw = (val) => (typeof val === 'number') ? `${val}vw` : String(val);

  const resolveMarginTop = (baseVal, noRainVal, offsetVal) => {
    if (hasRain) {
      return parseVw(baseVal);
    }
    const rawNoRain = (noRainVal && noRainVal !== 'auto') ? noRainVal : '-5.0vw';
    if (offsetVal && offsetVal !== '0vw' && offsetVal !== '0') {
      return `calc(${parseVw(rawNoRain)} + ${parseVw(offsetVal)})`;
    }
    return parseVw(rawNoRain);
  };

  const activeTopDesktop = resolveMarginTop(WORLD_CLOCKS_MARGIN_TOP_DESKTOP, WORLD_CLOCKS_MARGIN_TOP_NO_RAIN_DESKTOP, WORLD_CLOCKS_NO_RAIN_OFFSET_DESKTOP);
  const activeTopMobile = resolveMarginTop(WORLD_CLOCKS_MARGIN_TOP_MOBILE, WORLD_CLOCKS_MARGIN_TOP_NO_RAIN_MOBILE, WORLD_CLOCKS_NO_RAIN_OFFSET_MOBILE);

  document.documentElement.style.setProperty('--world-clocks-margin-top-desktop', activeTopDesktop);
  document.documentElement.style.setProperty('--world-clocks-margin-top-mobile', activeTopMobile);
  document.documentElement.style.setProperty('--world-clocks-margin-top', isMobile ? activeTopMobile : activeTopDesktop);
  document.documentElement.style.setProperty('--world-clocks-margin-top-rain-desktop', parseVw(WORLD_CLOCKS_MARGIN_TOP_DESKTOP));
  document.documentElement.style.setProperty('--world-clocks-margin-top-rain-mobile', parseVw(WORLD_CLOCKS_MARGIN_TOP_MOBILE));
  document.documentElement.style.setProperty('--world-clocks-margin-top-no-rain-desktop', parseVw(WORLD_CLOCKS_MARGIN_TOP_NO_RAIN_DESKTOP));
  document.documentElement.style.setProperty('--world-clocks-margin-top-no-rain-mobile', parseVw(WORLD_CLOCKS_MARGIN_TOP_NO_RAIN_MOBILE));

  document.documentElement.style.setProperty('--world-clocks-margin-bottom-desktop', WORLD_CLOCKS_MARGIN_BOTTOM_DESKTOP);
  document.documentElement.style.setProperty('--world-clocks-margin-bottom-mobile', WORLD_CLOCKS_MARGIN_BOTTOM_MOBILE);
  document.documentElement.style.setProperty('--world-clocks-margin-bottom', isMobile ? WORLD_CLOCKS_MARGIN_BOTTOM_MOBILE : WORLD_CLOCKS_MARGIN_BOTTOM_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-track-color-desktop', WORLD_CLOCK_TRACK_COLOR_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-track-color-mobile', WORLD_CLOCK_TRACK_COLOR_MOBILE);
  document.documentElement.style.setProperty('--world-clock-track-color', isMobile ? WORLD_CLOCK_TRACK_COLOR_MOBILE : WORLD_CLOCK_TRACK_COLOR_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-track-width-desktop', String(WORLD_CLOCK_TRACK_WIDTH_DESKTOP));
  document.documentElement.style.setProperty('--world-clock-track-width-mobile', String(WORLD_CLOCK_TRACK_WIDTH_MOBILE));
  document.documentElement.style.setProperty('--world-clock-track-width', String(isMobile ? WORLD_CLOCK_TRACK_WIDTH_MOBILE : WORLD_CLOCK_TRACK_WIDTH_DESKTOP));

  document.documentElement.style.setProperty('--world-clock-label-layout-desktop', WORLD_CLOCK_LABEL_LAYOUT_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-label-layout-mobile', WORLD_CLOCK_LABEL_LAYOUT_MOBILE);
  document.documentElement.style.setProperty('--world-clock-label-layout', isMobile ? WORLD_CLOCK_LABEL_LAYOUT_MOBILE : WORLD_CLOCK_LABEL_LAYOUT_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-label-gap-desktop', WORLD_CLOCK_LABEL_GAP_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-label-gap-mobile', WORLD_CLOCK_LABEL_GAP_MOBILE);
  document.documentElement.style.setProperty('--world-clock-label-gap', isMobile ? WORLD_CLOCK_LABEL_GAP_MOBILE : WORLD_CLOCK_LABEL_GAP_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-label-line-gap-desktop', WORLD_CLOCK_LABEL_LINE_GAP_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-label-line-gap-mobile', WORLD_CLOCK_LABEL_LINE_GAP_MOBILE);
  document.documentElement.style.setProperty('--world-clock-label-line-gap', isMobile ? WORLD_CLOCK_LABEL_LINE_GAP_MOBILE : WORLD_CLOCK_LABEL_LINE_GAP_DESKTOP);

  const isRowLayout = (isMobile ? WORLD_CLOCK_LABEL_LAYOUT_MOBILE : WORLD_CLOCK_LABEL_LAYOUT_DESKTOP) === 'row';
  document.documentElement.style.setProperty('--world-clock-spacer-display', isRowLayout ? 'inline-block' : 'none');

  document.documentElement.style.setProperty('--world-clock-label-margin-top-desktop', WORLD_CLOCK_LABEL_MARGIN_TOP_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-label-margin-top-mobile', WORLD_CLOCK_LABEL_MARGIN_TOP_MOBILE);
  document.documentElement.style.setProperty('--world-clock-label-margin-top', isMobile ? WORLD_CLOCK_LABEL_MARGIN_TOP_MOBILE : WORLD_CLOCK_LABEL_MARGIN_TOP_DESKTOP);

  // Line 1: Zone Name ("where")
  document.documentElement.style.setProperty('--world-clock-name-font-size-desktop', WORLD_CLOCK_NAME_FONT_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-name-font-size-mobile', WORLD_CLOCK_NAME_FONT_SIZE_MOBILE);
  document.documentElement.style.setProperty('--world-clock-name-font-size', isMobile ? WORLD_CLOCK_NAME_FONT_SIZE_MOBILE : WORLD_CLOCK_NAME_FONT_SIZE_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-name-font-family-desktop', WORLD_CLOCK_NAME_FONT_FAMILY_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-name-font-family-mobile', WORLD_CLOCK_NAME_FONT_FAMILY_MOBILE);
  document.documentElement.style.setProperty('--world-clock-name-font-family', isMobile ? WORLD_CLOCK_NAME_FONT_FAMILY_MOBILE : WORLD_CLOCK_NAME_FONT_FAMILY_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-name-color-desktop', WORLD_CLOCK_NAME_COLOR_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-name-color-mobile', WORLD_CLOCK_NAME_COLOR_MOBILE);
  document.documentElement.style.setProperty('--world-clock-name-color', isMobile ? WORLD_CLOCK_NAME_COLOR_MOBILE : WORLD_CLOCK_NAME_COLOR_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-name-opacity-desktop', String(WORLD_CLOCK_NAME_OPACITY_DESKTOP));
  document.documentElement.style.setProperty('--world-clock-name-opacity-mobile', String(WORLD_CLOCK_NAME_OPACITY_MOBILE));
  document.documentElement.style.setProperty('--world-clock-name-opacity', String(isMobile ? WORLD_CLOCK_NAME_OPACITY_MOBILE : WORLD_CLOCK_NAME_OPACITY_DESKTOP));

  document.documentElement.style.setProperty('--world-clock-name-letter-spacing-desktop', WORLD_CLOCK_NAME_LETTER_SPACING_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-name-letter-spacing-mobile', WORLD_CLOCK_NAME_LETTER_SPACING_MOBILE);
  document.documentElement.style.setProperty('--world-clock-name-letter-spacing', isMobile ? WORLD_CLOCK_NAME_LETTER_SPACING_MOBILE : WORLD_CLOCK_NAME_LETTER_SPACING_DESKTOP);

  // Line 2: Actual Time ("time")
  document.documentElement.style.setProperty('--world-clock-time-font-size-desktop', WORLD_CLOCK_TIME_FONT_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-time-font-size-mobile', WORLD_CLOCK_TIME_FONT_SIZE_MOBILE);
  document.documentElement.style.setProperty('--world-clock-time-font-size', isMobile ? WORLD_CLOCK_TIME_FONT_SIZE_MOBILE : WORLD_CLOCK_TIME_FONT_SIZE_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-time-font-family-desktop', WORLD_CLOCK_TIME_FONT_FAMILY_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-time-font-family-mobile', WORLD_CLOCK_TIME_FONT_FAMILY_MOBILE);
  document.documentElement.style.setProperty('--world-clock-time-font-family', isMobile ? WORLD_CLOCK_TIME_FONT_FAMILY_MOBILE : WORLD_CLOCK_TIME_FONT_FAMILY_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-time-color-desktop', WORLD_CLOCK_TIME_COLOR_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-time-color-mobile', WORLD_CLOCK_TIME_COLOR_MOBILE);
  document.documentElement.style.setProperty('--world-clock-time-color', isMobile ? WORLD_CLOCK_TIME_COLOR_MOBILE : WORLD_CLOCK_TIME_COLOR_DESKTOP);

  document.documentElement.style.setProperty('--world-clock-time-opacity-desktop', String(WORLD_CLOCK_TIME_OPACITY_DESKTOP));
  document.documentElement.style.setProperty('--world-clock-time-opacity-mobile', String(WORLD_CLOCK_TIME_OPACITY_MOBILE));
  document.documentElement.style.setProperty('--world-clock-time-opacity', String(isMobile ? WORLD_CLOCK_TIME_OPACITY_MOBILE : WORLD_CLOCK_TIME_OPACITY_DESKTOP));

  document.documentElement.style.setProperty('--world-clock-time-letter-spacing-desktop', WORLD_CLOCK_TIME_LETTER_SPACING_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-time-letter-spacing-mobile', WORLD_CLOCK_TIME_LETTER_SPACING_MOBILE);
  document.documentElement.style.setProperty('--world-clock-time-letter-spacing', isMobile ? WORLD_CLOCK_TIME_LETTER_SPACING_MOBILE : WORLD_CLOCK_TIME_LETTER_SPACING_DESKTOP);

  // Overall label fallbacks
  document.documentElement.style.setProperty('--world-clock-label-font-size', isMobile ? WORLD_CLOCK_NAME_FONT_SIZE_MOBILE : WORLD_CLOCK_NAME_FONT_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-label-font-family', isMobile ? WORLD_CLOCK_NAME_FONT_FAMILY_MOBILE : WORLD_CLOCK_NAME_FONT_FAMILY_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-label-color', isMobile ? WORLD_CLOCK_NAME_COLOR_MOBILE : WORLD_CLOCK_NAME_COLOR_DESKTOP);
  document.documentElement.style.setProperty('--world-clock-label-opacity', String(isMobile ? WORLD_CLOCK_NAME_OPACITY_MOBILE : WORLD_CLOCK_NAME_OPACITY_DESKTOP));
  document.documentElement.style.setProperty('--world-clock-label-letter-spacing', isMobile ? WORLD_CLOCK_NAME_LETTER_SPACING_MOBILE : WORLD_CLOCK_NAME_LETTER_SPACING_DESKTOP);

  // Keep celestial row duo width and base circle sizing locked to timezone dials above
  if (typeof applySunImageConfig === 'function') {
    applySunImageConfig();
  }
}


export function buildWorldClockColumn(zoneConfig) {
  const {
    id,
    colId,
    dialId,
    labelId,
    timeId,
    name,
    timeZone,
    showTime = WORLD_CLOCK_LABEL_SHOW_TIME,
    isCelestial = false
  } = zoneConfig;

  const col = document.createElement('div');
  col.className = isCelestial
    ? `world-clock-column celestial-clock-column celestial-clock-column-${id}`
    : `world-clock-column world-clock-column-${id}`;
  col.id = colId || (isCelestial ? `celestial-clock-${id}` : `world-clock-${id}`);

  // Dial container based on the clock dial (subtle outer track circle, but no 5-min countdown ring)
  const dial = document.createElement('div');
  dial.className = isCelestial ? 'world-clock-dial celestial-clock-dial' : 'world-clock-dial';
  dial.id = dialId || `world-clock-dial-${id}`;
  dial.setAttribute('data-timezone', timeZone);
  dial.setAttribute('title', `${name} Time`);
  // Cursor and click logic are handled dynamically: only the active timezone resets the app
  dial.addEventListener('click', (e) => {
    if (dial.classList.contains('is-user-timezone')) {
      handleTimeDialReset(e);
    }
  });

  dial.innerHTML = `
      <svg class="clock-timer-svg" viewBox="0 0 100 100">
        <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
      </svg>
      <div class="clock-face">
        <div class="clock-hour-hand"></div>
        <div class="clock-minute-hand"></div>
        <div class="clock-second-hand"></div>
        <div class="clock-center-dot"></div>
      </div>
    `;

  col.appendChild(dial);

  if (WORLD_CLOCK_LABEL_ENABLED) {
    const label = document.createElement('div');
    label.className = isCelestial ? 'world-clock-label celestial-clock-label' : 'world-clock-label';
    label.id = labelId || `world-clock-label-${id}`;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'world-clock-name';
    nameSpan.textContent = name;
    label.appendChild(nameSpan);

    if (showTime) {
      const spacerSpan = document.createElement('span');
      spacerSpan.className = 'world-clock-spacer';
      spacerSpan.innerHTML = '&nbsp;'.repeat(WORLD_CLOCK_LABEL_SPACES || 2);
      label.appendChild(spacerSpan);

      const timeSpan = document.createElement('span');
      timeSpan.className = 'world-clock-time';
      timeSpan.id = timeId || `world-clock-time-${id}`;
      timeSpan.textContent = '';
      label.appendChild(timeSpan);
    }

    col.appendChild(label);
  }

  return col;
}

export function createWorldClocksIfMissing() {
  if (!WORLD_CLOCKS_ENABLED) {
    const existing = document.getElementById('world-clocks-row-wrapper');
    if (existing) existing.remove();
    return;
  }
  const existingWrapper = document.getElementById('world-clocks-row-wrapper');
  if (existingWrapper) {
    // Hot-reload guard: ensure spacer and time spans exist inside existing labels
    if (WORLD_CLOCK_LABEL_SHOW_TIME) {
      const spacesHtml = '&nbsp;'.repeat(WORLD_CLOCK_LABEL_SPACES || 2);
      WORLD_CLOCK_ZONES.forEach(zone => {
        const label = document.getElementById(`world-clock-label-${zone.id}`);
        if (label) {
          label.innerHTML = `
              <span class="world-clock-name">${zone.name}</span><span class="world-clock-spacer">${spacesHtml}</span><span class="world-clock-time" id="world-clock-time-${zone.id}"></span>
            `;
        }
      });
    }
    updateWorldClockHands();
    return;
  }

  const wrapper = document.createElement('div');
  wrapper.id = 'world-clocks-row-wrapper';
  wrapper.className = 'world-clocks-row-wrapper';

  WORLD_CLOCK_ZONES.forEach(zone => {
    const col = buildWorldClockColumn({
      id: zone.id,
      name: zone.name,
      timeZone: zone.timeZone,
      showTime: WORLD_CLOCK_LABEL_SHOW_TIME,
      isCelestial: false
    });
    wrapper.appendChild(col);
  });

  // Placement: "the row is just above the two suns row"
  const sunsRow = document.getElementById('suns-row-wrapper') || document.querySelector('.sun-column.single-mode');
  if (sunsRow && sunsRow.parentNode) {
    sunsRow.parentNode.insertBefore(wrapper, sunsRow);
  } else {
    const earthContainer = document.getElementById('earth-image-container');
    const locSwitcher = document.getElementById('weather-location-switcher');
    const missingAssets = document.getElementById('weather-missing-assets');
    const lastUpdated = document.getElementById('weather-last-updated');
    const secondGauge = document.querySelector('.second-gauge-container');

    if (earthContainer && earthContainer.parentNode) {
      earthContainer.parentNode.insertBefore(wrapper, earthContainer);
    } else if (locSwitcher && locSwitcher.parentNode) {
      locSwitcher.parentNode.insertBefore(wrapper, locSwitcher);
    } else if (missingAssets && missingAssets.parentNode) {
      missingAssets.parentNode.insertBefore(wrapper, missingAssets);
    } else if (lastUpdated && lastUpdated.parentNode) {
      lastUpdated.parentNode.insertBefore(wrapper, lastUpdated);
    } else if (secondGauge && secondGauge.parentNode) {
      secondGauge.parentNode.insertBefore(wrapper, secondGauge.nextSibling);
    } else {
      const parent = document.querySelector('main') || document.body;
      parent.appendChild(wrapper);
    }
  }

  updateWorldClockHands();

  requestAnimationFrame(() => {
    wrapper.style.opacity = '1';
  });
}

export function updateWorldClockHands() {
  const wrapper = document.getElementById('world-clocks-row-wrapper');
  const hasCelestialRow = !!document.getElementById('suns-row-wrapper');
  if (!wrapper && !hasCelestialRow) return;

  const now = new Date();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const milliseconds = now.getMilliseconds();

  const minuteRotation = (minutes * 6) + (seconds * 0.1);
  const secondRotation = (seconds * 6) + (milliseconds * 0.006);

  let handsColor = null;
  let currentTempColor = null;
  if (window.lastWeatherData && window.lastWeatherData.current && typeof window.lastWeatherData.current.temp === 'number') {
    currentTempColor = tempToColor(window.lastWeatherData.current.temp);
  } else {
    currentTempColor = document.documentElement.style.getPropertyValue('--temp-color') || null;
  }

  if (WORLD_CLOCK_HANDS_COLOR_MODE === 'temp') {
    handsColor = currentTempColor;
  } else if (WORLD_CLOCK_HANDS_COLOR_MODE && WORLD_CLOCK_HANDS_COLOR_MODE !== 'white') {
    handsColor = WORLD_CLOCK_HANDS_COLOR_MODE;
  }

  // Update Dial Tracks: user's timezone gets current temperature color
  const userZoneId = getUserTimezoneZoneId();
  const isMobile = window.innerWidth <= 767;
  const userTrackSetting = isMobile ? WORLD_CLOCK_USER_TIMEZONE_TRACK_COLOR_MOBILE : WORLD_CLOCK_USER_TIMEZONE_TRACK_COLOR_DESKTOP;
  const resolvedUserTrackColor = (userTrackSetting === 'temp') ? (currentTempColor || 'rgba(255, 255, 255, 0.4)') : userTrackSetting;

  WORLD_CLOCK_ZONES.forEach(zone => {
    const dial = document.getElementById(`world-clock-dial-${zone.id}`);
    if (!dial) return;
    const trackCircle = dial.querySelector('.countdown-track');
    const isUserZone = (zone.id === userZoneId);

    if (isUserZone) {
      dial.classList.add('is-user-timezone');
      dial.style.cursor = 'pointer';
      dial.style.setProperty('--world-clock-track-color', resolvedUserTrackColor);
      if (trackCircle) trackCircle.style.stroke = resolvedUserTrackColor;
    } else {
      dial.classList.remove('is-user-timezone');
      dial.style.cursor = 'default';
      dial.style.removeProperty('--world-clock-track-color');
      if (trackCircle) trackCircle.style.stroke = '';
    }
  });

  worldClockFormatters.forEach(({ id, formatter, timeFormatter }) => {
    const dial = document.getElementById(`world-clock-dial-${id}`);
    if (!dial) return;

    const rawH = parseInt(formatter.format(now), 10);
    const hours = isNaN(rawH) ? 0 : rawH % 12;
    const hourRotation = (hours * 30) + (minutes * 0.5);

    dial.style.setProperty('--hour-rotation', `${hourRotation}deg`);
    dial.style.setProperty('--minute-rotation', `${minuteRotation}deg`);
    dial.style.setProperty('--second-rotation', `${secondRotation}deg`);

    if (handsColor) {
      dial.style.setProperty('--world-clock-hands-color', handsColor);
    }

    const hourHand = dial.querySelector('.clock-hour-hand');
    const minuteHand = dial.querySelector('.clock-minute-hand');
    const secondHand = dial.querySelector('.clock-second-hand');
    const centerDot = dial.querySelector('.clock-center-dot');

    if (hourHand) {
      if (!state.isClockSpinning) {
        hourHand.style.transform = `translateX(-50%) rotate(${hourRotation}deg)`;
      }
      if (handsColor) hourHand.style.backgroundColor = handsColor;
    }
    if (minuteHand) {
      if (!state.isClockSpinning) {
        minuteHand.style.transform = `translateX(-50%) rotate(${minuteRotation}deg)`;
      }
      if (handsColor) minuteHand.style.backgroundColor = handsColor;
    }
    if (secondHand) {
      secondHand.style.transform = `translateX(-50%) rotate(${secondRotation}deg)`;
    }
    if (centerDot && handsColor) {
      centerDot.style.backgroundColor = handsColor;
    }

    // Update dynamic time text under dial (e.g. Line 2 "6:51a")
    if (WORLD_CLOCK_LABEL_SHOW_TIME) {
      const timeSpan = document.getElementById(`world-clock-time-${id}`);
      if (timeSpan && timeFormatter) {
        const parts = timeFormatter.formatToParts(now);
        let h = '', m = '', dayPeriod = 'a';
        for (const p of parts) {
          if (p.type === 'hour') h = p.value;
          else if (p.type === 'minute') m = p.value;
          else if (p.type === 'dayPeriod') dayPeriod = p.value.toLowerCase();
        }
        const ampm = dayPeriod.startsWith('p') ? 'p' : 'a';
        const formattedTime = `${h}:${m}${ampm}`;
        if (timeSpan.textContent !== formattedTime) {
          timeSpan.textContent = formattedTime;
        }
      }
    }
  });

  // Update Flanking Celestial Row Dials (Pacific & UK duplicates)
  if (CELESTIAL_DIALS_ENABLED) {
    celestialClockFormatters.forEach(({ dialId, timeId, getTimeZone, matchZoneId }) => {
      const dial = document.getElementById(dialId);
      if (!dial) return;

      const tz = getTimeZone();
      const isUserZone = (matchZoneId === userZoneId);

      const trackCircle = dial.querySelector('.countdown-track');
      if (isUserZone) {
        dial.classList.add('is-user-timezone');
        dial.style.cursor = 'pointer';
        dial.style.setProperty('--world-clock-track-color', resolvedUserTrackColor);
        if (trackCircle) trackCircle.style.stroke = resolvedUserTrackColor;
      } else {
        dial.classList.remove('is-user-timezone');
        dial.style.cursor = 'default';
        dial.style.removeProperty('--world-clock-track-color');
        if (trackCircle) trackCircle.style.stroke = '';
      }

      let rawH = 0;
      try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hour12: false }).formatToParts(now);
        rawH = parseInt(parts.find(p => p.type === 'hour')?.value, 10);
      } catch (e) {
        rawH = now.getHours();
      }
      const hours = isNaN(rawH) ? 0 : rawH % 12;
      const hourRotation = (hours * 30) + (minutes * 0.5);

      dial.style.setProperty('--hour-rotation', `${hourRotation}deg`);
      dial.style.setProperty('--minute-rotation', `${minuteRotation}deg`);
      dial.style.setProperty('--second-rotation', `${secondRotation}deg`);

      if (handsColor) {
        dial.style.setProperty('--world-clock-hands-color', handsColor);
      }

      const hourHand = dial.querySelector('.clock-hour-hand');
      const minuteHand = dial.querySelector('.clock-minute-hand');
      const secondHand = dial.querySelector('.clock-second-hand');
      const centerDot = dial.querySelector('.clock-center-dot');

      if (hourHand) {
        if (!state.isClockSpinning) {
          hourHand.style.transform = `translateX(-50%) rotate(${hourRotation}deg)`;
        }
        if (handsColor) hourHand.style.backgroundColor = handsColor;
      }
      if (minuteHand) {
        if (!state.isClockSpinning) {
          minuteHand.style.transform = `translateX(-50%) rotate(${minuteRotation}deg)`;
        }
        if (handsColor) minuteHand.style.backgroundColor = handsColor;
      }
      if (secondHand) {
        secondHand.style.transform = `translateX(-50%) rotate(${secondRotation}deg)`;
      }
      if (centerDot && handsColor) {
        centerDot.style.backgroundColor = handsColor;
      }

      if (WORLD_CLOCK_LABEL_SHOW_TIME) {
        const timeSpan = document.getElementById(timeId);
        if (timeSpan) {
          try {
            const timeFormatter = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true });
            const parts = timeFormatter.formatToParts(now);
            let h = '', m = '', dayPeriod = 'a';
            for (const p of parts) {
              if (p.type === 'hour') h = p.value;
              else if (p.type === 'minute') m = p.value;
              else if (p.type === 'dayPeriod') dayPeriod = p.value.toLowerCase();
            }
            const ampm = dayPeriod.startsWith('p') ? 'p' : 'a';
            const formattedTime = `${h}:${m}${ampm}`;
            if (timeSpan.textContent !== formattedTime) {
              timeSpan.textContent = formattedTime;
            }
          } catch (e) {}
        }
      }
    });
    if (SOLAR_FLARE_DIAL_ENABLED && typeof updateSolarFlareDial === 'function') {
      updateSolarFlareDial();
    }
  }
}
