// =============================================================================
// ui/last-updated.js
// Weather last-updated line.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { getFooterApiCreditsText } from './footer.js';
import { updateLocationSwitcherDisplay } from './location-switcher.js';
import { updateVersionDisplay } from './version-display.js';

// update a small "last-updated" indicator in the DOM (creates it if missing)
export function updateLastUpdated(date) {
  const container = document.querySelector('main') || document.body;
  const id = 'weather-last-updated';
  let span = document.getElementById(id);
  
  // Format date to have lowercase am/pm and NO SECONDS
  const text = date ? date.toLocaleString('en-US', {
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: '2-digit'
  }).replace(' PM', ' pm').replace(' AM', ' am') : '';
  
  // Safely grab the timestamp injected by Vite during the build process
  const appBuildDate = typeof __APP_BUILD_DATE__ !== 'undefined' ? __APP_BUILD_DATE__ : 'Local Dev Mode';

  // Render or update the Location Switcher directly below Earth image / spacer
  updateLocationSwitcherDisplay();

  const mainContainer = document.querySelector('main.content') || document.querySelector('main') || document.body;

  // Position F/C format buttons directly BELOW location switcher in mainContainer
  const btnContainer = document.getElementById('temp-format-buttons');
  const locSwitcher = document.getElementById('weather-location-switcher');
  if (btnContainer && locSwitcher && locSwitcher.parentNode === mainContainer) {
    if (locSwitcher.nextSibling !== btnContainer) {
      mainContainer.insertBefore(btnContainer, locSwitcher.nextSibling);
    }
  } else if (btnContainer && btnContainer.parentNode !== mainContainer) {
    mainContainer.appendChild(btnContainer);
  }

  // Render or update the Version indicator directly BELOW format buttons in mainContainer
  updateVersionDisplay();
  const versionEl = document.getElementById('weather-version');
  const versionAnchor = (btnContainer && btnContainer.parentNode === mainContainer) ? btnContainer :
                        ((locSwitcher && locSwitcher.parentNode === mainContainer) ? locSwitcher : null);
  if (versionEl && versionAnchor && versionAnchor.parentNode === mainContainer) {
    if (versionAnchor.nextSibling !== versionEl) {
      mainContainer.insertBefore(versionEl, versionAnchor.nextSibling);
    }
  } else if (versionEl && versionEl.parentNode !== mainContainer) {
    mainContainer.appendChild(versionEl);
  }

  const footerCreditsText = getFooterApiCreditsText();
  const footerCreditsHtml = footerCreditsText ? `<br>${footerCreditsText}` : '';

  if (span) {
    span.innerHTML = `Weather last updated: ${text}<br>App last updated: ${appBuildDate}${footerCreditsHtml}`;
    span.style.fontSize = '1.6875vw';
    span.style.color = 'white';
    span.style.opacity = '1';
    span.style.marginTop = '0vw';
  } else {
    span = document.createElement('div');
    span.id = id;
    span.innerHTML = `Weather last updated: ${text}<br>App last updated: ${appBuildDate}${footerCreditsHtml}`;
    span.style.position = 'relative'; // Normal document flow
    span.style.margin = `0 auto 0`;
    span.style.paddingBottom = '4vw';
    span.style.width = '100%';
    span.style.fontSize = '1.6875vw'; // 75% of 2.25vw
    span.style.fontFamily = "'light', sans-serif";
    span.style.color = 'white';
    span.style.opacity = '0'; // Start invisible to prevent initialization flash
    span.style.transition = 'opacity 1s ease'; // Smooth fade in
    span.style.lineHeight = '1.5';
    span.style.textAlign = 'center';
    span.style.pointerEvents = 'none';
    span.style.zIndex = '10';
  }

  // Position #weather-last-updated at the VERY BOTTOM below version / format buttons / location switcher in mainContainer
  const bottomTarget = (versionEl && versionEl.parentNode === mainContainer) ? versionEl :
                       ((btnContainer && btnContainer.parentNode === mainContainer) ? btnContainer :
                       ((locSwitcher && locSwitcher.parentNode === mainContainer) ? locSwitcher : null));
  if (bottomTarget && bottomTarget.parentNode === mainContainer) {
    if (bottomTarget.nextSibling !== span) {
      mainContainer.insertBefore(span, bottomTarget.nextSibling);
    }
  } else if (span.parentNode !== mainContainer) {
    mainContainer.appendChild(span);
  }
}
