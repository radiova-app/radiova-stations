# Import Flow

## Overview

```
m3u-radio-music-playlists
        |
        | git clone / raw fetch
        v
[Importer]          radiova-platform-private/packages/stations
        |
        | parse M3U
        v
[Parser]            EXTM3U → station entries
        |
        | normalize names, URLs, metadata
        v
[Normalizer]        standardize format
        |
        | remove duplicates
        v
[Deduplicator]      merge identical stations
        |
        | apply rules, quality scoring
        v
[Validator]         check against schemas, apply blocked lists
        |
        +--> rejected → reports/
        |
        v
[Approved Catalog]  publishable station list
        |
        +--> defaults/collections filtering
        +--> search index building
        v
[Publisher]         Firebase / CDN / API
```

## Stages

### 1. Fetch

- Clone or fetch selected paths from upstream
- Respect rate limits and timeouts
- Optional pinned commit SHA for reproducible imports

### 2. Parse

- Read M3U files (EXTM3U format)
- Extract stream URLs, names, metadata
- Handle relative paths, URL encoding

### 3. Normalize

- Normalize station names (trim, case, unicode)
- Normalize stream URLs (resolve, validate)
- Apply normalization rules from `rules/normalization.json`

### 4. Deduplicate

- Group by normalized name + URL domain
- Apply duplicate rules from `rules/duplicates.json`
- Keep preferred entry, mark duplicates

### 5. Validate / Score

- Apply include/exclude rules
- Remove blocked stations and streams
- Calculate quality scores
- Generate diagnostic reports

### 6. Publish

- Merge with overrides
- Filter to default sets
- Build search index
- Deploy to Firebase/CDN

## What this repository contributes to the flow

- Source configuration
- Include/exclude patterns
- Blocked station/stream lists
- Duplicate handling rules
- Normalization rules
- Manual overrides
- Default presets and collections

# Private import flow

Run `stations interactive` for a TTY-assisted local run or `stations update` for Docker, cron, and CI. Both use the same private update service and do not write this repository. The updater stores ETag/SHA state privately, validates only eligible streams, and emits review artifacts. A maintainer reviews those artifacts and makes any catalog or default changes here manually.
