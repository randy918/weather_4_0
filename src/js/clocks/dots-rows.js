// =============================================================================
// clocks/dots-rows.js
// Dot rows under each dial (wind, humidity, dewpoint, sun, moon).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { formatSlash } from '../core/settings.js';
import { CLOCK_GRID_INNER_LABEL_FONT_FAMILY, CLOCK_GRID_INNER_LABEL_Y_OFFSET } from '../config/clock-grid-config.js';
import { tempToColor } from '../ui/temp-colors.js';
import { getPersistentTrendDirection } from '../gauges/gauges.js';
import { DEWPOINT_DOTS_COUNT, DEWPOINT_DOT_SIZE, DEWPOINT_LABEL_FONT_SIZE, DEWPOINT_LABEL_OFFSET_Y, DEWPOINT_MARGIN_BOTTOM, DEWPOINT_MARGIN_TOP, DEWPOINT_MAX_TEMP, DEWPOINT_MIN_TEMP, HUMIDITY_DOTS_COUNT, HUMIDITY_DOT_SIZE, HUMIDITY_LABEL_FONT_SIZE, HUMIDITY_LABEL_OFFSET_Y, HUMIDITY_MARGIN_BOTTOM, HUMIDITY_MARGIN_TOP, MOON_CURRENT_DOT_SCALE, MOON_DOTS_COUNT, MOON_DOT_GAP, MOON_DOT_SIZE, MOON_LABEL_FONT_SIZE, MOON_LABEL_OFFSET_Y, MOON_MARGIN_BOTTOM, MOON_MARGIN_TOP, SUN_CURRENT_DOT_SCALE, SUN_DOTS_COUNT, SUN_DOT_GAP, SUN_DOT_SIZE, SUN_LABEL_FONT_SIZE, SUN_LABEL_OFFSET_Y, SUN_MARGIN_BOTTOM, SUN_MARGIN_TOP, WIND_DOTS_COUNT, WIND_DOT_SIZE, WIND_LABEL_FONT_SIZE, WIND_LABEL_OFFSET_Y, WIND_MARGIN_BOTTOM, WIND_MARGIN_TOP, WIND_MAX_MPH } from '../config/sun-config.js';
import { parseHslString } from '../ui/color-utils.js';

