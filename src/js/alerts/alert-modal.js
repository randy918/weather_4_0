// =============================================================================
// alerts/alert-modal.js
// NWS alert text formatting and the alert detail modal.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { FALL_STARTS_ICON_TRANSFORM } from '../config/season-colors.js';
import { ALERT_DROP_ICON_TRANSFORM } from '../config/hourly-config.js';

// Helper: Formats screaming ALL-CAPS NWS text into readable sentence case with paragraphs
function formatNwsText(text, alertColor) {
  if (!text) return 'No detailed description available.';
  
  // Replace actual double line breaks with a temporary marker to save paragraphs
  let processed = text.replace(/\n{2,}/g, ' @@@ ');
  // Ensure any bullet points (asterisks or unicode bullet dots) force a paragraph break before them
  processed = processed.replace(/(?:\s|\n)*[•*]\s+/g, ' @@@ * ');
  // Replace single line breaks with spaces so sentences don't arbitrarily wrap mid-screen
  processed = processed.replace(/\n/g, ' ');
  // Make everything lowercase
  processed = processed.toLowerCase();
  // Capitalize the first letter of each sentence
  processed = processed.replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, separator, letter) => {
    return separator + letter.toUpperCase();
  });
  
  // --- EDITABLE: Dictionary of Proper Nouns to Capitalize ---
  const properNouns = [
    // States & Regions
    "Oklahoma", "Kansas", "Arkansas", "Missouri", "Texas", "Osage Nation", "AR", "KS", "MO", "TX",
    // Local Counties
    "Tulsa", "Osage", "Washington", "Nowata", "Craig", "Ottawa", "Pawnee", "Delaware", "Adair",
    "Creek", "Mayes", "Rogers", "Cherokee", "Wagoner", "Okmulgee", "Muskogee", "McIntosh", 
    "Sequoyah", "Okfuskee", "Hughes", "Lincoln", "Payne", "Garfield", "Noble", "Benton", "Carroll", "Madison", 
    // Local Cities
    "Broken Arrow", "Owasso", "Bixby", "Jenks", "Sand Springs", "Sapulpa", "Claremore", "Jenks Riverside Airport", "Bentonville", "Berryville", "Eufaula", "Tulsa International Airport", "Eureka Springs", "Fayetteville", "Grove", "Huntsville", "Okemah", "Springdale", "Stilwell", "Pittsburg", "Bartlesville", "McAlester", "Tahlequah", "Miami", "Vinita", "Pryor", "Jay", "Pawhuska", 
    // Acronyms & Weather Terms
    "NWS", "CDT", "CST", "Doppler", "National Weather Service", "OK",
    // Space Weather & Scientific Acronyms
    "NOAA", "SWPC", "GOES", "DSCOVR", "ACE", "NASA", "LEO", "HF", "VHF", "UHF", "GPS", "GNSS", "AU", "CME", "IMF", "Bz", "Kp", "R5", "R4", "R3", "R2", "R1", "W5", "W4", "W3", "W2", "W1", "G5", "G4", "G3", "G2", "G1", "S5", "S4", "S3", "S2", "S1", "Bz5", "Bz4", "Bz3", "Bz2", "Bz1", "MHz", "GHz", "nT", "pfu", "dB", "EVA",
    // Days & Months
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"
  ];
  
  // Hunt for our proper nouns and force them to capitalize correctly
  properNouns.forEach(noun => {
    // \b means "word boundary", so it doesn't accidentally capitalize "tulsa" inside another word
    const regex = new RegExp(`\\b${noun}\\b`, 'gi');
    processed = processed.replace(regex, noun);
  });
  
    // Restore our paragraphs with actual HTML p tags for margin control
    // We use @@@ securely because it is immune to the capitalization routines
    processed = '<p>' + processed.replace(/\s*@@@\s*/g, '</p><p>') + '</p>';

    // Clean up any empty or spacer paragraphs (handles NWS formatting glitches, invisible lines, and standalone punctuation like "...")
    processed = processed.replace(/<p>[\s\S]*?<\/p>/gi, (match) => {
      const textOnly = match.replace(/<[^>]+>/g, '').replace(/&[a-zA-Z0-9#]+;/gi, '').trim();
      if (textOnly.replace(/[^a-zA-Z0-9]/g, '') === '') {
        return '';
      }
      return match;
    });

    // Ensure the first letter of every paragraph is capitalized, ignoring leading punctuation (e.g., "...")
    processed = processed.replace(/<p>([^a-zA-Z]*)([a-z])/g, (match, nonLetters, letter) => '<p>' + nonLetters + letter.toUpperCase());
  
    // Convert asterisks or bullet markers at the start of paragraphs into styled bullet points
    const bulletColorAttr = alertColor ? ` style="color: ${alertColor};"` : '';
    processed = processed.replace(/<p>\s*[•*]+\s+/gi, `<p class="alert-bullet"><span class="heavy-bullet"${bulletColorAttr}>&bull;</span>&nbsp;&nbsp;`);

    // Add colons to squished NWS times (e.g. "1115 am" -> "11:15 am")
    processed = processed.replace(/\b([1-9]|1[0-2])([0-5][0-9])\s*(am|pm)\b/gi, '$1:$2 $3');

    // Apply the italic font style to any entire paragraph that begins with "In ", handling unexpected lowercase "in"
    processed = processed.replace(/<p>\s*([^a-zA-Z]*)(In\b)/gi, '<p style="font-family: \'ital\', sans-serif; color: white;">$1In');

    // Delete timezone abbreviations FIRST so they don't intercept our time phrases!
    processed = processed.replace(/\s*\b(?:CST|CDT)\b/gi, '');

    // Emphasize the word "Tulsa" using the bold font-family
    processed = processed.replace(/\bTulsa\b/g, '<span style="font-family: \'bold\', sans-serif; color: white; font-size: 1em !important;">Tulsa</span>');

    // Emphasize time phrases including the day or time-of-day that follows (e.g. "until 9 pm this evening", "until 6 am tuesday")
    processed = processed.replace(/(\buntil\s+\d{1,2}(?::?\d{2})?\s*(?:am|pm)(?:\s+(?:this\s+morning|this\s+afternoon|this\s+evening|tonight|monday|tuesday|wednesday|thursday|friday|saturday|sunday))?)\b/gi, '<span style="font-family: \'bold\', sans-serif; color: white; font-size: 1em !important;">$1</span>');

    // Convert short "In " regional headers (8 words or fewer) to use a soft return, merging them with the next paragraph.
    // We capture the exact style applied to the <p> and move it to a <span> so it doesn't bleed into the merged text.
    processed = processed.replace(/<p (style="[^"]*")>([\s\S]*?)<\/p>\s*<p([^>]*)>/g, (match, styleAttr, pContent, nextPAttr) => {
      let textOnly = pContent.replace(/<[^>]+>/g, ' '); // Strip HTML tags safely into spaces
      textOnly = textOnly.replace(/&[a-zA-Z0-9#]+;/gi, ' '); // Handle HTML entities like &nbsp;
      textOnly = textOnly.replace(/[^a-zA-Z0-9\s]/g, '').trim(); // Strip ALL punctuation to ensure a strict, bulletproof word count
      
      if (textOnly.match(/^In\b/i)) {
        // Filter out empty strings to ensure accurate array counting
        const words = textOnly.split(/\s+/).filter(w => w.length > 0);
        if (words.length > 0 && words.length <= 8) {
          // Safely inject font-size: 1em !important; to protect the span from rogue global CSS rules
          const spanStyle = styleAttr.replace('style="', 'style="font-size: 1em !important; ');
          return `<p${nextPAttr}><span ${spanStyle}>${pContent}</span><br>`;
        }
      }
      return match;
    });

    // Style 1-3 intro words and the "..." at the start of a paragraph with font-family 'medium' and white color
    processed = processed.replace(/(<p[^>]*>(?:<span[^>]*>&bull;<\/span>&nbsp;&nbsp;)?\s*)([A-Za-z0-9\-]+(?:\s+[A-Za-z0-9\-]+){0,2})\s*(\.{3,})/gi, (match, prefix, words, dots) => {
      return `${prefix}<span style="font-family: 'medium', sans-serif; font-weight: normal !important; color: white;">${words}${dots}</span>`;
    });

    // Expand tight NWS ellipses "..." into unbreakable spaced dots with a trailing space for readability
    processed = processed.replace(/\.{3,}/g, '.&nbsp;.&nbsp;. ');

  return processed;
}

// Helper: Opens the full-screen modal showing the verbose alert text
export function openAlertModal(alert, color, icon) {
  if (!alert) return;
  const existingOverlay = document.getElementById('alert-modal-overlay');
  if (existingOverlay && existingOverlay.classList.contains('active') && existingOverlay.style.display === 'flex') {
    return;
  }
  console.log('🚨 openAlertModal triggered for:', alert.event, alert);

  let overlay = existingOverlay;
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'alert-modal-overlay';
    document.body.appendChild(overlay);
  }
  
  const closeModal = () => {
    overlay.classList.remove('active');
    overlay.style.opacity = '0';
    overlay.style.pointerEvents = 'none';
    overlay.style.visibility = 'hidden';
    overlay.style.display = 'none';
    overlay.innerHTML = '';
    overlay.onclick = null;
    overlay.ontouchend = null;
  };

  // Close when clicking the dark background outside the modal box
  // Guard against ghost clicks from the opening tap (within 350ms)
  overlay.onclick = (e) => {
    if (Date.now() - (overlay._openedAt || 0) < 350) {
      console.log('🛡️ Ghost click ignored on overlay shortly after open');
      return;
    }
    if (e.target === overlay) closeModal();
  };

  overlay.ontouchend = (e) => {
    if (Date.now() - (overlay._openedAt || 0) < 350) {
      return;
    }
    if (e.target === overlay) {
      if (e.cancelable) e.preventDefault();
      closeModal();
    }
  };
  
  const title = alert.event || 'Weather Alert';
  
  // Format title: place a non-breaking space after word 2 in a typical advisory
  let titleArr = title.toUpperCase().replace(/\bBZ\b/g, 'Bz').split(' ');
  if (titleArr.length > 2) {
    titleArr[1] = titleArr[1] + '&nbsp;' + titleArr[2];
    titleArr.splice(2, 1);
  }
  const displayTitle = titleArr.join(' ');

  let modalTitleHtml = displayTitle;
  if (alert.spaceClass) {
    const clsUpper = alert.spaceClass.toUpperCase();
    let cleanDisplay = displayTitle;
    if (cleanDisplay.startsWith(clsUpper + ' ') || cleanDisplay.startsWith(clsUpper + '&nbsp;')) {
      cleanDisplay = cleanDisplay.replace(new RegExp(`^${clsUpper}(?:\\s|&nbsp;)+`, 'i'), '').trim();
    }
    modalTitleHtml = `<span style="font-family: var(--alert-space-class-font-family, 'euro-bold', sans-serif); margin-right: var(--alert-space-class-margin-right, 0.8vw);">${alert.spaceClass}</span>${cleanDisplay}`;
  }

  const formattedText = alert.modalHtml || formatNwsText(alert.description, color);

  // EDITABLE: Modal icon properties
  const modalIconSize = '10vw';
  const modalIconMarginTop = '0vw';
  const modalIconMarginBottom = '2vw';
  
  const isTempDrop = (alert.event || '').toUpperCase().includes('TEMPERATURE DROP ADVISORY');
  const isFallStarts = (alert.event || '').toUpperCase().includes('FALL STARTS');
  let modalIconTransform = '';
  if (isTempDrop) {
    modalIconTransform = ` transform: ${ALERT_DROP_ICON_TRANSFORM};`;
  } else if (isFallStarts) {
    modalIconTransform = ` transform: ${FALL_STARTS_ICON_TRANSFORM};`;
  }

  // Icon element using CSS mask to colorize the SVG to match the alert color, or FontAwesome class
  let iconElement = '';
  if (icon) {
    if (icon.startsWith('fa-')) {
      iconElement = `
          <div style="
            width: ${modalIconSize}; 
            height: ${modalIconSize}; 
            margin: ${modalIconMarginTop} auto ${modalIconMarginBottom} auto;
            color: ${color};
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: calc(${modalIconSize} * 0.9);${modalIconTransform}
          "><i class="${icon}"></i></div>
        `;
    } else {
      iconElement = `
          <div style="
            width: ${modalIconSize}; 
            height: ${modalIconSize}; 
            margin: ${modalIconMarginTop} auto ${modalIconMarginBottom} auto;
            background-color: ${color};
            -webkit-mask-image: url('${icon}');
            -webkit-mask-size: contain;
            -webkit-mask-repeat: no-repeat;
            -webkit-mask-position: center;
            mask-image: url('${icon}');
            mask-size: contain;
            mask-repeat: no-repeat;
            mask-position: center;${modalIconTransform}
          "></div>
        `;
    }
  }
  
  overlay.innerHTML = `
      <div class="alert-modal-content" style="border-top: 1.5vw solid ${color};">
        <div class="alert-modal-close" style="cursor: pointer;">&times;</div>
        ${iconElement}
        <div class="alert-modal-title" style="color: ${color};">${modalTitleHtml}</div>
        <div class="alert-modal-body">${formattedText}</div>
      </div>
    `;

  const closeBtn = overlay.querySelector('.alert-modal-close');
  if (closeBtn) {
    const handleClose = (e) => {
      if (e && e.cancelable) e.preventDefault();
      if (e && e.stopPropagation) e.stopPropagation();
      closeModal();
    };
    closeBtn.onclick = handleClose;
    closeBtn.ontouchend = handleClose;
  }

  overlay._closeModalFn = closeModal;
  if (!overlay._hasEscapeCloseListener) {
    overlay._hasEscapeCloseListener = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('active')) {
        if (typeof overlay._closeModalFn === 'function') {
          overlay._closeModalFn();
        }
      }
    });
  }
  
  // Explicitly make visible & active
  overlay._openedAt = Date.now();
  overlay.style.display = 'flex';
  overlay.style.visibility = 'visible';
  overlay.style.pointerEvents = 'auto';
  void overlay.offsetWidth;
  overlay.classList.add('active');
  overlay.style.opacity = '1';
}

// Expose to window for reliable testing & direct invocation
window.openAlertModal = openAlertModal;
