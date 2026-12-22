// =============================================================================
// precipitation/precipitation.js
// Full-screen rain and snow canvases.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { forceRain, forceSnow } from '../core/settings.js';
import { RAIN_AREA_HEIGHT_DESKTOP, RAIN_AREA_HEIGHT_MOBILE, RAIN_DROP_HEAD_OPACITY, RAIN_DROP_SPEED, RAIN_DROP_TAIL_LENGTH_VW, RAIN_DROP_TAIL_OPACITY, RAIN_DROP_WIDTH, RAIN_ENABLED, RAIN_HEAVY_THRESHOLD_MM, RAIN_LIGHT_THRESHOLD_MM, RAIN_MAX_SPAWN_INTERVAL_MS, RAIN_MIN_SPAWN_INTERVAL_MS, RAIN_WIND_TILT_RATIO } from '../rain/rain-config.js';
import { SNOW_DIAL_MASK_PERCENT, SNOW_ENABLED, SNOW_FLAKE_DRIFT_AMPLITUDE, SNOW_FLAKE_OPACITY_MAX, SNOW_FLAKE_OPACITY_MIN, SNOW_FLAKE_RADIUS_MAX_DESKTOP, SNOW_FLAKE_RADIUS_MAX_MOBILE, SNOW_FLAKE_RADIUS_MIN_DESKTOP, SNOW_FLAKE_RADIUS_MIN_MOBILE, SNOW_FLAKE_SPEED_MAX, SNOW_FLAKE_SPEED_MIN, SNOW_HEAVY_THRESHOLD_MM, SNOW_LIGHT_THRESHOLD_MM, SNOW_MAX_SPAWN_INTERVAL_MS, SNOW_MIN_SPAWN_INTERVAL_MS, SNOW_WIND_DRIFT_RATIO } from '../snow/snow-config.js';

export function updateRainAnimationState(data) {
  if (!data) return;
  
  // Retrieve precipitation (to-the-minute if available, otherwise current hourly)
  let precipitation = 0;
  if (data.minutely && data.minutely.length > 0) {
    precipitation = data.minutely[0].precipitation || 0;
  } else if (data.current?.rain) {
    precipitation = data.current.rain['1h'] || data.current.rain['3h'] / 3 || 0;
  }
  
  if (precipitation >= RAIN_LIGHT_THRESHOLD_MM) {
    state.isRainingCurrently = true;
    
    // Calculate dynamic interval (linear interpolation between min and max based on rain rate)
    const ratio = Math.min((precipitation - RAIN_LIGHT_THRESHOLD_MM) / (RAIN_HEAVY_THRESHOLD_MM - RAIN_LIGHT_THRESHOLD_MM), 1.0);
    state.currentRainSpawnIntervalMs = RAIN_MAX_SPAWN_INTERVAL_MS - ratio * (RAIN_MAX_SPAWN_INTERVAL_MS - RAIN_MIN_SPAWN_INTERVAL_MS);
  } else {
    state.isRainingCurrently = false;
    state.currentRainSpawnIntervalMs = RAIN_MAX_SPAWN_INTERVAL_MS; // Fallback to max interval
  }
  
  document.documentElement.style.setProperty('--rain-spawn-interval-ms', state.currentRainSpawnIntervalMs + 'ms');
  console.log(`🌧️ Rain animation state updated: isRainingCurrently=${state.isRainingCurrently}, precipitation=${precipitation} mm/h, spawnInterval=${state.currentRainSpawnIntervalMs.toFixed(0)}ms`);
}

