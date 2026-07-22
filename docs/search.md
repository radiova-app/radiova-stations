# Search

## Status

Search contracts are defined but search is not yet implemented. This document describes the planned search interface.

## SearchQuery

```typescript
interface SearchQuery {
  query: string;
  filters?: SearchFilters;
  locale?: string;
  page?: number;
  pageSize?: number;
  sortBy?: "relevance" | "quality" | "name";
}
```

## SearchFilters

```typescript
interface SearchFilters {
  countryCode?: string;
  languageCode?: string;
  genreId?: string;
  tags?: string[];
  minQualityScore?: number;
  verified?: boolean;
}
```

## SearchResult

```typescript
interface SearchResult {
  totalResults: number;
  page: number;
  pageSize: number;
  results: StationResult[];
}

interface StationResult {
  station: StationReference;
  relevanceScore: number;
  matchedFields: string[];
}
```

## Search capabilities (planned)

- Station name (partial match)
- Aliases and alternative names
- Country
- Language
- Genre (with localized aliases)
- Tags
- Transliterated names
- Quality/relevance sorting
- Pagination

## Search configuration

- `search/synonyms.json` — synonym mappings
- `search/transliteration.json` — transliteration rules
- `search/genre-aliases.json` — genre name aliases
- `search/stop-words.json` — words ignored in search

## Locale-aware matching

Genre names and collection titles are translated. Search should match across all available translations for the user's locale.
