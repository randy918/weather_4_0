// =============================================================================
// starfield/starfield-config.js
// Starfield, twinkle, flare and meteor configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// ==========================================
// --- EDITABLE: Night Sky Starfield Configuration (JCV) ---
// ==========================================
// 1. Test Mode: Set to true to force starfield visible during daytime for testing (or use URL query ?stars=true)
state.STARFIELD_TEST_MODE = false; // EDITABLE: Toggle true to force starfield visible during daytime (set false for auto day/night)

// 2. Day/Night Opacity Fade Window (in minutes)
export const STARFIELD_FADE_WINDOW_MINUTES = 60; // EDITABLE: Minutes after sunset to fade in (dusk) / minutes before sunrise to fade out (dawn)

// 3. Container Dimensions, Position & Stacking Order (JCV)
export const STARFIELD_CONTAINER_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Vertical top position of starfield container
export const STARFIELD_CONTAINER_TOP_MOBILE = '0vw';     // EDITABLE Mobile: Vertical top position of starfield container
export const STARFIELD_CONTAINER_HEIGHT_DESKTOP = '100vh'; // EDITABLE Desktop: Height of starfield container (100vh matches full screen on load)
export const STARFIELD_CONTAINER_HEIGHT_MOBILE = '100vh';  // EDITABLE Mobile: Height of starfield container (100vh matches full screen on load)
export const STARFIELD_Z_INDEX_DESKTOP = -9990;          // EDITABLE Desktop: z-index layer (below gradient overlays at 0)
export const STARFIELD_Z_INDEX_MOBILE = -9990;           // EDITABLE Mobile: z-index layer

// 4. Circle Geometry, Center Position & Top Cutoff (JCV)
// Shifts stars UP so the city name (Tulsa) area is filled with stars, flush with top boundary / banners
export const STARFIELD_TOP_CUTOFF_DESKTOP = '12vw';      // EDITABLE Desktop: Vertical size cut off at top (shifts stars UP to fill Tulsa area flush with top)
export const STARFIELD_TOP_CUTOFF_MOBILE = '12vw';       // EDITABLE Mobile: Vertical size cut off at top (shifts stars UP to fill Tulsa area flush with top)
export const STARFIELD_CIRCLE_DIAMETER_DESKTOP = '100vw'; // EDITABLE Desktop: Diameter of starfield circle (full width)
export const STARFIELD_CIRCLE_DIAMETER_MOBILE = '100vw';  // EDITABLE Mobile: Diameter of starfield circle (full width)
// Optional manual center Y override (leave null to automatically calculate: Radius - TopCutoff, e.g. 50vw - 12vw = 38vw):
export const STARFIELD_CENTER_Y_DESKTOP = null;          // EDITABLE Desktop: Explicit Center Y or null to auto-calculate (50vw - 12vw = 38vw)
export const STARFIELD_CENTER_Y_MOBILE = null;           // EDITABLE Mobile: Explicit Center Y or null to auto-calculate (50vw - 12vw = 38vw)
export const STARFIELD_CENTER_X_DESKTOP = '50vw';        // EDITABLE Desktop: Horizontal position of circle center
export const STARFIELD_CENTER_X_MOBILE = '50vw';         // EDITABLE Mobile: Horizontal position of circle center

// 4. Slow Rotation Around Center (Seconds per 360° turn & direction)
export const STARFIELD_ROTATION_SPEED_S_DESKTOP = 500;   // EDITABLE Desktop: Seconds per 360° rotation (480s = 8 minutes)
export const STARFIELD_ROTATION_SPEED_S_MOBILE = 400;    // EDITABLE Mobile: Seconds per 360° rotation
export const STARFIELD_ROTATION_DIRECTION_DESKTOP = 'reverse'; // EDITABLE Desktop: 'normal' (clockwise) or 'reverse' (counter-clockwise)
export const STARFIELD_ROTATION_DIRECTION_MOBILE = 'normal';  // EDITABLE Mobile: 'normal' or 'reverse'