export function updateSnowAnimationState(data) {
  if (!data) return;
  
  // Check if the current weather ID indicates snow (6xx)
  const currentId = data.current?.weather?.[0]?.id;
  const isSnowId = currentId && (currentId >= 600 && currentId < 700);
  
  let snowPrecipitation = 0;
  if (data.current?.snow) {
    snowPrecipitation = data.current.snow['1h'] || data.current.snow['3h'] / 3 || 0;
  } else if (isSnowId && data.minutely && data.minutely.length > 0) {
    // If condition is snow, minutely precipitation represents snow
    snowPrecipitation = data.minutely[0].precipitation || 0;
  }
  
  if (snowPrecipitation >= SNOW_LIGHT_THRESHOLD_MM) {
    state.isSnowingCurrently = true;
    const ratio = Math.min((snowPrecipitation - SNOW_LIGHT_THRESHOLD_MM) / (SNOW_HEAVY_THRESHOLD_MM - SNOW_LIGHT_THRESHOLD_MM), 1.0);
    state.currentSnowSpawnIntervalMs = SNOW_MAX_SPAWN_INTERVAL_MS - ratio * (SNOW_MAX_SPAWN_INTERVAL_MS - SNOW_MIN_SPAWN_INTERVAL_MS);
  } else {
    state.isSnowingCurrently = false;
    state.currentSnowSpawnIntervalMs = SNOW_MAX_SPAWN_INTERVAL_MS;
  }
  
  document.documentElement.style.setProperty('--snow-spawn-interval-ms', state.currentSnowSpawnIntervalMs + 'ms');
  console.log(`❄️ Snow animation state updated: isSnowingCurrently=${state.isSnowingCurrently}, snowPrecipitation=${snowPrecipitation} mm/h, spawnInterval=${state.currentSnowSpawnIntervalMs.toFixed(0)}ms`);
}








function createDrop(canvas, startY) {
  // Get current wind parameters from API data
  const windSpeed = state.lastWeatherData?.current?.wind_speed || 0;
  const windDeg = state.lastWeatherData?.current?.wind_deg || 0;
  
  // Calculate East-West component of wind speed in mph
  // In meteorology, deg is the direction the wind is COMING FROM.
  // So u-component (East-West wind speed, positive blowing East, negative blowing West) is:
  const windDegRad = (windDeg * Math.PI) / 180;
  const u = -windSpeed * Math.sin(windDegRad);
  
  // Convert to tilt in degrees: 1 mph of East-West wind = 1 degree of tilt (via RAIN_WIND_TILT_RATIO)
  const tiltDegrees = u * RAIN_WIND_TILT_RATIO;
  
  // Fall path angle: 90 degrees is straight down, < 90 tilts right, > 90 tilts left
  const dropAngleDeg = 90 - tiltDegrees;
  const angleRad = (dropAngleDeg * Math.PI) / 180;
  
  return {
    x: Math.random() * canvas.width,
    y: startY,
    speed: RAIN_DROP_SPEED * (0.8 + Math.random() * 0.4),
    angleRad: angleRad,
    
    update() {
      this.x += this.speed * Math.cos(this.angleRad);
      this.y += this.speed * Math.sin(this.angleRad);
    },
    
    isOffScreen(endY) {
      const tailLength = window.innerWidth * (RAIN_DROP_TAIL_LENGTH_VW / 100);
      const tailY = this.y - tailLength * Math.sin(this.angleRad);
      return tailY > endY || this.x > canvas.width + tailLength || this.x < -tailLength;
    },
    
    draw(ctx) {
      const tailLength = window.innerWidth * (RAIN_DROP_TAIL_LENGTH_VW / 100);
      const startX = this.x - tailLength * Math.cos(this.angleRad);
      const startYVal = this.y - tailLength * Math.sin(this.angleRad);
      
      const grad = ctx.createLinearGradient(startX, startYVal, this.x, this.y);
      grad.addColorStop(0, `rgba(255, 255, 255, ${RAIN_DROP_TAIL_OPACITY})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${RAIN_DROP_HEAD_OPACITY})`);
      
      ctx.strokeStyle = grad;
      ctx.lineWidth = RAIN_DROP_WIDTH;
      ctx.lineCap = 'round';
      
      ctx.beginPath();
      ctx.moveTo(startX, startYVal);
      ctx.lineTo(this.x, this.y);
      ctx.stroke();
    }
  };
}

