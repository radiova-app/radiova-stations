# Default Station Presets

## Purpose

Default presets provide new users with a curated set of radio stations on first launch, based on their interface language.

## Files

- `defaults/global.json` — global fallback preset
- `defaults/uk.json` — Ukrainian interface language
- `defaults/en.json` — English interface language
- `defaults/de.json` — German interface language

## Format

```json
{
  "schemaVersion": 1,
  "locale": "uk",
  "fallbackLocale": "en",
  "titleKey": "defaults.uk.title",
  "stationIds": ["station-id-1", "station-id-2"],
  "collections": ["popular", "music", "news"],
  "maximumVisibleStations": 20
}
```

## Locale Fallback Chain

The app resolves default stations in this order:

1. Exact locale match (`uk-UA` → checks `uk-UA`)
2. Base language (`uk-UA` → checks `uk`)
3. Global preset (`global`)
4. English fallback (`en`)
5. Safe empty set (no stations shown)

## Locale Fallback Matrix

| UI Locale | Exact | Base | Global | EN  | Empty |
| --------- | ----- | ---- | ------ | --- | ----- |
| `uk`      | uk    | —    | ✓      | —   | —     |
| `uk-UA`   | —     | uk   | ✓      | —   | —     |
| `en`      | en    | —    | ✓      | —   | —     |
| `en-US`   | —     | en   | ✓      | —   | —     |
| `de`      | de    | —    | ✓      | —   | —     |
| `de-DE`   | —     | de   | ✓      | —   | —     |
| `fr`      | —     | —    | ✓      | —   | —     |
| `pl`      | —     | —    | ✓      | —   | —     |
| `zz`      | —     | —    | —      | en  | —     |
| `zz-ZZ`   | —     | —    | —      | en  | —     |

## Default Presets Matrix

| Preset | Stations | Collections                       | Max |
| ------ | -------- | --------------------------------- | --- |
| global | empty    | popular, music, news, relax       | 20  |
| uk     | empty    | popular, music, news              | 20  |
| en     | empty    | popular, music, news, relax, work | 20  |
| de     | empty    | popular, music, news, driving     | 20  |

## Adding a new language

1. Create `defaults/{locale}.json`
2. Create `translations/collections.{locale}.json` and `translations/genres.{locale}.json`
3. Add language to `config/languages.json`
4. Update `recommendations/language-presets.json`
