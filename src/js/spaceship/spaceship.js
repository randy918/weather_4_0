// =============================================================================
// spaceship/spaceship.js
// Spaceship rise / land / hover animation and click handling.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { SPACESHIP_BOTTOM_DESKTOP, SPACESHIP_BOTTOM_MOBILE, SPACESHIP_CROP_BOTTOM_DESKTOP, SPACESHIP_CROP_BOTTOM_MOBILE, SPACESHIP_FLOAT_CHANCE_DESKTOP, SPACESHIP_FLOAT_CHANCE_MOBILE, SPACESHIP_FLOAT_MAX_DURATION_MS, SPACESHIP_FLOAT_MAX_SCALE_DESKTOP, SPACESHIP_FLOAT_MAX_SCALE_MOBILE, SPACESHIP_FLOAT_MIN_DURATION_MS, SPACESHIP_FLOAT_MIN_SCALE_DESKTOP, SPACESHIP_FLOAT_MIN_SCALE_MOBILE, SPACESHIP_FLOAT_SCALE_CHANCE_DESKTOP, SPACESHIP_FLOAT_SCALE_CHANCE_MOBILE, SPACESHIP_HOVER_MAX_DURATION_MS, SPACESHIP_HOVER_MIN_DURATION_MS, SPACESHIP_LAND_MAX_DURATION_MS, SPACESHIP_LAND_MIN_DURATION_MS, SPACESHIP_LEFT_DESKTOP, SPACESHIP_LEFT_MOBILE, SPACESHIP_RISE_MAX_DISTANCE_DESKTOP, SPACESHIP_RISE_MAX_DISTANCE_MOBILE, SPACESHIP_RISE_MAX_DURATION_MS, SPACESHIP_RISE_MIN_DISTANCE_DESKTOP, SPACESHIP_RISE_MIN_DISTANCE_MOBILE, SPACESHIP_RISE_MIN_DURATION_MS, SPACESHIP_WIDTH_DESKTOP, SPACESHIP_WIDTH_MOBILE } from './spaceship-config.js';

function clearSpaceshipTimers() {
  if (state.spaceshipHoverTimeoutId) {
    clearTimeout(state.spaceshipHoverTimeoutId);
    state.spaceshipHoverTimeoutId = null;
  }
  if (state.spaceshipFloatCheckIntervalId) {
    clearInterval(state.spaceshipFloatCheckIntervalId);
    state.spaceshipFloatCheckIntervalId = null;
  }
  if (state.spaceshipFloatFallbackTimeoutId) {
    clearTimeout(state.spaceshipFloatFallbackTimeoutId);
    state.spaceshipFloatFallbackTimeoutId = null;
  }
  if (state.spaceshipLandCleanupTimeoutId) {
    clearTimeout(state.spaceshipLandCleanupTimeoutId);
    state.spaceshipLandCleanupTimeoutId = null;
  }
}

function returnSpaceshipToBase() {
  const video = document.getElementById('spaceship-video');
  if (!video) return;

  clearSpaceshipTimers();

  const returnDur = Math.random() * (SPACESHIP_LAND_MAX_DURATION_MS - SPACESHIP_LAND_MIN_DURATION_MS) + SPACESHIP_LAND_MIN_DURATION_MS;
  document.documentElement.style.setProperty('--spaceship-land-duration', returnDur + 'ms');

  video.classList.remove('rising', 'floating-away', 'floating-right', 'returning-from-below');
  video.classList.add('landing');

  state.spaceshipLandCleanupTimeoutId = setTimeout(() => {
    state.spaceshipLandCleanupTimeoutId = null;
    video.classList.remove('landing');
    document.documentElement.style.setProperty('--spaceship-float-scale', 1);
  }, returnDur);
}

export function handleVersionSpaceshipToggle(e) {
  if (e) e.stopPropagation();
  const video = document.getElementById('spaceship-video');
  if (!video) return;

  const isInFlight = (
    video.classList.contains('rising') ||
    video.classList.contains('floating-away') ||
    video.classList.contains('floating-right') ||
    video.classList.contains('returning-from-below')
  );

  if (isInFlight) {
    returnSpaceshipToBase();
  } else {
    if (video.classList.contains('landing')) {
      clearSpaceshipTimers();
      video.classList.remove('landing');
    }
    triggerSpaceshipRiseAnimation();
  }
}

