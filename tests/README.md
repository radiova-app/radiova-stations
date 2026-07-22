# Tests

Test runner: [Vitest](https://vitest.dev) (v3.x).

Configuration file: `vitest.config.mjs` (repository root).

## How to run

```bash
pnpm test
```

To run a single test file:

```bash
npx vitest run tests/locale-fallback.test.mjs
```

## Current test files

- `tests/locale-fallback.test.mjs` — locale fallback logic, stable ID generation, preset parsing, disabled station handling, deterministic output

## Requirements

Tests must not depend on:

- external GitHub access
- real stream URLs
- network connectivity
- upstream repository availability

## Fixtures

Future test fixtures should be placed in `tests/fixtures/` once such files are needed.

No fixtures currently exist.
