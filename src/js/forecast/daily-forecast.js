// =============================================================================
// forecast/daily-forecast.js
// 8-day forecast (highs, lows, rain, dates).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { MIN_RAIN_DISPLAY_THRESHOLD, RAIN_ITEM_TINGE_ENABLED, RAIN_ITEM_TINGE_STOP_DESKTOP, RAIN_ITEM_TINGE_STOP_MOBILE } from '../config/forecast-config.js';
import { tempToColor } from '../ui/temp-colors.js';
import { parseHslString } from '../ui/color-utils.js';

/* Create or update the next-7-days highs dots (placed under the timestamp)
  Shows the next 7 days (tomorrow..+7) and displays a white, bold temperature label inside each dot */
function updateDaysHighs(data) {
  const containerId = 'weather-days-highs';
  let container = document.getElementById(containerId);
  // If missing, create it right after the last-updated element
  if (!container) {
    const last = document.getElementById('weather-last-updated');
    container = document.createElement('div');
    container.id = containerId;
    container.className = 'days-highs';
    if (last && last.parentNode) last.parentNode.insertBefore(container, last.nextSibling);
    else (document.querySelector('main.content') || document.body).appendChild(container);
  }

  // Gather next 7 days highs (skip current day)
  const highs = (data.daily || []).slice(1, 8).map(d => (d && d.temp && (typeof d.temp.max === 'number')) ? d.temp.max : null);

  // Ensure exactly 7 dot elements exist
  for (let i = 0; i < 7; i++) {
    const temp = highs[i] != null ? highs[i] : null;
    let dot = container.children[i];
    if (!dot) {
      dot = document.createElement('div');
      dot.className = 'days-highs__dot';

      // inner label for temperature
      const label = document.createElement('span');
      label.className = 'days-highs__dot-label';
      dot.appendChild(label);

      // peak triangle (hidden by default) — will be shown for the warmest day(s)
      const peak = document.createElement('span');
      peak.className = 'days-highs__peak';
      dot.appendChild(peak);

      container.appendChild(dot);
    }

    const label = dot.querySelector('.days-highs__dot-label');
    const peakEl = dot.querySelector('.days-highs__peak');
    if (temp != null) {
      const rounded = Math.round(temp);
      dot.style.backgroundColor = tempToColor(temp) || 'rgba(255,255,255,0.08)';
      label.innerHTML = `<span class="fc-mode-text">${rounded}</span>`;
      dot.title = `High: ${rounded}°`;
      dot.setAttribute('aria-label', dot.title);

      // initialize peak color (hidden by default)
      if (peakEl) {
        peakEl.style.borderTopColor = 'rgba(0,0,0,0)';
        peakEl.classList.remove('days-highs__peak--visible');
      }
    } else {
      dot.style.backgroundColor = 'rgba(255,255,255,0.08)';
      label.textContent = '--';
      dot.title = 'No data';
      dot.setAttribute('aria-label', dot.title);
      if (peakEl) {
        peakEl.style.borderTopColor = 'rgba(0,0,0,0)';
        peakEl.classList.remove('days-highs__peak--visible');
      }
    }
  }

  // Remove any extra elements beyond 7
  while (container.children.length > 7) container.removeChild(container.lastChild);

  // Determine the warmest high value and show peaks for any matching days
  const validHighs = highs.map(h => (typeof h === 'number' ? h : -Infinity));
  const maxHigh = Math.max(...validHighs);
  if (Number.isFinite(maxHigh)) {
    for (let i = 0; i < 7; i++) {
      const dot = container.children[i];
      const peak = dot && dot.querySelector ? dot.querySelector('.days-highs__peak') : null;
      const t = highs[i];
      if (peak) {
        if (typeof t === 'number' && Math.round(t) === Math.round(maxHigh)) {
          const rounded = Math.round(t);
          const color = tempToColor(t) || 'rgba(255,255,255,0.9)';
          peak.style.borderTopColor = color;
          peak.title = `Warmest: ${rounded}°`;
          peak.classList.add('days-highs__peak--visible');
        } else {
          peak.style.borderTopColor = 'rgba(0,0,0,0)';
          peak.title = '';
          peak.classList.remove('days-highs__peak--visible');
        }
      }
    }
  } else {
    // hide all peaks if no valid highs
    for (let i = 0; i < 7; i++) {
      const dot = container.children[i];
      const peak = dot && dot.querySelector ? dot.querySelector('.days-highs__peak') : null;
      if (peak) {
        peak.style.borderTopColor = 'rgba(0,0,0,0)';
        peak.classList.remove('days-highs__peak--visible');
      }
    }
  }
}

