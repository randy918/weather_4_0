// =============================================================================
// forecast/condition-tooltip.js
// Weather condition tooltip.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { CONDITION_TOOLTIP_ENABLED } from '../config/hourly-config.js';

// Helper to format weather description into Title Case (e.g. "Overcast Clouds")
export function formatWeatherCondition(desc) {
  if (!desc || typeof desc !== 'string') return '';
  return desc
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// Weather Condition Tooltip Manager (shared by 24-hour and 8-day image cells)
let conditionTooltipTimer = null;
let lastConditionTouchTime = 0;

function getConditionTooltipElement() {
  let el = document.getElementById('weather-condition-tooltip');
  if (!el) {
    el = document.createElement('div');
    el.id = 'weather-condition-tooltip';
    el.className = 'weather-condition-tooltip';
    document.body.appendChild(el);
  }
  return el;
}

function showConditionTooltip(targetEl, text) {
  if (!CONDITION_TOOLTIP_ENABLED || !text) return;
  const tooltip = getConditionTooltipElement();
  tooltip.textContent = text;
  tooltip.style.left = '0px';
  tooltip.style.top = '0px';
  tooltip.classList.add('visible');

  if (conditionTooltipTimer) {
    clearTimeout(conditionTooltipTimer);
    conditionTooltipTimer = null;
  }

  const rect = targetEl.getBoundingClientRect();
  const tipWidth = tooltip.offsetWidth || 100;
  const halfWidth = tipWidth / 2;
  const margin = 8;
  let targetX = rect.left + rect.width / 2;

  // Keep within horizontal screen bounds
  if (targetX - halfWidth < margin) {
    targetX = margin + halfWidth;
  } else if (targetX + halfWidth > window.innerWidth - margin) {
    targetX = window.innerWidth - margin - halfWidth;
  }

  tooltip.style.left = `${targetX}px`;

  // Position above target, or below if too close to top edge
  if (rect.top - (tooltip.offsetHeight || 30) < 10) {
    tooltip.style.top = `${rect.bottom}px`;
    tooltip.classList.add('tooltip-below');
  } else {
    tooltip.style.top = `${rect.top}px`;
    tooltip.classList.remove('tooltip-below');
  }

  // Auto-hide after 3 seconds on mobile touch / tap
  conditionTooltipTimer = setTimeout(() => {
    hideConditionTooltip();
  }, 3000);
}

function hideConditionTooltip() {
  if (conditionTooltipTimer) {
    clearTimeout(conditionTooltipTimer);
    conditionTooltipTimer = null;
  }
  const tooltip = document.getElementById('weather-condition-tooltip');
  if (tooltip) {
    tooltip.classList.remove('visible');
  }
}

export function attachConditionTooltipEvents(el, formattedDesc) {
  if (!el || !formattedDesc) return;
  el.dataset.weatherDesc = formattedDesc;
  el.addEventListener('touchstart', () => {
    lastConditionTouchTime = Date.now();
    showConditionTooltip(el, formattedDesc);
  }, { passive: true });
  el.addEventListener('mouseenter', () => {
    if (Date.now() - lastConditionTouchTime < 1000) return;
    showConditionTooltip(el, formattedDesc);
  });
  el.addEventListener('mouseleave', () => {
    if (Date.now() - lastConditionTouchTime < 1000) return;
    hideConditionTooltip();
  });
  el.addEventListener('click', (e) => {
    if (Date.now() - lastConditionTouchTime < 800) {
      e.stopPropagation();
      return;
    }
    showConditionTooltip(el, formattedDesc);
    e.stopPropagation();
  });
}

// Dismiss tooltip on global scroll or touch elsewhere
if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => {
    if (Date.now() - lastConditionTouchTime < 150) return;
    hideConditionTooltip();
  }, { passive: true });
  document.addEventListener('touchstart', (e) => {
    if (!e.target.closest('.hourly-image') && !e.target.closest('.forecast-image-cell')) {
      hideConditionTooltip();
    }
  }, { passive: true });
}
