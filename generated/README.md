# Generated Artifacts

This directory contains auto-generated files produced by build pipelines or maintenance scripts.

## What is generated

- `manifest.json` — repository manifest with version and stats
- Small index files for fast client-side bootstrap (if applicable)

## How artifacts are generated

```bash
# From radiova-platform-private
pnpm stations:export
```

## What is committed

Only small, stable, reviewable artifacts:

- `manifest.json` — versioned metadata (~1 KB)
- Test fixtures (if needed)

## What is NOT committed

- Full catalog dumps with hundreds of thousands of entries
- Temporary caches
- Health check results
- Full search indexes
- Local copies of upstream M3U files

## Consumers

- `radiova-platform-private/packages/stations` — reads config and defaults
- Radiova web/extension — reads published catalog from Firebase/CDN