function updateDaysRain(data) {
  const containerId = 'weather-days-rain';
  let container = document.getElementById(containerId);
  // If missing, create it right after the highs container
  if (!container) {
    const highs = document.getElementById('weather-days-highs');
    container = document.createElement('div');
    container.id = containerId;
    container.className = 'days-highs days-rain';
    if (highs && highs.parentNode) highs.parentNode.insertBefore(container, highs.nextSibling);
    else (document.querySelector('main.content') || document.body).appendChild(container);
  }

  // Derive brighter color from current temperature (same as wind gust bar)
  let brighterColor = null;
  const currentTemp = data?.current?.temp || null;
  if (currentTemp !== null) {
    const tempColor = tempToColor(currentTemp);
    if (tempColor) {
      const parsed = parseHslString(tempColor);
      if (parsed) {
        const [h, s, l] = parsed;
        const brighterL = Math.min(l + 18, 92);
        brighterColor = `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${brighterL.toFixed(1)}%)`;
      }
    }
  }

  // Gather next 7 days rain probability and rain amount (skip current day)
  const rainData = (data.daily || []).slice(1, 8).map((d, index) => {
    const date = new Date(d.dt * 1000);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long', month: 'numeric', day: 'numeric' });
    return {
      pop: (d && typeof d.pop === 'number') ? d.pop : 0,
      rain: (d && d.rain) ? d.rain : 0,
      date: dayName,
      dt: d.dt
    };
  });
  
  // Debug: log rain probabilities with dates
  console.log('Rain probabilities for next 7 days:');
  rainData.forEach((d, i) => {
    console.log(`  ${d.date}: ${(d.pop * 100).toFixed(0)}% (${(d.rain / 25.4).toFixed(2)}")`);
  });

  // Ensure exactly 7 dot elements exist
  for (let i = 0; i < 7; i++) {
    const { pop, rain } = rainData[i] || { pop: 0, rain: 0 };
    let dot = container.children[i];
    if (!dot) {
      dot = document.createElement('div');
      dot.className = 'days-highs__dot days-rain__dot';

      // inner label for rain amount
      const label = document.createElement('span');
      label.className = 'days-rain__dot-label';
      dot.appendChild(label);

      container.appendChild(dot);
    }

    const label = dot.querySelector('.days-rain__dot-label');
    
    // Set visual intensity based on rain probability using background alpha,
    // so the text itself can remain fully opaque.
    // Use brighter temp color (same as wind gust bar) instead of white
    const opacity = pop; // pop is already 0-1
    dot.style.opacity = '1';
    if (brighterColor) {
      // Extract HSL values and apply as HSLA with opacity
      const hslMatch = brighterColor.match(/hsl\(([\d.]+),\s*([\d.]+)%,\s*([\d.]+)%\)/);
      if (hslMatch) {
        dot.style.backgroundColor = `hsla(${hslMatch[1]}, ${hslMatch[2]}%, ${hslMatch[3]}%, ${opacity.toFixed(2)})`;
      } else {
        dot.style.backgroundColor = `rgba(255, 255, 255, ${opacity.toFixed(2)})`;
      }
    } else {
      dot.style.backgroundColor = `rgba(255, 255, 255, ${opacity.toFixed(2)})`;
    }
    
    // Display rain amount in inches (API returns mm, convert to inches: mm / 25.4)
    const rainMm = typeof rain === 'number' ? rain : 0;
    const rainInches = rainMm / 25.4;
    if (label) {
      // Format without leading zero (e.g., ".15" instead of "0.15")
      const formatted = rainInches >= MIN_RAIN_DISPLAY_THRESHOLD ? rainInches.toFixed(2).replace(/^0\./, '.') : '';
      label.textContent = formatted ? `${formatted} "` : '';
      
      // Set text color based on opacity: high opacity (bright) = black text, low opacity (faint) = white text
      // Threshold around 0.5 opacity. Text itself is always fully opaque.
      label.style.color = opacity > 0.5 ? '#000' : '#fff';
      label.style.textShadow = opacity > 0.5 ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.65), 0 4px 10px rgba(0, 0, 0, 0.3)';
    }
    
    const percent = Math.round(pop * 100);
    dot.title = `${percent}% chance, ${rainInches.toFixed(2).replace(/^0\./, '.')}" rain`;
    dot.setAttribute('aria-label', dot.title);
  }

  // Remove any extra elements beyond 7
  while (container.children.length > 7) container.removeChild(container.lastChild);
}

