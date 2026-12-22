// =============================================================================
// dials/wind-direction-arrow.js
// Wind direction arrow and circular overlay.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { tempToColor } from '../ui/temp-colors.js';

export function updateWindDirectionArrow(temp, windDeg, windSpeed = 0) {
  const arrows = document.querySelectorAll('.wind-direction-display');
  const tempNum = typeof temp === 'string' ? parseFloat(temp) : temp;
  const color = tempToColor(tempNum);
  
  if (arrows.length > 0) {
    arrows.forEach(arrow => {
      const colorDiv = arrow.querySelector('.wind-arrow-color');
      if (color && colorDiv) {
        colorDiv.style.backgroundColor = color;
      }
    });
  }
  
  // Rotate arrow to point at wind direction
  const deg = parseFloat(windDeg);
  if (!isNaN(deg)) {
    // EDITABLE: Arrow orientation offset - adjust if arrow doesn't align with actual wind direction
    const ARROW_OFFSET = 0; // Calibrated to point into the wind per meteorological convention
    const displayDeg = deg + ARROW_OFFSET;
    
    // Calculate or update accumulated rotation for spin effect
    if (state.accumWindDirectionRotation === null) {
      state.accumWindDirectionRotation = displayDeg;
    } else {
      const directionChanged = state.lastWindDirection !== null && deg !== state.lastWindDirection;
      if (directionChanged) {
        let targetAccum = displayDeg;
        // Spin forward (clockwise) by at least 360 degrees
        while (targetAccum < state.accumWindDirectionRotation + 360) {
          targetAccum += 360;
        }
        state.accumWindDirectionRotation = targetAccum;
      }
    }
    
    // Store rotation globally for reference
    state.currentWindArrowRotation = state.accumWindDirectionRotation;
    
    // Check if direction changed significantly (more than 10 degrees)
    const directionChanged = state.lastWindDirection === null || Math.abs(deg - state.lastWindDirection) > 10;
    
    if (arrows.length > 0) {
      arrows.forEach(arrow => {
        if (directionChanged) {
          // Add spinning class for initial animation
          arrow.classList.add('spinning');
          setTimeout(() => arrow.classList.remove('spinning'), 1000);
        }
        
        // Wind degrees are meteorological (direction wind is FROM)
        // Set rotation on the color div directly where rotation is applied in SCSS
        const colorDiv = arrow.querySelector('.wind-arrow-color');
        if (colorDiv) {
          colorDiv.style.setProperty('--wind-rotation', `${state.accumWindDirectionRotation}deg`);
        }
        arrow.title = `Wind from ${deg}°`;
      });
    }

    // Sync the rotated wind direction hand inside grid cell #3 (index 2)
    const gridWindHands = document.querySelectorAll('.clockGridItem-2 .clock-hand-wind-direction');
    const stemColor = tempToColor(tempNum + 10) || color;
    
    // Calculate stem width multiplier: 0-15 mph = 1x, 15.1-60 mph = linear scale up to 4x
    let stemMultiplier = 1;
    if (windSpeed > 15) {
      stemMultiplier = 1 + (windSpeed - 15) / 15;
      if (stemMultiplier > 4) {
        stemMultiplier = 4;
      }
    }

    gridWindHands.forEach(gridWindHand => {
      gridWindHand.style.transform = `translateX(-50%) rotate(${state.accumWindDirectionRotation}deg)`;
      gridWindHand.style.setProperty('--wind-stem-multiplier', stemMultiplier.toFixed(3));
      if (stemColor) {
        gridWindHand.style.setProperty('background', stemColor, 'important');
      }
    });
    
    const gridWindCenterDots = document.querySelectorAll('.clockGridItem-2 .clock-center-dot');
    gridWindCenterDots.forEach(gridWindCenterDot => {
      if (stemColor) {
        gridWindCenterDot.style.backgroundColor = stemColor;
      }
    });
    
    state.lastWindDirection = deg;
  }
}

export function updateCircularOverlay(temp, windDeg) {
  const overlay = document.querySelector('.circular-overlay');
  if (!overlay) {
    console.warn('Circular overlay element not found');
    return;
  }
  
  // Update color
  const color = tempToColor(temp);
  if (color) {
    overlay.style.backgroundColor = color;
  }
  
  // Update rotation
  // Ensure windDeg is a number
  const deg = parseFloat(windDeg);
  if (!isNaN(deg)) {
    console.log(`Updating wind rotation: raw=${windDeg}, parsed=${deg} deg (applying ${deg} deg)`);
    overlay.style.transform = `rotate(${deg}deg)`;
    // Add title for debugging/visibility
    overlay.title = `Wind Direction: ${deg}°`;
  } else {
    console.warn('Wind degree is invalid:', windDeg);
  }
}