// 5. Vertical Square Mask (Opacity going 100% to 0% vertically going down)
export const STARFIELD_MASK_START_DESKTOP = '0%';        // EDITABLE Desktop: Start point of 100% opacity
export const STARFIELD_MASK_START_MOBILE = '0%';         // EDITABLE Mobile: Start point of 100% opacity
export const STARFIELD_MASK_END_DESKTOP = '75%';         // EDITABLE Desktop: End point where opacity reaches 0%
export const STARFIELD_MASK_END_MOBILE = '70%';          // EDITABLE Mobile: End point where opacity reaches 0%

// 6. Number of Stars & Wildness Randomization
export const STARFIELD_STAR_COUNT_DESKTOP = 160;         // EDITABLE Desktop: Base star count
export const STARFIELD_STAR_COUNT_MOBILE = 110;          // EDITABLE Mobile: Base star count
export const STARFIELD_COUNT_VARIANCE_DESKTOP = 0.35;    // EDITABLE Desktop: Wildness/randomness variance factor (0.35 = ±35%)
export const STARFIELD_COUNT_VARIANCE_MOBILE = 0.35;     // EDITABLE Mobile: Wildness/randomness variance factor (0.35 = ±35%)

// 7. Star Sizes (Minimum, Maximum, and Random Selection)
export const STARFIELD_STAR_MIN_SIZE_DESKTOP = 0.8;      // EDITABLE Desktop: Minimum star radius in px
export const STARFIELD_STAR_MIN_SIZE_MOBILE = 0.8;       // EDITABLE Mobile: Minimum star radius in px
export const STARFIELD_STAR_MAX_SIZE_DESKTOP = 1.8;      // EDITABLE Desktop: Maximum star radius in px
export const STARFIELD_STAR_MAX_SIZE_MOBILE = 1.2;       // EDITABLE Mobile: Maximum star radius in px

// 8. Out-of-Focus Stars (Atmospheric Blur Ratio & Max Blur Radius)
export const STARFIELD_OUT_OF_FOCUS_RATIO_DESKTOP = 0.00; // EDITABLE Desktop: Ratio of stars that are out-of-focus (0.30 = 30%)
export const STARFIELD_OUT_OF_FOCUS_RATIO_MOBILE = 0.00;  // EDITABLE Mobile: Ratio of stars that are out-of-focus
export const STARFIELD_OUT_OF_FOCUS_BLUR_DESKTOP = 1.0;  // EDITABLE Desktop: Blur radius for out-of-focus stars in px
export const STARFIELD_OUT_OF_FOCUS_BLUR_MOBILE = 1.0;   // EDITABLE Mobile: Blur radius for out-of-focus stars in px

// 9. Dial & Doppler Interior Masking (Mask out stars inside dials and radar circles)
state.STARFIELD_MASK_DIALS_ENABLED = true;                // EDITABLE: Set true to mask out stars behind dials
export const STARFIELD_MASK_WEATHER_CIRCLES = true;           // EDITABLE: Set true to also mask out stars behind the 2 large radar/weather circles
export const STARFIELD_DIAL_MASK_PERCENT_DESKTOP = 100;       // EDITABLE Desktop: Dial cutout radius percentage (100 = full dial)
export const STARFIELD_DIAL_MASK_PERCENT_MOBILE = 100;        // EDITABLE Mobile: Dial cutout radius percentage
export const STARFIELD_DOPPLER_MASK_PERCENT_DESKTOP = 100;    // EDITABLE Desktop: Doppler circle cutout radius percentage
export const STARFIELD_DOPPLER_MASK_PERCENT_MOBILE = 100;     // EDITABLE Mobile: Doppler circle cutout radius percentage

// 10. Startup Star Temperature Tints (Percentage of stars tinted by current & adjacent temperatures)
export const STARFIELD_COLOR_PERCENT_CURRENT_TEMP_DESKTOP = 7; // EDITABLE Desktop: % of stars tinted with current temperature color
export const STARFIELD_COLOR_PERCENT_CURRENT_TEMP_MOBILE = 7;  // EDITABLE Mobile: % of stars tinted with current temperature color
export const STARFIELD_COLOR_PERCENT_PLUS10_TEMP_DESKTOP = 7;  // EDITABLE Desktop: % of stars tinted with (current temp + 10) color
export const STARFIELD_COLOR_PERCENT_PLUS10_TEMP_MOBILE = 7;   // EDITABLE Mobile: % of stars tinted with (current temp + 10) color
export const STARFIELD_COLOR_PERCENT_MINUS10_TEMP_DESKTOP = 7; // EDITABLE Desktop: % of stars tinted with (current temp - 10) color
export const STARFIELD_COLOR_PERCENT_MINUS10_TEMP_MOBILE = 7;  // EDITABLE Mobile: % of stars tinted with (current temp - 10) color

