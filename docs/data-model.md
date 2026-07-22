# Data Model

## Station Reference

Used in presets, collections, and overrides to reference a station without duplicating full data.

| Field           | Type     | Required      | Contexts                  |
| --------------- | -------- | ------------- | ------------------------- |
| `id`            | string   | always        | unique stable identifier  |
| `sourceId`      | string   | imported      | which upstream source     |
| `sourcePath`    | string   | imported      | path within source        |
| `sourceEntryId` | string   | optional      | entry ID in source        |
| `name`          | string   | imported      | station display name      |
| `streamUrl`     | string   | manual only   | direct stream URL         |
| `homepage`      | string   | optional      | station website           |
| `logo`          | string   | optional      | station logo URL          |
| `countryCode`   | string   | imported      | ISO 3166-1 alpha-2        |
| `languageCodes` | string[] | imported      | BCP-47 language codes     |
| `genreIds`      | string[] | imported      | genre identifiers         |
| `tags`          | string[] | optional      | freeform tags             |
| `aliases`       | string[] | optional      | alternative names         |
| `featured`      | boolean  | optional      | featured flag             |
| `verified`      | boolean  | optional      | manually verified         |
| `priority`      | integer  | optional      | display priority          |
| `qualityScore`  | integer  | optional      | 0-100 quality score       |
| `enabled`       | boolean  | optional      | whether station is active |
| `notes`         | string   | internal only | curator notes             |

## Context-specific field usage

1. **Full imported record**: all fields populated by importer
2. **Preset/collection reference**: only `id` required; app resolves full data from catalog
3. **Manual override**: `id` + fields being overridden
4. **Blocked entry**: `id` + `reason`

## Stable Station ID

IDs are generated deterministically from:

1. Normalized station name (lowercased, non-alphanumeric replaced with `-`)
2. Optional domain suffix for disambiguation
3. Source-specific fallback if name is empty

The ID algorithm:

```text
normalize(name).replace(/[^a-z0-9]+/g, '-').trim('-')
+ optional "-" + normalize(domain)
```

Examples:

- `radio-swiss-jazz`
- `bbc-radio-1`
- `npr-24-hour-program-stream`

## JSON Schema files

| Schema         | File                                    | Purpose                     |
| -------------- | --------------------------------------- | --------------------------- |
| Manifest       | `schemas/manifest.schema.json`          | Repository manifest         |
| Source         | `schemas/source.schema.json`            | Upstream source definition  |
| Station Ref    | `schemas/station-reference.schema.json` | Station reference object    |
| Default Preset | `schemas/default-preset.schema.json`    | Language preset format      |
| Collection     | `schemas/collection.schema.json`        | Collection format           |
| Override       | `schemas/override.schema.json`          | Manual override format      |
| Rules          | `schemas/rules.schema.json`             | Block/allow/normalize rules |
