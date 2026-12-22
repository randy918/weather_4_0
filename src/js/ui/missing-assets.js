// =============================================================================
// ui/missing-assets.js
// Missing image asset tracker and display.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// Helper to persistently record missing assets to a To-Do list
export function recordMissingAsset(imgPath) {
  let missing = [];
  try {
    const stored = localStorage.getItem('missing_assets_todo');
    if (stored) missing = JSON.parse(stored);
  } catch (e) {}
  
  if (!missing.includes(imgPath)) {
    missing.push(imgPath);
    localStorage.setItem('missing_assets_todo', JSON.stringify(missing));
    console.warn(`%c✨ NEW TO-DO ADDED: '${imgPath}' is missing!`, 'color: #ffaa00; font-size: 13px; font-weight: bold;');
  }
  
  updateMissingAssetsDisplay();
}

// Display the To-Do list at the very bottom of the page (tap to clear)
export function updateMissingAssetsDisplay() {
  const id = 'weather-missing-assets';
  let el = document.getElementById(id);
  let missing = [];
  try {
    const stored = localStorage.getItem('missing_assets_todo');
    if (stored) missing = JSON.parse(stored);
  } catch(e) {}

  if (missing.length === 0) {
    if (el) el.remove();
    const lastUpdated = document.getElementById('weather-last-updated');
    if (lastUpdated) {
      lastUpdated.style.marginBottom = '0';
      lastUpdated.style.paddingBottom = '4vw'; // Restore full 4vw bottom gap if list is cleared
    }
    return;
  }

  if (!el) {
    const container = document.querySelector('main.content') || document.body;
    el = document.createElement('div');
    el.id = id;
    el.style.position = 'relative'; // Normal document flow
    el.style.margin = '0 auto'; 
    el.style.paddingBottom = '4vw'; // Use padding to prevent margin collapse
    el.style.width = '100%';
  el.style.fontSize = '2.25vw';
  el.style.fontFamily = "'light', sans-serif";
    el.style.color = 'white';
    el.style.opacity = '0.5';
    el.style.textAlign = 'center';
    el.style.zIndex = '10';
    el.style.cursor = 'pointer'; 
    el.style.pointerEvents = 'auto'; 
    
    el.addEventListener('click', () => {
      if (confirm('Clear the missing graphics To-Do list?')) {
        localStorage.removeItem('missing_assets_todo');
        updateMissingAssetsDisplay();
      }
    });
    
    // Ensure To-Do list goes BELOW Earth but ABOVE Last Updated text
    const lastUpdated = document.getElementById('weather-last-updated');
    if (lastUpdated && lastUpdated.parentNode) {
      lastUpdated.parentNode.insertBefore(el, lastUpdated);
    } else {
      container.appendChild(el);
    }
  }
  
  const lastUpdated = document.getElementById('weather-last-updated');
  if (lastUpdated) {
    lastUpdated.style.marginBottom = '0';
    lastUpdated.style.paddingBottom = '2vw'; // Shrink gap to 2vw when list is present
  }

  const cleanNames = missing.map(m => m.replace('img/', ''));
  el.textContent = `To-Do (Tap to clear): ${cleanNames.join(', ')}`;
}
