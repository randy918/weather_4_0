// =============================================================================
// dev/debug-tools.js
// Debug panel and test helpers.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { RAINVIEWER_ZOOM_LEFT, RAINVIEWER_ZOOM_RIGHT } from '../radar/radar-config.js';
import { updateAlerts } from '../alerts/update-alerts.js';

// =========================================================================
// DISPOSABLE ALERT BANNER TEST
// Easily delete or comment out this block when you are done testing!
// =========================================================================
function testAlertBanner() {
  // 1. Create a fake API response with an alert
  const fakeData = {
    alerts: [
      { 
        event: "SEVERE THUNDERSTORM WATCH",
        description: "THE NATIONAL WEATHER SERVICE HAS ISSUED SEVERE THUNDERSTORM WATCH 123 IN EFFECT UNTIL 8 PM CDT THIS EVENING FOR THE FOLLOWING AREAS...\n\nIN OKLAHOMA THIS WATCH INCLUDES 14 COUNTIES\n\nIN NORTHEAST OKLAHOMA\n\nCRAIG                CREEK               DELAWARE\nMAYES                NOWATA              OSAGE\nOTTAWA               PAWNEE              ROGERS\nTULSA                WASHINGTON\n\nIN OSAGE NATION\n\nOSAGE NATION\n\nTHIS INCLUDES THE CITIES OF BARTLESVILLE, CLAREMORE, JAY, MIAMI, NOWATA, PAWHUSKA, PAWNEE, PRYOR, SAPULPA, TULSA, AND VINITA.",
        end: Math.floor(Date.now() / 1000) + (3600) // Expires 1 hour from now
      }
    ]
  };
  
  // 2. Call the alert function to slide down the banner and moon smoothly
  updateAlerts(fakeData);
  
  // 3. After 15 seconds, clear the alert to slide them back up (giving you time to click it)
  setTimeout(() => { updateAlerts({ alerts: [] }); }, 15000);
}

// STAGE 2: Test banner turned OFF. App is now using live weather data!
// setTimeout(testAlertBanner, 2000);

export function getTileCoords(lat, lon, zoom) {
  const latRad = lat * Math.PI / 180;
  const n = Math.pow(2, zoom);
  const x = n * ((lon + 180) / 360);
  const y = n * (1 - (Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI)) / 2;
  return { x, y };
}

function updateDebugPanel(data) {
  let debugEl = document.getElementById('radar-debug-panel');
  if (!debugEl) {
    debugEl = document.createElement('div');
    debugEl.id = 'radar-debug-panel';
    debugEl.style.cssText = 'position:fixed; bottom:10px; left:10px; background:rgba(0,0,0,0.85); color:#00ff00; font-family:monospace; font-size:10px; padding:10px; border-radius:4px; z-index:999999; border:1px solid #333; pointer-events:auto; cursor:pointer; line-height:1.4;';
    debugEl.addEventListener('click', () => { debugEl.style.display = 'none'; });
    document.body.appendChild(debugEl);
  }
  const currentId = data?.current?.weather?.[0]?.id || 'N/A';
  const currentDesc = data?.current?.weather?.[0]?.description || 'N/A';
  const activeNow = window.RadarDebug?.activeNow ?? 'N/A';
  const fallbackHourly = window.RadarDebug?.fallbackHourly ?? 'N/A';
  const leftCount = window.RadarDebug?.leftCount ?? 0;
  const rightCount = window.RadarDebug?.rightCount ?? 0;
  const leftActive = window.RadarDebug?.leftActive ?? false;
  const rightActive = window.RadarDebug?.rightActive ?? false;
  const thresholdLeft = window.RadarDebug?.thresholdLeft ?? 0;
  const thresholdRight = window.RadarDebug?.thresholdRight ?? 0;
  const lastError = window.RadarDebug?.lastError ?? 'None';

  debugEl.innerHTML = `
      <b>📡 RADAR DEBUG PANEL (Click to dismiss)</b><br/>
      Location: ${state.LAT.toFixed(4)}, ${state.LON.toFixed(4)}<br/>
      RainViewer Data: ${state.latestRainViewerData ? 'LOADED' : 'FAILED/NULL'}<br/>
      Weather: ID ${currentId} (${currentDesc})<br/>
      activeNow: ${activeNow} | hourly: ${fallbackHourly}<br/>
      Left Zoom ${RAINVIEWER_ZOOM_LEFT}: Active=${leftActive} (${leftCount}px / limit ${thresholdLeft})<br/>
      Right Zoom ${RAINVIEWER_ZOOM_RIGHT}: Active=${rightActive} (${rightCount}px / limit ${thresholdRight})<br/>
      SHOW_LEFT: ${state.SHOW_DOPPLER_RADAR_LEFT} | SHOW_RIGHT: ${state.SHOW_DOPPLER_RADAR_RIGHT}<br/>
      Last Error: ${lastError}
    `;
}
