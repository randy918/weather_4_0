// =============================================================================
// clocks/clock-hands.js
// Countdown gauge, clock hands and spin animations.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { CLOCK_SPIN_DURATION_MS } from '../config/gauge-timing-config.js';
import { updateHourlyGradientOverlay } from '../ui/gradient-overlays.js';
import { alignWeatherDataToNow } from '../weather/weather-data.js';
import { tempToColor } from '../ui/temp-colors.js';
import { updateFields } from '../weather/update-fields.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { CELESTIAL_DIALS_ENABLED } from '../config/earth-world-clock-config.js';
import { getCurrentTextColor, updateSimpleMonthContent } from '../ui/simple-month.js';
import { celestialClockFormatters, worldClockFormatters } from './world-clock-zones.js';
import { updateWorldClockHands } from './world-clocks.js';
import { updateHourlyForecast } from '../forecast/hourly-forecast.js';
import { nextRefreshAt } from '../weather/auto-refresh.js';

// Countdown gauge for sub-wind-circle (SVG)
let countdownIntervalId = null;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 46; // ~289 (matches r=46 in SVG)

function updateCountdownGauge() {
  const progressEl = document.querySelector('#analog-clock .countdown-progress');
  const gridProgressEls = document.querySelectorAll('.clockGridItem-0 .countdown-progress');
  const gridTrackEls = document.querySelectorAll('.clockGridItem-0 .countdown-track');
  if ((!progressEl && gridProgressEls.length === 0) || !nextRefreshAt) return;
  
  const now = Date.now();
  const refreshTime = nextRefreshAt.getTime();
  const timeRemaining = Math.max(0, refreshTime - now);
  // Base percentage on the current refresh interval
  const percent = Math.min(1, timeRemaining / state.currentRefreshMs);
  
  // stroke-dashoffset: 0 = full circle, CIRCUMFERENCE = empty
  // We want it to shrink as time passes, so offset increases
  const dashOffset = CIRCLE_CIRCUMFERENCE * (1 - percent);
  if (progressEl) progressEl.style.strokeDashoffset = dashOffset;
  gridProgressEls.forEach(el => {
    el.style.strokeDashoffset = dashOffset;
  });

  // Update the background track to only draw the inactive part (no overlap under progress)
  gridTrackEls.forEach(el => {
    const gapLength = percent * CIRCLE_CIRCUMFERENCE;
    const trackLength = CIRCLE_CIRCUMFERENCE * (1 - percent);
    el.style.strokeDasharray = `0, ${gapLength.toFixed(3)}, ${trackLength.toFixed(3)}, ${CIRCLE_CIRCUMFERENCE.toFixed(3)}`;
    el.style.strokeDashoffset = '0';
  });
}

function updateDotsCountdown() {
  // Disabled intentionally to remove the straight line row of dots timer
}