// Update the rainItem elements in the rainContainer with rain percentage and opacity
export function updateRainItems(data) {
  const rainItems = document.querySelectorAll('.rainItem');
  if (!rainItems.length) return;

  // Get next 7-8 days rain probability (includes today as index 0)
  const dailyData = data.daily || [];

  rainItems.forEach((item, index) => {
    const dayData = dailyData[index];
    if (!dayData) return;

    // Get rain probability (0-1 scale)
    const pop = (typeof dayData.pop === 'number') ? dayData.pop : 0;
    
    // Get rain amount in mm and convert to inches
    const rainMm = (dayData && dayData.rain) ? dayData.rain : 0;
    const rainInches = rainMm / 25.4;
    const formattedRain = rainInches.toFixed(2);
    
    // Convert probability to percentage for display
    const percent = Math.round(pop * 100);
    
    // Set the text content to show rain amount in inches (only if > threshold)
    if (percent > 0 && rainInches >= MIN_RAIN_DISPLAY_THRESHOLD) {
      // Format without leading zero (e.g., ".15" instead of "0.15")
      const formatted = formattedRain.replace(/^0\./, '.');
      
      // Wrap text in a span so we can counter-scale it when cell stretches
      if (!item.querySelector('.rain-text')) {
        item.innerHTML = `<span class="rain-text">${formatted}"</span>`;
      } else {
        item.querySelector('.rain-text').textContent = `${formatted}"`;
      }
    } else {
      item.textContent = '';
    }
    
    // Only show cell if there's actual rain amount predicted that meets the threshold
    // Hide cell completely if under threshold, regardless of percentage
    item.style.display = '';  // Ensure it takes up space in the layout
    if (rainInches >= MIN_RAIN_DISPLAY_THRESHOLD) {
      item.style.visibility = 'visible';  // Show cell
      item.style.opacity = pop.toFixed(2);
    } else {
      item.style.visibility = 'hidden';  // Hide cell completely when under threshold but keep space
      item.style.opacity = '0';
    }
    
    // Set height based on rain amount (only grow if > 1 inch)
    // We use padding-bottom instead of scaleY to prevent border-radius distortion
    if (rainInches > 1) {
      // Base height of the element is roughly 4.5vw.
      // We add (rainInches - 1) * 4.5vw to paddingBottom.
      const extraPadding = (rainInches - 1) * 4.5;
      item.style.paddingBottom = `${0.25 + extraPadding}vw`;
      item.style.marginBottom = `-${extraPadding}vw`; // Prevent pushing other elements down
      item.style.transform = ''; // Clear any old transform
      
      // Reset text scale in case it was previously scaled
      const textEl = item.querySelector('.rain-text');
      if (textEl) {
        textEl.style.transform = '';
      }
    } else {
      item.style.paddingBottom = '0.25vw';
      item.style.marginBottom = '0vw';
      item.style.transform = ''; // Clear any old transform
      
      // Reset text scale
      const textEl = item.querySelector('.rain-text');
      if (textEl) {
        textEl.style.transform = '';
      }
    }
    
    // Color tinge based on low temp
    const lowTemp = (dayData.temp && typeof dayData.temp.min === 'number') ? dayData.temp.min : null;
    if (RAIN_ITEM_TINGE_ENABLED && lowTemp !== null) {
      const lowTempColor = tempToColor(lowTemp) || 'var(--bitByBitBlue)';
      const tingeStop = window.innerWidth <= 767 ? RAIN_ITEM_TINGE_STOP_MOBILE : RAIN_ITEM_TINGE_STOP_DESKTOP;
      item.style.background = `linear-gradient(to bottom, ${lowTempColor} 0%, var(--bitByBitBlue) ${tingeStop})`;
    } else {
      item.style.background = 'var(--bitByBitBlue)';
    }
    
    // Add title for accessibility
    item.title = `${percent}% chance of rain${rainInches > 0 ? `, ${rainInches.toFixed(2)}" predicted` : ''}`;
  });
}

function updateDaysDates(data) {
  const containerId = 'weather-days-dates';
  let container = document.getElementById(containerId);
  // If missing, create it right after the lows container
  if (!container) {
    const lows = document.getElementById('weather-days-lows');
    container = document.createElement('div');
    container.id = containerId;
    container.className = 'days-dates';
    if (lows && lows.parentNode) lows.parentNode.insertBefore(container, lows.nextSibling);
    else (document.querySelector('main.content') || document.body).appendChild(container);
  }

  // Get next 7 days dates
  const days = ['s', 'm', 't', 'w', 't', 'f', 's']; // Day abbreviations
  const dailyData = (data.daily || []).slice(1, 8);

  // Ensure exactly 7 label elements exist
  for (let i = 0; i < 7; i++) {
    let label = container.children[i];
    if (!label) {
      label = document.createElement('div');
      label.className = 'days-dates__label';
      container.appendChild(label);
    }

    // Get date from timestamp
    const dailyItem = dailyData[i];
    if (dailyItem && dailyItem.dt) {
      const date = new Date(dailyItem.dt * 1000);
      const dayOfWeek = days[date.getDay()];
      const dateNum = date.getDate();
      
      label.innerHTML = `<span class="day-abbr">${dayOfWeek}</span><span class="date-num">${dateNum}</span>`;
      label.title = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    } else {
      label.innerHTML = `<span class="day-abbr">-</span><span class="date-num">-</span>`;
    }
  }

  // Remove any extra elements beyond 7
  while (container.children.length > 7) container.removeChild(container.lastChild);
}

