// =============================================================================
// dials/sun-moon-dials.js
// Sun and moon rise/set dials.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { CLOCK_GRID_INNER_LABEL_FONT_FAMILY, CLOCK_GRID_MOON_DOT_RADIUS, CLOCK_GRID_SUN_DOT_RADIUS, MOON_DIAL_DOT_COLOR, MOON_DIAL_DOT_COLOR_DOWN } from '../config/clock-grid-config.js';
import { tempToColor } from '../ui/temp-colors.js';

// Update the sun dial in grid cell #6 (index 5)
export function updateSunDial(data) {
  const gridSunProgressEls = document.querySelectorAll('.clockGridItem-5 .countdown-progress');
  const gridSunTextEls = document.querySelectorAll('.clockGridItem-5 .grid-sun-text');
  
  // Get sunrise/sunset times (Unix timestamps)
  const today = data?.daily?.[0];
  const sunrise = today?.sunrise;
  const sunset = today?.sunset;
  const currentTemp = (data?.current?.temp !== undefined) ? data.current.temp : null;
  const tempColor = currentTemp !== null ? tempToColor(currentTemp) : null;
  const celestialColor = currentTemp !== null ? (tempToColor(currentTemp + 10) || tempColor) : null;
  
  if (typeof sunrise !== 'number' || typeof sunset !== 'number') {
    console.log('Sun dial: sunrise/sunset data unavailable');
    const circumference = 2 * Math.PI * 46;
    gridSunProgressEls.forEach(gridSunProgressEl => {
      gridSunProgressEl.style.strokeDashoffset = circumference; // hide progress
    });
    gridSunTextEls.forEach(gridSunTextEl => {
      gridSunTextEl.innerHTML = `<span style="display: inline-block; transform: translateY(var(--sunmoon-time-y, 0vw));">--</span><br><span style="display: inline-block; transform: translateY(var(--sunmoon-event-label-y, 0vw)); font-size: var(--sunmoon-event-label-size); font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">Sun</span>`;
    });
    return;
  }
  
  // Get midnight of current day in local time
  const nowDate = new Date();
  const midnightToday = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime() / 1000;
  
  const sunriseSec = sunrise - midnightToday;
  const sunsetSec = sunset - midnightToday;
  
  // Normalize fractions to 0..1 representing 24 hours
  const fSunrise = Math.max(0, Math.min(1, sunriseSec / 86400));
  const fSunset = Math.max(0, Math.min(1, sunsetSec / 86400));
  
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  
  const length = (fSunset - fSunrise) * circumference;
  const offset = fSunrise * circumference;
  
  gridSunProgressEls.forEach(gridSunProgressEl => {
    gridSunProgressEl.style.strokeDasharray = `${length} ${circumference}`;
    gridSunProgressEl.style.strokeDashoffset = -offset;
    if (tempColor) {
      gridSunProgressEl.style.stroke = tempColor;
    }
  });
  
  const celestialDotEls = document.querySelectorAll('.clockGridItem-5 .celestial-dot');
  // Current time fraction over 24h
  const nowSec = (Date.now() / 1000) - midnightToday;
  const fNow = Math.max(0, Math.min(1, nowSec / 86400));
  const angleRad = fNow * 2 * Math.PI;
  const cx = 50 + radius * Math.cos(angleRad);
  const cy = 50 + radius * Math.sin(angleRad);
  const isUp = fNow >= fSunrise && fNow <= fSunset;

  if (state.lastSunIsUp !== null && isUp !== state.lastSunIsUp) {
    celestialDotEls.forEach(el => {
      el.classList.add('celestial-spin');
      setTimeout(() => el.classList.remove('celestial-spin'), 1200);
    });
  }
  state.lastSunIsUp = isUp;

  celestialDotEls.forEach(celestialDotEl => {
    const celestialColorDown = currentTemp !== null ? (tempToColor(currentTemp - 10) || tempColor) : null;
    celestialDotEl.setAttribute('cx', cx.toFixed(3));
    celestialDotEl.setAttribute('cy', cy.toFixed(3));
    celestialDotEl.style.display = 'block';
    celestialDotEl.setAttribute('r', String(CLOCK_GRID_SUN_DOT_RADIUS));
    
    const upColor = celestialColor || 'white';
    const downColor = celestialColorDown || '#333333';
    celestialDotEl.style.fill = isUp ? upColor : '#000000';
    celestialDotEl.style.opacity = '1';
    celestialDotEl.style.strokeWidth = isUp ? 'var(--grid-celestial-dot-stroke-width)' : 'var(--grid-sun-dot-stroke-width-down)';
    if (celestialColor || celestialColorDown) {
      celestialDotEl.style.stroke = isUp ? upColor : downColor;
    }
  });
  
  // Calculate the next sun event (sunrise or sunset)
  const now = Date.now() / 1000;
  let nextEventTime = null;
  let nextEventLabel = '';
  
  if (now < sunrise) {
    nextEventTime = sunrise;
    nextEventLabel = 'Rise';
  } else if (now < sunset) {
    nextEventTime = sunset;
    nextEventLabel = 'Set';
  } else {
    nextEventTime = data?.daily?.[1]?.sunrise || (sunrise + 86400);
    nextEventLabel = 'Rise';
  }
  
  const eventDate = new Date(nextEventTime * 1000);
  let hours = eventDate.getHours();
  const minutes = eventDate.getMinutes();
  const ampm = hours >= 12 ? 'p' : 'a';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const minutesStr = minutes < 10 ? '0' + minutes : minutes;
  
  const formattedTime = `${hours}:${minutesStr}<span style="font-size: 0.67em; font-family: 'medium', sans-serif;">${ampm}</span>`;
  
  gridSunTextEls.forEach(gridSunTextEl => {
    gridSunTextEl.innerHTML = `<span style="display: inline-block; transform: translateY(var(--sunmoon-time-y, 0vw));">${formattedTime}</span><br><span style="display: inline-block; transform: translateY(var(--sunmoon-event-label-y, 0vw)); font-size: var(--sunmoon-event-label-size); font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">Sun${nextEventLabel.toLowerCase()}</span>`;
    if (tempColor) {
      gridSunTextEl.style.color = tempColor;
    }
  });
}

