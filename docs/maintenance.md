# Maintenance

## Regular tasks

### Updating blocked stations

Add station IDs to `rules/blocked-stations.json` when streams go dead or violate content policies.

### Adding default stations

1. Verify the station exists in the upstream source
2. Add its ID to the appropriate `defaults/{locale}.json`
3. If it's a new station (not from upstream), add an override in `overrides/stations.json`

### Adding collections

1. Create `collections/{name}.json`
2. Add translation keys to all locale translation files
3. Reference collection in appropriate defaults

### Adding translations

When a new language is added:

1. Create `defaults/{locale}.json`
2. Create `translations/collections.{locale}.json`
3. Create `translations/genres.{locale}.json`
4. Add to `config/languages.json`
5. Update fallback chain in `docs/defaults.md`

## Validating changes

Always run before committing:

```bash
pnpm validate   # structural and integrity checks
pnpm test       # unit tests
pnpm format     # formatting
```

## What NOT to do

- Do not commit full catalog dumps to `generated/`
- Do not commit upstream M3U copies
- Do not invent station data or stream URLs
- Do not commit secrets, tokens, or private URLs
- Do not commit temporary cache files
- Do not commit health check results

## Cache policy

- Default presets must be cacheable for offline use
- Last successful catalog can serve as stale cache
- Corrupted cache must not break the app
- Catalog updates must not delete user favorites
- Favorites are stored by stable station ID

# Remote updater maintenance

Use bounded sample runs before a full validation. A token can reduce GitHub API rate-limit pressure but must be supplied only as `GITHUB_TOKEN`. Docker runs are one-shot and should be scheduled by the operator. Do not commit caches, fetched M3U files, stream health results, or credentials. Review artifacts before publishing a separate manual change.
