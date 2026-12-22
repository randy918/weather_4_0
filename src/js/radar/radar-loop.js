// =============================================================================
// radar/radar-loop.js
// Radar station, radar loop and precipitation activity checks.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { RADAR_PRECIPITATION_PIXEL_THRESHOLD } from '../config/forecast-config.js';
import { FORCE_DOPPLER_RADAR, RADAR_FADE_DURATION_MS, RADAR_FRAME_COUNT, RADAR_LAST_FRAME_FADE_MS, RADAR_LOOP_SPEED_MS, RAINVIEWER_COLOR_SCHEME, RAINVIEWER_PRECIPITATION_PIXEL_THRESHOLD_LEFT, RAINVIEWER_PRECIPITATION_PIXEL_THRESHOLD_RIGHT, RAINVIEWER_TILE_SIZE, RAINVIEWER_ZOOM_LEFT, RAINVIEWER_ZOOM_RIGHT } from './radar-config.js';
import { fetchWithTimeout } from '../weather/weather-data.js';
import { getTileCoords } from '../dev/debug-tools.js';

// Fetch nearest NWS radar station ID based on coordinates from the NWS Points API
export async function updateRadarStation(lat, lon) {
  try {
    const res = await fetchWithTimeout(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, {}, 4000);
    if (!res.ok) throw new Error(`NWS API error: ${res.status}`);
    const data = await res.json();
    
    const stationUrl = data.properties?.radarStation;
    if (stationUrl) {
      const parts = stationUrl.split('/');
      const stationId = parts[parts.length - 1]; // e.g. "KINX"
      if (stationId && stationId.length === 4) {
        state.currentRadarStation = stationId.toUpperCase();
        console.log(`📡 Dynamic Radar Station resolved: ${state.currentRadarStation}`);
      }
    }
  } catch (e) {
    console.warn('Unable to resolve NWS radar station for coordinates, falling back to KINX:', e);
  }
}

