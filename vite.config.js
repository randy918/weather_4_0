// =============================================================================
// ⚙️ VITE.CONFIG.JS - Build & Passive Versioning / Self-Documentation Engine
// Version: 28a
// Last Updated: 2026-12-18 12:16 pm
// Changelog:
// - 2026-12-18 09:22 am: weather.js was split into modules; VERSION_NUMBER / VERSION_DATE now live in src/js/config/version.js (weather.js keeps the Version / Last Updated header). Versioning reads and writes both files.
// - 2026-12-08 09:35 am: Fixed new-day version bump detection to rely solely on VERSION_DATE (not primal file "Last Updated:" headers), so updating a file header before building no longer tricks the build into a same-day letter bump.
// - 2026-11-19 04:04 pm: Hardened passive versioning to cross-check highest version across weather.js, index.html, primal headers, and dist/Version_*.txt so an open editor buffer can never roll versions back.
// - 2026-11-08 11:59 am: Updated tab <title> format to "<version> Weather".
// - 2026-11-08 09:43 am: Added passive Version & Last Updated header sync for primal files on version bump.
// =============================================================================

import { defineConfig } from 'vite'
import { resolve } from 'path'
import fs from 'fs'

// Grab the current date/time during build, formatted without seconds
const buildDate = new Date().toLocaleString('en-US', { 
  year: 'numeric', 
  month: 'numeric', 
  day: 'numeric', 
  hour: 'numeric', 
  minute: '2-digit' 
}).replace(' PM', ' pm').replace(' AM', ' am');

// Helper function to create Version_<number>.txt in dist/
function updateDistVersionFile(version) {
  const distDir = resolve(__dirname, "dist");
  if (!fs.existsSync(distDir)) return;

  try {
    const files = fs.readdirSync(distDir);
    for (const file of files) {
      if (/^Version_.*\.txt$/i.test(file)) {
        fs.unlinkSync(resolve(distDir, file));
      }
    }
    const versionFilePath = resolve(distDir, `Version_${version}.txt`);
    fs.writeFileSync(versionFilePath, `Version: ${version}\n`, "utf8");
    console.log(`[Passive Versioning] Updated dist version file: Version_${version}.txt\n`);
  } catch (err) {
    console.warn("[Passive Versioning] Could not write dist version file:", err.message);
  }
}