// 11. Individual Star Twinkling & Scintillation (Occasional random twinkling "now and then")
state.STARFIELD_TWINKLE_ENABLED = true;                         // EDITABLE: Enable/disable individual star twinkling
export const STARFIELD_TWINKLE_COMMONNESS_DESKTOP = 1.0;            // EDITABLE Desktop: How common twinkles are (1.0 = relaxed 'now and then' ~3.5s pause, 2.0 = ~1.8s, 0.5 = ~7s calm sky)
export const STARFIELD_TWINKLE_COMMONNESS_MOBILE = 0.8;             // EDITABLE Mobile: How common twinkles are (0.8 = ~4.5s average lull between twinkles)
export const STARFIELD_TWINKLE_RANDOMNESS_DESKTOP = 0.85;           // EDITABLE Desktop: How random the timing is (0.0 = regular clockwork, 1.0 = pure Poisson random arrival)
export const STARFIELD_TWINKLE_RANDOMNESS_MOBILE = 0.85;            // EDITABLE Mobile: How random the timing is (0.0 to 1.0)
export const STARFIELD_TWINKLE_DURATION_S_DESKTOP = 0.35;           // EDITABLE Desktop: Duration of a single sparkle in seconds (snappy, realistic twinkle)
export const STARFIELD_TWINKLE_DURATION_S_MOBILE = 0.35;            // EDITABLE Mobile: Duration of a single sparkle in seconds
export const STARFIELD_TWINKLE_INTENSITY_DESKTOP = 0.80;            // EDITABLE Desktop: Sparkle brilliance & glint brightness (0.0 = subtle, 1.0 = brilliant sparkle)
export const STARFIELD_TWINKLE_INTENSITY_MOBILE = 0.75;             // EDITABLE Mobile: Sparkle brilliance & glint brightness

// 12. Random Star Flares (Disabled by default to prevent mechanical balloon/pulsing)
state.STARFIELD_FLARE_ENABLED = false;                   // EDITABLE: Set false to prevent stars from blooming/pulsing like balloons
export const STARFIELD_FLARE_INTERVAL_MIN_S_DESKTOP = 15;     // EDITABLE Desktop: Min seconds between random flare events
export const STARFIELD_FLARE_INTERVAL_MIN_S_MOBILE = 20;      // EDITABLE Mobile: Min seconds between random flare events
export const STARFIELD_FLARE_INTERVAL_MAX_S_DESKTOP = 30;     // EDITABLE Desktop: Max seconds between random flare events
export const STARFIELD_FLARE_INTERVAL_MAX_S_MOBILE = 40;      // EDITABLE Mobile: Max seconds between random flare events
export const STARFIELD_FLARE_DURATION_S_DESKTOP = 1.5;        // EDITABLE Desktop: Duration of each flare bloom in seconds
export const STARFIELD_FLARE_DURATION_S_MOBILE = 1.5;         // EDITABLE Mobile: Duration of each flare bloom in seconds
export const STARFIELD_FLARE_SIZE_MULT_DESKTOP = 1.8;         // EDITABLE Desktop: Peak size multiplier during flare bloom
export const STARFIELD_FLARE_SIZE_MULT_MOBILE = 1.6;          // EDITABLE Mobile: Peak size multiplier during flare bloom