// Update the moon dial in grid cell #7 (index 6)
export function updateMoonDial(data) {
  const gridMoonProgressEls = document.querySelectorAll('.clockGridItem-6 .countdown-progress');
  const gridMoonTextEls = document.querySelectorAll('.clockGridItem-6 .grid-moon-text');
  
  // Get moonrise/moonset times (Unix timestamps)
  const today = data?.daily?.[0];
  const moonrise = today?.moonrise;
  const moonset = today?.moonset;
  const currentTemp = (data?.current?.temp !== undefined) ? data.current.temp : null;
  const tempColor = currentTemp !== null ? tempToColor(currentTemp) : null;
  const celestialColor = currentTemp !== null ? (tempToColor(currentTemp + 10) || tempColor) : null;
  
  if (typeof moonrise !== 'number' || typeof moonset !== 'number') {
    console.log('Moon dial: moonrise/moonset data unavailable');
    const circumference = 2 * Math.PI * 46;
    gridMoonProgressEls.forEach(gridMoonProgressEl => {
      gridMoonProgressEl.style.strokeDashoffset = circumference; // hide progress
    });
    gridMoonTextEls.forEach(gridMoonTextEl => {
      gridMoonTextEl.innerHTML = `<span style="display: inline-block; transform: translateY(var(--sunmoon-time-y, 0vw));">--</span><br><span style="display: inline-block; transform: translateY(var(--sunmoon-event-label-y, 0vw)); font-size: var(--sunmoon-event-label-size); font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">Moon</span>`;
    });
    return;
  }
  
  // Get midnight of current day in local time
  const nowDate = new Date();
  const midnightToday = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime() / 1000;
  
  const moonriseSec = moonrise - midnightToday;
  const moonsetSec = moonset - midnightToday;
  
  // Normalize fractions to 0..1 representing 24 hours
  const fMoonrise = Math.max(0, Math.min(1, moonriseSec / 86400));
  const fMoonset = Math.max(0, Math.min(1, moonsetSec / 86400));
  
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  
  gridMoonProgressEls.forEach(gridMoonProgressEl => {
    if (moonrise < moonset) {
      // Simple case: moon is up within the same calendar day
      const length = (fMoonset - fMoonrise) * circumference;
      const offset = fMoonrise * circumference;
      
      gridMoonProgressEl.style.strokeDasharray = `${length} ${circumference}`;
      gridMoonProgressEl.style.strokeDashoffset = -offset;
    } else {
      // Crossing midnight: moon is up from 00:00 to fMoonset, and from fMoonrise to 24:00
      const L1 = fMoonset * circumference;
      const G1 = (fMoonrise - fMoonset) * circumference;
      const L2 = (1.0 - fMoonrise) * circumference;
      
      gridMoonProgressEl.style.strokeDasharray = `${L1} ${G1} ${L2} ${circumference}`;
      gridMoonProgressEl.style.strokeDashoffset = 0;
    }
    
    if (tempColor) {
      gridMoonProgressEl.style.stroke = tempColor;
    }
  });
  
  const celestialDotEls = document.querySelectorAll('.clockGridItem-6 .celestial-dot');
  // Current time fraction over 24h
  const nowSec = (Date.now() / 1000) - midnightToday;
  const fNow = Math.max(0, Math.min(1, nowSec / 86400));
  const angleRad = fNow * 2 * Math.PI;
  const cx = 50 + radius * Math.cos(angleRad);
  const cy = 50 + radius * Math.sin(angleRad);
  
  // Determine if the moon is "up" based on whether fNow is amidst the moonrise/moonset span(s)
  let isUp = false;
  if (moonrise < moonset) {
    isUp = fNow >= fMoonrise && fNow <= fMoonset;
  } else {
    isUp = fNow <= fMoonset || fNow >= fMoonrise;
  }

  if (state.lastMoonIsUp !== null && isUp !== state.lastMoonIsUp) {
    celestialDotEls.forEach(el => {
      el.classList.add('celestial-spin');
      setTimeout(() => el.classList.remove('celestial-spin'), 1200);
    });
  }
  state.lastMoonIsUp = isUp;

  const moonPhase = data?.daily?.[0]?.moon_phase;
  let imgIndexStr = '01'; // Default
  if (typeof moonPhase === 'number') {
    let rawIndex = Math.round(moonPhase * 30);
    let imgIndex = ((rawIndex + 0) % 30) + 1; // 0 is MOON_IMAGE_OFFSET
    if (imgIndex < 1) imgIndex += 30;
    if (imgIndex > 30) imgIndex -= 30;
    imgIndexStr = imgIndex.toString().padStart(2, '0');
  }

  celestialDotEls.forEach(celestialDotEl => {
    celestialDotEl.setAttribute('cx', cx.toFixed(3));
    celestialDotEl.setAttribute('cy', cy.toFixed(3));
    celestialDotEl.style.display = 'block';
    celestialDotEl.setAttribute('r', String(CLOCK_GRID_MOON_DOT_RADIUS));
    
    // Black background for the moon
    celestialDotEl.style.fill = 'black'; 
    celestialDotEl.style.opacity = '1';
    celestialDotEl.style.strokeWidth = 'var(--grid-celestial-dot-stroke-width)';
    celestialDotEl.style.stroke = isUp ? MOON_DIAL_DOT_COLOR : MOON_DIAL_DOT_COLOR_DOWN;
    
    // Inject or update the moon phase PNG
    let moonImgEl = celestialDotEl.parentNode.querySelector('.celestial-moon-image');
    if (!moonImgEl) {
      moonImgEl = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      moonImgEl.setAttribute('class', 'celestial-moon-image');
      celestialDotEl.parentNode.appendChild(moonImgEl);
    }
    
    const r = CLOCK_GRID_MOON_DOT_RADIUS;
    const imgSize = r * 2;
    moonImgEl.setAttribute('x', (cx - r).toFixed(3));
    moonImgEl.setAttribute('y', (cy - r).toFixed(3));
    moonImgEl.setAttribute('width', String(imgSize));
    moonImgEl.setAttribute('height', String(imgSize));
    moonImgEl.setAttribute('href', `img/2moon${imgIndexStr}.png`);
    moonImgEl.setAttribute('transform', `rotate(-90 ${cx.toFixed(3)} ${cy.toFixed(3)})`);
    moonImgEl.style.display = 'block';
    moonImgEl.style.opacity = isUp ? '1' : '0.7';
  });
  
  // Calculate the next moon event (moonrise or moonset)
  const now = Date.now() / 1000;
  let nextEventTime = null;
  let nextEventLabel = '';
  
  if (moonrise < moonset) {
    if (now < moonrise) {
      nextEventTime = moonrise;
      nextEventLabel = 'Rise';
    } else if (now < moonset) {
      nextEventTime = moonset;
      nextEventLabel = 'Set';
    } else {
      nextEventTime = data?.daily?.[1]?.moonrise || (moonrise + 86400);
      nextEventLabel = 'Rise';
    }
  } else {
    if (now < moonset) {
      nextEventTime = moonset;
      nextEventLabel = 'Set';
    } else if (now < moonrise) {
      nextEventTime = moonrise;
      nextEventLabel = 'Rise';
    } else {
      nextEventTime = data?.daily?.[1]?.moonset || (moonset + 86400);
      nextEventLabel = 'Set';
    }
  }
  
  const eventDate = new Date(nextEventTime * 1000);
  let hours = eventDate.getHours();
  const minutes = eventDate.getMinutes();
  const ampm = hours >= 12 ? 'p' : 'a';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const minutesStr = minutes < 10 ? '0' + minutes : minutes;
  
  const formattedTime = `${hours}:${minutesStr}<span style="font-size: 0.67em; font-family: 'medium', sans-serif;">${ampm}</span>`;
  
  gridMoonTextEls.forEach(gridMoonTextEl => {
    gridMoonTextEl.innerHTML = `<span style="display: inline-block; transform: translateY(var(--sunmoon-time-y, 0vw));">${formattedTime}</span><br><span style="display: inline-block; transform: translateY(var(--sunmoon-event-label-y, 0vw)); font-size: var(--sunmoon-event-label-size); font-family: ${CLOCK_GRID_INNER_LABEL_FONT_FAMILY};">Moon${nextEventLabel.toLowerCase()}</span>`;
    if (tempColor) {
      gridMoonTextEl.style.color = tempColor;
    }
  });
}
