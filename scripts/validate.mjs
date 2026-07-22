import { readFileSync, readdirSync, existsSync } from "fs";
import { join, dirname } from "path";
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

  // 9. Check generated README exists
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
