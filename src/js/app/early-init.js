// =============================================================================
// app/early-init.js
// Startup work that runs as soon as the body exists (canvases, alerts, starfield).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { initScrollToBottomButton, initScrollToTopButton } from '../ui/scroll-nav.js';
import { initStarfield } from '../starfield/starfield.js';
import { initRainCanvas, initSnowCanvas } from '../precipitation/precipitation.js';
import { initAlertsContainer } from '../alerts/alerts-container.js';

if (document.body) {
  initAlertsContainer();
  initRainCanvas();
  initSnowCanvas();
  initStarfield();
  if (typeof initScrollToTopButton === 'function') initScrollToTopButton();
  // Initialize fragile elements with starting position
  const moon = document.getElementById('moon-phase-img');
  const descImg = document.getElementById('weather-desc-image');
  const descImgLeft = document.getElementById('weather-desc-image-left');
  const windArrow = document.getElementById('wind-direction-arrow');
  const clockHands = document.getElementById('analog-clock');
  const baroGauge = document.getElementById('barometric-pressure-gauge');
  const gradientUpper = document.querySelector('.scrolling-gradient-overlay');
  const gradientLower = document.querySelector('.scrolling-gradient-overlay-lower');
  const starfieldContainer = document.getElementById('starfield-container');
  const rainCanvas = document.getElementById('weather-rain-canvas');
  if (moon) moon.style.setProperty('--alert-push', '0vw');
  if (descImg) descImg.style.setProperty('--alert-push', '0vw');
  if (descImgLeft) descImgLeft.style.setProperty('--alert-push', '0vw');
  if (windArrow) windArrow.style.setProperty('--alert-push', '0vw');
  if (clockHands) clockHands.style.setProperty('--alert-push', '0vw');
  if (baroGauge) baroGauge.style.setProperty('--alert-push', '0vw');
  if (gradientUpper) gradientUpper.style.setProperty('--alert-push', '0vw');
  if (gradientLower) gradientLower.style.setProperty('--alert-push', '0vw');
  if (starfieldContainer) starfieldContainer.style.setProperty('--alert-push', '0vw');
  if (rainCanvas) rainCanvas.style.setProperty('--alert-push', '0vw');
  document.documentElement.style.setProperty('--alert-push', '0vw');
  setTimeout(() => document.body.classList.add('transitions-ready'), 100);
} else {
  document.addEventListener('DOMContentLoaded', () => {
    initAlertsContainer();
    initRainCanvas();
    initSnowCanvas();
    initStarfield();
    if (typeof initScrollToTopButton === 'function') initScrollToTopButton();
    if (typeof initScrollToBottomButton === 'function') initScrollToBottomButton();
    // Initialize fragile elements with starting position
    const moon = document.getElementById('moon-phase-img');
    const descImg = document.getElementById('weather-desc-image');
    const descImgLeft = document.getElementById('weather-desc-image-left');
    const windArrow = document.getElementById('wind-direction-arrow');
    const clockHands = document.getElementById('analog-clock');
    const baroGauge = document.getElementById('barometric-pressure-gauge');
    const gradientUpper = document.querySelector('.scrolling-gradient-overlay');
    const gradientLower = document.querySelector('.scrolling-gradient-overlay-lower');
    const starfieldContainer = document.getElementById('starfield-container');
    const rainCanvas = document.getElementById('weather-rain-canvas');
    if (moon) moon.style.setProperty('--alert-push', '0vw');
    if (descImg) descImg.style.setProperty('--alert-push', '0vw');
    if (descImgLeft) descImgLeft.style.setProperty('--alert-push', '0vw');
    if (windArrow) windArrow.style.setProperty('--alert-push', '0vw');
    if (clockHands) clockHands.style.setProperty('--alert-push', '0vw');
    if (baroGauge) baroGauge.style.setProperty('--alert-push', '0vw');
    if (gradientUpper) gradientUpper.style.setProperty('--alert-push', '0vw');
    if (gradientLower) gradientLower.style.setProperty('--alert-push', '0vw');
    if (starfieldContainer) starfieldContainer.style.setProperty('--alert-push', '0vw');
    if (rainCanvas) rainCanvas.style.setProperty('--alert-push', '0vw');
    document.documentElement.style.setProperty('--alert-push', '0vw');
    setTimeout(() => document.body.classList.add('transitions-ready'), 100);
  });
}