export function triggerSpaceshipRiseAnimation() {
  const video = document.getElementById('spaceship-video');
  if (!video) return;

  // Prevent re-triggering if already animating
  if (video.classList.contains('rising') || video.classList.contains('landing') || video.classList.contains('floating-away') || video.classList.contains('floating-right') || video.classList.contains('returning-from-below')) return;
  
  clearSpaceshipTimers();

  const isMobile = window.innerWidth <= 767;
  const minDist = isMobile ? SPACESHIP_RISE_MIN_DISTANCE_MOBILE : SPACESHIP_RISE_MIN_DISTANCE_DESKTOP;
  const maxDist = isMobile ? SPACESHIP_RISE_MAX_DISTANCE_MOBILE : SPACESHIP_RISE_MAX_DISTANCE_DESKTOP;
  
  // Calculate random parameters
  const riseDist = Math.random() * (maxDist - minDist) + minDist;
  const riseDur = Math.random() * (SPACESHIP_RISE_MAX_DURATION_MS - SPACESHIP_RISE_MIN_DURATION_MS) + SPACESHIP_RISE_MIN_DURATION_MS;
  const landDur = Math.random() * (SPACESHIP_LAND_MAX_DURATION_MS - SPACESHIP_LAND_MIN_DURATION_MS) + SPACESHIP_LAND_MIN_DURATION_MS;
  const hoverDur = Math.random() * (SPACESHIP_HOVER_MAX_DURATION_MS - SPACESHIP_HOVER_MIN_DURATION_MS) + SPACESHIP_HOVER_MIN_DURATION_MS;

  // Inject JS CSS Variables for this specific animation loop
  document.documentElement.style.setProperty('--spaceship-rise-distance', riseDist + 'vw');
  document.documentElement.style.setProperty('--spaceship-rise-duration', riseDur + 'ms');
  document.documentElement.style.setProperty('--spaceship-land-duration', landDur + 'ms');
  document.documentElement.style.setProperty('--spaceship-float-scale', 1);

  // Trigger rise
  video.classList.remove('landing');
  video.classList.remove('floating-away');
  video.classList.remove('returning-from-below');
  video.classList.add('rising');
  
  // Hover logic then land or float right
  state.spaceshipHoverTimeoutId = setTimeout(() => {
    state.spaceshipHoverTimeoutId = null;
    const floatChance = isMobile ? SPACESHIP_FLOAT_CHANCE_MOBILE : SPACESHIP_FLOAT_CHANCE_DESKTOP;
    // 40% chance to float away instead of landing
    if (Math.random() < floatChance) {
      const floatDur = (Math.random() * (SPACESHIP_FLOAT_MAX_DURATION_MS - SPACESHIP_FLOAT_MIN_DURATION_MS) + SPACESHIP_FLOAT_MIN_DURATION_MS) * 1.5; // 50% longer for the longer away trips
      
      // Randomize float away destination (Right or Top only, never Left)
      let destX, destY;
      const dir = Math.random();
      if (dir < 0.50) {
         // Float off Right with vertical drift
         destX = 250; // vw
         destY = (Math.random() - 0.5) * 120; // +/- 60vw
      } else {
         // Float off Top with rightward drift
         destX = Math.random() * 120; // positive drift to the right (0 to +120vw)
         destY = -250; // vw
      }
      
      // Occasional slight tilt (keep it mostly straight 0deg, but 30% chance for a slight 2-8 deg tilt)
      let tilt = 0;
      if (Math.random() < 0.30) {
         tilt = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 6 + 2);
      }

      // 40% of flights (40% of 40%) slowly scale randomly between 66% and 200%
      const scaleChance = isMobile ? SPACESHIP_FLOAT_SCALE_CHANCE_MOBILE : SPACESHIP_FLOAT_SCALE_CHANCE_DESKTOP;
      const minScale = isMobile ? SPACESHIP_FLOAT_MIN_SCALE_MOBILE : SPACESHIP_FLOAT_MIN_SCALE_DESKTOP;
      const maxScale = isMobile ? SPACESHIP_FLOAT_MAX_SCALE_MOBILE : SPACESHIP_FLOAT_MAX_SCALE_DESKTOP;
      const floatScale = (Math.random() < scaleChance)
        ? (Math.random() * (maxScale - minScale) + minScale).toFixed(2)
        : 1;
      
      document.documentElement.style.setProperty('--spaceship-float-x', destX + 'vw');
      document.documentElement.style.setProperty('--spaceship-float-y', destY + 'vw');
      document.documentElement.style.setProperty('--spaceship-float-rotate', tilt + 'deg');
      document.documentElement.style.setProperty('--spaceship-float-scale', floatScale);
      document.documentElement.style.setProperty('--spaceship-float-duration', floatDur + 'ms');
      video.classList.remove('rising');
      video.classList.add('floating-away');
      
      const cleanupFloat = () => {
        if (state.spaceshipFloatCheckIntervalId) {
          clearInterval(state.spaceshipFloatCheckIntervalId);
          state.spaceshipFloatCheckIntervalId = null;
        }
        if (state.spaceshipFloatFallbackTimeoutId) {
          clearTimeout(state.spaceshipFloatFallbackTimeoutId);
          state.spaceshipFloatFallbackTimeoutId = null;
        }
        
        // Off screen right now. Teleport below left and reset scale to 100%.
        document.documentElement.style.setProperty('--spaceship-float-scale', 1);
        video.classList.remove('floating-away');
        video.classList.add('returning-from-below');
        
        // Wait a couple frames for teleport to apply without transition
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            // Now trigger landing transition back to original position
            const returnDur = Math.random() * (SPACESHIP_LAND_MAX_DURATION_MS - SPACESHIP_LAND_MIN_DURATION_MS) + SPACESHIP_LAND_MIN_DURATION_MS;
            document.documentElement.style.setProperty('--spaceship-land-duration', returnDur + 'ms');
            
            video.classList.remove('returning-from-below');
            video.classList.add('landing');
            
            state.spaceshipLandCleanupTimeoutId = setTimeout(() => {
              state.spaceshipLandCleanupTimeoutId = null;
              video.classList.remove('landing');
            }, returnDur);
          });
        });
      };

      // Fallback in case it somehow never goes off screen
      state.spaceshipFloatFallbackTimeoutId = setTimeout(cleanupFloat, floatDur);
      
      // Check every 250ms if the pixel box is entirely off camera
      state.spaceshipFloatCheckIntervalId = setInterval(() => {
        const rect = video.getBoundingClientRect();
        const isOffScreen = (
          rect.bottom < 0 ||
          rect.top > window.innerHeight ||
          rect.right < 0 ||
          rect.left > window.innerWidth
        );
        
        if (isOffScreen) {
          cleanupFloat();
        }
      }, 250);
    } else {
      // Normal land logic
      video.classList.remove('rising');
      video.classList.add('landing');
      
      // Cleanup landing class after touchdown
      state.spaceshipLandCleanupTimeoutId = setTimeout(() => {
        state.spaceshipLandCleanupTimeoutId = null;
        video.classList.remove('landing');
      }, landDur);
    }
  }, riseDur + hoverDur);
}