let rainCanvasInitialized = false;
export function initRainCanvas() {
  if (rainCanvasInitialized) return;
  rainCanvasInitialized = true;
  const canvas = document.getElementById('weather-rain-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  function getRainAreaHeightPx() {
    const isMobile = window.innerWidth <= 767;
    const heightStr = isMobile ? RAIN_AREA_HEIGHT_MOBILE : RAIN_AREA_HEIGHT_DESKTOP;
    const heightVal = parseFloat(heightStr) || 50;
    return Math.round((heightVal / 100) * window.innerWidth);
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = getRainAreaHeightPx();
  }
  // Debounced: canvas.width/height assignment destroys + re-allocates the GPU texture.
  // Running raw on every resize mousemove was causing a GPU texture re-alloc every frame.
  let _rainCanvasResizeTimer = null;
  window.addEventListener('resize', () => {
    if (_rainCanvasResizeTimer) clearTimeout(_rainCanvasResizeTimer);
    _rainCanvasResizeTimer = setTimeout(resize, 300);
  });
  resize();
  
  let activeDrops = [];
  let lastSpawnTime = 0;
  
  function animate(currentTime) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Determine if we should rain. If forceSnow is active, force rain off.
    const shouldRain = (RAIN_ENABLED && state.isRainingCurrently && !forceSnow) || (forceRain && !forceSnow);
    
    if (shouldRain) {
      const time = currentTime || performance.now();
      if (activeDrops.length === 0) {
        // Pre-populate initial scattered raindrops across the rain area
        const initialCount = Math.min(12, Math.floor(canvas.height / 35));
        for (let i = 0; i < initialCount; i++) {
          activeDrops.push(createDrop(canvas, Math.random() * canvas.height));
        }
      }

      if (time - lastSpawnTime >= state.currentRainSpawnIntervalMs) {
        let dropsToSpawn = Math.floor((time - lastSpawnTime) / state.currentRainSpawnIntervalMs);
        dropsToSpawn = Math.min(dropsToSpawn, 30); // Cap max drops per frame to prevent lag spikes
        for (let i = 0; i < dropsToSpawn; i++) {
          // Randomize starting Y to stagger drops and break up horizontal banding
          activeDrops.push(createDrop(canvas, -(Math.random() * 80)));
        }
        // Carry over the remainder time
        lastSpawnTime = time - ((time - lastSpawnTime) % state.currentRainSpawnIntervalMs);
      }
      
      activeDrops = activeDrops.filter(drop => {
        drop.update();
        if (drop.isOffScreen(canvas.height)) {
          return false;
        }
        drop.draw(ctx);
        return true;
      });
    } else {
      activeDrops = [];
    }
    
    requestAnimationFrame(animate);
  }
  
  requestAnimationFrame(animate);
}

function getActiveDials() {
  const elements = document.querySelectorAll('.clockGridItem, #analog-clock');
  const dials = [];
  elements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const radius = rect.width / 2;
      dials.push({
        cx: rect.left + radius,
        cy: rect.top + radius,
        r: radius
      });
    }
  });
  return dials;
}

function createFlake(canvas, startY) {
  const isMobile = window.innerWidth <= 767;
  const radiusMin = isMobile ? SNOW_FLAKE_RADIUS_MIN_MOBILE : SNOW_FLAKE_RADIUS_MIN_DESKTOP;
  const radiusMax = isMobile ? SNOW_FLAKE_RADIUS_MAX_MOBILE : SNOW_FLAKE_RADIUS_MAX_DESKTOP;
  
  // Get current wind parameters from API data
  const windSpeed = state.lastWeatherData?.current?.wind_speed || 0;
  const windDeg = state.lastWeatherData?.current?.wind_deg || 0;
  const windDegRad = (windDeg * Math.PI) / 180;
  const u = -windSpeed * Math.sin(windDegRad);
  const windDrift = u * SNOW_WIND_DRIFT_RATIO;

  const radius = radiusMin + Math.random() * (radiusMax - radiusMin);
  const speed = SNOW_FLAKE_SPEED_MIN + Math.random() * (SNOW_FLAKE_SPEED_MAX - SNOW_FLAKE_SPEED_MIN);
  const opacity = SNOW_FLAKE_OPACITY_MIN + Math.random() * (SNOW_FLAKE_OPACITY_MAX - SNOW_FLAKE_OPACITY_MIN);
  
  return {
    x: Math.random() * canvas.width,
    y: startY - radius,
    radius: radius,
    speed: speed,
    opacity: opacity,
    driftPhase: Math.random() * Math.PI * 2,
    driftSpeed: 0.01 + Math.random() * 0.02,
    
    update() {
      this.driftPhase += this.driftSpeed;
      this.x += Math.sin(this.driftPhase) * SNOW_FLAKE_DRIFT_AMPLITUDE + windDrift;
      this.y += this.speed;
    },
    
    isOffScreen(endY) {
      return this.y > endY + this.radius || this.x > canvas.width + this.radius || this.x < -this.radius;
    },
    
    draw(ctx) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
      ctx.fill();
    }
  };
}