function updateDaysLows(data) {
  const containerId = 'weather-days-lows';
  let container = document.getElementById(containerId);
  // If missing, create it right after the dates container
  if (!container) {
    const dates = document.getElementById('weather-days-dates');
    container = document.createElement('div');
    container.id = containerId;
    container.className = 'days-highs days-lows';
    if (dates && dates.parentNode) dates.parentNode.insertBefore(container, dates.nextSibling);
    else (document.querySelector('main.content') || document.body).appendChild(container);
  }

  // Gather next 7 days lows (skip current day)
  const lows = (data.daily || []).slice(1, 8).map(d => (d && d.temp && (typeof d.temp.min === 'number')) ? d.temp.min : null);

  // Ensure exactly 7 dot elements exist
  for (let i = 0; i < 7; i++) {
    const temp = lows[i] != null ? lows[i] : null;
    let dot = container.children[i];
    if (!dot) {
      dot = document.createElement('div');
      dot.className = 'days-highs__dot days-lows__dot';

      // inner label for temperature
      const label = document.createElement('span');
      label.className = 'days-lows__dot-label';
      dot.appendChild(label);

      // valley triangle (hidden by default) — will be shown for the coldest day(s)
      const valley = document.createElement('span');
      valley.className = 'days-lows__valley';
      dot.appendChild(valley);

      container.appendChild(dot);
    }

    const label = dot.querySelector('.days-lows__dot-label');
    const valleyEl = dot.querySelector('.days-lows__valley');
    if (temp != null) {
      const rounded = Math.round(temp);
      dot.style.backgroundColor = tempToColor(temp) || 'rgba(255,255,255,0.06)';
      label.innerHTML = `<span class="fc-mode-text">${rounded}</span>`;
      dot.title = `Low: ${rounded}°`;
      dot.setAttribute('aria-label', dot.title);

      // initialize valley color (hidden by default)
      if (valleyEl) {
        valleyEl.style.borderBottomColor = 'rgba(0,0,0,0)';
        valleyEl.classList.remove('days-lows__valley--visible');
      }
    } else {
      dot.style.backgroundColor = 'rgba(255,255,255,0.06)';
      label.textContent = '--';
      dot.title = 'No data';
      dot.setAttribute('aria-label', dot.title);
      if (valleyEl) {
        valleyEl.style.borderBottomColor = 'rgba(0,0,0,0)';
        valleyEl.classList.remove('days-lows__valley--visible');
      }
    }
  }

  // Remove any extra elements beyond 7
  while (container.children.length > 7) container.removeChild(container.lastChild);

  // Determine the coldest low value and show valleys for any matching days
  const validLows = lows.map(h => (typeof h === 'number' ? h : Infinity));
  const minLow = Math.min(...validLows);
  if (Number.isFinite(minLow)) {
    for (let i = 0; i < 7; i++) {
      const dot = container.children[i];
      const valley = dot && dot.querySelector ? dot.querySelector('.days-lows__valley') : null;
      const t = lows[i];
      if (valley) {
        if (typeof t === 'number' && Math.round(t) === Math.round(minLow)) {
          const rounded = Math.round(t);
          const color = tempToColor(t) || 'rgba(255,255,255,0.9)';
          valley.style.borderBottomColor = color;
          valley.title = `Coldest: ${rounded}°`;
          valley.classList.add('days-lows__valley--visible');
        } else {
          valley.style.borderBottomColor = 'rgba(0,0,0,0)';
          valley.title = '';
          valley.classList.remove('days-lows__valley--visible');
        }
      }
    }
  } else {
    // hide all valleys if no valid lows
    for (let i = 0; i < 7; i++) {
      const dot = container.children[i];
      const valley = dot && dot.querySelector ? dot.querySelector('.days-lows__valley') : null;
      if (valley) {
        valley.style.borderBottomColor = 'rgba(0,0,0,0)';
        valley.classList.remove('days-lows__valley--visible');
      }
    }
  }
}
