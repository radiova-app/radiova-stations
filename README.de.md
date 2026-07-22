# radiova-stations

Dokumentation der manuellen Stationsschicht: [manual/README.de.md](manual/README.de.md).

[English](README.md) | [Українська](README.uk.md) | **Deutsch**

Kuratierte Senderkonfiguration, Standardeinstellungen, Regeln und Katalogmetadaten für [Radiova](https://radiova.app).

## Repository-Grenzen

| Repository                                                                         | Rolle                                                                |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [m3u-radio-music-playlists](https://github.com/junguler/m3u-radio-music-playlists) | Rohe M3U-Quelle                                                      |
| **radiova-stations**                                                               | Kuratierte Konfiguration, Voreinstellungen, Regeln, Katalogmetadaten |
| radiova-platform-private/packages/stations                                         | Anwendungslogik (Importer, Parser, Normalisierer, Publisher)         |

## Inhalt

- `config/` — Quellkonfiguration, Sprach-/Länder-/Genredefinitionen
- `defaults/` — sprachspezifische Standard-Sender (uk, en, de, global)
- `collections/` — thematische Sammlungen (popular, music, news usw.)
- `overrides/` — manuelle Metadatenkorrekturen
- `rules/` — blockierte Sender/Streams, Include/Exclude, Duplikate, Normalisierung
- `search/` — Suchkonfiguration (Synonyme, Transliteration, Genre-Aliase)
- `translations/` — lokalisierte Texte für Genres und Sammlungen (EN, UK, DE)
- `schemas/` — JSON-Schema-Verträge für alle Datentypen
- `docs/` — Dokumentation zu Architektur, Datenmodell, Importablauf

## Kurzstart

```bash
pnpm install
pnpm validate   # Konfiguration prüfen
pnpm test       # Tests ausführen
pnpm format     # JSON/MD formatieren
```

## Manuell vs generiert

- **Manuell**: alles in `config/`, `defaults/`, `collections/`, `overrides/`, `rules/`, `search/`, `translations/`, `schemas/`
- **Generiert**: `generated/` (Manifeste, Indizes) — nur kleine stabile Artefakte

## Grenze des Remote-Imports

Der private `stations`-Updater klont kein Upstream-Repository und schreibt nicht in dieses
Repository. GitHub-Quellen verwenden standardmäßig eine explizite geprüfte Dateiliste; eine leere
Liste lädt keine Remote-Playlist. Gewählte Verzeichnisse benötigen erlaubte Wurzeln, M3U-Filter
sowie Grenzen für Tiefe, Dateien, Einträge und Bytes. `GITHUB_TOKEN` ist optional und erhöht nur
das API-Rate-Limit.

`stations interactive` bereitet einen lokalen Lauf vor, `stations update` ist für Cron/CI gedacht.
Die Pfadsuche benötigt eine explizite Wurzel und listet nur M3U/M3U8. Private Artefakte müssen
zuerst geprüft werden; Änderungen an Katalog oder Defaults erfolgen danach manuell hier.

## Locale-Fallback

1. Exakte Sprache (`de-DE` → `de-DE`)
2. Basissprache (`de-DE` → `de`)
3. Globales Preset
4. Englischer Fallback
5. Sicherer leerer Satz

## Unterstützte Sprachen

- `uk` — Ukrainisch (Українська)
- `en` — Englisch
- `de` — Deutsch

## Nicht committen

- Vollständige Katalog-Dumps
- Upstream-M3U-Kopien
- Geheimnisse, Token, private URLs
- Temporäre Cache-Dateien
- Health-Check-Ergebnisse