// 13. Occasional Shooting Stars (Meteors)
state.STARFIELD_METEOR_ENABLED = true;                   // EDITABLE: Enable/disable occasional shooting stars
export const STARFIELD_METEOR_INTERVAL_MIN_S_DESKTOP = 25;    // EDITABLE Desktop: Min seconds between shooting star streaks
export const STARFIELD_METEOR_INTERVAL_MIN_S_MOBILE = 35;     // EDITABLE Mobile: Min seconds between shooting star streaks
export const STARFIELD_METEOR_INTERVAL_MAX_S_DESKTOP = 60;    // EDITABLE Desktop: Max seconds between shooting star streaks
export const STARFIELD_METEOR_INTERVAL_MAX_S_MOBILE = 75;     // EDITABLE Mobile: Max seconds between shooting star streaks
export const STARFIELD_METEOR_LENGTH_DESKTOP = 90;            // EDITABLE Desktop: Streak trail length in px
export const STARFIELD_METEOR_LENGTH_MOBILE = 65;             // EDITABLE Mobile: Streak trail length in px
export const STARFIELD_METEOR_SPEED_DESKTOP = 400;            // EDITABLE Desktop: Streak speed in px per second
export const STARFIELD_METEOR_SPEED_MOBILE = 320;             // EDITABLE Mobile: Streak speed in px per second
export const STARFIELD_METEOR_ANGLE_MIN_DEG_DESKTOP = 15;     // EDITABLE Desktop: Min downward screen trajectory angle in degrees (15° = downward-right)
export const STARFIELD_METEOR_ANGLE_MIN_DEG_MOBILE = 15;      // EDITABLE Mobile: Min downward screen trajectory angle in degrees
export const STARFIELD_METEOR_ANGLE_MAX_DEG_DESKTOP = 165;    // EDITABLE Desktop: Max downward screen trajectory angle in degrees (165° = downward-left, 90° = straight down)
export const STARFIELD_METEOR_ANGLE_MAX_DEG_MOBILE = 165;     // EDITABLE Mobile: Max downward screen trajectory angle in degrees

// 14. Meteor Shower Live Event & Banner Configuration (JCV)
state.METEOR_SHOWER_TEST_MODE = null;                     // EDITABLE: null (auto by date/weather), 'coming' (force 12h countdown banner), 'occurring' (force active banner & 20x meteors)
export const METEOR_SHOWER_OCCURRENCE_MULTIPLIER_DESKTOP = 10; // EDITABLE Desktop: Shooting star occurrence frequency multiplier during visual shower (20X)
export const METEOR_SHOWER_OCCURRENCE_MULTIPLIER_MOBILE = 10;  // EDITABLE Mobile: Shooting star occurrence frequency multiplier during visual shower (20X)
export const METEOR_SHOWER_COUNTDOWN_HOURS_DESKTOP = 12;       // EDITABLE Desktop: Advance warning countdown window in hours (12 hours)
export const METEOR_SHOWER_COUNTDOWN_HOURS_MOBILE = 12;        // EDITABLE Mobile: Advance warning countdown window in hours (12 hours)
export const METEOR_SHOWER_MAX_CLOUD_COVER_DESKTOP = 30;       // EDITABLE Desktop: Max cloud cover % threshold (<= 30%)
export const METEOR_SHOWER_MAX_CLOUD_COVER_MOBILE = 30;        // EDITABLE Mobile: Max cloud cover % threshold (<= 30%)
export const METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_1_DESKTOP = 0.0;  // EDITABLE Desktop: Moon phase window 1 min (0.0 = New Moon)
export const METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_1_MOBILE = 0.0;   // EDITABLE Mobile: Moon phase window 1 min
export const METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_1_DESKTOP = 0.35; // EDITABLE Desktop: Moon phase window 1 max (0.35 = crescent/first quarter)
export const METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_1_MOBILE = 0.35;  // EDITABLE Mobile: Moon phase window 1 max
export const METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_2_DESKTOP = 0.65; // EDITABLE Desktop: Moon phase window 2 min (0.65 = waning crescent)
export const METEOR_SHOWER_MOON_PHASE_MIN_WINDOW_2_MOBILE = 0.65;  // EDITABLE Mobile: Moon phase window 2 min
export const METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_2_DESKTOP = 1.0;  // EDITABLE Desktop: Moon phase window 2 max (1.0 = New Moon)
export const METEOR_SHOWER_MOON_PHASE_MAX_WINDOW_2_MOBILE = 1.0;   // EDITABLE Mobile: Moon phase window 2 max
export const METEOR_SHOWER_BANNER_COLOR_DESKTOP = "rgba(45, 25, 75, 0.88)"; // EDITABLE Desktop: Cosmic indigo banner background color
export const METEOR_SHOWER_BANNER_COLOR_MOBILE = "rgba(45, 25, 75, 0.88)";  // EDITABLE Mobile: Cosmic indigo banner background color
export const METEOR_SHOWER_BANNER_ICON = "img/meteor-wat.svg";              // EDITABLE: SVG icon path for meteor shower banner
export const METEOR_SHOWER_COMING_LABEL = "METEOR SHOWER COMING";           // EDITABLE: Event title suffix for countdown banner
export const METEOR_SHOWER_OCCURRING_LABEL = "METEOR SHOWER OCCURRING";     // EDITABLE: Event title suffix for active shower banner