export function triggerClockHandsSpinAnimation() {
  if (state.isClockSpinning) return;
  
  state.isClockSpinning = true;
  console.info('🔄 Clock hands spin reset animation triggered!');
  
  const now = new Date();
  const hours = now.getHours() % 12;
  const minutes = now.getMinutes();
  
  // Get their current base rotations (same math as updateClockHands)
  const hourRotation = (hours * 30) + (minutes * 0.5);
  const minuteRotation = (minutes * 6) + (now.getSeconds() * 0.1);
  
  // Base clock hands (Tulsa local)
  const baseHourHands = document.querySelectorAll('.clockGridItem-0 .clock-hour-hand, #analog-clock .clock-hour-hand');
  const baseMinuteHands = document.querySelectorAll('.clockGridItem-0 .clock-minute-hand, #analog-clock .clock-minute-hand');
  
  baseHourHands.forEach(hand => {
    hand.style.setProperty('--current-rotation', hourRotation + 'deg');
    hand.classList.add('spin-clockwise-anim');
  });
  
  baseMinuteHands.forEach(hand => {
    hand.style.setProperty('--current-rotation', minuteRotation + 'deg');
    hand.classList.add('spin-counter-clockwise-anim');
  });

  // World clock hands spin from their respective timezone hour rotations
  if (typeof worldClockFormatters !== 'undefined') {
    worldClockFormatters.forEach(({ id, formatter }) => {
      const dial = document.getElementById(`world-clock-dial-${id}`);
      if (!dial) return;
      const rawH = parseInt(formatter.format(now), 10);
      const zHours = isNaN(rawH) ? 0 : rawH % 12;
      const zHourRot = (zHours * 30) + (minutes * 0.5);
      const hHand = dial.querySelector('.clock-hour-hand');
      const mHand = dial.querySelector('.clock-minute-hand');
      if (hHand) {
        hHand.style.setProperty('--current-rotation', zHourRot + 'deg');
        hHand.classList.add('spin-clockwise-anim');
      }
      if (mHand) {
        mHand.style.setProperty('--current-rotation', minuteRotation + 'deg');
        mHand.classList.add('spin-counter-clockwise-anim');
      }
    });
  }

  // Flanking celestial clock hands spin from their respective timezone hour rotations
  if (typeof celestialClockFormatters !== 'undefined' && typeof CELESTIAL_DIALS_ENABLED !== 'undefined' && CELESTIAL_DIALS_ENABLED) {
    celestialClockFormatters.forEach(({ dialId, getTimeZone }) => {
      const dial = document.getElementById(dialId);
      if (!dial) return;
      const tz = getTimeZone();
      let rawH = 0;
      try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hour12: false }).formatToParts(now);
        rawH = parseInt(parts.find(p => p.type === 'hour')?.value, 10);
      } catch (e) {
        rawH = now.getHours();
      }
      const zHours = isNaN(rawH) ? 0 : rawH % 12;
      const zHourRot = (zHours * 30) + (minutes * 0.5);
      const hHand = dial.querySelector('.clock-hour-hand');
      const mHand = dial.querySelector('.clock-minute-hand');
      if (hHand) {
        hHand.style.setProperty('--current-rotation', zHourRot + 'deg');
        hHand.classList.add('spin-clockwise-anim');
      }
      if (mHand) {
        mHand.style.setProperty('--current-rotation', minuteRotation + 'deg');
        mHand.classList.add('spin-counter-clockwise-anim');
      }
    });
  }
  
  // Reset back to normal tracking after the animation finishes
  const allHourHands = document.querySelectorAll('.clock-hour-hand');
  const allMinuteHands = document.querySelectorAll('.clock-minute-hand');
  setTimeout(() => {
    allHourHands.forEach(hand => {
      hand.classList.remove('spin-clockwise-anim');
    });
    allMinuteHands.forEach(hand => {
      hand.classList.remove('spin-counter-clockwise-anim');
    });
    state.isClockSpinning = false;
    // Force immediate update to snap to correct current time without transition
    updateClockHands();
  }, CLOCK_SPIN_DURATION_MS);
}

export function triggerWindSpeedSpinAnimation() {
  const progressEls = document.querySelectorAll('.clockGridItem-2 .countdown-progress');
  const gustEls = document.querySelectorAll('.clockGridItem-2 .gust-progress');
  
  console.info('💨 Wind speed segments spin animation triggered!');
  
  progressEls.forEach(el => {
    el.classList.add('spin-clockwise-360');
  });
  gustEls.forEach(el => {
    el.classList.add('spin-counter-clockwise-360');
  });
  
  setTimeout(() => {
    progressEls.forEach(el => {
      el.classList.remove('spin-clockwise-360');
    });
    gustEls.forEach(el => {
      el.classList.remove('spin-counter-clockwise-360');
    });
  }, 1200);
}

