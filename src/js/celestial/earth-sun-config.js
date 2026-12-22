// =============================================================================
// celestial/earth-sun-config.js
// Earth and sun image margins and blur configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { EARTH_IMAGE_WIDTH_DESKTOP } from '../config/sun-config.js';

// ==========================================
// --- Earth Image & Living Weather Config (JCV) ---
// ==========================================
// Note: EARTH_IMAGE_WIDTH_DESKTOP & EARTH_IMAGE_WIDTH_MOBILE are configured above under Celestial Row config
export const EARTH_IMAGE_MARGIN_TOP_DESKTOP = '0vw';     // EDITABLE Desktop: Handled by duo row wrapper
export const EARTH_IMAGE_MARGIN_TOP_MOBILE = '0vw';      // EDITABLE Mobile: Handled by duo row wrapper
export const EARTH_IMAGE_MARGIN_BOTTOM_DESKTOP = '0vw';  // EDITABLE Desktop: Handled by duo row spacer
export const EARTH_IMAGE_MARGIN_BOTTOM_MOBILE = '0vw';   // EDITABLE Mobile: Handled by duo row spacer

export const EARTH_GLOW_ENABLED = true;                                  // EDITABLE: Enable/disable the static glow behind the Earth
export const EARTH_GLOW_SCALE_DESKTOP = '1.05';                          // EDITABLE Desktop: Scale multiplier of the glow image (e.g. 1.15 = 115% size)
export const EARTH_GLOW_SCALE_MOBILE = '1.15';                           // EDITABLE Mobile: Scale multiplier of the glow image
export const EARTH_GLOW_BLUR_DESKTOP = '1vw';                            // EDITABLE Desktop: Blur radius of the glow
export const EARTH_GLOW_BLUR_MOBILE = '1.2vw';                           // EDITABLE Mobile: Blur radius of the glow
export const EARTH_GLOW_OPACITY_DESKTOP = '0.9';                         // EDITABLE Desktop: Opacity of the glow image
export const EARTH_GLOW_OPACITY_MOBILE = '0.9';                          // EDITABLE Mobile: Opacity of the glow image
export const EARTH_GLOW_WRAPPER_SIZE_DESKTOP = '150%';                   // EDITABLE Desktop: Hardware texture bounding box for the glow (must be larger than the scaled image)
export const EARTH_GLOW_WRAPPER_SIZE_MOBILE = '150%';                    // EDITABLE Mobile: Hardware texture bounding box for the glow
export const EARTH_GLOW_WRAPPER_OFFSET_DESKTOP = '-25%';                 // EDITABLE Desktop: Top/left offset for the hardware texture bounding box
export const EARTH_GLOW_WRAPPER_OFFSET_MOBILE = '-25%';                  // EDITABLE Mobile: Top/left offset for the hardware texture bounding box

export const EARTH_MASK_RADIUS_DESKTOP = '45.2%';        // EDITABLE Desktop: Circle radius clipping Earth globe, completely excluding the bottom NOAA white platform
export const EARTH_MASK_RADIUS_MOBILE = '45.2%';         // EDITABLE Mobile: Circle radius clipping Earth globe
export const EARTH_MASK_POSITION_Y_DESKTOP = '45.5%';    // EDITABLE Desktop: Center of the Earth globe in the NOAA frame (45.5%)
export const EARTH_MASK_POSITION_Y_MOBILE = '45.5%';     // EDITABLE Mobile: Center of the Earth globe in the NOAA frame (45.5%)
const EARTH_MASK_RADIUS = EARTH_MASK_RADIUS_DESKTOP;
const EARTH_MASK_POSITION_Y = EARTH_MASK_POSITION_Y_DESKTOP;
export const EARTH_IMAGE_URL = 'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/1808x1808.jpg';

// Note: EARTH_IMAGE_INNER_SCALE, EARTH_IMAGE_OFFSET_Y, and EARTH_IMAGE_OFFSET_X
// are all configured above under the Celestial Row Config section (JCV)

// Compatibility aliases
const EARTH_IMAGE_WIDTH = EARTH_IMAGE_WIDTH_DESKTOP;
const EARTH_IMAGE_MARGIN_TOP = EARTH_IMAGE_MARGIN_TOP_DESKTOP;
const EARTH_IMAGE_MARGIN_BOTTOM = EARTH_IMAGE_MARGIN_BOTTOM_DESKTOP;

