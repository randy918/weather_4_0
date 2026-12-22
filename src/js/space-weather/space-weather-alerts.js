// =============================================================================
// space-weather/space-weather-alerts.js
// Space weather alert definitions and live alert selection.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { ALERT_BADGE_GEOMAGNETIC_STORM_G4, ALERT_BADGE_GEOMAGNETIC_STORM_G5, ALERT_BADGE_IMF_BZ_BZ4, ALERT_BADGE_IMF_BZ_BZ5, ALERT_BADGE_RADIO_BLACKOUT_R4, ALERT_BADGE_RADIO_BLACKOUT_R5, ALERT_BADGE_SOLAR_FLARE_M, ALERT_BADGE_SOLAR_FLARE_X, ALERT_BADGE_SOLAR_RADIATION_STORM_S4, ALERT_BADGE_SOLAR_RADIATION_STORM_S5, ALERT_BADGE_SOLAR_WIND_SPEED_W4, ALERT_BADGE_SOLAR_WIND_SPEED_W5, ALERT_COLOR_GEOMAGNETIC_STORM_G4, ALERT_COLOR_GEOMAGNETIC_STORM_G5, ALERT_COLOR_IMF_BZ_BZ4, ALERT_COLOR_IMF_BZ_BZ5, ALERT_COLOR_RADIO_BLACKOUT_R4, ALERT_COLOR_RADIO_BLACKOUT_R5, ALERT_COLOR_SOLAR_FLARE_M, ALERT_COLOR_SOLAR_FLARE_X, ALERT_COLOR_SOLAR_RADIATION_STORM_S4, ALERT_COLOR_SOLAR_RADIATION_STORM_S5, ALERT_COLOR_SOLAR_WIND_SPEED_W4, ALERT_COLOR_SOLAR_WIND_SPEED_W5, ALERT_ICON_GEOMAGNETIC_STORM, ALERT_ICON_IMF_BZ, ALERT_ICON_RADIO_BLACKOUT, ALERT_ICON_SOLAR_FLARE, ALERT_ICON_SOLAR_RADIATION_STORM, ALERT_ICON_SOLAR_WIND_SPEED, ALERT_TITLE_GEOMAGNETIC_STORM_G4, ALERT_TITLE_GEOMAGNETIC_STORM_G5, ALERT_TITLE_IMF_BZ_BZ4, ALERT_TITLE_IMF_BZ_BZ5, ALERT_TITLE_RADIO_BLACKOUT_R4, ALERT_TITLE_RADIO_BLACKOUT_R5, ALERT_TITLE_SOLAR_FLARE_M, ALERT_TITLE_SOLAR_FLARE_X, ALERT_TITLE_SOLAR_RADIATION_STORM_S4, ALERT_TITLE_SOLAR_RADIATION_STORM_S5, ALERT_TITLE_SOLAR_WIND_SPEED_W4, ALERT_TITLE_SOLAR_WIND_SPEED_W5 } from '../config/space-alerts-config.js';
import { updateAlerts } from '../alerts/update-alerts.js';
import { GEOMAGNETIC_STORM_CLASS_MANUAL, GEOMAGNETIC_STORM_MODE, GEOMAGNETIC_STORM_VALUE_MANUAL, RADIO_BLACKOUT_CLASS_MANUAL, RADIO_BLACKOUT_IMPACT_LEVEL_R4_TEXT, RADIO_BLACKOUT_IMPACT_LEVEL_R5_TEXT, RADIO_BLACKOUT_MODE, RADIO_BLACKOUT_VALUE_MANUAL, SOLAR_FLARE_CLASS_MANUAL, SOLAR_FLARE_MODE, SOLAR_FLARE_VALUE_MANUAL, SOLAR_RADIATION_STORM_CLASS_MANUAL, SOLAR_RADIATION_STORM_MODE, SOLAR_RADIATION_STORM_VALUE_MANUAL, SOLAR_WIND_BZ_CLASS_MANUAL, SOLAR_WIND_BZ_MODE, SOLAR_WIND_BZ_VALUE_MANUAL, SOLAR_WIND_SPEED_CLASS_MANUAL, SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_TEXT, SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_TEXT, SOLAR_WIND_SPEED_MODE, SOLAR_WIND_SPEED_VALUE_MANUAL } from '../config/earth-world-clock-config.js';
import { formatSolarRadiationStormValue } from './solar-radiation-storm-dial.js';
import { formatRadioBlackoutValue } from './radio-blackout-dial.js';
import { formatGeomagneticStormValue } from './geomagnetic-storm-dial.js';
import { formatSolarWindBzValue } from './solar-wind-bz-dial.js';
import { formatSolarWindSpeedValue } from './solar-wind-speed-dial.js';

// Helper functions for structured space weather modal styling (Rules 8 & 9)
function buildSpaceWeatherBullet(color, label, text) {
  return `<p class="alert-bullet"><span class="heavy-bullet" style="color: ${color};">&bull;</span>&nbsp;&nbsp;<span style="font-family: 'bold', sans-serif; color: #ffffff;">${label}:</span> ${text}</p>`;
}

function buildSpaceWeatherSectionHeader(title) {
  return `<p><span style="font-family: 'bold', sans-serif; color: #ffffff; text-transform: uppercase; letter-spacing: 0.05vw;">${title}</span></p>`;
}