// Create and update the wind dots row (pill + 60 dots)
function updateWindDotsRow(data) {
  const windSpeed = data?.current?.wind_speed || 0;
  const rawWindGust = data?.current?.wind_gust || windSpeed;
  const windGust = (rawWindGust - windSpeed >= 5) ? rawWindGust : windSpeed;
  const currentTemp = data?.current?.temp || null;
  
  console.log(`%c[WIND TEST] Raw API Speed: ${data?.current?.wind_speed} mph | Raw API Gust: ${data?.current?.wind_gust} mph`, 'background: #222; color: #00ffff; font-size: 16px; padding: 4px;');
  
  const wrapperId = 'wind-dots-wrapper';
  let wrapper = document.getElementById(wrapperId);
  
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.id = wrapperId;
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.justifyContent = 'center';
    wrapper.style.width = '100vw';
    wrapper.style.margin = `${WIND_MARGIN_TOP} 0 ${WIND_MARGIN_BOTTOM}`;
    wrapper.style.padding = '0';
    wrapper.style.boxSizing = 'border-box';
    wrapper.style.position = 'relative'; // For absolute positioning of label
    
    // The Dots Container (flush left and right, full width)
    const dotsContainer = document.createElement('div');
    dotsContainer.id = 'wind-dots-container';
    dotsContainer.style.display = 'flex';
    dotsContainer.style.justifyContent = 'space-between'; // Flush left and right
    dotsContainer.style.alignItems = 'center';
    dotsContainer.style.gap = '0'; // No gap, space-between handles spacing
    dotsContainer.style.flexWrap = 'nowrap';
    dotsContainer.style.width = '100%';
    
    // The Label positioned at transition between wind speed and gust
    const pill = document.createElement('div');
    pill.id = 'wind-dots-pill';
    pill.style.position = 'absolute';
    pill.style.top = `calc(100% + ${WIND_LABEL_OFFSET_Y})`;
    pill.style.fontSize = WIND_LABEL_FONT_SIZE; // EDITABLE: Font size for wind label
    pill.style.fontFamily = "'light', sans-serif"; // EDITABLE: Font family
    pill.style.fontWeight = 'normal'; // EDITABLE: Font weight
    pill.style.whiteSpace = 'nowrap';
    pill.style.textAlign = 'center';
    pill.style.pointerEvents = 'none';
    pill.style.zIndex = '5';
    // Position will be set dynamically based on speedCount
    
    for (let i = 0; i < WIND_DOTS_COUNT; i++) {
      const dot = document.createElement('div');
      dot.className = 'wind-speed-dot';
      dot.style.width = WIND_DOT_SIZE;
      dot.style.height = WIND_DOT_SIZE;
      dot.style.borderRadius = '50%';
      // Allow shrinking slightly if screen is too narrow to fit literal 1.2vw calculations
      dot.style.flexShrink = '1';
      dot.style.transition = 'background-color 0.3s ease';
      dotsContainer.appendChild(dot);
    }
    
    wrapper.appendChild(dotsContainer);
    wrapper.appendChild(pill);
    
    // Insert right below the clock grid container (or fallback to refresh spacer container)
    const clockGrid = document.getElementById('clock-grid-container');
    const refreshSpacer = document.getElementById('refresh-spacer-container');
    const targetAnchor = clockGrid || refreshSpacer;
    if (targetAnchor && targetAnchor.parentNode) {
      targetAnchor.parentNode.insertBefore(wrapper, targetAnchor.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(wrapper);
    }
  }
  
  // Determine persistent trend arrow for wind dots row
  let trendIconHtml = '';
  const windSpeedRounded = Math.round(windSpeed);
  const windTrend = getPersistentTrendDirection('weather_trend_wind', windSpeedRounded);
  let iconClass = '';
  if (windTrend === 'up') {
    iconClass = "fa-angle-up";
  } else if (windTrend === 'down') {
    iconClass = "fa-angle-down";
  }

  if (iconClass) {
    trendIconHtml = ` <i class="fa-solid ${iconClass}" style="opacity: 0.8; font-size: 0.8em; vertical-align: middle;"></i>`;
  }
  
  // Update Pill Text
  const pill = document.getElementById('wind-dots-pill');
  if (pill) {
    pill.innerHTML = `<span style="font-family: 'bold', sans-serif; font-size: inherit; color: inherit;">${Math.round(windSpeed)}</span>&nbsp;mph${trendIconHtml}`;
  }
  
  // Determine colors to create an overlapping "tail" effect
  const activeColor = 'hsl(195, 100%, 70%)';         // Solid light blue for base wind speed
  const gustColor = 'hsla(195, 100%, 50%, 0.6)';     // Translucent light blue for gusts
  const inactiveColor = 'hsla(195, 100%, 50%, 0.15)'; // Very faint light blue for inactive dots
  
  // Apply the active color to the label
  if (pill) {
    pill.style.color = activeColor;
  }
  
  // Update Dots with gust visualization
  const dotsContainer = document.getElementById('wind-dots-container');
  if (dotsContainer) {
    const dots = dotsContainer.children;
    // Calculate proportion based on WIND_MAX_MPH scale and actual dots available
    const speedCount = Math.round((Math.min(windSpeed, WIND_MAX_MPH) / WIND_MAX_MPH) * dots.length);
    const gustCount = Math.round((Math.min(windGust, WIND_MAX_MPH) / WIND_MAX_MPH) * dots.length);
    
    // Log gust information
    if (windGust > windSpeed) {
      console.log(`Wind: ${Math.round(windSpeed)} mph, Gusts: ${Math.round(windGust)} mph (${Math.round(windGust - windSpeed)} mph additional) - ${speedCount} to ${gustCount} of ${dots.length} dots`);
    } else {
      console.log(`Wind: ${Math.round(windSpeed)} mph, No gusts detected - ${speedCount} of ${dots.length} dots`);
    }
    
    for (let i = 0; i < dots.length; i++) {
      if (i < speedCount) {
        // Base wind speed: solid light blue
        dots[i].style.backgroundColor = activeColor;
      } else if (i < gustCount) {
        // Gust range: translucent light blue (looks like a fading tail)
        dots[i].style.backgroundColor = gustColor;
      } else {
        // Inactive: very faint light blue
        dots[i].style.backgroundColor = inactiveColor;
      }
    }
    
    // Position mph label and wind direction arrow at the transition between speed and gust
    const pill = document.getElementById('wind-dots-pill');
    const windArrow = document.getElementById('wind-direction-arrow');
    
    if (dots.length > 0) {
      const dotIndex = Math.max(0, Math.min(speedCount > 0 ? speedCount - 1 : 0, dots.length - 1));
      const transitionDot = dots[dotIndex]; // Last solid-colored dot (or first if 0 mph)
      if (transitionDot) {
        const dotRect = transitionDot.getBoundingClientRect();
        const containerRect = wrapper.getBoundingClientRect();
        const dotCenter = dotRect.left + dotRect.width / 2;
        const leftPos = ((dotCenter - containerRect.left) / window.innerWidth * 100);
        
        // Position mph label
        if (pill) {
          // Prevent the label from going off-screen at very low (or very high) wind speeds
          const pillWidthVw = (pill.getBoundingClientRect().width / window.innerWidth) * 100;
          const safeLeftPos = Math.max((pillWidthVw / 2) + 2, Math.min(100 - (pillWidthVw / 2) - 2, leftPos));
          
          pill.style.left = `${safeLeftPos}vw`;
          pill.style.transform = 'translateX(-50%)';
        }
        
        // Position wind arrow
        if (windArrow) {
          const leftPosAbsolute = dotCenter; // Absolute position from viewport left
          const topPos = containerRect.bottom + (window.innerHeight * 0.01); // 1vw below dots
          windArrow.style.position = 'fixed';
          windArrow.style.left = `${leftPosAbsolute}px`;
          windArrow.style.top = `${topPos}px`;
          windArrow.style.transform = 'translate(-50%, 0)'; // Center horizontally on the dot
        }
      }
    }
  }
}

