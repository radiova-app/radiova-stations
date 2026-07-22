import { readFileSync, readdirSync, existsSync } from "fs";
import { join, dirname, relative } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const errors = [];
const warnings = [];

function error(msg, file) {
  errors.push(file ? `  [${file}] ${msg}` : `  ${msg}`);
}

function warn(msg, file) {
  warnings.push(file ? `  [${file}] ${msg}` : `  ${msg}`);
}

function readJSON(filePath) {
  try {
    if (!existsSync(filePath)) {
      error(`File not found: ${filePath}`);
      return null;
    }
    const raw = readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    error(`Invalid JSON: ${e.message}`, filePath);
    return null;
  }
}

function validatePreset(path, allowedLocales, collectionIds) {
  const data = readJSON(path);
  if (!data) return [];
  const ids = [];

  if (data.schemaVersion !== 1) error("schemaVersion must be 1", path);
  if (
    !data.locale ||
    (!allowedLocales.includes(data.locale) && data.locale !== "global")
  ) {
    warn(`Unknown locale: ${data.locale}`, path);
  }
  if (!Array.isArray(data.stationIds))
    error("stationIds must be an array", path);
  if (data.stationIds.length !== new Set(data.stationIds).size) {
    error("Duplicate stationIds in preset", path);
  }
  if (data.collections) {
    if (!Array.isArray(data.collections))
      error("collections must be an array", path);
    else {
      for (const cid of data.collections) {
        if (!collectionIds.has(cid)) warn(`Unknown collection: ${cid}`, path);
      }
    }
  }
  ids.push(...data.stationIds);
  return ids;
}

function validateCollection(path) {
  const data = readJSON(path);
  if (!data) return [];
  const ids = [];

  if (!data.id) error("Collection missing id", path);
  if (!data.titleKey) error("Collection missing titleKey", path);
  if (!Array.isArray(data.stationIds))
    error("stationIds must be an array", path);
  if (data.stationIds.length !== new Set(data.stationIds).size) {
    error("Duplicate stationIds in collection", path);
  }
  ids.push(...data.stationIds);
  return ids;
}

function validateTranslations(path, locale, knownKeys) {
  const data = readJSON(path);
  if (!data) return;

  if (data.locale !== locale)
    error(`Locale mismatch: expected ${locale}, got ${data.locale}`, path);

  const keys = Object.keys(data.translations || {});
  for (const key of knownKeys) {
    if (!keys.includes(key)) warn(`Missing translation key: ${key}`, path);
  }
}

function listFilesRecursive(dir, suffix) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFilesRecursive(path, suffix));
    else if (entry.isFile() && entry.name.endsWith(suffix)) out.push(path);
  }
  return out.sort();
}

function canonicalUrl(value) {
  try {
    const url = new URL(value);
    url.hash = "";
    return url.toString();
  } catch {
    return value;
  }
}

function validateManualLayer() {
  const stations = readJSON(join(ROOT, "manual", "stations.json"));
  const defaults = readJSON(join(ROOT, "manual", "defaults.json"));
  if (!stations || !defaults) return;
  if (stations.schemaVersion !== 1) error("schemaVersion must be 1", "manual/stations.json#/schemaVersion");
  if (!Array.isArray(stations.stations)) error("stations must be an array", "manual/stations.json#/stations");
  const stationIds = new Set();
  const endpointIds = new Set();
  for (const [stationIndex, station] of (stations.stations || []).entries()) {
    const stationPath = `manual/stations.json#/stations/${stationIndex}`;
    if (!station.id) error("Station missing id", `${stationPath}/id`);
    if (stationIds.has(station.id)) error(`Duplicate station id: ${station.id}`, `${stationPath}/id`);
    stationIds.add(station.id);
    if (!station.name) error("Station missing name", `${stationPath}/name`);
    if (!Array.isArray(station.languageCodes)) error("languageCodes must be an array", `${stationPath}/languageCodes`);
    if (!Array.isArray(station.endpoints)) error("endpoints must be an array", `${stationPath}/endpoints`);
    const stationUrls = new Set();
    for (const [endpointIndex, endpoint] of (station.endpoints || []).entries()) {
      const endpointPath = `${stationPath}/endpoints/${endpointIndex}`;
      if (!endpoint.id) error("Endpoint missing id", `${endpointPath}/id`);
      if (endpointIds.has(endpoint.id)) error(`Duplicate endpoint id: ${endpoint.id}`, `${endpointPath}/id`);
      endpointIds.add(endpoint.id);
      if (!endpoint.url) error("Endpoint missing url", `${endpointPath}/url`);
      const canonical = canonicalUrl(endpoint.url || "");
      if (stationUrls.has(canonical)) error(`Duplicate canonical URL inside station: ${canonical}`, `${endpointPath}/url`);
      stationUrls.add(canonical);
    }
  }
  if (defaults.schemaVersion !== 1) error("schemaVersion must be 1", "manual/defaults.json#/schemaVersion");
  for (const [locale, playlist] of Object.entries(defaults.playlists || {})) {
    for (const key of ["requiredStationIds", "preferredStationIds"]) {
      if (!Array.isArray(playlist[key])) error(`${key} must be an array`, `manual/defaults.json#/playlists/${locale}/${key}`);
      for (const id of playlist[key] || []) {
        if (!stationIds.has(id)) error(`Unknown station id: ${id}`, `manual/defaults.json#/playlists/${locale}/${key}`);
      }
    }
  }
}