export function startRadarLoop(framesRight, framesLeft) {
  if (state.radarLoopIntervalId) {
    clearInterval(state.radarLoopIntervalId);
  }
  if (state.radarSweepIntervalId) {
    clearInterval(state.radarSweepIntervalId);
    state.radarSweepIntervalId = null;
  }
  const currentLoopToken = ++state.radarLoopCounter;

  let speed = RADAR_LOOP_SPEED_MS;
  const descImageEl = document.getElementById('weather-desc-image');
  if (descImageEl) {
    const computedSpeed = getComputedStyle(descImageEl).getPropertyValue('--radar-loop-speed').trim();
    if (computedSpeed) {
      const parsed = parseFloat(computedSpeed);
      if (!isNaN(parsed) && parsed > 0) {
        speed = computedSpeed.endsWith('ms') ? parsed : parsed * 1000;
      }
    }
  }

  state.currentRadarFrameIndex = 0;
  if (framesRight) {
    framesRight.forEach((frame, idx) => {
      frame.style.opacity = idx === 0 ? '1' : '0';
    });
  }
  if (framesLeft) {
    framesLeft.forEach((frame, idx) => {
      frame.style.opacity = idx === 0 ? '1' : '0';
    });
  }

  const totalFrames = (framesRight && framesRight.length) || (framesLeft && framesLeft.length) || RADAR_FRAME_COUNT;
  const sweepDuration = totalFrames * speed;
  const sweepStartTime = Date.now();

  // Set the duration CSS variable
  document.documentElement.style.setProperty('--radar-sweep-duration', `${sweepDuration}ms`);

  // Synchronize and reset the GPU-accelerated CSS keyframe animation
  document.querySelectorAll('.radar-sweep-line').forEach(line => {
    line.style.animation = 'none';
    void line.offsetWidth; // Force WebKit reflow to guarantee animation starts from 0 degrees
    line.style.animation = ''; // Fallback to stylesheet rule to start animation cleanly
  });

  // Run a low-frequency timer (every 50ms) to handle active frame opacity changes
  state.radarSweepIntervalId = setInterval(() => {
    if (currentLoopToken !== state.radarLoopCounter) {
      clearInterval(state.radarSweepIntervalId);
      return;
    }
    
    const elapsed = Date.now() - sweepStartTime;
    const progress = (elapsed % sweepDuration) / sweepDuration;
    const frameIndex = Math.floor(progress * totalFrames);
    
    // Update opacity changes only when the frame index actually rolls over
    if (frameIndex !== state.currentRadarFrameIndex) {
      state.currentRadarFrameIndex = frameIndex;
      
      if (framesRight) {
        framesRight.forEach((frame, idx) => {
          if (idx === state.currentRadarFrameIndex) {
            frame.style.zIndex = '5';
            frame.style.transitionDuration = `${RADAR_FADE_DURATION_MS}ms`;
            frame.style.opacity = '1';
          } else {
            const isLastFrameFading = (idx === totalFrames - 1) && (state.currentRadarFrameIndex < Math.ceil(RADAR_LAST_FRAME_FADE_MS / RADAR_LOOP_SPEED_MS));
            const isPrevFrame = (idx === (state.currentRadarFrameIndex - 1 + totalFrames) % totalFrames);
            
            if (isLastFrameFading || isPrevFrame) {
              frame.style.zIndex = '10';
            } else {
              frame.style.zIndex = '1';
            }
            
            if (idx === totalFrames - 1) {
              frame.style.transitionDuration = `${RADAR_LAST_FRAME_FADE_MS}ms`;
            } else {
              frame.style.transitionDuration = `${RADAR_FADE_DURATION_MS}ms`;
            }
            frame.style.opacity = '0';
          }
        });
      }
      if (framesLeft) {
        framesLeft.forEach((frame, idx) => {
          if (idx === state.currentRadarFrameIndex) {
            frame.style.zIndex = '5';
            frame.style.transitionDuration = `${RADAR_FADE_DURATION_MS}ms`;
            frame.style.opacity = '1';
          } else {
            const isLastFrameFading = (idx === totalFrames - 1) && (state.currentRadarFrameIndex < Math.ceil(RADAR_LAST_FRAME_FADE_MS / RADAR_LOOP_SPEED_MS));
            const isPrevFrame = (idx === (state.currentRadarFrameIndex - 1 + totalFrames) % totalFrames);
            
            if (isLastFrameFading || isPrevFrame) {
              frame.style.zIndex = '10';
            } else {
              frame.style.zIndex = '1';
            }
            
            if (idx === totalFrames - 1) {
              frame.style.transitionDuration = `${RADAR_LAST_FRAME_FADE_MS}ms`;
            } else {
              frame.style.transitionDuration = `${RADAR_FADE_DURATION_MS}ms`;
            }
            frame.style.opacity = '0';
          }
        });
      }
    }
  }, 50);
}

/**
 * Checks the latest radar image for precipitation color activity.
 * Returns a promise resolving to true if precipitation exceeds the threshold, or false.
 */