// Create and update the humidity dots row (pill + 100 dots for RH %)
function updateHumidityDotsRow(data) {
  const humidity = data?.current?.humidity || 0;
  const currentTemp = (data?.current?.temp !== undefined) ? data.current.temp : null;
  const tempColor = currentTemp !== null ? tempToColor(currentTemp) : null;
  
  const wrapperId = 'humidity-dots-wrapper';
  let wrapper = document.getElementById(wrapperId);
  
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.id = wrapperId;
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.justifyContent = 'center';
    wrapper.style.width = '100vw';
    wrapper.style.margin = `${HUMIDITY_MARGIN_TOP} 0 ${HUMIDITY_MARGIN_BOTTOM}`;
    wrapper.style.padding = '0';
    wrapper.style.boxSizing = 'border-box';
    wrapper.style.position = 'relative'; // For absolute positioning of label
    
    // The Dots Container (flush left and right, full width representing 0-100%)
    const dotsContainer = document.createElement('div');
    dotsContainer.id = 'humidity-dots-container';
    dotsContainer.style.display = 'flex';
    dotsContainer.style.justifyContent = 'space-between'; // Flush left and right
    dotsContainer.style.alignItems = 'center';
    dotsContainer.style.gap = '0'; // No gap, space-between handles spacing
    dotsContainer.style.flexWrap = 'nowrap';
    dotsContainer.style.width = '100%';
    
    // The Label positioned at current humidity %
    const pill = document.createElement('div');
    pill.id = 'humidity-dots-pill';
    pill.style.position = 'absolute';
    pill.style.top = `calc(100% + ${HUMIDITY_LABEL_OFFSET_Y})`;
    pill.style.fontSize = HUMIDITY_LABEL_FONT_SIZE; // EDITABLE: Font size for humidity label
    pill.style.fontFamily = "'light', sans-serif"; // EDITABLE: Font family
    pill.style.fontWeight = 'normal'; // EDITABLE: Font weight
    pill.style.whiteSpace = 'nowrap';
    pill.style.textAlign = 'center';
    pill.style.pointerEvents = 'none';
    pill.style.zIndex = '5';
    // Position will be set dynamically based on humidity percentage
    
    for (let i = 0; i < HUMIDITY_DOTS_COUNT; i++) {
      const dot = document.createElement('div');
      dot.className = 'humidity-dot';
      dot.style.width = HUMIDITY_DOT_SIZE;
      dot.style.height = HUMIDITY_DOT_SIZE;
      dot.style.borderRadius = '50%';
      dot.style.flexShrink = '1';
      dot.style.transition = 'background-color 0.3s ease';
      dotsContainer.appendChild(dot);
    }
    
    wrapper.appendChild(dotsContainer);
    wrapper.appendChild(pill);
    
    // Insert right below the wind dots wrapper
    const windWrapper = document.getElementById('wind-dots-wrapper');
    if (windWrapper && windWrapper.parentNode) {
      windWrapper.parentNode.insertBefore(wrapper, windWrapper.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(wrapper);
    }
  }
  
  // Determine persistent trend arrow for humidity dots row
  let trendIconHtml = '';
  const humidityRounded = Math.round(humidity);
  const humidityTrend = getPersistentTrendDirection('weather_trend_humidity', humidityRounded);
  let iconClass = '';
  if (humidityTrend === 'up') {
    iconClass = "fa-angle-up";
  } else if (humidityTrend === 'down') {
    iconClass = "fa-angle-down";
  }

  if (iconClass) {
    trendIconHtml = ` <i class="fa-solid ${iconClass}" style="opacity: 0.8; font-size: 0.8em; vertical-align: middle;"></i>`;
  }
  
  // Update Pill Text
  const pill = document.getElementById('humidity-dots-pill');
  if (pill) {
    pill.innerHTML = `<span style="font-family: 'bold', sans-serif; font-size: inherit; color: inherit;">${Math.round(humidity)}</span>% RH${trendIconHtml}`;
  }
  
  // Determine colors based on humidity % mapped to TEMP_COLORS
  let activeColor = tempToColor(humidity) || 'hsl(120, 80%, 40%)';
  let inactiveColor = 'hsla(120, 80%, 40%, 0.15)';
  
  const parsed = parseHslString(activeColor);
  if (parsed) {
    inactiveColor = `hsla(${parsed[0]}, ${parsed[1]}%, ${parsed[2]}%, 0.15)`;
  }
  
  // Apply the active color to the label
  if (pill) {
    pill.style.color = activeColor;
  }
  
  // Update Dots
  const dotsContainer = document.getElementById('humidity-dots-container');
  if (dotsContainer) {
    const dots = dotsContainer.children;
    // Calculate proportion: if 41% humidity and 60 dots, light up 41% of 60 = ~25 dots
    const activeCount = Math.round((humidity / 100) * dots.length);
    
    console.log(`Humidity: ${Math.round(humidity)}% (${activeCount} of ${dots.length} dots lit)`);
    
    for (let i = 0; i < dots.length; i++) {
      const isActive = i < activeCount;
      dots[i].style.backgroundColor = isActive ? activeColor : inactiveColor;
    }
    
    // Position humidity label at the current humidity percentage
    const pill = document.getElementById('humidity-dots-pill');
    
    if (activeCount > 0 && activeCount <= dots.length) {
      const currentDot = dots[activeCount - 1]; // Last active dot (at current humidity %)
      if (currentDot) {
        const dotRect = currentDot.getBoundingClientRect();
        const containerRect = wrapper.getBoundingClientRect();
        const dotCenter = dotRect.left + dotRect.width / 2;
        const leftPos = ((dotCenter - containerRect.left) / window.innerWidth * 100);
        
        // Position humidity label
        if (pill) {
          // Prevent the label from going off-screen at very low (or very high) values
          const pillWidthVw = (pill.getBoundingClientRect().width / window.innerWidth) * 100;
          const safeLeftPos = Math.max((pillWidthVw / 2) + 2, Math.min(100 - (pillWidthVw / 2) - 2, leftPos));
          
          pill.style.left = `${safeLeftPos}vw`;
          pill.style.transform = 'translateX(-50%)';
        }
      }
    }
  }

  // Update the humidity progress and text in grid cell #4 (0 to 100% scale)
  const gridHumidityProgressEl = document.querySelector('.clockGridItem-3 .countdown-progress');
  const gridHumidityTextEl = document.querySelector('.clockGridItem-3 .grid-humidity-text');
  const radius = 46;
  const circumference = 2 * Math.PI * radius; // ~289.0265
  const finalColor = tempColor || activeColor;
  
  if (gridHumidityProgressEl) {
    const percent = Math.max(0, Math.min(1, humidity / 100));
    const dashOffset = circumference * (1 - percent);
    gridHumidityProgressEl.style.strokeDashoffset = dashOffset;
    if (finalColor) {
      gridHumidityProgressEl.style.stroke = finalColor;
    }
  }
  
  if (gridHumidityTextEl) {
    gridHumidityTextEl.innerHTML = `${Math.round(humidity)}%<br><span style="display: inline-block; transform: translateY(${CLOCK_GRID_INNER_LABEL_Y_OFFSET}); font-size: var(--clock-inner-label-size); opacity: 1; font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">RH</span>`;
    if (finalColor) {
      gridHumidityTextEl.style.color = finalColor;
    }
  }
}

