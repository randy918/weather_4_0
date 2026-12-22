// =============================================================================
// layout/fragile-elements.js
// Repositions fragile elements when alerts push the layout down.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { updateLowerGradientPosition } from '../ui/gradient-overlays.js';
import { updateStarfieldMask } from '../starfield/starfield.js';

// Helper function to update the position of fragile elements based on total banner height
// Store the current wind arrow rotation globally so we can reapply it
state.currentWindArrowRotation = 0;

export function updateFragileElementsPosition() {
  const alertsContainer = document.getElementById('alerts-container');
  const rainBanner = document.getElementById('rain-forecast-banner');
  
  // Calculate total banner height
  let totalHeight = 0;
  
  if (alertsContainer) {
    const alertHeight = parseFloat(alertsContainer.style.height) || 0;
    totalHeight += alertHeight;
  }
  
  if (rainBanner) {
    const rainHeight = parseFloat(rainBanner.style.height) || 0;
    totalHeight += rainHeight;
  }
  
  // Update the fragile elements
  const moon = document.getElementById('moon-phase-img');
  const descImg = document.getElementById('weather-desc-image');
  const windArrow = document.getElementById('wind-direction-arrow');
  const clockHands = document.getElementById('analog-clock');
  const baroGauge = document.getElementById('barometric-pressure-gauge');
  const gradientUpper = document.querySelector('.scrolling-gradient-overlay');
  const gradientLower = document.querySelector('.scrolling-gradient-overlay-lower');
  const starfieldContainer = document.getElementById('starfield-container');
  
  const pushValue = `${totalHeight}vw`;
  
  if (moon) {
    moon.style.setProperty('--alert-push', pushValue);
  }
  if (descImg) {
    descImg.style.setProperty('--alert-push', pushValue);
  }
  const descImgLeft = document.getElementById('weather-desc-image-left');
  if (descImgLeft) {
    descImgLeft.style.setProperty('--alert-push', pushValue);
  }
  if (windArrow) {
    windArrow.style.setProperty('--alert-push', pushValue);
    // Only set CSS variable, don't override transform - let CSS transition handle the animation
  }
  if (clockHands) {
    clockHands.style.setProperty('--alert-push', pushValue);
  }
  if (baroGauge) {
    baroGauge.style.setProperty('--alert-push', pushValue);
  }
  if (gradientUpper) {
    gradientUpper.style.setProperty('--alert-push', pushValue);
  }
  if (gradientLower) {
    gradientLower.style.setProperty('--alert-push', pushValue);
  }
  if (starfieldContainer) {
    starfieldContainer.style.setProperty('--alert-push', pushValue);
  }
  const rainCanvas = document.getElementById('weather-rain-canvas');
  if (rainCanvas) {
    rainCanvas.style.setProperty('--alert-push', pushValue);
  }
  const topLeftVersion = document.getElementById('top-left-version');
  if (topLeftVersion) {
    topLeftVersion.style.setProperty('--alert-push', pushValue);
  }
  document.documentElement.style.setProperty('--alert-push', pushValue);
  updateLowerGradientPosition();
  setTimeout(updateStarfieldMask, 50);
  setTimeout(updateStarfieldMask, 1050);
  
  console.log(`Fragile elements pushed down by ${totalHeight}vw`);
}
