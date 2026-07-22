# Architecture

## Three-layer model

```
m3u-radio-music-playlists       Raw M3U playlists (upstream source)
        |
radiova-stations                Curated configuration, defaults, rules
        |
radiova-platform-private        Application logic (importer, normalizer, publisher)
        |
Radiova apps (web, extension, Android, desktop)
```

## Layer responsibilities

### m3u-radio-music-playlists

- Source of raw M3U stream lists
- Organized by provider directory and genre
- Not curated for Radiova

### radiova-stations (this repository)

- Source configuration (pointing to upstream)
- Default station presets per language
- Collections (popular, music, news, etc.)
- Manual overrides and metadata corrections
- Blocked stations and streams
- Import and normalization rules
- Translation files
- JSON Schema contracts

### radiova-platform-private/packages/stations

- M3U parser
- Station importer
- Normalizer
- Deduplicator
- Validator / quality scorer
- Search index builder
- Publisher (Firebase, CDN, etc.)

## Key principles

1. **radiova-stations** never contains full catalog dumps from upstream
2. All import logic lives in the private monorepo, not in this repository
3. Configuration is shared across all Radiova platforms
4. Station IDs are stable and deterministic
5. Locale fallback ensures graceful degradation
6. Validation catches structural errors before deployment