// Clock hands update
function updateClockHands() {
  const container = document.querySelector('.clock-hands-container');
  const gridItem0s = document.querySelectorAll('.clockGridItem-0');
  const gridRow = document.getElementById('clock-grid-container');
  const gridRow7 = document.getElementById('clock-grid-container-7');
  const gridRow4_1 = document.getElementById('clock-grid-container-4-1');
  const gridRow4_2 = document.getElementById('clock-grid-container-4-2');
  const worldClocks = document.getElementById('world-clocks-row-wrapper');
  if (!container && gridItem0s.length === 0 && !gridRow && !gridRow7 && !gridRow4_1 && !gridRow4_2 && !worldClocks) return;
  
  const now = new Date();
  const hours = now.getHours() % 12;
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const milliseconds = now.getMilliseconds();
  
  // Hour hand: 360° / 12 hours = 30° per hour, plus gradual movement from minutes
  const hourRotation = (hours * 30) + (minutes * 0.5);
  
  // Minute hand: 360° / 60 minutes = 6° per minute, plus gradual movement from seconds
  const minuteRotation = (minutes * 6) + (seconds * 0.1);
  
  // Second hand: 360° / 60 seconds = 6° per second, plus gradual movement from milliseconds for a smooth sweep
  const secondRotation = (seconds * 6) + (milliseconds * 0.006);
  
  // Dynamically set clock hands to the current daily temperature color
  let currentColor = null;
  if (window.lastWeatherData && window.lastWeatherData.current && typeof window.lastWeatherData.current.temp === 'number') {
    currentColor = tempToColor(window.lastWeatherData.current.temp);
  }

  if (container) {
    if (!state.isClockSpinning) {
      container.style.setProperty('--hour-rotation', `${hourRotation}deg`);
      container.style.setProperty('--minute-rotation', `${minuteRotation}deg`);
    }
    container.style.setProperty('--second-rotation', `${secondRotation}deg`);
    if (currentColor) {
      container.style.setProperty('--clock-hands-color', currentColor);
    }
    const mainSecondHand = container.querySelector('.clock-second-hand');
    if (mainSecondHand) {
      mainSecondHand.style.transform = `translateX(-50%) rotate(${secondRotation}deg)`;
    }
  }

  // Direct JS update of Time dial hands and dot to ensure they rotate and color match
  const hourHands = document.querySelectorAll('.clockGridItem-0 .clock-hour-hand, #analog-clock .clock-hour-hand');
  const minuteHands = document.querySelectorAll('.clockGridItem-0 .clock-minute-hand, #analog-clock .clock-minute-hand');
  const secondHands = document.querySelectorAll('.clockGridItem-0 .clock-second-hand, #analog-clock .clock-second-hand');
  const centerDots = document.querySelectorAll('.clockGridItem-0 .clock-center-dot, #analog-clock .clock-center-dot');

  hourHands.forEach(hand => {
    if (!state.isClockSpinning) {
      hand.style.transform = `translateX(-50%) rotate(${hourRotation}deg)`;
    }
    if (currentColor) {
      hand.style.backgroundColor = currentColor;
    }
  });

  minuteHands.forEach(hand => {
    if (!state.isClockSpinning) {
      hand.style.transform = `translateX(-50%) rotate(${minuteRotation}deg)`;
    }
    if (currentColor) {
      hand.style.backgroundColor = currentColor;
    }
  });

  secondHands.forEach(hand => {
    hand.style.transform = `translateX(-50%) rotate(${secondRotation}deg)`;
  });

  centerDots.forEach(dot => {
    if (currentColor) {
      dot.style.backgroundColor = currentColor;
    }
  });

  gridItem0s.forEach(gridItem0 => {
    if (!state.isClockSpinning) {
      gridItem0.style.setProperty('--hour-rotation', `${hourRotation}deg`);
      gridItem0.style.setProperty('--minute-rotation', `${minuteRotation}deg`);
    }
    gridItem0.style.setProperty('--second-rotation', `${secondRotation}deg`);
    if (currentColor) {
      gridItem0.style.setProperty('--clock-hands-color', currentColor);
    }
  });

  if (gridRow && currentColor) {
    gridRow.style.setProperty('--clock-hands-color', currentColor);
  }
  if (gridRow7 && currentColor) {
    gridRow7.style.setProperty('--clock-hands-color', currentColor);
  }
  if (gridRow4_1 && currentColor) {
    gridRow4_1.style.setProperty('--clock-hands-color', currentColor);
  }
  if (gridRow4_2 && currentColor) {
    gridRow4_2.style.setProperty('--clock-hands-color', currentColor);
  }
  
  // Dynamically update the 'TIME' label on the clock grid to military time (e.g. "15:17"),
  // or switch to standard 12-hour time with "am/pm" if the Left Doppler (Far view) is active.
  let timeText = '';
  if (state.SHOW_DOPPLER_RADAR_LEFT) {
    const displayHours = now.getHours() % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    const ampm = now.getHours() >= 12 ? 'p' : 'a';
    timeText = `${displayHours}:${displayMinutes}${ampm}`;
  } else {
    const militaryHours = now.getHours().toString().padStart(2, '0');
    const militaryMinutes = minutes.toString().padStart(2, '0');
    timeText = `${militaryHours}:${militaryMinutes}`;
  }
  const timeLabelVals = document.querySelectorAll('.label-title-0');
  timeLabelVals.forEach(val => {
     val.innerText = timeText;
  });

  // Update the 5 world clock hands (Pacific, Mountain, Central, Eastern, UK)
  if (typeof updateWorldClockHands === 'function') {
    updateWorldClockHands();
  }
}