// =========================================================================
// --- Space Weather Alert Definitions & Dynamic Detection ---
// Returns complete alert objects for the two worst levels of each of the 6 dials
// =========================================================================
function getSpaceWeatherAlertDefinitions() {
  // Safely retrieve active/live/fallback telemetry across all 6 gauges (immune to TDZ evaluation timing)
  const getSafe = (fn, fallback) => {
    try { return fn(); } catch(e) { return fallback; }
  };

  // 1. Radio Blackout (R)
  const currentRClass = getSafe(() => state.activeRadioBlackoutState?.class || (RADIO_BLACKOUT_MODE === 'live' && state.liveRadioBlackoutData ? state.liveRadioBlackoutData.class : RADIO_BLACKOUT_CLASS_MANUAL), 'R5');
  const currentRValRaw = getSafe(() => state.activeRadioBlackoutState?.value || (RADIO_BLACKOUT_MODE === 'live' && state.liveRadioBlackoutData ? state.liveRadioBlackoutData.value : RADIO_BLACKOUT_VALUE_MANUAL), 32.0);
  const currentRValDisplay = getSafe(() => (typeof formatRadioBlackoutValue === 'function' ? formatRadioBlackoutValue(currentRValRaw) : (currentRValRaw + ' dB')), currentRValRaw + ' dB');
  const peakRValRaw = getSafe(() => window.todaySkyRecord?.pk_r_val || currentRValRaw, currentRValRaw);
  const peakRValDisplay = getSafe(() => (typeof formatRadioBlackoutValue === 'function' ? formatRadioBlackoutValue(peakRValRaw) : (peakRValRaw + ' dB')), peakRValRaw + ' dB');
  const r5ImpactText = getSafe(() => (typeof RADIO_BLACKOUT_IMPACT_LEVEL_R5_TEXT === 'string' ? RADIO_BLACKOUT_IMPACT_LEVEL_R5_TEXT.replace(/<br\s*\/?>/gi, ' ') : 'Total Dayside Blackout'), 'Total Dayside Blackout');
  const r4ImpactText = getSafe(() => (typeof RADIO_BLACKOUT_IMPACT_LEVEL_R4_TEXT === 'string' ? RADIO_BLACKOUT_IMPACT_LEVEL_R4_TEXT.replace(/<br\s*\/?>/gi, ' ') : 'Major Dayside Outage'), 'Major Dayside Outage');

  // 2. Solar Wind Speed (W)
  const currentWClass = getSafe(() => state.activeSolarWindSpeedState?.class || (SOLAR_WIND_SPEED_MODE === 'live' && state.liveSolarWindSpeedData ? state.liveSolarWindSpeedData.class : SOLAR_WIND_SPEED_CLASS_MANUAL), 'W4');
  const currentWValRaw = getSafe(() => state.activeSolarWindSpeedState?.value || (SOLAR_WIND_SPEED_MODE === 'live' && state.liveSolarWindSpeedData ? state.liveSolarWindSpeedData.value : SOLAR_WIND_SPEED_VALUE_MANUAL), 740);
  const currentWValDisplay = getSafe(() => (typeof formatSolarWindSpeedValue === 'function' ? formatSolarWindSpeedValue(currentWValRaw) : (currentWValRaw + ' km/s')), currentWValRaw + ' km/s');
  const peakWValRaw = getSafe(() => window.todaySkyRecord?.pk_w_val || currentWValRaw, currentWValRaw);
  const peakWValDisplay = getSafe(() => (typeof formatSolarWindSpeedValue === 'function' ? formatSolarWindSpeedValue(peakWValRaw) : (peakWValRaw + ' km/s')), peakWValRaw + ' km/s');
  const w4ImpactText = getSafe(() => (typeof SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_TEXT === 'string' ? SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_TEXT.replace(/<br\s*\/?>/gi, ' ') : 'Severe Gale'), 'Severe Gale');
  const w5ImpactText = getSafe(() => (typeof SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_TEXT === 'string' ? SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_TEXT.replace(/<br\s*\/?>/gi, ' ') : 'Extreme Gale'), 'Extreme Gale');

  // 3. Solar Flare (X / M)
  const currentFClass = getSafe(() => state.activeSolarFlareState?.class || (SOLAR_FLARE_MODE === 'live' && state.liveSolarFlareData ? state.liveSolarFlareData.class : SOLAR_FLARE_CLASS_MANUAL), 'X');
  const currentFValRaw = getSafe(() => state.activeSolarFlareState?.value || (SOLAR_FLARE_MODE === 'live' && state.liveSolarFlareData ? state.liveSolarFlareData.value : SOLAR_FLARE_VALUE_MANUAL), 28.5);
  const currentFValDisplay = typeof currentFValRaw === 'number' ? currentFValRaw.toFixed(1) : String(currentFValRaw);
  const peakFClass = getSafe(() => window.todaySkyRecord?.pk_flare_cls || currentFClass || 'X', 'X');
  const peakFValRaw = getSafe(() => window.todaySkyRecord?.pk_flare_val || currentFValRaw, currentFValRaw);
  const peakFValDisplay = typeof peakFValRaw === 'number' ? peakFValRaw.toFixed(1) : String(peakFValRaw);

  // 4. Solar Radiation Storm (S)
  const currentSClass = getSafe(() => state.activeSolarRadiationStormState?.class || (SOLAR_RADIATION_STORM_MODE === 'live' && state.liveSolarRadiationStormData ? state.liveSolarRadiationStormData.class : SOLAR_RADIATION_STORM_CLASS_MANUAL), 'S5');
  const currentSValRaw = getSafe(() => state.activeSolarRadiationStormState?.value || (SOLAR_RADIATION_STORM_MODE === 'live' && state.liveSolarRadiationStormData ? state.liveSolarRadiationStormData.value : SOLAR_RADIATION_STORM_VALUE_MANUAL), 100000);
  const currentSValDisplay = getSafe(() => (typeof formatSolarRadiationStormValue === 'function' ? formatSolarRadiationStormValue(currentSValRaw) : (currentSValRaw + ' pfu')), currentSValRaw + ' pfu');
  const peakSValRaw = getSafe(() => window.todaySkyRecord?.pk_s_val || currentSValRaw, currentSValRaw);
  const peakSValDisplay = getSafe(() => (typeof formatSolarRadiationStormValue === 'function' ? formatSolarRadiationStormValue(peakSValRaw) : (peakSValRaw + ' pfu')), peakSValRaw + ' pfu');

  // 5. Geomagnetic Storm (G)
  const currentGClass = getSafe(() => state.activeGeomagneticStormState?.class || (GEOMAGNETIC_STORM_MODE === 'live' && state.liveGeomagneticStormData ? state.liveGeomagneticStormData.class : GEOMAGNETIC_STORM_CLASS_MANUAL), 'G5');
  const currentGValRaw = getSafe(() => state.activeGeomagneticStormState?.value || (GEOMAGNETIC_STORM_MODE === 'live' && state.liveGeomagneticStormData ? state.liveGeomagneticStormData.value : GEOMAGNETIC_STORM_VALUE_MANUAL), 9);
  const currentGValDisplay = getSafe(() => (typeof formatGeomagneticStormValue === 'function' ? formatGeomagneticStormValue(currentGValRaw) : ('Kp ' + currentGValRaw)), 'Kp ' + currentGValRaw);
  const peakGValRaw = getSafe(() => window.todaySkyRecord?.pk_g_val || currentGValRaw, currentGValRaw);
  const peakGValDisplay = getSafe(() => (typeof formatGeomagneticStormValue === 'function' ? formatGeomagneticStormValue(peakGValRaw) : ('Kp ' + peakGValRaw)), peakGValRaw + ' Kp');

  // 6. IMF Bz (BZ)
  const currentBzClass = getSafe(() => state.activeSolarWindBzState?.class || (SOLAR_WIND_BZ_MODE === 'live' && state.liveSolarWindBzData ? state.liveSolarWindBzData.class : SOLAR_WIND_BZ_CLASS_MANUAL), 'BZ5');
  const currentBzValRaw = getSafe(() => state.activeSolarWindBzState?.value || (SOLAR_WIND_BZ_MODE === 'live' && state.liveSolarWindBzData ? state.liveSolarWindBzData.value : SOLAR_WIND_BZ_VALUE_MANUAL), -32);
  const currentBzValDisplay = getSafe(() => (typeof formatSolarWindBzValue === 'function' ? formatSolarWindBzValue(currentBzValRaw) : (currentBzValRaw + ' nT')), currentBzValRaw + ' nT');
  const peakBzValRaw = getSafe(() => window.todaySkyRecord?.pk_bz_val || currentBzValRaw, currentBzValRaw);
  const peakBzValDisplay = getSafe(() => (typeof formatSolarWindBzValue === 'function' ? formatSolarWindBzValue(peakBzValRaw) : (peakBzValRaw + ' nT')), peakBzValRaw + ' nT');

  return {
    flare: {
      name: 'solar-flare',
      severe: {
        event: ALERT_TITLE_SOLAR_FLARE_M,
        countdown: ALERT_BADGE_SOLAR_FLARE_M,
        color: ALERT_COLOR_SOLAR_FLARE_M,
        icon: ALERT_ICON_SOLAR_FLARE,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "M",
        modalHtml: `
            <p style="margin-top: 0 !important;">A Strong (M-Class) Solar Flare has erupted from an active sunspot group, detected by NOAA GOES X-ray sensors.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_M, 'Current Flare Class', 'M' + currentFValDisplay)}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_M, 'Peak Flare Reading', 'PEAK ' + peakFClass + peakFValDisplay)}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_M, 'Classification', 'Strong Solar X-Ray Burst (M-Class)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_M, 'Sunlit Coverage', 'Daylight hemisphere High Frequency absorption')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_M, 'HF Radio Signals', 'Moderate degradation and loss of radio contact on sunlit transoceanic flight corridors.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_M, 'Marine &amp; Aviation', 'Brief loss-of-lock possible for low-frequency navigation systems.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_M, 'CME Analysis', 'Coronal mass ejection modeling underway to evaluate potential Earthward trajectory.')}
            <p style="margin-bottom: 0;">Monitored continuously via NOAA Space Weather Prediction Center (SWPC GOES Primary Solar X-Ray Sensor).</p>
          `,
        description: `Strong M-Class solar flare erupted from an active sunspot region, detected by NOAA GOES X-ray sensors.

• Current Flare Reading: M${currentFValDisplay} (Peak: ${peakFClass}${peakFValDisplay})
• Sunlit Hemisphere: Moderate degradation of High Frequency (HF) radio signals.
• Aviation & Marine: Brief loss of radio contact on sunlit transoceanic flight corridors.
• Navigation: Minor loss-of-lock possible for low-frequency navigation systems.

Coronal mass ejection (CME) modeling underway to determine potential Earthward trajectory.`
      },
      extreme: {
        event: ALERT_TITLE_SOLAR_FLARE_X,
        countdown: ALERT_BADGE_SOLAR_FLARE_X,
        color: ALERT_COLOR_SOLAR_FLARE_X,
        icon: ALERT_ICON_SOLAR_FLARE,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "X",
        modalHtml: `
            <p style="margin-top: 0 !important;">A Major (X-Class) Solar Flare has erupted from an active complex region on the solar disk, observed by NOAA GOES satellites.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_X, 'Current Flare Class', 'X' + currentFValDisplay)}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_X, 'Peak Flare Reading', 'PEAK ' + peakFClass + peakFValDisplay)}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_X, 'Classification', 'Extreme Solar X-Ray Burst (X-Class)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_X, 'Sunlit Coverage', 'Global sunlit hemisphere wide-area radio blackout')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_X, 'HF Communications', 'Wide-area HF radio blackout on the entire sunlit side of Earth lasting up to several hours.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_X, 'Aviation Hazards', 'Substantial transpolar aviation communications loss; radiation precautions for high-altitude crews.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_X, 'Spacecraft &amp; Satellites', 'Surface charging risks and optical star tracker orientation degradation.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_FLARE_X, 'Energetic Protons', 'Substantial proton flux acceleration observed entering near-Earth space.')}
            <p style="margin-bottom: 0;">Active CME trajectory analysis in progress to assess geomagnetic storm potential via NOAA SWPC.</p>
          `,
        description: `Major X-Class solar flare erupted from a complex sunspot active region, observed by NOAA GOES satellites.

• Current Flare Reading: X${currentFValDisplay} (Peak: ${peakFClass}${peakFValDisplay})
• Radio Communications: Wide-area HF radio blackout on the entire sunlit side of Earth lasting up to several hours.
• Aviation: Substantial transpolar aviation communications loss; solar radiation hazard for high-altitude crews.
• Satellite Systems: Surface charging risks and degraded star tracker tracking accuracy.
• Solar Energetic Particles: Substantial proton flux acceleration observed entering near-Earth space.

Active CME trajectory analysis in progress to assess geomagnetic storm potential.`
      }
    },
    radiation: {
      name: 'solar-radiation-storm',
      severe: {
        event: ALERT_TITLE_SOLAR_RADIATION_STORM_S4,
        countdown: ALERT_BADGE_SOLAR_RADIATION_STORM_S4,
        color: ALERT_COLOR_SOLAR_RADIATION_STORM_S4,
        icon: ALERT_ICON_SOLAR_RADIATION_STORM,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "S4",
        modalHtml: `
            <p style="margin-top: 0 !important;">A Severe (S4) Solar Radiation Storm is in progress with energetic proton flux exceeding 10,000 pfu at &gt;=10 MeV.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S4, 'Current Proton Flux', (currentSClass === 'S4' ? currentSValDisplay : '15,000 pfu'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S4, 'Peak Daily Flux', 'PEAK ' + (currentSClass === 'S4' ? peakSValDisplay : '20,000 pfu'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S4, 'Current Severity', 'Severe (NOAA S-Scale: S4)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S4, 'Threshold', 'Flux &gt;= 10,000 pfu at &gt;= 10 MeV')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S4, 'Biological Hazard', 'Astronauts on extravehicular activity face unavoidable radiation exposure. Polar route passengers face elevated doses.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S4, 'Satellite Operations', 'Elevated single-event upsets (bit flips), solar array degradation, and optical sensor noise.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S4, 'Polar Cap Absorption', 'Complete blackout of High Frequency radio communications through both polar regions.')}
            <p style="margin-bottom: 0;">Satellite operators and polar aviation flights are enacting radiation mitigation protocols via NOAA SWPC.</p>
          `,
        description: `Severe Solar Radiation Storm (S4) in progress with energetic proton flux exceeding 10,000 pfu at >=10 MeV.

• Current Proton Flux: ${(currentSClass === 'S4' ? currentSValDisplay : '15,000 pfu')} (Peak: ${(currentSClass === 'S4' ? peakSValDisplay : '20,000 pfu')})
• Biological Hazard: Astronauts on EVA face unavoidable radiation exposure. Polar aviation passengers face elevated doses.
• Satellite Operations: Elevated single-event upsets, solar array degradation, and optical sensor noise.
• Polar Radio: Complete blackout of HF radio communications through both polar regions.

Satellite operators and polar aviation flights are enacting radiation mitigation protocols.`
      },
      extreme: {
        event: ALERT_TITLE_SOLAR_RADIATION_STORM_S5,
        countdown: ALERT_BADGE_SOLAR_RADIATION_STORM_S5,
        color: ALERT_COLOR_SOLAR_RADIATION_STORM_S5,
        icon: ALERT_ICON_SOLAR_RADIATION_STORM,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "S5",
        modalHtml: `
            <p style="margin-top: 0 !important;">An Extreme (S5) Solar Radiation Storm is underway. Energetic proton flux levels exceed 100,000 pfu at &gt;=10 MeV.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S5, 'Current Proton Flux', (currentSClass === 'S5' ? currentSValDisplay : '120,000 pfu'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S5, 'Peak Daily Flux', 'PEAK ' + (currentSClass === 'S5' ? peakSValDisplay : '150,000 pfu'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S5, 'Current Severity', 'Extreme (NOAA S-Scale: S5)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S5, 'Threshold', 'Flux &gt;= 100,000 pfu at &gt;= 10 MeV')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S5, 'Critical Biological Risk', 'Severe radiation danger to human spaceflight. Immediate polar aviation rerouting required away from high latitudes.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S5, 'Spacecraft Operations', 'Permanent damage to satellite solar panels, star trackers blinded, memory disruptions, and loss-of-satellite risk.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_RADIATION_STORM_S5, 'Polar Radio Outage', 'Total, multi-day blackout of High Frequency radio communications across polar routes.')}
            <p style="margin-bottom: 0;">Critical space weather incident—highest alert level on the NOAA Space Weather Scale.</p>
          `,
        description: `Extreme Solar Radiation Storm (S5) underway. Proton flux levels exceed 100,000 pfu at >=10 MeV.

• Current Proton Flux: ${(currentSClass === 'S5' ? currentSValDisplay : '120,000 pfu')} (Peak: ${(currentSClass === 'S5' ? peakSValDisplay : '150,000 pfu')})
• Critical Biological Hazard: Severe radiation danger to human spaceflight. Immediate polar aviation rerouting required.
• Spacecraft Operations: Permanent damage to satellite solar panels, star trackers blinded, memory system disruptions.
• Communications: Total, multi-day blackout of High Frequency radio communications in polar regions.

Critical space weather incident—highest alert level on the NOAA Space Weather Scale.`
      }
    },
    geomagnetic: {
      name: 'geomagnetic-storm',
      severe: {
        event: ALERT_TITLE_GEOMAGNETIC_STORM_G4,
        countdown: ALERT_BADGE_GEOMAGNETIC_STORM_G4,
        color: ALERT_COLOR_GEOMAGNETIC_STORM_G4,
        icon: ALERT_ICON_GEOMAGNETIC_STORM,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "G4",
        modalHtml: `
            <p style="margin-top: 0 !important;">A Severe (G4) Geomagnetic Storm is active with the Planetary K-Index reaching 8 following a coronal mass ejection arrival.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G4, 'Current Planetary Kp', (currentGClass === 'G4' ? currentGValDisplay : 'Kp 8.0'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G4, 'Peak Daily Kp', 'PEAK ' + (currentGClass === 'G4' ? peakGValDisplay : 'Kp 8.0'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G4, 'Current Severity', 'Severe Storm (NOAA G-Scale: G4)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G4, 'Auroral Reach', 'Visible equatorward to Northern California, Oklahoma, and Alabama')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G4, 'Power Grid Systems', 'Possible widespread voltage control problems; protective safety systems may trip out key power assets.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G4, 'Spacecraft Dynamics', 'Increased atmospheric drag on low-Earth orbit satellites; spacecraft orientation tracking difficulties.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G4, 'Satellite Navigation', 'Degraded GPS/GNSS satellite navigation accuracy and loss-of-lock for multiple hours.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G4, 'Pipeline Currents', 'Elevated induced pipeline currents requiring cathodic voltage adjustments.')}
            <p style="margin-bottom: 0;">Grid operators and satellite operations control centers notified via NOAA Space Weather Prediction Center.</p>
          `,
        description: `Severe Geomagnetic Storm (G4) active with the Planetary K-Index reaching 8 or higher following a coronal mass ejection arrival.

• Current Planetary K-Index: ${(currentGClass === 'G4' ? currentGValDisplay : 'Kp 8.0')} (Peak: ${(currentGClass === 'G4' ? peakGValDisplay : 'Kp 8.0')})
• Power Grids: Possible widespread voltage control problems; protective safety systems may trip out key power assets.
• Spacecraft: Increased atmospheric drag on low-Earth orbit satellites; orientation tracking difficulties.
• Satellite Navigation: Degraded GPS/GNSS satellite navigation accuracy and loss-of-lock for multiple hours.
• Aurora: Spectacular aurora borealis visible across mid-latitudes, reaching southward to Northern California and Oklahoma.

Grid operators and satellite operations control centers have been notified.`
      },
      extreme: {
        event: ALERT_TITLE_GEOMAGNETIC_STORM_G5,
        countdown: ALERT_BADGE_GEOMAGNETIC_STORM_G5,
        color: ALERT_COLOR_GEOMAGNETIC_STORM_G5,
        icon: ALERT_ICON_GEOMAGNETIC_STORM,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "G5",
        modalHtml: `
            <p style="margin-top: 0 !important;">An Extreme (G5) Geomagnetic Storm has been triggered by a colossal CME impacting Earth's magnetosphere. Planetary K-Index is 9.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G5, 'Current Planetary Kp', (currentGClass === 'G5' ? currentGValDisplay : 'Kp 9.0'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G5, 'Peak Daily Kp', 'PEAK ' + (currentGClass === 'G5' ? peakGValDisplay : 'Kp 9.0'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G5, 'Current Severity', 'Extreme Storm (NOAA G-Scale: G5)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G5, 'Auroral Reach', 'Extraordinary aurora visible deep into southern US, Florida, and Caribbean')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G5, 'Power Grid Collapse Risk', 'Widespread voltage regulation collapse; grid transformer damage risks and localized blackouts.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G5, 'Spacecraft Operations', 'Extensive spacecraft surface charging, attitude control problems, and severe orbital drag requiring burns.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_GEOMAGNETIC_STORM_G5, 'Radio &amp; Navigation', 'Complete loss of HF radio communications for 1 to 2 days; satellite navigation completely degraded.')}
            <p style="margin-bottom: 0;">Critical space weather emergency requiring continuous planetary infrastructure monitoring via NOAA SWPC.</p>
          `,
        description: `Extreme Geomagnetic Storm (G5) triggered by a colossal coronal mass ejection impacting Earth's magnetosphere. Planetary K-Index is 9.

• Current Planetary K-Index: ${(currentGClass === 'G5' ? currentGValDisplay : 'Kp 9.0')} (Peak: ${(currentGClass === 'G5' ? peakGValDisplay : 'Kp 9.0')})
• Power Systems: Widespread voltage regulation collapse; grid transformer damage risks and potential localized blackouts.
• Spacecraft Operations: Extensive surface charging, attitude control problems, and severe orbital drag requiring burns.
• Navigation & HF Radio: Complete loss of High Frequency radio communications for 1 to 2 days; satellite navigation degraded.
• Aurora: Extraordinary auroral displays visible into the deep south, southern United States, and the Caribbean.

Critical space weather emergency requiring continuous planetary infrastructure monitoring.`
      }
    },
    bz: {
      name: 'imf-bz',
      severe: {
        event: ALERT_TITLE_IMF_BZ_BZ4,
        countdown: ALERT_BADGE_IMF_BZ_BZ4,
        color: ALERT_COLOR_IMF_BZ_BZ4,
        icon: ALERT_ICON_IMF_BZ,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "Bz4",
        modalHtml: `
            <p style="margin-top: 0 !important;">The Interplanetary Magnetic Field (IMF) Bz is strongly oriented southward between -15 nT and -20 nT.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ4, 'Current IMF Bz', (String(currentBzClass).toUpperCase() === 'BZ4' ? currentBzValDisplay : '-16.0 nT'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ4, 'Peak Daily Southward Bz', 'PEAK ' + (String(currentBzClass).toUpperCase() === 'BZ4' ? peakBzValDisplay : '-18.0 nT'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ4, 'Orientation', 'Strong Southward Magnetic Reconnection (-15 to -20 nT)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ4, 'Magnetosphere State', 'Magnetic gate open: direct solar plasma injection')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ4, 'Substorm Activity', 'Frequent high-energy substorms and intensified particle precipitation into upper atmosphere.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ4, 'Geomagnetic Stress', 'Rapid energy accumulation inside Earth’s magnetotail leading toward severe storming.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ4, 'Auroral Oval', 'Oval significantly expanded toward lower latitudes with enhanced brightness and rapid motion.')}
            <p style="margin-bottom: 0;">Continuous solar wind monitoring active via DSCOVR and ACE spacecraft at the Sun-Earth L1 Lagrange point.</p>
          `,
        description: `Interplanetary Magnetic Field (IMF) Bz is strongly oriented southward between -15 nT and -20 nT.

• Current IMF Bz: ${(String(currentBzClass).toUpperCase() === 'BZ4' ? currentBzValDisplay : '-16.0 nT')} (Peak: ${(String(currentBzClass).toUpperCase() === 'BZ4' ? peakBzValDisplay : '-18.0 nT')})
• Magnetosphere Coupling: Earth's magnetic shield is opened, allowing massive direct solar wind plasma injection.
• Magnetospheric Substorms: Frequent high-energy substorms and intensified particle precipitation into upper atmosphere.
• Geomagnetic Stress: Rapid energy accumulation inside Earth's magnetotail leading toward severe storming.
• Auroral Oval: Oval significantly expanded toward lower latitudes with enhanced brightness and motion.

Continuous solar wind monitoring active via DSCOVR and ACE spacecraft at the L1 Lagrange point.`
      },
      extreme: {
        event: ALERT_TITLE_IMF_BZ_BZ5,
        countdown: ALERT_BADGE_IMF_BZ_BZ5,
        color: ALERT_COLOR_IMF_BZ_BZ5,
        icon: ALERT_ICON_IMF_BZ,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "Bz5",
        modalHtml: `
            <p style="margin-top: 0 !important;">Critical southward orientation of the Interplanetary Magnetic Field with Bz plunging below -20 nT.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ5, 'Current IMF Bz', (String(currentBzClass).toUpperCase() === 'BZ5' ? currentBzValDisplay : '-26.0 nT'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ5, 'Peak Daily Southward Bz', 'PEAK ' + (String(currentBzClass).toUpperCase() === 'BZ5' ? peakBzValDisplay : '-28.0 nT'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ5, 'Orientation', 'Critical Extreme Southward Orientation (&lt;= -20 nT)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ5, 'Reconnection Gate', 'Maximum magnetic reconnection between interplanetary field and Earth')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ5, 'Severe Energy Influx', 'Intense ring current amplification and high ground-induced current (GIC) hazard.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ5, 'Storm Escalation', 'Extremely favorable conditions for severe to extreme geomagnetic disturbance within hours.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_IMF_BZ_BZ5, 'Magnetopause Compression', 'Strong compression of the dayside magnetopause pushed inward toward geosynchronous orbit.')}
            <p style="margin-bottom: 0;">Highest priority gatekeeper warning for power transmission and satellite flight operations via NOAA SWPC.</p>
          `,
        description: `Critical southward orientation of the Interplanetary Magnetic Field with Bz plunging below -20 nT.

• Current IMF Bz: ${(String(currentBzClass).toUpperCase() === 'BZ5' ? currentBzValDisplay : '-26.0 nT')} (Peak: ${(String(currentBzClass).toUpperCase() === 'BZ5' ? peakBzValDisplay : '-28.0 nT')})
• Magnetic Gate Open: Maximum magnetic reconnection between interplanetary field and Earth's terrestrial field lines.
• Severe Disruption: Intense ring current amplification and high ground-induced current (GIC) hazard.
• Rapid Escalation: Extremely favorable conditions for severe to extreme geomagnetic disturbance within hours.
• Global Magnetosphere: Strong compression of the dayside magnetopause toward geosynchronous orbit.

Highest priority gatekeeper warning for power transmission and satellite flight operations.`
      }
    },
    blackout: {
      name: 'radio-blackout',
      severe: {
        event: ALERT_TITLE_RADIO_BLACKOUT_R4,
        countdown: ALERT_BADGE_RADIO_BLACKOUT_R4,
        color: ALERT_COLOR_RADIO_BLACKOUT_R4,
        icon: ALERT_ICON_RADIO_BLACKOUT,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "R4",
        modalHtml: `
            <p style="margin-top: 0 !important;">A Severe (R4) Radio Blackout is in progress across the sunlit side of Earth due to high-intensity solar X-ray emissions.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Current Severity', 'Severe (NOAA R-Scale: R4)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Current Radio Absorption', (currentRClass === 'R4' ? currentRValDisplay : '20.0 dB'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Peak Daily Absorption', 'PEAK ' + (currentRClass === 'R4' ? peakRValDisplay : '20.0 dB'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Operational Status', r4ImpactText)}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Sunlit Coverage', 'Most of the sunlit hemisphere affected')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Affected Frequencies', 'High Frequency (HF) 3 to 30 MHz unavailable for 1 to 2 hours')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'HF Radio Communications', 'HF radio communications unavailable across most of the sunlit hemisphere for one to two hours.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Marine &amp; Aviation', 'Critical communication disruption on transoceanic flights and maritime routes in daylight hours.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Navigation Systems', 'Low-frequency radio navigation degraded for multiple hours; maritime positioning outages.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R4, 'Ionospheric Impact', 'Extreme ionization in the ionospheric D-region absorbing all high-frequency radio waves.')}
            <p style="margin-bottom: 0;">Frequencies will restore once solar X-ray flux subsides below threshold levels. Real-time telemetry via NOAA SWPC.</p>
          `,
        description: `Severe Radio Blackout (R4) in progress across the sunlit side of the planet due to high-intensity solar X-ray emissions.

• Current Radio Absorption: ${(currentRClass === 'R4' ? currentRValDisplay : '20.0 dB')} (Peak: ${(currentRClass === 'R4' ? peakRValDisplay : '20.0 dB')})
• High Frequency (HF): HF radio communications unavailable across most of the sunlit hemisphere for one to two hours.
• Marine & Aviation: Critical communication disruption on transoceanic flights and maritime routes in daylight hours.
• Navigation: Low-frequency radio navigation degraded for multiple hours; maritime positioning outages.
• Ionospheric Impact: Extreme ionization in the ionospheric D-region absorbing all high-frequency radio waves.

Frequencies will restore once solar X-ray flux subsides below threshold levels.`
      },
      extreme: {
        event: ALERT_TITLE_RADIO_BLACKOUT_R5,
        countdown: ALERT_BADGE_RADIO_BLACKOUT_R5,
        color: ALERT_COLOR_RADIO_BLACKOUT_R5,
        icon: ALERT_ICON_RADIO_BLACKOUT,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "R5",
        modalHtml: `
            <p style="margin-top: 0 !important;">An Extreme (R5) Radio Blackout is currently in progress across the sunlit hemisphere of Earth, caused by a colossal solar flare (X-ray flux event).</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Current Severity', 'Extreme (NOAA R-Scale: R5)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Current Radio Absorption', (currentRClass === 'R5' ? currentRValDisplay : '32.0 dB'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Peak Daily Absorption', 'PEAK ' + (currentRClass === 'R5' ? peakRValDisplay : '32.0 dB'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Operational Status', r5ImpactText)}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Sunlit Coverage', '100% of sunlit Earth (Daylight Hemisphere)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Affected Frequencies', 'High Frequency (HF) 3 to 30 MHz completely absorbed')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'HF Radio Communications', 'Complete, total failure of daylight HF radio communications across the sunlit side of Earth lasting several hours.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Aviation &amp; Maritime', 'Total loss of transoceanic aviation and maritime voice communication on daylight routes.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Satellite Signals', 'Extensive satellite-to-ground signal attenuation and significant positioning errors in GPS/GNSS systems.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Navigation Systems', 'Multi-hour outages of low-frequency radio navigation aids.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_RADIO_BLACKOUT_R5, 'Ionospheric Absorption', 'Complete daytime D-region ionospheric blackout affecting all signals below 30 MHz.')}
            <p style="margin-bottom: 0;">Active condition on the NOAA Space Weather Scale. Telemetry verified via NOAA Space Weather Prediction Center (SWPC GOES Primary Solar X-Ray Sensor).</p>
          `,
        description: `Extreme Radio Blackout (R5) underway caused by a colossal solar flare event.

• Current Radio Absorption: ${(currentRClass === 'R5' ? currentRValDisplay : '32.0 dB')} (Peak: ${(currentRClass === 'R5' ? peakRValDisplay : '32.0 dB')})
• High Frequency (HF): Complete, total high-frequency radio blackout on the entire sunlit side of the Earth lasting several hours.
• Voice Communications: Total failure of maritime and transoceanic aviation HF radio contact on daylight routes.
• Satellite Signals: Extensive satellite-to-ground signal attenuation and severe errors in satellite positioning systems.
• Ionospheric Disruption: Full daytime ionospheric radio blackout affecting all communications below 30 MHz.

Complete blackout condition on the NOAA Space Weather Scale.`
      }
    },
    wind: {
      name: 'solar-wind-speed',
      severe: {
        event: ALERT_TITLE_SOLAR_WIND_SPEED_W4,
        countdown: ALERT_BADGE_SOLAR_WIND_SPEED_W4,
        color: ALERT_COLOR_SOLAR_WIND_SPEED_W4,
        icon: ALERT_ICON_SOLAR_WIND_SPEED,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "W4",
        modalHtml: `
            <p style="margin-top: 0 !important;">A Severe (W4) Solar Wind Gale is impacting Earth's magnetosphere with interplanetary plasma velocities surging between 700 and 800 km/s.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Current Solar Wind Velocity', (currentWClass === 'W4' ? currentWValDisplay : '740 km/s'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Peak Daily Velocity', 'PEAK ' + (currentWClass === 'W4' ? peakWValDisplay : '770 km/s'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Current Wind Class', 'Severe Gale (NOAA W-Scale: W4)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Operational Status', w4ImpactText)}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Plasma Stream Velocity', '700 – 800 km/s stream at 1 AU')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Origin', 'Trans-equatorial Coronal Hole High Speed Stream (CH HSS) or interplanetary shock wave')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Magnetosphere &amp; Bow Shock', 'Severe sunward compression of Earth’s magnetopause boundary toward geosynchronous orbit.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Low Earth Orbit (LEO)', 'Heightened atmospheric density causing increased orbital drag on LEO satellites, requiring orbit-raising maneuvers.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Spacecraft Operations', 'Spacecraft surface charging and disorientation risks for satellite star trackers.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Radiation Belts', 'Substantial acceleration of relativistic outer-belt radiation electrons.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W4, 'Auroral Oval', 'Heightened auroral activity and expansion of the aurora borealis into mid-latitudes.')}
            <p style="margin-bottom: 0;">Continuous interplanetary monitoring via DSCOVR and ACE spacecraft situated at the Sun-Earth L1 Lagrange point (~1 million miles sunward).</p>
          `,
        description: `Severe Solar Wind Gale detected with interplanetary plasma speeds surging between 700 and 800 km/s.

• Current Solar Wind Speed: ${(currentWClass === 'W4' ? currentWValDisplay : '740 km/s')} (Peak: ${(currentWClass === 'W4' ? peakWValDisplay : '770 km/s')})
• Solar Wind Velocity: High-speed plasma stream measuring between 700 and 800 km/s at 1 AU.
• Bow Shock: Severe compression of Earth's sunward magnetopause boundary toward geosynchronous orbit.
• Low Earth Orbit: Heightened atmospheric density causing increased orbital drag on LEO satellites.
• Energetic Electrons: Substantial acceleration of relativistic outer-belt radiation electrons.

Origin: Trans-equatorial Coronal Hole High Speed Stream or leading edge of an interplanetary shock wave.`
      },
      extreme: {
        event: ALERT_TITLE_SOLAR_WIND_SPEED_W5,
        countdown: ALERT_BADGE_SOLAR_WIND_SPEED_W5,
        color: ALERT_COLOR_SOLAR_WIND_SPEED_W5,
        icon: ALERT_ICON_SOLAR_WIND_SPEED,
        sender_name: "NOAA Space Weather Prediction Center",
        isSpaceWeather: true,
        spaceClass: "W5",
        modalHtml: `
            <p style="margin-top: 0 !important;">An Extreme (W5) Solar Wind Gale is impacting Earth's magnetosphere with ultra-fast solar plasma velocities exceeding 800 km/s.</p>
            ${buildSpaceWeatherSectionHeader('Current Observations &amp; Readings:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Current Solar Wind Velocity', (currentWClass === 'W5' ? currentWValDisplay : '860 km/s'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Peak Daily Velocity', 'PEAK ' + (currentWClass === 'W5' ? peakWValDisplay : '920 km/s'))}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Current Wind Class', 'Extreme Gale (NOAA W-Scale: W5)')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Operational Status', w5ImpactText)}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Plasma Stream Velocity', 'Ultra-fast stream exceeding 800 km/s at 1 AU')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Origin', 'Fast Coronal Mass Ejection (CME) shock front or extreme coronal hole stream')}
            ${buildSpaceWeatherSectionHeader('Key Operational &amp; Infrastructure Impacts:')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Dynamic Pressure', 'Tremendous solar wind dynamic pressure forcing magnetopause inside geosynchronous orbit.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Spacecraft &amp; Satellites', 'Severe spacecraft surface charging and intense radiation belt electron enhancement.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Atmospheric Expansion', 'Intense Joule heating and neutral density expansion in upper thermosphere, causing extreme LEO satellite drag.')}
            ${buildSpaceWeatherBullet(ALERT_COLOR_SOLAR_WIND_SPEED_W5, 'Auroral Activity', 'Extraordinary aurora displays expanding to mid and low latitudes.')}
            <p style="margin-bottom: 0;">Extreme solar wind event posing significant hazards to satellite operations and power transmission. Monitored via DSCOVR/ACE at L1.</p>
          `,
        description: `Extreme Solar Wind Gale detected with interplanetary plasma velocities exceeding 800 km/s.

• Current Solar Wind Speed: ${(currentWClass === 'W5' ? currentWValDisplay : '860 km/s')} (Peak: ${(currentWClass === 'W5' ? peakWValDisplay : '920 km/s')})
• Solar Wind Velocity: Ultra-fast solar plasma stream surpassing 800 km/s at the DSCOVR satellite.
• Dynamic Pressure: Tremendous solar wind dynamic pressure forcing magnetopause inside geosynchronous orbit.
• Space Environment: Severe spacecraft surface charging and intense radiation belt electron enhancement.
• Polar Atmosphere: Intense Joule heating and neutral density expansion in upper thermosphere.

Extreme solar wind event posing significant hazards to satellite operations and power transmission.`
      }
    }
  };
}