let snowCanvasInitialized = false;
export function initSnowCanvas() {
  if (snowCanvasInitialized) return;
  snowCanvasInitialized = true;
  const canvas = document.getElementById('weather-snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  // Debounced: same reason as rain canvas — GPU texture re-alloc on every frame is very expensive.
  let _snowCanvasResizeTimer = null;
  window.addEventListener('resize', () => {
    if (_snowCanvasResizeTimer) clearTimeout(_snowCanvasResizeTimer);
    _snowCanvasResizeTimer = setTimeout(resize, 300);
  });
  resize();
  
  let activeFlakes = [];
  let lastSpawnTime = 0;
  let cachedDials = [];
  let lastDialUpdate = 0;
  
  function animate(currentTime) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Determine if we should snow. If forceRain is active, force snow off.
    const shouldSnow = (SNOW_ENABLED && state.isSnowingCurrently && !forceRain) || (forceSnow && !forceRain);
    
    if (shouldSnow) {
      const alertsContainer = document.getElementById('alerts-container');
      const rainBanner = document.getElementById('rain-forecast-banner');
      let bannerHeightVw = 0;
      if (alertsContainer) {
        bannerHeightVw += parseFloat(alertsContainer.style.height) || 0;
      }
      if (rainBanner) {
        bannerHeightVw += parseFloat(rainBanner.style.height) || 0;
      }
      
      const startY = (bannerHeightVw / 100) * window.innerWidth;
      const loContainer = document.querySelector('.loContainer');
      const endY = loContainer ? loContainer.getBoundingClientRect().bottom : canvas.height;
      
      const time = currentTime || performance.now();
      if (time - lastSpawnTime >= state.currentSnowSpawnIntervalMs) {
        let flakesToSpawn = Math.floor((time - lastSpawnTime) / state.currentSnowSpawnIntervalMs);
        flakesToSpawn = Math.min(flakesToSpawn, 30); // Cap max flakes per frame
        for (let i = 0; i < flakesToSpawn; i++) {
          // Randomize starting Y to stagger flakes and break up horizontal banding
          activeFlakes.push(createFlake(canvas, startY - (Math.random() * 80)));
        }
        // Carry over the remainder time
        lastSpawnTime = time - ((time - lastSpawnTime) % state.currentSnowSpawnIntervalMs);
      }
      
      // Cache dial coordinates to prevent layout thrashing (forced reflows)
      if (time - lastDialUpdate > 1000 || cachedDials.length === 0) {
        cachedDials = getActiveDials();
        lastDialUpdate = time;
      }
      const dials = cachedDials;
      
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, startY, canvas.width, Math.max(0, endY - startY));
      ctx.clip();
      
      // Draw and update falling active flakes, hiding them when inside dial bounds
      activeFlakes = activeFlakes.filter(flake => {
        flake.update();
        
        if (flake.isOffScreen(endY)) {
          return false;
        }
        
        // Masking: Check if flake is inside any dial circle (shrunk by SNOW_DIAL_MASK_PERCENT)
        let isInsideDial = false;
        for (let i = 0; i < dials.length; i++) {
          const d = dials[i];
          const dx = flake.x - d.cx;
          const dy = flake.y - d.cy;
          const maskRadius = d.r * (SNOW_DIAL_MASK_PERCENT / 100);
          // Compare squared distance to avoid Math.sqrt
          if (dx * dx + dy * dy < maskRadius * maskRadius) {
            isInsideDial = true;
            break;
          }
        }
        
        if (!isInsideDial) {
          flake.draw(ctx);
        }
        return true;
      });
      
      ctx.restore();
    } else {
      activeFlakes = [];
    }
    
    requestAnimationFrame(animate);
  }
  
  requestAnimationFrame(animate);
}