async function checkRadarPrecipitationActivity(zoomLevel) {
  if (!state.latestRainViewerData || !state.latestRainViewerData.radar || !state.latestRainViewerData.radar.past || state.latestRainViewerData.radar.past.length === 0) {
    console.log('📡 RainViewer: No RainViewer data cached, fallback to false.');
    return false;
  }

  return new Promise(async (resolve) => {
    try {
      const pastFrames = state.latestRainViewerData.radar.past;
      const latestFrame = pastFrames[pastFrames.length - 1];
      const host = state.latestRainViewerData.host || 'https://tilecache.rainviewer.com';
      const path = latestFrame.path;

      // Calculate coordinates and offsets dynamically to center the RainViewer map on LAT/LON
      const coords = getTileCoords(state.LAT, state.LON, zoomLevel);
      const x0 = Math.floor(coords.x);
      const y0 = Math.floor(coords.y);
      const dX = coords.x - x0;
      const dY = coords.y - y0;
      
      const x_start = (dX < 0.5) ? x0 - 1 : x0;
      const y_start = (dY < 0.5) ? y0 - 1 : y0;
      const dX_new = coords.x - x_start;
      const dY_new = coords.y - y_start;
      
      const gridLeftPct = (0.5 - dX_new) * 100;
      const gridTopPct = (0.5 - dY_new) * 100;

      const tileUrls = [
        `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomLevel}/${x_start}/${y_start}/${RAINVIEWER_COLOR_SCHEME}/0_0.png?cors=true`,
        `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomLevel}/${x_start+1}/${y_start}/${RAINVIEWER_COLOR_SCHEME}/0_0.png?cors=true`,
        `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomLevel}/${x_start}/${y_start+1}/${RAINVIEWER_COLOR_SCHEME}/0_0.png?cors=true`,
        `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomLevel}/${x_start+1}/${y_start+1}/${RAINVIEWER_COLOR_SCHEME}/0_0.png?cors=true`
      ];

      // Load all 4 images using fetch and Object URLs to bypass Safari CORS/cache issues
      const loadImage = async (url) => {
        try {
          const res = await fetch(url);
          if (!res.ok) {
            // 404 is standard for no-rain tiles
            console.log(`📡 RainViewer Info: Empty or missing tile (status ${res.status}): ${url}`);
            return null;
          }
          const blob = await res.blob();
          const objectUrl = URL.createObjectURL(blob);
          
          return new Promise((resolveImg) => {
            const img = new Image();
            img.onload = () => resolveImg({ img, objectUrl });
            img.onerror = () => {
              URL.revokeObjectURL(objectUrl);
              resolveImg(null);
            };
            img.src = objectUrl;
          });
        } catch (e) {
          console.log(`📡 RainViewer Fetch Info: Failed to fetch tile (treating as empty): ${url}`, e);
          return null;
        }
      };

      // Safety timeout for loading the tiles (6 seconds)
      const timeoutId = setTimeout(() => {
        console.error('❌ RainViewer pixel check timed out.');
        resolve(false);
      }, 6000);

      const results = await Promise.all(tileUrls.map(loadImage));
      clearTimeout(timeoutId);

      // Perform offscreen drawing
      const canvas = document.createElement('canvas');
      const size = 128; // downscale for scanning performance
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(false);
        return;
      }

      // Draw the 2x2 grid onto the canvas matching the exact layout of the widget (skipping empty tiles)
      const gridLeft = (gridLeftPct / 100) * size;
      const gridTop = (gridTopPct / 100) * size;
      const tileSize = size;

      if (results[0]) ctx.drawImage(results[0].img, gridLeft, gridTop, tileSize, tileSize);
      if (results[1]) ctx.drawImage(results[1].img, gridLeft + tileSize, gridTop, tileSize, tileSize);
      if (results[2]) ctx.drawImage(results[2].img, gridLeft, gridTop + tileSize, tileSize, tileSize);
      if (results[3]) ctx.drawImage(results[3].img, gridLeft + tileSize, gridTop + tileSize, tileSize, tileSize);

      // Revoke the temporary Object URLs immediately to avoid memory leaks
      results.forEach(res => {
        if (res && res.objectUrl) {
          URL.revokeObjectURL(res.objectUrl);
        }
      });

      // Scan pixels within the circular viewport (centered at size/2, size/2 with radius size/2)
      const imgData = ctx.getImageData(0, 0, size, size);
      const pixels = imgData.data;
      const radius = size / 2;
      const cx = size / 2;
      const cy = size / 2;

      const rootStyle = getComputedStyle(document.documentElement);
      const mR_val = parseFloat(rootStyle.getPropertyValue('--radar-matrix-r').trim() || '3.0');
      const mG_val = parseFloat(rootStyle.getPropertyValue('--radar-matrix-g').trim() || '0.0');
      const mB_val = parseFloat(rootStyle.getPropertyValue('--radar-matrix-b').trim() || '-5.0');
      const mOffset_val = parseFloat(rootStyle.getPropertyValue('--radar-matrix-offset').trim() || '-0.6');

      let precipitationPixelCount = 0;

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          // Check if pixel is within the circular bounds
          const dx = x - cx;
          const dy = y - cy;
          if (dx * dx + dy * dy <= radius * radius) {
            const idx = (y * size + x) * 4;
            const r_val = pixels[idx] / 255;
            const g_val = pixels[idx + 1] / 255;
            const b_val = pixels[idx + 2] / 255;
            const a_val = pixels[idx + 3] / 255;
            
            // Apply the exact SVG "remove-blue-haze" filter matrix and transfer math in JS
            // to only count pixels that are visible to the user (isolating yellow/orange/red storm cores)
            const a_prime = mR_val * r_val + mG_val * g_val + mB_val * b_val + 1.0 * a_val + mOffset_val;
            const a_double_prime = a_prime * 10.0 - 4.0;
            
            if (a_double_prime > 0.1) {
              precipitationPixelCount++;
            }
          }
        }
      }

      // Read threshold dynamically from CSS variables, falling back to JS constants
      let threshold = 300;
      if (zoomLevel === RAINVIEWER_ZOOM_LEFT) {
        const cssVal = rootStyle.getPropertyValue('--radar-threshold-left').trim();
        threshold = cssVal ? parseInt(cssVal, 10) : RAINVIEWER_PRECIPITATION_PIXEL_THRESHOLD_LEFT;
      } else {
        const cssVal = rootStyle.getPropertyValue('--radar-threshold-right').trim();
        threshold = cssVal ? parseInt(cssVal, 10) : RAINVIEWER_PRECIPITATION_PIXEL_THRESHOLD_RIGHT;
      }

      console.log(`📡 RainViewer Pixel Check (Zoom ${zoomLevel} Circle): Found ${precipitationPixelCount} active pixels (Threshold is ${threshold})`);
      
      if (!window.RadarDebug) {
        window.RadarDebug = { leftCount: 0, rightCount: 0, leftActive: false, rightActive: false, lastError: 'None', thresholdLeft: 0, thresholdRight: 0 };
      }
      if (zoomLevel === RAINVIEWER_ZOOM_LEFT) {
        window.RadarDebug.leftCount = precipitationPixelCount;
        window.RadarDebug.leftActive = precipitationPixelCount >= threshold;
        window.RadarDebug.thresholdLeft = threshold;
      } else {
        window.RadarDebug.rightCount = precipitationPixelCount;
        window.RadarDebug.rightActive = precipitationPixelCount >= threshold;
        window.RadarDebug.thresholdRight = threshold;
      }

      resolve(precipitationPixelCount >= threshold);
    } catch (e) {
      console.error('❌ RainViewer pixel check failed during analysis:', e);
      if (!window.RadarDebug) {
        window.RadarDebug = { leftCount: 0, rightCount: 0, leftActive: false, rightActive: false, lastError: 'None', thresholdLeft: 0, thresholdRight: 0 };
      }
      window.RadarDebug.lastError = e.message || String(e);
      resolve(false);
    }
  });
}