// --- Dynamic Earth Animation Controls (JCV) ---
const EARTH_ANIMATION_ENABLED = true;             // EDITABLE: Enable/disable animation
export const EARTH_ANIMATION_MODE = 'daynight';          // EDITABLE SWITCH: 'weather' (Mode A: 2-4h live cloud flow) or 'daynight' (Mode B: 24h day/night cycle)
export const EARTH_ANIMATION_RESOLUTION = '1808x1808';     // EDITABLE: Resolution: '678x678' (lightweight) or '1808x1808' (high-res)

// Mode A: "Living Weather" (Recent 2-4 Hours Storm & Cloud Flow)
export const EARTH_WEATHER_FETCH_LENGTH = 24;            // EDITABLE: NOAA buffer (24 = 4 hours of 10-minute satellite captures)
export const EARTH_WEATHER_FRAME_STEP = 1;               // EDITABLE: Cadence step (1 = every 10m frame, 2 = every 20m)
export const EARTH_WEATHER_FRAME_COUNT = 18;             // EDITABLE: Number of frames in loop (18 = 3 hours of cloud motion)
export const EARTH_WEATHER_FPS = 8;                      // EDITABLE: Playback speed in frames per second
const EARTH_WEATHER_LOOP_PAUSE_MS = 1200;         // EDITABLE: Pause in ms on live frame

// Mode B: "Day & Night Cycle" (24 Hours of Sunlight & Night Lights)
export const EARTH_DAYNIGHT_FETCH_LENGTH = 144;          // EDITABLE: NOAA 24-hour buffer (144 frames @ 10m cadence)
export const EARTH_DAYNIGHT_FRAME_STEP = 4;              // EDITABLE: Cadence step (4 = ~40m intervals; 36 frames total)
export const EARTH_DAYNIGHT_FRAME_COUNT = 36;            // EDITABLE: Number of frames in 24h cycle
const EARTH_DAYNIGHT_FPS_DESKTOP = 10;            // EDITABLE Desktop: Playback speed in frames per second
const EARTH_DAYNIGHT_FPS_MOBILE = 10;             // EDITABLE Mobile: Playback speed in frames per second
export const EARTH_DAYNIGHT_FPS = EARTH_DAYNIGHT_FPS_DESKTOP;
const EARTH_DAYNIGHT_LOOP_PAUSE_MS = 1200;        // EDITABLE: Pause in ms on live frame

// Smooth Cross-Fade Dynamics
export const EARTH_ANIMATION_CROSSFADE_ENABLED = true;   // EDITABLE: Smooth dual-buffer cross-dissolve between frames
export const EARTH_ANIMATION_CROSSFADE_MS_DESKTOP = 70;  // EDITABLE Desktop: Cross-fade duration in milliseconds
export const EARTH_ANIMATION_CROSSFADE_MS_MOBILE = 70;   // EDITABLE Mobile: Cross-fade duration in milliseconds
const EARTH_ANIMATION_CROSSFADE_MS = EARTH_ANIMATION_CROSSFADE_MS_DESKTOP;
export const EARTH_ANIMATION_AUTO_REFRESH_MS = 10 * 60 * 1000; // EDITABLE: Auto-fetch fresh frames every 10 minutes

// Seed list of real-time NOAA GOES-19 GeoColor Full Disk frames for instant readiness
export const EARTH_FRAMES_SEED = [
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262571720_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262571740_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262571800_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262571820_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262571840_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262571900_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262571920_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262571940_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262572000_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262572020_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262572040_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/20262572100_GOES19-ABI-FD-GEOCOLOR-1808x1808.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/GEOCOLOR/1808x1808.jpg'
];

// Subpixel Anti-Aliasing & Soft-Meld Blur (JCV)
export const EARTH_IMAGE_BLUR_DESKTOP = '0px';          // EDITABLE Desktop: Subpixel blur
export const EARTH_IMAGE_BLUR_MOBILE = '0px';           // EDITABLE Mobile: Subpixel blur on mobile