async function main() {
  console.log("=== radiova-stations Validation ===\n");

  // 1. JSON syntax — already validated by readJSON
  // 2. Collect all known IDs
  const knownLanguages = new Set(["uk", "en", "de", "pl", "fr", "es", "it"]);
  const knownCountries = new Set([
    "UA",
    "DE",
    "US",
    "GB",
    "CA",
    "AU",
    "FR",
    "PL",
  ]);

  // 3. Config files
  const sources = readJSON(join(ROOT, "config", "sources.json"));
  if (sources) {
    if (!Array.isArray(sources.sources))
      error("sources.sources must be an array", "config/sources.json");
    for (const src of sources.sources || []) {
      if (!src.sourceId)
        error("Source missing sourceId", "config/sources.json");
      if (src.enabled !== false && !src.owner)
        warn("Enabled source missing owner", "config/sources.json");
    }
  }

  const languages = readJSON(join(ROOT, "config", "languages.json"));
  if (languages) {
    const langCodes = new Set();
    for (const lang of languages.languages || []) {
      if (langCodes.has(lang.code))
        error(`Duplicate language code: ${lang.code}`, "config/languages.json");
      langCodes.add(lang.code);
    }
  }

  const countries = readJSON(join(ROOT, "config", "countries.json"));
  if (countries) {
    for (const c of countries.countries || []) {
      if (c.code.length !== 2)
        error(`Invalid country code: ${c.code}`, "config/countries.json");
    }
  }

  validateManualLayer();

  // 4. Presets
  const defaultsDir = join(ROOT, "defaults");
  const collectionIds = new Set();
  const collectionDir = join(ROOT, "collections");
  if (existsSync(collectionDir)) {
    for (const f of readdirSync(collectionDir).filter((f) =>
      f.endsWith(".json"),
    )) {
      const ids = validateCollection(join(collectionDir, f));
      const data = readJSON(join(collectionDir, f));
      if (data && data.id) collectionIds.add(data.id);
    }
  }

  const allStationIds = new Set();
  if (existsSync(defaultsDir)) {
    for (const f of readdirSync(defaultsDir).filter((f) =>
      f.endsWith(".json"),
    )) {
      const ids = validatePreset(
        join(defaultsDir, f),
        ["uk", "en", "de"],
        collectionIds,
      );
      for (const id of ids) {
        if (allStationIds.has(id))
          error(`Duplicate stationId across defaults: ${id}`, `defaults/${f}`);
        allStationIds.add(id);
      }
    }
  }

  // 5. Collections
  const collectionStationIds = new Set();
  if (existsSync(collectionDir)) {
    for (const f of readdirSync(collectionDir).filter((f) =>
      f.endsWith(".json"),
    )) {
      const ids = validateCollection(join(collectionDir, f));
      for (const id of ids) {
        if (collectionStationIds.has(id))
          error(
            `Duplicate stationId across collections: ${id}`,
            `collections/${f}`,
          );
        collectionStationIds.add(id);
      }
    }
  }

  // 6. Translations parity
  const translationDir = join(ROOT, "translations");
  const collectionKeys = [
    "collections.popular.title",
    "collections.popular.description",
    "collections.music.title",
    "collections.music.description",
    "collections.news.title",
    "collections.news.description",
    "collections.relax.title",
    "collections.relax.description",
    "collections.work.title",
    "collections.work.description",
    "collections.driving.title",
    "collections.driving.description",
    "collections.kids.title",
    "collections.kids.description",
    "defaults.global.title",
    "defaults.uk.title",
    "defaults.en.title",
    "defaults.de.title",
    "featured.global.title",
    "featured.editors-choice.title",
    "recommendations.new-users.title",
    "recommendations.language-presets.title",
  ];

  for (const locale of ["en", "uk", "de"]) {
    validateTranslations(
      join(translationDir, `collections.${locale}.json`),
      locale,
      collectionKeys,
    );
  }

  // 7. Overrides
  const overrides = readJSON(join(ROOT, "overrides", "stations.json"));
  if (overrides) {
    const overrideIds = new Set();
    for (const ov of overrides.overrides || []) {
      if (!ov.id) error("Override missing id", "overrides/stations.json");
      if (overrideIds.has(ov.id))
        error(`Duplicate override ID: ${ov.id}`, "overrides/stations.json");
      overrideIds.add(ov.id);
    }
  }

  // 8. Blocked stations
  const blocked = readJSON(join(ROOT, "rules", "blocked-stations.json"));
  if (blocked) {
    const blockedIds = new Set();
    for (const bs of blocked.blockedStations || []) {
      if (!bs.id)
        error("Blocked entry missing id", "rules/blocked-stations.json");
      if (blockedIds.has(bs.id))
        error(
          `Duplicate blocked station: ${bs.id}`,
          "rules/blocked-stations.json",
        );
      blockedIds.add(bs.id);
    }
  }

  // 9. Validate M3U playlists
  const playlistsDir = join(ROOT, "playlists");
  if (existsSync(playlistsDir)) {
    const playlistFiles = listFilesRecursive(playlistsDir, ".m3u");
    const stationsJsonPath = join(ROOT, "generated", "stations.json");
    const endpointsJsonPath = join(ROOT, "generated", "endpoints.json");
    const verifiedIds = new Set();
    const endpointIds = new Set();
    if (existsSync(stationsJsonPath)) {
      try {
        const stationsData = JSON.parse(readFileSync(stationsJsonPath, "utf-8"));
        for (const s of stationsData) if (s.id) verifiedIds.add(s.id);
      } catch { /* skip id check if stations.json invalid */ }
    }
    if (existsSync(endpointsJsonPath)) {
      try {
        const endpointsData = JSON.parse(readFileSync(endpointsJsonPath, "utf-8"));
        for (const endpoint of endpointsData) if (endpoint.id) endpointIds.add(endpoint.id);
      } catch { /* skip endpoint id check if endpoints.json invalid */ }
    }

    for (const filePath of playlistFiles) {
      const pf = relative(ROOT, filePath).replace(/\\/g, "/");
      const content = readFileSync(filePath, "utf-8");

      // Must start with #EXTM3U
      if (!content.startsWith("#EXTM3U")) {
        error(`Missing #EXTM3U header`, pf);
        continue;
      }

      const lines = content.split(/\r?\n/);
      const urls = [];
      let extinfCount = 0;
      let urlCount = 0;
      let i = 0;

      // Skip header line
      if (lines[0] === "#EXTM3U") i = 1;

      while (i < lines.length) {
        const line = lines[i].trim();
        if (!line) { i++; continue; }

        if (line.startsWith("#EXTINF:")) {
          extinfCount++;
          // Extract tvg-id if present
          const tvgIdMatch = line.match(/tvg-id="([^"]*)"/);
          if (tvgIdMatch && tvgIdMatch[1]) {
            if (!verifiedIds.has(tvgIdMatch[1])) {
              error(`tvg-id "${tvgIdMatch[1]}" not found in generated/stations.json`, pf);
            }
          }
          const endpointIdMatch = line.match(/radio-endpoint-id="([^"]*)"/);
          if (endpointIdMatch && endpointIdMatch[1] && endpointIds.size > 0 && !endpointIds.has(endpointIdMatch[1])) {
            error(`radio-endpoint-id "${endpointIdMatch[1]}" not found in generated/endpoints.json`, pf);
          }
          i++;
          // Next non-empty line should be URL
          while (i < lines.length && !lines[i].trim()) i++;
          if (i < lines.length) {
            const urlLine = lines[i].trim();
            if (!urlLine.startsWith("#")) {
              if (!urlLine) {
                error(`Empty URL after EXTINF`, pf);
              } else {
                urlCount++;
                if (urls.includes(urlLine)) {
                  error(`Duplicate URL: ${urlLine}`, pf);
                }
                urls.push(urlLine);
              }
            }
          }
          i++;
        } else {
          i++;
        }
      }

      if (extinfCount !== urlCount) {
        error(`Mismatched EXTINF (${extinfCount}) vs URLs (${urlCount})`, pf);
      }
    }
  }

  // 10. Check generated README exists
  if (!existsSync(join(ROOT, "generated", "README.md"))) {
    warn("Missing generated/README.md");
  }
  if (!existsSync(join(ROOT, "reports", "README.md"))) {
    warn("Missing reports/README.md");
  }

  console.log(`Errors: ${errors.length}`);
  for (const e of errors) console.error(e);

  console.log(`\nWarnings: ${warnings.length}`);
  for (const w of warnings) console.warn(w);

  console.log("\n=== Validation complete ===");
  process.exit(errors.length > 0 ? 1 : 0);
}

main().catch(console.error);