/**
 * Helper check: Checks if precipitation is active right now or if a weather alert is present.
 */
function isPrecipitationActiveNow(data) {
  if (!data) return false;
  
  // 1. Current weather condition ID indicates rain/storm/snow (OpenWeather codes: 2xx = Storm, 3xx = Drizzle, 5xx = Rain, 6xx = Snow)
  const currentId = data.current?.weather?.[0]?.id;
  if (currentId && (currentId >= 200 && currentId < 700)) {
    console.log(`🌧️ activeNow Check: Current weather ID ${currentId} indicates precipitation.`);
    return true;
  }

  // 2. Current rain/snow volume > 0.01mm
  const currentRain = data.current?.rain?.['1h'] || data.current?.rain || 0;
  const currentSnow = data.current?.snow?.['1h'] || data.current?.snow || 0;
  if (currentRain > 0.01 || currentSnow > 0.01) {
    console.log(`🌧️ activeNow Check: Current rain/snow volume > 0.`);
    return true;
  }

  // 3. Active weather alerts (e.g. Tornado, Severe Thunderstorm watch/warning)
  if (data.alerts && data.alerts.length > 0) {
    const activePrecipAlert = data.alerts.some(alert => {
      const event = (alert.event || '').toLowerCase();
      return event.includes('thunderstorm') ||
             event.includes('tornado') ||
             event.includes('flood') ||
             event.includes('storm') ||
             event.includes('winter') ||
             event.includes('blizzard') ||
             event.includes('snow') ||
             event.includes('rain') ||
             event.includes('squall') ||
             event.includes('hail');
    });
    if (activePrecipAlert) {
      console.log(`🌧️ activeNow Check: Active storm/precipitation weather alert detected.`);
      return true;
    }
  }

  return false;
}

