# Security Policy

## Supply-Chain & Binary Integrity Guarantees

`FS-Pro-` distributes 47 unmodified Apple San Francisco Pro font files alongside automated validation and indexing tools. Every binary in `fonts/` is protected by two layers of automated verification:

1. **Cryptographic SHA-256 Verification (`tools/manifest.py`)**: Every font file's exact byte length and 64-character hexadecimal SHA-256 digest are recorded in [`fonts/manifest.json`](fonts/manifest.json). Running `python -m tools.manifest --check` fails immediately if any binary is modified, truncated, or replaced.
2. **OpenType/TrueType Structural Validation (`tools/validate.py`)**: Every binary is parsed lazily via `fontTools.ttLib.TTFont` to confirm required SFNT tables (`name`, `OS/2`, `cmap`, `head`, `hhea`, `hmtx`, `maxp`, `post`), outline formats (`CFF ` vs. `glyf` + `fvar`), `OS/2.fsSelection` italic flags, and Apple's embedded copyright notice.

## Supported Versions

Security updates, dependency patches, and integrity checks are applied to the latest `main` branch:

| Version / Branch | Python Runtime | Node.js Runtime | Supported |
| ---------------- | -------------- | --------------- | :-------: |
| `main` (`1.x`)   | Python 3.10+   | Node.js 22.x    | Yes       |

## Reporting a Vulnerability

If you discover a security vulnerability in the Python tooling (`tools/`), the web specimen studio (`src/`), CI workflows (`.github/workflows/`), or a compromised font binary checksum:

1. **Do not open a public GitHub issue** for exploitable vulnerabilities.
2. Submit a private report via [GitHub Security Advisories](https://github.com/soyelx/FS-Pro-/security/advisories/new) on the `soyelx/FS-Pro-` repository.
3. Include the affected file path, reproduction steps, and output of `python -m tools.validate` and `python -m tools.manifest --check`.

We aim to acknowledge reports within **48 hours** and publish a verified fix or advisory within **7 days**.