// Dynamic digital time display with seconds for left circle cell (replaces date)
function updateLeftCircleTime() {
  const elLeft = document.getElementById('simple-month-left');
  if (!elLeft) return;
  
  // Ensure the color is correct based on the active side-scrolling background image
  elLeft.style.color = getCurrentTextColor();
  
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const ampm = hours >= 12 ? 'p' : 'a';
  hours = hours % 12;
  hours = hours ? hours : 12;
  
  const minutesStr = minutes < 10 ? '0' + minutes : minutes;
  const secondsStr = seconds < 10 ? '0' + seconds : seconds;
  
  elLeft.innerHTML = `
      <div style="display: flex; align-items: baseline; justify-content: center; gap: 0; line-height: 1;">
        <span style="font-family: 'bold', sans-serif; font-size: var(--left-time-size, 5.59vw); letter-spacing: -0.11vw;">${hours}:${minutesStr}</span>
        <span style="font-family: 'light', sans-serif; font-size: var(--left-time-size, 5.59vw); letter-spacing: -0.11vw;">:</span>
        <span style="font-family: 'mono', sans-serif; font-size: var(--left-seconds-size, 5.46vw); letter-spacing: -0.33vw;">${secondsStr}</span>
        <span style="font-family: 'medium', sans-serif; font-size: var(--left-ampm-size, 3.73vw); margin-left: -0.05vw; letter-spacing: -0.19vw;">${ampm}</span>
      </div>
    `;
}

let alertCheckCounter = 0;

export function startCountdownGauge() {
  if (countdownIntervalId) clearInterval(countdownIntervalId);
  
  alertCheckCounter = 0;
  // Update every 100ms for smooth animation (countdown + clock hands + left circle seconds)
  countdownIntervalId = setInterval(() => {
    updateCountdownGauge();
    updateDotsCountdown();
    updateClockHands();
    updateSimpleMonthContent();
    updateLeftCircleTime();
    
    // Periodically refresh alerts & check top-of-hour rollover every 10 seconds
    alertCheckCounter++;
    if (alertCheckCounter >= 100) {
      alertCheckCounter = 0;
      if (state.lastWeatherData) {
        const currentHourStartSec = Math.floor(Date.now() / 3600000) * 3600;
        if (state.lastRenderedHourSec && currentHourStartSec > state.lastRenderedHourSec) {
          state.lastRenderedHourSec = currentHourStartSec;
          alignWeatherDataToNow(state.lastWeatherData);
          try { updateHourlyGradientOverlay(state.lastWeatherData); } catch (e) {}
          try { updateFields(state.lastWeatherData); } catch (e) {}
          try { updateHourlyForecast(state.lastWeatherData); } catch (e) {}
        } else {
          updateAlerts(state.lastWeatherData);
        }
      }
    }
  }, 100);
  updateCountdownGauge();
  updateDotsCountdown();
  updateClockHands();
  updateSimpleMonthContent();
  updateLeftCircleTime();
}

export function stopCountdownGauge() {
  if (countdownIntervalId) {
    clearInterval(countdownIntervalId);
    countdownIntervalId = null;
  }
}
