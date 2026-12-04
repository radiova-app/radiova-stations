# Sources

## Primary source: m3u-radio-music-playlists

- GitHub: `https://github.com/junguler/m3u-radio-music-playlists`
- Contains: M3U playlists organized by provider directory and genre
- License: upstream license applies

## Configuration

See `config/sources.json` for the full source definition.

Key settings:

```json
{
  "sourceId": "m3u-radio-music-playlists",
  "owner": "junguler",
  "repository": "m3u-radio-music-playlists",
  "branch": "main",
  "includePatterns": ["**/*.m3u"],
  "excludePatterns": ["**/+checked+/**", "**/+merged+/**", "stuff/**"]
}
```

## Import strategy

1. Importer fetches selected M3U files from the upstream repository
2. Files are parsed according to their provider directory structure
3. Only files matching include patterns are processed
4. Exclude patterns filter out checked/merged directories
5. Results are normalized and deduplicated

## No direct client loading

The upstream repository is NOT loaded by client applications at runtime.
Import is performed by build pipelines, scheduled jobs, or backend services.

# Remote source selection

The private updater never clones upstream repositories. GitHub imports use explicit reviewed files by default; an empty explicit allowlist intentionally imports nothing. Directory or pattern selection is allowed only beneath configured roots and is bounded by depth, file, entry, and byte limits. `GITHUB_TOKEN` is optional and is not stored in this repository.

Use `stations list-remote-paths --source <id> --root <relative-directory>` to inspect M3U/M3U8 candidates without downloading playlist bodies. It does not alter `config/sources.json`.
