// =============================================================================
// dev/fetch-weather-database.js
// Weather database lookup test (runs at startup).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// --- DATABASE BABY STEP 1 ---
// This function acts as "Earth" calling the "mock GoDaddy" server in the sky.
async function fetchWeatherDatabase() {
 // 1. Put the car in park and wait for the sky to answer
 const response = await fetch('data/db.json?t=' + Date.now());
 
 // 2. Put the car in park and wait for the data to unpack
 const database = await response.json();
 
 // 3. Drive home and look at the raw data!
 console.log("🌎 EARTH RECEIVED DATA FROM SKY:", database);
 
 // --- BABY STEP 3: SEARCHING THE DATABASE ---
 
 // 1. Tell JS to hunt for "Today's" date!
 const d = new Date();
 const targetDate = d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2, '0') + "-" + String(d.getDate()).padStart(2, '0');
 
 // 2. Loop through all the records and "find" the matching date
 const foundRecord = database.data_records.find(record => record.dt_record === targetDate);
 
 // Store it globally so the rapidly spinning clock dials can read it instantly without fetching!
 window.todaySkyRecord = foundRecord;
 if (typeof window.updateSolarFlareDial === 'function') window.updateSolarFlareDial();
 if (typeof window.updateSolarRadiationStormDial === 'function') window.updateSolarRadiationStormDial();
 if (typeof window.updateRadioBlackoutDial === 'function') window.updateRadioBlackoutDial();
 if (typeof window.updateGeomagneticStormDial === 'function') window.updateGeomagneticStormDial();
 if (typeof window.updateSolarWindBzDial === 'function') window.updateSolarWindBzDial();
 if (typeof window.updateSolarWindSpeedDial === 'function') window.updateSolarWindSpeedDial();
 
 // 3. Print the results!
 if (foundRecord) {
    console.log(`✅ FOUND IT! On ${targetDate}, the Peak UV was ${foundRecord.pk_uv_val} and Flare was ${foundRecord.pk_flr_cls}`);
 } else {
    console.log(`❌ Could not find any data for ${targetDate}`);
 }
}

// Fire the test!
fetchWeatherDatabase();
