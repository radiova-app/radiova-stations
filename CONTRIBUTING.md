# Contributing

## How to add a default station

1. Find the station in the upstream source (`m3u-radio-music-playlists`)
2. Add its `stationId` to the appropriate default preset in `defaults/`
3. If it's a new station altogether, add an override in `overrides/stations.json`
4. Run validation: `pnpm validate`

## How to add a new language

1. Create `defaults/{locale}.json` following the existing preset schema
2. Create `translations/genres.{locale}.json`
3. Create `translations/collections.{locale}.json`
4. Add the language to `config/languages.json`
5. Update `recommendations/language-presets.json`

## How to add a collection

1. Add a JSON file in `collections/` following the collection schema
2. Add translation keys in all locale translation files
3. Reference the collection in appropriate default presets

## How to add an override

Add an entry to `overrides/stations.json` with the station ID and fields to override.

## How to block a station

Add the station ID to `rules/blocked-stations.json` with a reason.

## Validation

```bash
pnpm validate    # syntax, structural, and integrity checks
pnpm test        # Run tests
```

## Code style

- JSON: 2-space indentation, trailing newline
- Documentation: UK English
- Comments in code: English only