// Helper to get local calendar date as YYYY-MM-DD
function getLocalTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Helper to format a Date as "YYYY-MM-DD HH:MM am/pm"
function formatMinuteTimestamp(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  let hours = dateObj.getHours();
  const mins = String(dateObj.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12 || 12;
  const hStr = String(hours).padStart(2, '0');
  return `${y}-${m}-${d} ${hStr}:${mins} ${ampm}`;
}

// Passively sync "Version: <ver>" and "Last Updated: YYYY-MM-DD HH:MM am/pm" at the top of primal files
// ONLY when a file's disk mtime is newer than its recorded header timestamp.
function syncPrimalFileHeaders(nextVersion) {
  const primalFiles = [
    'src/js/weather.js',
    'sky_robot.py',
    'src/css/index.scss',
    'src/css/universal.scss',
    'index.html',
    'vite.config.js'
  ];
  const headerRegex = /(Last Updated:\s*)(\d{4}-\d{2}-\d{2}\s+\d{1,2}:\d{2}\s*(?:am|pm))/i;
  const headerVersionRegex = /(Version:\s*)(\d+\.?[a-z]?)/i;

  for (const relPath of primalFiles) {
    const fullPath = resolve(__dirname, relPath);
    if (!fs.existsSync(fullPath)) continue;
    try {
      const stat = fs.statSync(fullPath);
      const mtimeFormatted = formatMinuteTimestamp(stat.mtime);
      const content = fs.readFileSync(fullPath, 'utf8');
      const match = content.match(headerRegex);
      if (match && match[2].toLowerCase() !== mtimeFormatted.toLowerCase()) {
        // Update header timestamp and version when the file was modified since its last header stamp
        let updatedContent = content.replace(headerRegex, `$1${mtimeFormatted}`);
        if (nextVersion) {
          updatedContent = updatedContent.replace(headerVersionRegex, `$1${nextVersion}`);
        }
        fs.writeFileSync(fullPath, updatedContent, 'utf8');
      }
    } catch (err) {
      // Ignore any transient read/write errors
    }
  }
}

// Compare two alphanumeric versions (e.g. '18a' vs '18b', '18z' vs '19.a', '19.a' vs '19a')
// Returns > 0 if verA > verB, < 0 if verA < verB, 0 if equal
function compareAlphanumericVersions(verA, verB) {
  const parseVer = (v) => {
    const m = String(v || '').trim().match(/^(\d+)(\.?)([a-z])$/i);
    if (!m) return null;
    const num = parseInt(m[1], 10);
    // Note: '19.a' is a same-day rollover after '18z' (effective day 18, cycle 2),
    // whereas '19a' is day 19 cycle 1.
    const effectiveDay = m[2] === '.' ? num - 1 : num;
    const rolloverCycle = m[2] === '.' ? 1 : 0;
    const letterCode = m[3].toLowerCase().charCodeAt(0);
    return { effectiveDay, rolloverCycle, letterCode };
  };
  const a = parseVer(verA);
  const b = parseVer(verB);
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;
  if (a.effectiveDay !== b.effectiveDay) return a.effectiveDay - b.effectiveDay;
  if (a.rolloverCycle !== b.rolloverCycle) return a.rolloverCycle - b.rolloverCycle;
  return a.letterCode - b.letterCode;
}

// Cross-check all version stamps on disk (weather.js, index.html, primal headers, dist/Version_*.txt)
// so that if an open editor buffer saves an older VERSION_NUMBER into weather.js, we still increment
// from the true highest recorded version.
function getHighestRecordedVersion(fallbackVersion = '15a') {
  const candidates = [fallbackVersion];
  const primalFiles = [
    'src/js/weather.js',
    'src/js/config/version.js',
    'sky_robot.py',
    'src/css/index.scss',
    'src/css/universal.scss',
    'index.html',
    'vite.config.js'
  ];
  const headerVersionRegex = /Version:\s*(\d+\.?[a-z])/i;
  const titleVersionRegex = /<title>\s*(\d+\.?[a-z])\s+Weather\s*<\/title>/i;
  const jsVersionRegex = /const\s+VERSION_NUMBER\s*=\s*['"](\d+\.?[a-z])['"]/i;

  for (const relPath of primalFiles) {
    const fullPath = resolve(__dirname, relPath);
    if (!fs.existsSync(fullPath)) continue;
    try {
      const content = fs.readFileSync(fullPath, 'utf8');
      const hMatch = content.match(headerVersionRegex);
      if (hMatch) candidates.push(hMatch[1]);
      const tMatch = content.match(titleVersionRegex);
      if (tMatch) candidates.push(tMatch[1]);
      const jMatch = content.match(jsVersionRegex);
      if (jMatch) candidates.push(jMatch[1]);
    } catch (e) {}
  }

  const distDir = resolve(__dirname, 'dist');
  if (fs.existsSync(distDir)) {
    try {
      for (const file of fs.readdirSync(distDir)) {
        const dMatch = file.match(/^Version_(\d+\.?[a-z])\.txt$/i);
        if (dMatch) candidates.push(dMatch[1]);
      }
    } catch (e) {}
  }

  let highest = fallbackVersion;
  for (const cand of candidates) {
    if (compareAlphanumericVersions(cand, highest) > 0) {
      highest = cand;
    }
  }
  return highest;
}

// Cross-check the latest YYYY-MM-DD date stamp across weather.js and primal headers
function getLatestRecordedDate(fallbackDate) {
  let latest = fallbackDate;
  const primalFiles = ['src/js/weather.js', 'index.html', 'src/css/index.scss', 'vite.config.js'];
  const headerDateRegex = /Last Updated:\s*(\d{4}-\d{2}-\d{2})/i;
  for (const relPath of primalFiles) {
    const fullPath = resolve(__dirname, relPath);
    if (!fs.existsSync(fullPath)) continue;
    try {
      const content = fs.readFileSync(fullPath, 'utf8');
      const m = content.match(headerDateRegex);
      if (m && m[1] > latest) {
        latest = m[1];
      }
    } catch (e) {}
  }
  return latest;
}

// Helper to step version:
// - Same calendar day: 15a -> 15b -> ... -> 15z -> 16.a -> 16.b ... (dot denotes same-day rollover past z)
// - New calendar day (regardless of how many days passed): 15d -> 16a, or 16.c -> 17a
function getNextAlphanumericVersion(verStr, isNewDay = false) {
  const match = String(verStr).match(/^(\d+)(\.?)([a-z])$/i);
  if (!match) return '15a';
  const num = parseInt(match[1], 10);
  const dot = match[2]; // '.' if already in a same-day rollover group, '' otherwise
  const letter = match[3].toLowerCase();
  if (isNewDay) {
    return `${num + 1}a`;
  }
  if (letter === 'z') {
    return `${num + 1}.a`;
  }
  const nextLetter = String.fromCharCode(letter.charCodeAt(0) + 1);
  return `${num}${dot}${nextLetter}`;
}

// Helper function to increment version number.
// VERSION_NUMBER / VERSION_DATE live in src/js/config/version.js; the Version / Last Updated header lives in src/js/weather.js.
function incrementVersionNumber(context = 'build') {
  const weatherJsPath = resolve(__dirname, 'src/js/weather.js');
  const versionJsPath = resolve(__dirname, 'src/js/config/version.js');
  if (!fs.existsSync(weatherJsPath) || !fs.existsSync(versionJsPath)) return;

  let versionJsContent = fs.readFileSync(versionJsPath, 'utf8');
  let weatherJsContent = fs.readFileSync(weatherJsPath, 'utf8');
  const versionRegex = /(const\s+VERSION_NUMBER\s*=\s*['"])(\d+\.?[a-z]?)(['"]\s*;)/i;
  const dateRegex = /(const\s+VERSION_DATE\s*=\s*['"])([^'"]*)(['"]\s*;)/;
  const match = versionJsContent.match(versionRegex);

  if (match) {
    const currentVersion = getHighestRecordedVersion(match[2]);
    const todayStr = getLocalTodayString();
    const dateMatch = versionJsContent.match(dateRegex);
    // Rely strictly on VERSION_DATE (the date of the last version bump), NOT primal file "Last Updated:"
    // headers which are updated during edits prior to running a build.
    const lastDateStr = dateMatch ? dateMatch[2] : todayStr;
    const isNewDay = lastDateStr !== todayStr;

    const nextVersion = getNextAlphanumericVersion(currentVersion, isNewDay);
    const nowMinuteStr = formatMinuteTimestamp(new Date());

    syncPrimalFileHeaders(nextVersion);
    weatherJsContent = fs.readFileSync(weatherJsPath, 'utf8');
    versionJsContent = fs.readFileSync(versionJsPath, 'utf8');

    versionJsContent = versionJsContent.replace(
      versionRegex,
      `$1${nextVersion}$3`
    );
    weatherJsContent = weatherJsContent.replace(
      /(Version:\s*)(\d+\.?[a-z]?)/i,
      `$1${nextVersion}`
    );
    weatherJsContent = weatherJsContent.replace(
      /(Last Updated:\s*)(\d{4}-\d{2}-\d{2}\s+\d{1,2}:\d{2}\s*(?:am|pm))/i,
      `$1${nowMinuteStr}`
    );
    if (dateMatch) {
      versionJsContent = versionJsContent.replace(
        dateRegex,
        `$1${todayStr}$3`
      );
    }
    fs.writeFileSync(versionJsPath, versionJsContent, 'utf8');
    fs.writeFileSync(weatherJsPath, weatherJsContent, 'utf8');

    // Also keep index.html <title> synchronized on disk
    const indexPath = resolve(__dirname, 'index.html');
    if (fs.existsSync(indexPath)) {
      let indexContent = fs.readFileSync(indexPath, 'utf8');
      indexContent = indexContent.replace(/<title>[^<]*Weather[^<]*<\/title>/i, `<title>${nextVersion} Weather</title>`);
      indexContent = indexContent.replace(
        /(Version:\s*)(\d+\.?[a-z]?)/i,
        `$1${nextVersion}`
      );
      indexContent = indexContent.replace(
        /(Last Updated:\s*)(\d{4}-\d{2}-\d{2}\s+\d{1,2}:\d{2}\s*(?:am|pm))/i,
        `$1${nowMinuteStr}`
      );
      fs.writeFileSync(indexPath, indexContent, 'utf8');
    }

    console.log(`\n[Passive Versioning - ${context}] Incremented version from ${currentVersion} to ${nextVersion} (${isNewDay ? 'new coding day' : 'same day'}) in src/js/config/version.js, src/js/weather.js and index.html\n`);
    return nextVersion;
  }
}

// Custom plugin to increment the version number passively on dist build and on localhost session start
const passiveVersioningPlugin = () => {
  let isBuild = false;
  let activeVersion = null;

  return {
    name: 'passive-versioning',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    configureServer(server) {
      // Fires once whenever a Vite localhost dev session starts
      activeVersion = incrementVersionNumber('localhost session');
    },
    buildStart() {
      // Fires when creating a dist build (vite build)
      if (isBuild) {
        activeVersion = incrementVersionNumber('dist build');
      }
    },
    transform(code, id) {
      // Guarantee the compiled bundle always embeds activeVersion even if an editor buffer
      // saves an older VERSION_NUMBER into src/js/weather.js mid-build
      if (activeVersion && id.endsWith('src/js/config/version.js')) {
        return code.replace(
          /(const\s+VERSION_NUMBER\s*=\s*['"])(\d+\.?[a-z]?)(['"]\s*;)/i,
          `$1${activeVersion}$3`
        );
      }
      return null;
    },
    transformIndexHtml(html) {
      // Ensure index.html served in dev or built to dist has the current version in <title>
      const ver = activeVersion || getHighestRecordedVersion('18c');
      return html.replace(/<title>[^<]*Weather[^<]*<\/title>/i, `<title>${ver} Weather</title>`);
    },
    closeBundle() {
      // Runs when dist build bundle has finished writing
      if (isBuild) {
        const ver = activeVersion || getHighestRecordedVersion('18c');
        updateDistVersionFile(ver);
        
        // Remove the local db.json from the dist folder so it isn't accidentally uploaded
        const distDbPath = resolve(__dirname, "dist/data/db.json");
        if (fs.existsSync(distDbPath)) {
          fs.unlinkSync(distDbPath);
          console.log(`\n[Build Cleanup] Removed local db.json from dist folder to prevent accidental upload.\n`);
        }
        
        // Remove the data folder entirely if it is empty to prevent Forklift from emptying the remote folder
        const distDataDir = resolve(__dirname, "dist/data");
        if (fs.existsSync(distDataDir)) {
          const files = fs.readdirSync(distDataDir);
          if (files.length === 0) {
            fs.rmdirSync(distDataDir);
            console.log(`[Build Cleanup] Removed empty dist/data directory.\n`);
          }
        }
      }
    }
  };
};

export default defineConfig({
  base: './', 
  plugins: [passiveVersioningPlugin()],
  define: {
    __APP_BUILD_DATE__: JSON.stringify(buildDate)
  }
})