// Create and update the dewpoint dots row (61 dots representing 20° to 80°)
function updateDewpointDotsRow(data) {
  const dewpoint = data?.current?.dew_point || null;
  
  const wrapperId = 'dewpoint-dots-wrapper';
  let wrapper = document.getElementById(wrapperId);
  
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.id = wrapperId;
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.justifyContent = 'center';
    wrapper.style.width = '100vw';
    wrapper.style.margin = `${DEWPOINT_MARGIN_TOP} 0 ${DEWPOINT_MARGIN_BOTTOM}`; // EDITABLE: Top/bottom margins
    wrapper.style.padding = '0';
    wrapper.style.boxSizing = 'border-box';
    wrapper.style.position = 'relative'; // For absolute positioning of label
    
    // The Dots Container (flush left and right, full width)
    const dotsContainer = document.createElement('div');
    dotsContainer.id = 'dewpoint-dots-container';
    dotsContainer.style.display = 'flex';
    dotsContainer.style.justifyContent = 'space-between'; // Flush left and right
    dotsContainer.style.alignItems = 'center';
    dotsContainer.style.gap = '0'; // No gap, space-between handles spacing
    dotsContainer.style.flexWrap = 'nowrap';
    dotsContainer.style.width = '100%';
    
    // The Label positioned at current dewpoint
    const pill = document.createElement('div');
    pill.id = 'dewpoint-dots-pill';
    pill.style.position = 'absolute';
    pill.style.top = `calc(100% + ${DEWPOINT_LABEL_OFFSET_Y})`;
    pill.style.fontSize = DEWPOINT_LABEL_FONT_SIZE; // EDITABLE: Font size for dewpoint label
    pill.style.fontFamily = "'light', sans-serif"; // EDITABLE: Font family
    pill.style.fontWeight = 'normal'; // EDITABLE: Font weight
    pill.style.whiteSpace = 'nowrap';
    pill.style.textAlign = 'center';
    pill.style.pointerEvents = 'none';
    pill.style.zIndex = '5';
    // Position will be set dynamically based on dewpoint temperature
    
    for (let i = 0; i < DEWPOINT_DOTS_COUNT; i++) {
      const dot = document.createElement('div');
      dot.className = 'dewpoint-dot';
      dot.style.width = DEWPOINT_DOT_SIZE;
      dot.style.height = DEWPOINT_DOT_SIZE;
      dot.style.borderRadius = '50%';
      dot.style.flexShrink = '1';
      dot.style.transition = 'background-color 0.3s ease';
      dotsContainer.appendChild(dot);
    }
    
    wrapper.appendChild(dotsContainer);
    wrapper.appendChild(pill);
    
    // Insert right below the humidity dots wrapper
    const humidityWrapper = document.getElementById('humidity-dots-wrapper');
    if (humidityWrapper && humidityWrapper.parentNode) {
      humidityWrapper.parentNode.insertBefore(wrapper, humidityWrapper.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(wrapper);
    }
  }
  
  // Determine color based on the dewpoint temperature
  let dewpointColor = 'hsl(120, 80%, 40%)'; // Default green if no dewpoint available
  let inactiveColor = 'hsla(120, 80%, 40%, 0.15)';
  
  if (typeof dewpoint === 'number') {
    const activeColor = tempToColor(dewpoint);
    if (activeColor) {
      dewpointColor = activeColor;
      // Parse the color to create inactive version
      const parsed = parseHslString(activeColor);
      if (parsed) {
        const [h, s, l] = parsed;
        inactiveColor = `hsla(${h}, ${s}%, ${l}%, 0.15)`;
      }
    }
  }
  
  // Determine persistent trend arrow for dewpoint dots row
  let trendIconHtml = '';
  if (dewpoint !== null) {
    const dewF = Math.round(dewpoint);
    const dewTrend = getPersistentTrendDirection('weather_trend_dewpoint', dewF);
    let iconClass = '';
    if (dewTrend === 'up') {
      iconClass = "fa-angle-up";
    } else if (dewTrend === 'down') {
      iconClass = "fa-angle-down";
    }

    if (iconClass) {
      trendIconHtml = ` <i class="fa-solid ${iconClass}" style="opacity: 0.8; font-size: 0.8em; vertical-align: middle;"></i>`;
    }
  }
  
  // Update Pill Text
  const pill = document.getElementById('dewpoint-dots-pill');
  if (pill && dewpoint !== null) {
    const dewpointF = Math.round(dewpoint);
    if (state.displayUnit === 'BOTH') {
      const dewpointC = Math.round((dewpointF - 32) * 5 / 9);
      pill.innerHTML = `<span class="fc-mode-text" style="font-family: 'bold', sans-serif; font-size: inherit; color: inherit;">${dewpointF}${formatSlash()}${dewpointC}°</span> Td${trendIconHtml}`;
    } else {
      const dewpointDisplay = state.displayUnit === 'C' ? Math.round((dewpointF - 32) * 5 / 9) : dewpointF;
      pill.innerHTML = `<span class="fc-mode-text" style="font-family: 'bold', sans-serif; font-size: inherit; color: inherit;">${dewpointDisplay}°</span> Td${trendIconHtml}`;
    }
    pill.style.color = dewpointColor;
  } else if (pill) {
    pill.innerHTML = `<span class="fc-mode-text" style="font-family: 'bold', sans-serif; font-size: inherit; color: inherit;">--</span> Td`;
    pill.style.color = dewpointColor;
  }
  
  // Update Dots
  const dotsContainer = document.getElementById('dewpoint-dots-container');
  if (dotsContainer && dewpoint !== null) {
    const dots = dotsContainer.children;
    
    // Calculate which dot index corresponds to the current dewpoint
    // Dots represent temperatures from DEWPOINT_MIN_TEMP to DEWPOINT_MAX_TEMP
    const tempRange = DEWPOINT_MAX_TEMP - DEWPOINT_MIN_TEMP;
    const dewpointF = dewpoint;
    
    // Clamp dewpoint to our range
    const clampedDewpoint = Math.max(DEWPOINT_MIN_TEMP, Math.min(DEWPOINT_MAX_TEMP, dewpointF));
    
    // Calculate the dot index (0-based)
    const dewpointPosition = (clampedDewpoint - DEWPOINT_MIN_TEMP) / tempRange;
    const activeDotIndex = Math.round(dewpointPosition * (dots.length - 1));
    
    console.log(`Dewpoint: ${Math.round(dewpointF)}°F (dot ${activeDotIndex} of ${dots.length})`);
    
    for (let i = 0; i < dots.length; i++) {
      // Light up dots from the start up to the current dewpoint
      const isActive = i <= activeDotIndex;
      dots[i].style.backgroundColor = isActive ? dewpointColor : inactiveColor;
    }
    
    // Position dewpoint label at the current dewpoint
    if (activeDotIndex >= 0 && activeDotIndex < dots.length) {
      const currentDot = dots[activeDotIndex];
      if (currentDot) {
        const dotRect = currentDot.getBoundingClientRect();
        const containerRect = wrapper.getBoundingClientRect();
        const dotCenter = dotRect.left + dotRect.width / 2;
        const leftPos = ((dotCenter - containerRect.left) / window.innerWidth * 100);
        
        // Position dewpoint label
        if (pill) {
          // Prevent the label from going off-screen at very low (or very high) values
          const pillWidthVw = (pill.getBoundingClientRect().width / window.innerWidth) * 100;
          const safeLeftPos = Math.max((pillWidthVw / 2) + 2, Math.min(100 - (pillWidthVw / 2) - 2, leftPos));
          
          pill.style.left = `${safeLeftPos}vw`;
          pill.style.transform = 'translateX(-50%)';
        }
      }
    }
  } else if (dotsContainer) {
    // No dewpoint data available, show all dots as inactive
    const dots = dotsContainer.children;
    for (let i = 0; i < dots.length; i++) {
      dots[i].style.backgroundColor = inactiveColor;
    }
  }
}

