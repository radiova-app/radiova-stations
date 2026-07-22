# Manual Station Layer

Manual files are persistent source data. Generated files in `playlists/`, `defaults/`, and `generated/` can be overwritten by the importer, so do not edit them as the persistence mechanism.

`manual/stations.json` stores curated stations, aliases, languages, countries, tags, notes, and one or more endpoints. Add several endpoints to one station when they are distinct streams, such as MP3, AAC, HLS, backup CDN URLs, or different bitrates.

`manual/defaults.json` controls default package membership. `requiredStationIds` must be published when the station is enabled and has a publishable endpoint. `preferredStationIds` are sorted before ordinary automatic entries. `maximumStations` limits stations, not endpoints.

To add a station, create a stable station `id`, add language codes such as `en` or `de`, add endpoints with stable endpoint IDs, and run dry-run generation. Temporarily broken manual endpoints stay in `manual/stations.json`; rejected endpoints are not published until revalidated. Disable an endpoint with `enabled: false` or `disabled: true` instead of deleting history.

Duplicate station IDs, endpoint IDs, unknown default station IDs, and duplicate canonical URLs inside one manual station fail validation. Applications read the public catalog; they do not write back to GitHub.

BBN/BBS evidence: the requested family is BBN Radio, not BBS. BBN Radio English is routed to `en`; BBN Radio German is routed to `de`. Spanish and Portuguese BBN services were found in upstream data, but this repository currently has no active `es` or `pt` default package, so they are documented as discovered and not included instead of being forced into the wrong locale.

Commands:

```powershell
pnpm --filter @radiova/stations stations -- seed-default-playlists --stations-config "E:\_programming_\_project_\radiova\radiova-stations" --public-repo "E:\_programming_\_project_\radiova\radiova-stations" --local-repo "E:\_programming_\_project_\radiova\upstream-m3u-radio-playlists" --state-dir "E:\_programming_\_project_\radiova\stations-data\default-playlists-state" --dry-run
pnpm --filter @radiova/stations stations -- seed-default-playlists --stations-config "E:\_programming_\_project_\radiova\radiova-stations" --public-repo "E:\_programming_\_project_\radiova\radiova-stations" --local-repo "E:\_programming_\_project_\radiova\upstream-m3u-radio-playlists" --state-dir "E:\_programming_\_project_\radiova\stations-data\default-playlists-state" --apply
pnpm validate
pnpm test
```