export function getSpaceWeatherAlerts() {
  const defs = getSpaceWeatherAlertDefinitions();
  const result = [];
  const addedEvents = new Set();

  function addAlert(alertObj) {
    if (alertObj && !addedEvents.has(alertObj.event)) {
      addedEvents.add(alertObj.event);
      result.push(alertObj);
    }
  }

  // 1. Check Preview Mode / URL parameter override
  let previewMode = state.TEST_SHOW_SPACE_WEATHER_ALERTS_PREVIEW;
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const urlParamVal = urlParams.get('test_space_alerts') || urlParams.get('testSpaceAlerts');
    if (urlParamVal !== null) {
      previewMode = urlParamVal;
    }
  } catch (e) {}

  const modeStr = String(previewMode).toLowerCase().trim();

  if (modeStr === 'all') {
    // Show all 12 alerts (both worst levels for all 6 gauges)
    Object.values(defs).forEach(gauge => {
      addAlert(gauge.extreme);
      addAlert(gauge.severe);
    });
    return result;
  } else if (modeStr === 'extreme') {
    // Show the 6 extreme alerts (all 6 gauges at Magenta level)
    Object.values(defs).forEach(gauge => addAlert(gauge.extreme));
    return result;
  } else if (modeStr === 'severe') {
    // Show the 6 severe alerts (all 6 gauges at Red level)
    Object.values(defs).forEach(gauge => addAlert(gauge.severe));
    return result;
  } else if (modeStr === 'examples') {
    // Show two live examples: R5 Extreme Radio Blackout (Magenta) and W4 Severe Solar Wind Gale (Red)
    addAlert(defs.blackout.extreme);
    addAlert(defs.wind.severe);
    return result;
  } else if (defs[modeStr]) {
    // Specific gauge requested e.g. ?test_space_alerts=flare
    addAlert(defs[modeStr].extreme);
    addAlert(defs[modeStr].severe);
    return result;
  }

  // 2. Dynamic live / test state from each of the 6 dials
  // Flare dial:
  const flareClass = state.activeSolarFlareState?.class || (SOLAR_FLARE_MODE === 'live' && state.liveSolarFlareData ? state.liveSolarFlareData.class : SOLAR_FLARE_CLASS_MANUAL);
  if (flareClass === 'X') {
    addAlert(defs.flare.extreme);
  } else if (flareClass === 'M') {
    addAlert(defs.flare.severe);
  }

  // Solar Radiation Storm dial:
  const sClass = state.activeSolarRadiationStormState?.class || (SOLAR_RADIATION_STORM_MODE === 'live' && state.liveSolarRadiationStormData ? state.liveSolarRadiationStormData.class : SOLAR_RADIATION_STORM_CLASS_MANUAL);
  if (sClass === 'S5') {
    addAlert(defs.radiation.extreme);
  } else if (sClass === 'S4') {
    addAlert(defs.radiation.severe);
  }

  // Geomagnetic Storm dial:
  const gClass = state.activeGeomagneticStormState?.class || (GEOMAGNETIC_STORM_MODE === 'live' && state.liveGeomagneticStormData ? state.liveGeomagneticStormData.class : GEOMAGNETIC_STORM_CLASS_MANUAL);
  if (gClass === 'G5') {
    addAlert(defs.geomagnetic.extreme);
  } else if (gClass === 'G4') {
    addAlert(defs.geomagnetic.severe);
  }

  // IMF Bz dial:
  const bzClass = state.activeSolarWindBzState?.class || (SOLAR_WIND_BZ_MODE === 'live' && state.liveSolarWindBzData ? state.liveSolarWindBzData.class : SOLAR_WIND_BZ_CLASS_MANUAL);
  const bzClassUpper = String(bzClass).toUpperCase();
  if (bzClassUpper === 'BZ5') {
    addAlert(defs.bz.extreme);
  } else if (bzClassUpper === 'BZ4') {
    addAlert(defs.bz.severe);
  }

  // Radio Blackout dial:
  const rClass = state.activeRadioBlackoutState?.class || (RADIO_BLACKOUT_MODE === 'live' && state.liveRadioBlackoutData ? state.liveRadioBlackoutData.class : RADIO_BLACKOUT_CLASS_MANUAL);
  if (rClass === 'R5') {
    addAlert(defs.blackout.extreme);
  } else if (rClass === 'R4') {
    addAlert(defs.blackout.severe);
  }

  // Solar Wind Speed dial:
  const wClass = state.activeSolarWindSpeedState?.class || (SOLAR_WIND_SPEED_MODE === 'live' && state.liveSolarWindSpeedData ? state.liveSolarWindSpeedData.class : SOLAR_WIND_SPEED_CLASS_MANUAL);
  if (wClass === 'W5') {
    addAlert(defs.wind.extreme);
  } else if (wClass === 'W4') {
    addAlert(defs.wind.severe);
  }

  return result;
}

// Developer / console helper to easily preview space weather alert banners on demand
window.testSpaceWeatherAlerts = function(mode = 'examples') {
  state.TEST_SHOW_SPACE_WEATHER_ALERTS_PREVIEW = mode;
  console.log(`🛰️ Space Weather Alerts preview set to: ${mode}`);
  if (typeof updateAlerts === 'function') {
    updateAlerts(state.lastWeatherData || {});
  }
};
