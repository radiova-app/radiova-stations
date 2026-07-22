# Security Policy

## Scope

This repository contains curated station configuration data, not application code.
Security issues related to station data content should be reported here.

## Reporting

Please open a security issue or contact the maintainers directly.
Do not disclose stream URL vulnerabilities publicly until addressed.

## Known security measures

- M3U data is treated as untrusted external input
- No code execution from M3U data
- Stream URLs are validated and normalized
- No secrets, tokens, or private URLs are stored in this repository
- Generated files are scanned before commit