document.documentElement.style.setProperty('--spaceship-width-desktop', SPACESHIP_WIDTH_DESKTOP);
document.documentElement.style.setProperty('--spaceship-width-mobile', SPACESHIP_WIDTH_MOBILE);
document.documentElement.style.setProperty('--spaceship-width', window.innerWidth <= 767 ? SPACESHIP_WIDTH_MOBILE : SPACESHIP_WIDTH_DESKTOP);

document.documentElement.style.setProperty('--spaceship-bottom-desktop', SPACESHIP_BOTTOM_DESKTOP);
document.documentElement.style.setProperty('--spaceship-bottom-mobile', SPACESHIP_BOTTOM_MOBILE);
document.documentElement.style.setProperty('--spaceship-bottom', window.innerWidth <= 767 ? SPACESHIP_BOTTOM_MOBILE : SPACESHIP_BOTTOM_DESKTOP);

document.documentElement.style.setProperty('--spaceship-left-desktop', SPACESHIP_LEFT_DESKTOP);
document.documentElement.style.setProperty('--spaceship-left-mobile', SPACESHIP_LEFT_MOBILE);
document.documentElement.style.setProperty('--spaceship-left', window.innerWidth <= 767 ? SPACESHIP_LEFT_MOBILE : SPACESHIP_LEFT_DESKTOP);

document.documentElement.style.setProperty('--spaceship-crop-bottom-desktop', SPACESHIP_CROP_BOTTOM_DESKTOP);
document.documentElement.style.setProperty('--spaceship-crop-bottom-mobile', SPACESHIP_CROP_BOTTOM_MOBILE);
document.documentElement.style.setProperty('--spaceship-crop-bottom', window.innerWidth <= 767 ? SPACESHIP_CROP_BOTTOM_MOBILE : SPACESHIP_CROP_BOTTOM_DESKTOP);

const spaceshipVideoEl = document.getElementById('spaceship-video');
if (spaceshipVideoEl) {
  spaceshipVideoEl.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerSpaceshipRiseAnimation();
  });
}