export async function determineRadarStatus(data) {
  if (FORCE_DOPPLER_RADAR) {
    console.log(`📡 Dynamic Radar: FORCE_DOPPLER_RADAR is enabled.`);
    return { left: true, right: true };
  }
  
  // Check Left Circle (Zoom 6)
  const leftActive = await checkRadarPrecipitationActivity(RAINVIEWER_ZOOM_LEFT);
  
  // Check Right Circle (Zoom 7)
  const rightActive = await checkRadarPrecipitationActivity(RAINVIEWER_ZOOM_RIGHT);
  
  // Fallback checks (current precipitation active now)
  const activeNow = isPrecipitationActiveNow(data);
  
  let fallbackHourly = false;
  // Check hourly forecast for the next 3 hours (hours 0, 1, 2)
  const hourly = data.hourly || [];
  for (let i = 0; i < Math.min(3, hourly.length); i++) {
    const hour = hourly[i];
    const hourId = hour.weather?.[0]?.id;
    const hourPop = hour.pop || 0;
    const hourRain = hour.rain?.['1h'] || hour.rain || 0;
    const hourSnow = hour.snow?.['1h'] || hour.snow || 0;

    if (hourId && (hourId >= 200 && hourId < 700) && (hourPop > 0.30 || hourRain > 0.1 || hourSnow > 0.1)) {
      fallbackHourly = true;
      break;
    }
  }
  
  const finalLeft = leftActive || activeNow || fallbackHourly;
  const finalRight = rightActive || activeNow || fallbackHourly;
  
  if (!window.RadarDebug) {
    window.RadarDebug = { leftCount: 0, rightCount: 0, leftActive: false, rightActive: false, lastError: 'None', thresholdLeft: 0, thresholdRight: 0 };
  }
  window.RadarDebug.activeNow = activeNow;
  window.RadarDebug.fallbackHourly = fallbackHourly;
  
  return { left: finalLeft, right: finalRight };
}

// Expose diagnostic tool to browser console
window.testRadar = async () => {
  console.log("🔍 Running radar diagnostic test...");
  if (!state.currentRadarStation) {
    console.error("❌ No radar station is currently resolved.");
    return;
  }
  const rawUrl = `https://radar.weather.gov/ridge/standard/${state.currentRadarStation}_0.gif?t=${Date.now()}`;
  const proxyUrl = `https://images.weserv.nl/?url=${encodeURIComponent(rawUrl)}`;
  
  console.log(`📡 Fetching radar image from proxy: ${proxyUrl}`);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      const size = 80;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        console.error("❌ Failed to get 2D canvas context.");
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      const imgData = ctx.getImageData(0, 0, size, size);
      const pixels = imgData.data;
      
      let precipPixels = 0;
      let baseMapPixels = 0;
      const colorsSample = [];
      
      const getHsl = (r, g, b) => {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        if (max === min) {
          h = s = 0;
        } else {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
          }
          h /= 6;
        }
        return [h * 360, s * 100, l * 100];
      };

      for (let y = 10; y < 68; y++) {
        for (let x = 0; x < size; x++) {
          const idx = (y * size + x) * 4;
          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];
          const a = pixels[idx + 3];
          
          if (a < 50) continue;
          
          const [h, s, l] = getHsl(r, g, b);
          
          if (s > 45 && l > 20 && l < 85) {
            precipPixels++;
            if (colorsSample.length < 5) {
              colorsSample.push({ rgb: `rgb(${r},${g},${b})`, hsl: `hsl(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%)` });
            }
          } else {
            baseMapPixels++;
          }
        }
      }
      
      console.log(`📊 DIAGNOSTIC RESULTS for ${state.currentRadarStation}:`);
      console.log(`   - Cropped Area Size: 4,640 pixels`);
      console.log(`   - Base Map / Background pixels: ${baseMapPixels}`);
      console.log(`   - Precipitation / Echo pixels: ${precipPixels}`);
      console.log(`   - Configured Threshold: ${RADAR_PRECIPITATION_PIXEL_THRESHOLD}`);
      console.log(`   - Decision: ${precipPixels >= RADAR_PRECIPITATION_PIXEL_THRESHOLD ? "🔴 TRIGGER RADAR MODE" : "🟢 SHOW SCROLLING MONTH"}`);
      if (colorsSample.length > 0) {
        console.log(`   - Sample Precipitation Colors found:`, colorsSample);
      }
    } catch (e) {
      console.error("❌ Diagnostic analysis failed:", e);
    }
  };
  img.onerror = (e) => console.error("❌ Failed to load radar image for diagnostics:", e);
  img.src = proxyUrl;
};
