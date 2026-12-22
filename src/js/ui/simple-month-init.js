// =============================================================================
// ui/simple-month-init.js
// Creates the simple month label and wires the main clock click.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { createSimpleMonthIfMissing, handleTimeDialReset, updateSimpleMonthContent } from './simple-month.js';

// Ensure the month element exists early and its text is set
createSimpleMonthIfMissing();
updateSimpleMonthContent();

// Add reset listener to analog clock if it exists
const mainClock = document.getElementById('analog-clock');
if (mainClock) {
  mainClock.style.cursor = 'pointer';
  mainClock.addEventListener('click', handleTimeDialReset);
}