// Create and update the sun position dots row (72 dots representing 24 hours)
function updateSunDotsRow(data) {
  const wrapperId = 'sun-dots-wrapper';
  let wrapper = document.getElementById(wrapperId);
  
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.id = wrapperId;
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.justifyContent = 'center';
    wrapper.style.width = '100vw';
    wrapper.style.margin = `${SUN_MARGIN_TOP} 0 ${SUN_MARGIN_BOTTOM}`;
    wrapper.style.padding = '0';
    wrapper.style.boxSizing = 'border-box';
    
    // The Dots Container (no pill for this row)
    const dotsContainer = document.createElement('div');
    dotsContainer.id = 'sun-dots-container';
    dotsContainer.style.display = 'flex';
    dotsContainer.style.justifyContent = 'center';
    dotsContainer.style.alignItems = 'center';
    dotsContainer.style.gap = SUN_DOT_GAP;
    dotsContainer.style.flexWrap = 'nowrap';
    
    for (let i = 0; i < SUN_DOTS_COUNT; i++) {
      const dot = document.createElement('div');
      dot.className = 'sun-position-dot';
      dot.style.width = SUN_DOT_SIZE;
      dot.style.height = SUN_DOT_SIZE;
      dot.style.borderRadius = '50%';
      dot.style.flexShrink = '1';
      dot.style.transition = 'all 0.5s ease';
      dotsContainer.appendChild(dot);
    }
    
    wrapper.appendChild(dotsContainer);
    
    // Insert right below the dewpoint dots wrapper
    const dewpointWrapper = document.getElementById('dewpoint-dots-wrapper');
    if (dewpointWrapper && dewpointWrapper.parentNode) {
      dewpointWrapper.parentNode.insertBefore(wrapper, dewpointWrapper.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(wrapper);
    }
  }
  
  // Get sunrise/sunset times (Unix timestamps)
  const today = data?.daily?.[0];
  const sunrise = today?.sunrise;
  const sunset = today?.sunset;
  
  if (typeof sunrise !== 'number' || typeof sunset !== 'number') {
    console.log('Sun position: sunrise/sunset data unavailable');
    return;
  }
  
  // Calculate current time position
  const now = Date.now() / 1000; // Current time in Unix seconds
  
  // Get midnight of current day in local time
  const nowDate = new Date();
  const midnightToday = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime() / 1000;
  const midnightTomorrow = midnightToday + 86400; // 24 hours later
  
  // Calculate which dot represents the current time (0-71)
  const secondsSinceMidnight = now - midnightToday;
  const currentDotIndex = Math.floor((secondsSinceMidnight / 86400) * SUN_DOTS_COUNT);
  
  // Define colors (gold yellow for day, dim for night)
  const dayColor = 'hsl(45, 100%, 50%)';     // Gold yellow (from 70s range)
  const nightColor = 'hsla(45, 100%, 50%, 0.15)'; // Dim version
  
  console.log(`Sun position: sunrise=${new Date(sunrise*1000).toLocaleTimeString()}, sunset=${new Date(sunset*1000).toLocaleTimeString()}, current dot=${currentDotIndex}`);
  
  // Calculate dot indices for sunrise and sunset
  const sunriseDotIndex = Math.floor(((sunrise - midnightToday) / 86400) * SUN_DOTS_COUNT);
  const sunsetDotIndex = Math.floor(((sunset - midnightToday) / 86400) * SUN_DOTS_COUNT);
  
  // Update Dots
  const dotsContainer = document.getElementById('sun-dots-container');
  if (dotsContainer) {
    const dots = dotsContainer.children;
    
    for (let i = 0; i < dots.length; i++) {
      // Calculate the time this dot represents (in Unix seconds)
      const dotTime = midnightToday + (i / SUN_DOTS_COUNT) * 86400;
      
      // Determine if this dot is during daytime (between sunrise and sunset)
      const isDaytime = dotTime >= sunrise && dotTime < sunset;
      
      // Apply color based on day/night
      dots[i].style.backgroundColor = isDaytime ? dayColor : nightColor;
      
      // Make the current dot 250% bigger
      if (i === currentDotIndex) {
        dots[i].style.width = `calc(${SUN_DOT_SIZE} * ${SUN_CURRENT_DOT_SCALE})`;
        dots[i].style.height = `calc(${SUN_DOT_SIZE} * ${SUN_CURRENT_DOT_SCALE})`;
        dots[i].style.zIndex = '10'; // Ensure it's on top
      } else {
        dots[i].style.width = SUN_DOT_SIZE;
        dots[i].style.height = SUN_DOT_SIZE;
        dots[i].style.zIndex = '1';
      }
    }
    
    // Add or update time labels for sunrise and sunset
    let sunriseLabel = document.getElementById('sunrise-time-label');
    let sunsetLabel = document.getElementById('sunset-time-label');
    
    if (!sunriseLabel) {
      sunriseLabel = document.createElement('div');
      sunriseLabel.id = 'sunrise-time-label';
      sunriseLabel.style.position = 'absolute';
      sunriseLabel.style.fontSize = SUN_LABEL_FONT_SIZE;
      sunriseLabel.style.fontFamily = "'bold', sans-serif";
      sunriseLabel.style.fontWeight = '300'; // EDITABLE: Light font weight for am/pm
      sunriseLabel.style.color = dayColor;
      sunriseLabel.style.textShadow = '0 0.2vw 0.4vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Shadow
      sunriseLabel.style.pointerEvents = 'none';
      sunriseLabel.style.whiteSpace = 'nowrap';
      sunriseLabel.style.zIndex = '5';
      wrapper.style.position = 'relative'; // Ensure wrapper is positioning context
      wrapper.appendChild(sunriseLabel);
    }
    
    if (!sunsetLabel) {
      sunsetLabel = document.createElement('div');
      sunsetLabel.id = 'sunset-time-label';
      sunsetLabel.style.position = 'absolute';
      sunsetLabel.style.fontSize = SUN_LABEL_FONT_SIZE;
      sunsetLabel.style.fontFamily = "'bold', sans-serif";
      sunsetLabel.style.fontWeight = '300'; // EDITABLE: Light font weight for am/pm
      sunsetLabel.style.color = dayColor;
      sunsetLabel.style.textShadow = '0 0.2vw 0.4vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Shadow
      sunsetLabel.style.pointerEvents = 'none';
      sunsetLabel.style.whiteSpace = 'nowrap';
      sunsetLabel.style.zIndex = '5';
      wrapper.appendChild(sunsetLabel);
    }
    
    // Format and position sunrise label
    if (sunrise === 0) {
      if (sunriseLabel) sunriseLabel.style.display = 'none';
    } else {
      sunriseLabel.style.display = 'block';
      const sunriseTime = new Date(sunrise * 1000);
      let sunriseFormatted = sunriseTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
      // Wrap am/pm in lighter span
      sunriseFormatted = sunriseFormatted.replace(/(am|pm)$/, '<span style="font-family: light !important; opacity: 0.8 !important; color: inherit !important; font-size: inherit !important;">$1</span>');
      sunriseLabel.innerHTML = sunriseFormatted;
      
      console.log(`Creating sunrise label: ${sunriseFormatted} at dot index ${sunriseDotIndex}`);
      
      // Position sunrise label CENTERED UNDER the first bright dot (transition dot)
      const safeDotIndex = Math.max(0, Math.min(SUN_DOTS_COUNT - 1, sunriseDotIndex));
      const firstBrightDot = dots[safeDotIndex];
      if (firstBrightDot) {
        const dotRect = firstBrightDot.getBoundingClientRect();
        const containerRect = wrapper.getBoundingClientRect();
        const dotCenter = dotRect.left + dotRect.width / 2;
        const leftPos = ((dotCenter - containerRect.left) / window.innerWidth * 100);
        // Prevent label from bleeding off-screen
        const labelWidthVw = (sunriseLabel.getBoundingClientRect().width / window.innerWidth) * 100;
        const safeLeftPos = Math.max((labelWidthVw / 2) + 2, Math.min(100 - (labelWidthVw / 2) - 2, leftPos));
        
        sunriseLabel.style.left = `${safeLeftPos}vw`;
        sunriseLabel.style.right = 'auto';
        sunriseLabel.style.top = `calc(100% + ${SUN_LABEL_OFFSET_Y})`;
        sunriseLabel.style.transform = 'translateX(-50%)';
        console.log(`Sunrise label positioned centered under dot at left: ${leftPos}vw`);
      }
    }
    
    // Format and position sunset label
    if (sunset === 0) {
      if (sunsetLabel) sunsetLabel.style.display = 'none';
    } else {
      sunsetLabel.style.display = 'block';
      const sunsetTime = new Date(sunset * 1000);
      let sunsetFormatted = sunsetTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
      // Wrap am/pm in lighter span
      sunsetFormatted = sunsetFormatted.replace(/(am|pm)$/, '<span style="font-family: light !important; opacity: 0.8 !important; color: inherit !important; font-size: inherit !important;">$1</span>');
      sunsetLabel.innerHTML = sunsetFormatted;
      
      console.log(`Creating sunset label: ${sunsetFormatted} at dot index ${sunsetDotIndex}`);
      
      // Position sunset label CENTERED UNDER the last bright dot (transition dot)
      const safeDotIndex = Math.max(0, Math.min(SUN_DOTS_COUNT - 1, sunsetDotIndex));
      const lastBrightDot = dots[safeDotIndex];
      if (lastBrightDot) {
        const dotRect = lastBrightDot.getBoundingClientRect();
        const containerRect = wrapper.getBoundingClientRect();
        const dotCenter = dotRect.left + dotRect.width / 2;
        const leftPos = ((dotCenter - containerRect.left) / window.innerWidth * 100);
        // Prevent label from bleeding off-screen
        const labelWidthVw = (sunsetLabel.getBoundingClientRect().width / window.innerWidth) * 100;
        const safeLeftPos = Math.max((labelWidthVw / 2) + 2, Math.min(100 - (labelWidthVw / 2) - 2, leftPos));
        
        sunsetLabel.style.left = `${safeLeftPos}vw`;
        sunsetLabel.style.right = 'auto';
        sunsetLabel.style.top = `calc(100% + ${SUN_LABEL_OFFSET_Y})`;
        sunsetLabel.style.transform = 'translateX(-50%)';
        console.log(`Sunset label positioned centered under dot at left: ${leftPos}vw`);
      }
    }
  }
}

