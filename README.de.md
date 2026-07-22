# radiova-stations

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