// Major annual meteor showers with peak windows and hemisphere latitude bounds
export const POPULAR_METEOR_SHOWERS = [
  {
    name: "Quadrantid",
    fullName: "Quadrantid Meteor Shower",
    radiant: "Boötes",
    peakMonth: 1, // Jan
    peakStartDay: 3,
    peakEndDay: 4,
    peakRatePerHour: 110,
    minLat: -10,
    maxLat: 90,
    description: "One of the year's best meteor showers, known for producing bright fireball meteors with persistent glowing trains."
  },
  {
    name: "Lyrid",
    fullName: "Lyrid Meteor Shower",
    radiant: "Lyra",
    peakMonth: 4, // Apr
    peakStartDay: 21,
    peakEndDay: 22,
    peakRatePerHour: 20,
    minLat: -30,
    maxLat: 90,
    description: "Fast and bright meteors from Comet Thatcher, often leaving luminous dust trails lasting several seconds."
  },
  {
    name: "Eta Aquariid",
    fullName: "Eta Aquariid Meteor Shower",
    radiant: "Aquarius",
    peakMonth: 5, // May
    peakStartDay: 5,
    peakEndDay: 6,
    peakRatePerHour: 50,
    minLat: -90,
    maxLat: 60,
    description: "Swift meteors originating from Halley's Comet, featuring high speeds and glowing vapor trains."
  },
  {
    name: "Perseid",
    fullName: "Perseid Meteor Shower",
    radiant: "Perseus",
    peakMonth: 8, // Aug
    peakStartDay: 11,
    peakEndDay: 13,
    peakRatePerHour: 100,
    minLat: -30,
    maxLat: 90,
    description: "The summer's most famous meteor shower from Comet Swift-Tuttle, renowned for abundant fireballs and high rates."
  },
  {
    name: "Orionid",
    fullName: "Orionid Meteor Shower",
    radiant: "Orion",
    peakMonth: 10, // Oct
    peakStartDay: 20,
    peakEndDay: 22,
    peakRatePerHour: 25,
    minLat: -90,
    maxLat: 90,
    description: "Debris left behind by Halley's Comet striking Earth's atmosphere at 41 miles per second with fine incandescent trails."
  },
  {
    name: "Leonid",
    fullName: "Leonid Meteor Shower",
    radiant: "Leo",
    peakMonth: 11, // Nov
    peakStartDay: 17,
    peakEndDay: 18,
    peakRatePerHour: 15,
    minLat: -90,
    maxLat: 90,
    description: "Historic meteor shower from Comet Tempel-Tuttle, celebrated for swift greenish meteors and historic meteor storms."
  },
  {
    name: "Geminid",
    fullName: "Geminid Meteor Shower",
    radiant: "Gemini",
    peakMonth: 12, // Dec
    peakStartDay: 13,
    peakEndDay: 14,
    peakRatePerHour: 120,
    minLat: -40,
    maxLat: 90,
    description: "Widely regarded as the king of annual meteor showers, producing intensely bright, multicolored, slow-moving fireballs from asteroid 3200 Phaethon."
  },
  {
    name: "Ursid",
    fullName: "Ursid Meteor Shower",
    radiant: "Ursa Minor",
    peakMonth: 12, // Dec
    peakStartDay: 21,
    peakEndDay: 22,
    peakRatePerHour: 10,
    minLat: 0,
    maxLat: 90,
    description: "Late December shower radiating from the Little Dipper near Polaris, best viewed in far northern skies."
  }
];

state.isMeteorShowerOccurring = false;

state.starFieldStars = null;
state.activeFlare = null;
state.nextFlareTime = 0;
state.activeMeteors = [];
state.nextMeteorTime = 0;
state.nextTwinkleTime = 0;
state.starfieldAnimId = null;
state.starfieldAnimRunning = false;
