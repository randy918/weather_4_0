// =============================================================================
// alerts/banner-broadcast.js
// Broadcasts the active banners to the server.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { TEST_SHOW_SEASON_COUNTDOWN_PREVIEW } from '../core/settings.js';
import { TEST_SHOW_DST_COUNTDOWN_PREVIEW } from '../config/season-colors.js';
import { VERSION_NUMBER } from '../config/version.js';

// Broadcast active Weather alerts[] to GoDaddy /api/active-banners.php for MSD single-source sync
const ACTIVE_BANNERS_BROADCAST_URL = 'https://randymillerportfolio.com/api/active-banners.php';
const ACTIVE_BANNERS_HEARTBEAT_MS = 10 * 60 * 1000;
let lastBroadcastSig = '';
let lastBroadcastAtMs = 0;

function resolveBroadcastColor(rawColor) {
  if (!rawColor || typeof rawColor !== 'string') return '';
  const trimmed = rawColor.trim();
  const varMatch = trimmed.match(/^var\(\s*(--[a-zA-Z0-9-]+)(?:\s*,\s*(.+))?\)$/);
  if (!varMatch) return trimmed;
  try {
    const computed = getComputedStyle(document.documentElement).getPropertyValue(varMatch[1]).trim();
    return computed || (varMatch[2] || '').trim();
  } catch (e) {
    return (varMatch[2] || '').trim();
  }
}

export function broadcastActiveBanners(alertList) {
  try {
    // Never overwrite the live shared feed from a test/preview URL session
    const params = new URLSearchParams(window.location.search);
    const isTestSession =
      state.TEST_SHOW_METEOR_LIVE_PREVIEW ||
      state.TEST_SHOW_METEOR_COUNTDOWN_PREVIEW ||
      TEST_SHOW_SEASON_COUNTDOWN_PREVIEW ||
      TEST_SHOW_DST_COUNTDOWN_PREVIEW ||
      Boolean(state.METEOR_SHOWER_TEST_MODE) ||
      params.has('testSeason') ||
      params.has('testDST') ||
      params.has('test_space_alerts') ||
      params.has('testSpaceAlerts') ||
      params.get('temp_advisories') === 'true' ||
      params.get('test_alerts') === 'true' ||
      params.get('flood_watch') === 'true' ||
      params.get('test_flood') === 'true';
    if (isTestSession) return;
  } catch (e) {}

  const list = Array.isArray(alertList) ? alertList : [];
  const payloadAlerts = list
    .filter(a => a && a.event)
    .map(a => ({
      event: String(a.event).trim(),
      sender_name: a.sender_name || '',
      description: a.description || '',
      countdown: a.countdown || '',
      start: (typeof a.start === 'number' && a.start > 0) ? Math.floor(a.start) : null,
      end: (typeof a.end === 'number' && a.end > 0) ? Math.floor(a.end) : null,
      color: resolveBroadcastColor(a.color || ''),
      icon: a.icon || '',
      isSpaceWeather: Boolean(a.isSpaceWeather),
      spaceClass: a.spaceClass || '',
      modalHtml: a.modalHtml || ''
    }));

  const sig = payloadAlerts
    .map(a => `${a.event}|${a.start || 0}|${a.end || 0}|${a.countdown}|${a.color}`)
    .join(';;');
  const nowMs = Date.now();
  if (sig === lastBroadcastSig && (nowMs - lastBroadcastAtMs) < ACTIVE_BANNERS_HEARTBEAT_MS) {
    return;
  }
  lastBroadcastSig = sig;
  lastBroadcastAtMs = nowMs;

  fetch(ACTIVE_BANNERS_BROADCAST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'weather',
      weatherVersion: typeof VERSION_NUMBER !== 'undefined' ? String(VERSION_NUMBER) : '',
      alerts: payloadAlerts
    })
  }).catch(() => {});
}