// Create and update the moon rise/set dots row (72 dots representing 24 hours)
function updateMoonDotsRow(data) {
  const wrapperId = 'moon-dots-wrapper';
  let wrapper = document.getElementById(wrapperId);
  
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.id = wrapperId;
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.justifyContent = 'center';
    wrapper.style.width = '100vw';
    wrapper.style.margin = `${MOON_MARGIN_TOP} 0 ${MOON_MARGIN_BOTTOM}`;
    wrapper.style.padding = '0';
    wrapper.style.boxSizing = 'border-box';
    
    // The Dots Container (no pill for this row)
    const dotsContainer = document.createElement('div');
    dotsContainer.id = 'moon-dots-container';
    dotsContainer.style.display = 'flex';
    dotsContainer.style.justifyContent = 'center';
    dotsContainer.style.alignItems = 'center';
    dotsContainer.style.gap = MOON_DOT_GAP;
    dotsContainer.style.flexWrap = 'nowrap';
    
    for (let i = 0; i < MOON_DOTS_COUNT; i++) {
      const dot = document.createElement('div');
      dot.className = 'moon-position-dot';
      dot.style.width = MOON_DOT_SIZE;
      dot.style.height = MOON_DOT_SIZE;
      dot.style.borderRadius = '50%';
      dot.style.flexShrink = '1';
      dot.style.transition = 'all 0.5s ease';
      dotsContainer.appendChild(dot);
    }
    
    wrapper.appendChild(dotsContainer);
    
    // Insert right below the sun dots wrapper
    const sunWrapper = document.getElementById('sun-dots-wrapper');
    if (sunWrapper && sunWrapper.parentNode) {
      sunWrapper.parentNode.insertBefore(wrapper, sunWrapper.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(wrapper);
    }
  }
  
  // Get moonrise/moonset times (Unix timestamps)
  const today = data?.daily?.[0];
  const moonrise = today?.moonrise;
  const moonset = today?.moonset;
  
  if (typeof moonrise !== 'number' || typeof moonset !== 'number') {
    console.log('Moon position: moonrise/moonset data unavailable');
    return;
  }
  
  // Calculate current time position
  const now = Date.now() / 1000; // Current time in Unix seconds
  
  // Get midnight of current day in local time
  const nowDate = new Date();
  const midnightToday = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime() / 1000;
  const midnightTomorrow = midnightToday + 86400; // 24 hours later
  
  // Calculate which dot represents the current time (0-71)
  const secondsSinceMidnight = now - midnightToday;
  const currentDotIndex = Math.floor((secondsSinceMidnight / 86400) * MOON_DOTS_COUNT);
  
  // Define colors (light blue from wind gauge for moon risen, dim for moon down)
  const moonUpColor = 'hsl(195, 100%, 70%)';      // Solid light blue (from wind gauge)
  const moonDownColor = 'hsla(195, 100%, 50%, 0.15)'; // Dim light blue
  const currentMoonColor = 'hsl(195, 100%, 85%)'; // Brighter blue for current dot
  
  // Determine if moon is currently up
  let isMoonUp = false;
  if (moonrise < moonset) {
    // Moonrise is before moonset on the same day
    isMoonUp = now >= moonrise && now < moonset;
  } else {
    // Moonrise is after moonset (moon rises late night, sets next morning)
    isMoonUp = now >= moonrise || now < moonset;
  }
  
  console.log(`Moon position: moonrise=${new Date(moonrise*1000).toLocaleTimeString()}, moonset=${new Date(moonset*1000).toLocaleTimeString()}, current dot=${currentDotIndex}, moon is ${isMoonUp ? 'UP' : 'DOWN'}`);
  
  // Calculate dot indices for moonrise and moonset
  const moonriseDotIndex = Math.floor(((moonrise - midnightToday) / 86400) * MOON_DOTS_COUNT);
  const moonsetDotIndex = Math.floor(((moonset - midnightToday) / 86400) * MOON_DOTS_COUNT);
  
  // Update Dots
  const dotsContainer = document.getElementById('moon-dots-container');
  if (dotsContainer) {
    const dots = dotsContainer.children;
    
    for (let i = 0; i < dots.length; i++) {
      // Calculate the time this dot represents (in Unix seconds)
      const dotTime = midnightToday + (i / MOON_DOTS_COUNT) * 86400;
      
      // Determine if moon is up at this time
      let isMoonUpAtThisTime = false;
      if (moonrise < moonset) {
        // Moonrise is before moonset on the same day
        isMoonUpAtThisTime = dotTime >= moonrise && dotTime < moonset;
      } else {
        // Moonrise is after moonset (moon rises late night, sets next morning)
        isMoonUpAtThisTime = dotTime >= moonrise || dotTime < moonset;
      }
      
      // Apply color based on moon up/down
      dots[i].style.backgroundColor = isMoonUpAtThisTime ? moonUpColor : moonDownColor;
      
      // Make the current dot 250% bigger (always, regardless of moon up/down)
      if (i === currentDotIndex) {
        dots[i].style.width = `calc(${MOON_DOT_SIZE} * ${MOON_CURRENT_DOT_SCALE})`;
        dots[i].style.height = `calc(${MOON_DOT_SIZE} * ${MOON_CURRENT_DOT_SCALE})`;
        // Use brighter blue if moon is up, otherwise keep the dim color
        if (isMoonUp) {
          dots[i].style.backgroundColor = currentMoonColor; // Brighter blue for current dot when moon is up
        }
        dots[i].style.zIndex = '10'; // Ensure it's on top
      } else {
        dots[i].style.width = MOON_DOT_SIZE;
        dots[i].style.height = MOON_DOT_SIZE;
        dots[i].style.zIndex = '1';
      }
    }
    
    // Add or update time labels for moonrise and moonset
    let moonriseLabel = document.getElementById('moonrise-time-label');
    let moonsetLabel = document.getElementById('moonset-time-label');
    
    if (!moonriseLabel) {
      moonriseLabel = document.createElement('div');
      moonriseLabel.id = 'moonrise-time-label';
      moonriseLabel.style.position = 'absolute';
      moonriseLabel.style.fontSize = MOON_LABEL_FONT_SIZE;
      moonriseLabel.style.fontFamily = "'bold', sans-serif";
      moonriseLabel.style.fontWeight = '300'; // EDITABLE: Light font weight for am/pm
      moonriseLabel.style.color = moonUpColor;
      moonriseLabel.style.textShadow = '0 0.2vw 0.4vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Shadow
      moonriseLabel.style.pointerEvents = 'none';
      moonriseLabel.style.whiteSpace = 'nowrap';
      moonriseLabel.style.zIndex = '5';
      wrapper.style.position = 'relative'; // Ensure wrapper is positioning context
      wrapper.appendChild(moonriseLabel);
    }
    
    if (!moonsetLabel) {
      moonsetLabel = document.createElement('div');
      moonsetLabel.id = 'moonset-time-label';
      moonsetLabel.style.position = 'absolute';
      moonsetLabel.style.fontSize = MOON_LABEL_FONT_SIZE;
      moonsetLabel.style.fontFamily = "'bold', sans-serif";
      moonsetLabel.style.fontWeight = '300'; // EDITABLE: Light font weight for am/pm
      moonsetLabel.style.color = moonUpColor;
      moonsetLabel.style.textShadow = '0 0.2vw 0.4vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Shadow
      moonsetLabel.style.pointerEvents = 'none';
      moonsetLabel.style.whiteSpace = 'nowrap';
      moonsetLabel.style.zIndex = '5';
      wrapper.appendChild(moonsetLabel);
    }
    
    // Format and position moonrise label
    {
      if (moonriseLabel) moonriseLabel.style.display = 'block';
      const moonriseTime = new Date(moonrise * 1000);
      let moonriseFormatted = moonriseTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
      // Wrap am/pm in lighter span
      moonriseFormatted = moonriseFormatted.replace(/(am|pm)$/, '<span style="font-family: light !important; opacity: 0.8 !important; color: inherit !important; font-size: inherit !important;">$1</span>');
      if (moonrise === 0) moonriseFormatted = '12:00 <span style="font-family: light !important; opacity: 0.8 !important; color: inherit !important; font-size: inherit !important;">am</span>';
      moonriseLabel.innerHTML = moonriseFormatted;
      
      console.log(`Creating moonrise label: ${moonriseFormatted} at dot index ${moonriseDotIndex}`);
      
      // Position moonrise label CENTERED UNDER the first bright dot (transition dot)
      const safeDotIndex = moonrise === 0 ? 0 : Math.max(0, Math.min(MOON_DOTS_COUNT - 1, moonriseDotIndex));
      const firstBrightDot = dots[safeDotIndex];
      if (firstBrightDot) {
        const dotRect = firstBrightDot.getBoundingClientRect();
        const containerRect = wrapper.getBoundingClientRect();
        const dotCenter = dotRect.left + dotRect.width / 2;
        const leftPos = ((dotCenter - containerRect.left) / window.innerWidth * 100);
        // Prevent label from bleeding off-screen
        const labelWidthVw = (moonriseLabel.getBoundingClientRect().width / window.innerWidth) * 100;
        const safeLeftPos = Math.max((labelWidthVw / 2) + 2, Math.min(100 - (labelWidthVw / 2) - 2, leftPos));
        
        moonriseLabel.style.left = `${safeLeftPos}vw`;
        moonriseLabel.style.right = 'auto';
        moonriseLabel.style.top = `calc(100% + ${MOON_LABEL_OFFSET_Y})`;
        moonriseLabel.style.transform = 'translateX(-50%)';
        console.log(`Moonrise label positioned centered under dot at left: ${leftPos}vw`);
      }
    }
    
    // Format and position moonset label
    {
      if (moonsetLabel) moonsetLabel.style.display = 'block';
      const moonsetTime = new Date(moonset * 1000);
      let moonsetFormatted = moonsetTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
      // Wrap am/pm in lighter span
      moonsetFormatted = moonsetFormatted.replace(/(am|pm)$/, '<span style="font-family: light !important; opacity: 0.8 !important; color: inherit !important; font-size: inherit !important;">$1</span>');
      if (moonset === 0) moonsetFormatted = '11:59 <span style="font-family: light !important; opacity: 0.8 !important; color: inherit !important; font-size: inherit !important;">pm</span>';
      moonsetLabel.innerHTML = moonsetFormatted;
      
      console.log(`Creating moonset label: ${moonsetFormatted} at dot index ${moonsetDotIndex}`);
      
      // Position moonset label CENTERED UNDER the last bright dot (transition dot)
      const safeDotIndex = moonset === 0 ? MOON_DOTS_COUNT - 1 : Math.max(0, Math.min(MOON_DOTS_COUNT - 1, moonsetDotIndex));
      const lastBrightDot = dots[safeDotIndex];
      if (lastBrightDot) {
        const dotRect = lastBrightDot.getBoundingClientRect();
        const containerRect = wrapper.getBoundingClientRect();
        const dotCenter = dotRect.left + dotRect.width / 2;
        const leftPos = ((dotCenter - containerRect.left) / window.innerWidth * 100);
        // Prevent label from bleeding off-screen
        const labelWidthVw = (moonsetLabel.getBoundingClientRect().width / window.innerWidth) * 100;
        const safeLeftPos = Math.max((labelWidthVw / 2) + 2, Math.min(100 - (labelWidthVw / 2) - 2, leftPos));
        
        moonsetLabel.style.left = `${safeLeftPos}vw`;
        moonsetLabel.style.right = 'auto';
        moonsetLabel.style.top = `calc(100% + ${MOON_LABEL_OFFSET_Y})`;
        moonsetLabel.style.transform = 'translateX(-50%)';
        console.log(`Moonset label positioned centered under dot at left: ${leftPos}vw`);
      }
    }
  }
}
