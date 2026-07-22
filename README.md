# radiova-stations

[English](README.md) | [Українська](README.uk.md) | [Deutsch](README.de.md)

Curated station configuration, defaults, rules and catalog metadata for [Radiova](https://radiova.app).

## Repository boundaries

| Repository                                                                         | Role                                                        |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [m3u-radio-music-playlists](https://github.com/junguler/m3u-radio-music-playlists) | Upstream raw M3U source                                     |
| **radiova-stations**                                                               | Curated configuration, defaults, rules, catalog metadata    |
| radiova-platform-private/packages/stations                                         | Application logic (importer, parser, normalizer, publisher) |

## Contents

- `config/` — source configuration, language/country/genre definitions
- `defaults/` — language-specific default station presets (uk, en, de, global)
- `collections/` — themed station collections (popular, music, news, etc.)
- `overrides/` — manual station metadata corrections
- `manual/` — persistent curated stations, endpoints, and required default membership
- `rules/` — blocked stations/streams, include/exclude, duplicates, normalization
- `search/` — search configuration (synonyms, transliteration, genre aliases)
- `translations/` — localized strings for genres and collections (EN, UK, DE)
- `schemas/` — JSON Schema contracts for all data types
- `docs/` — architecture, data model, import flow documentation

## Quick start

```bash
pnpm install
pnpm validate   # validate configuration
pnpm test       # run tests
pnpm format     # format JSON/MD files
```

## Manual vs generated

- **Manual**: everything in `config/`, `defaults/`, `collections/`, `overrides/`, `rules/`, `search/`, `translations/`, `schemas/`, `manual/`
- **Generated**: `generated/` (manifests, indexes) — only small, stable artifacts are committed

Manual catalog docs: [English](manual/README.en.md), [Українська](manual/README.uk.md), [Deutsch](manual/README.de.md).

## Remote import boundary

The private `stations` updater never clones an upstream repository or writes this repository.
GitHub sources default to an explicit, reviewed file allowlist; the empty allowlist means no
remote playlist is downloaded. Selected directories require allowlisted roots, M3U filters, depth,
file, entry, and byte limits. `GITHUB_TOKEN` is optional and only increases API rate limits.

Use `stations interactive` to prepare a local run or `stations update` for cron/CI. Path discovery
requires an explicit root and only lists M3U/M3U8 paths. Review private artifacts, then make a
separate manual change here before publishing any catalog or defaults.

## Adding a default station

1. Find the station in upstream source
2. Add its ID to `defaults/{locale}.json`
3. Run validation

## How locale fallback works

1. Exact locale (`uk-UA` → `uk-UA`)
2. Base language (`uk-UA` → `uk`)
3. Global preset
4. English fallback
5. Safe empty set

## Supported languages

- `uk` — Ukrainian (Українська)
- `en` — English
- `de` — German (Deutsch)

## Do not commit

- Full catalog dumps
- Upstream M3U copies
- Secrets, tokens, private URLs
- Temporary cache files
- Health check results
