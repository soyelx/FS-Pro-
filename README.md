<div align="center">

# FS-Pro

**Enterprise-grade San Francisco Pro font collection, automated OpenType/TrueType binary validation engine, SHA-256 manifest indexer, and interactive typography specimen studio.**

[![CI](https://github.com/soyelx/FS-Pro-/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/soyelx/FS-Pro-/actions/workflows/ci.yml)
[![CI Check](https://github.com/soyelx/FS-Pro-/actions/workflows/ci-check.yml/badge.svg?branch=main)](https://github.com/soyelx/FS-Pro-/actions/workflows/ci-check.yml)
[![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-3776AB?style=flat&logo=python&logoColor=white)](pyproject.toml)
[![TypeScript 5](https://img.shields.io/badge/typescript-5.x-3178C6?style=flat&logo=typescript&logoColor=white)](tsconfig.json)
[![Font Files: 47](https://img.shields.io/badge/font%20binaries-47%20verified-0F172A?style=flat)](fonts/manifest.json)
[![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows%20%7C%20Web-475569?style=flat)](#quick-start--verification)
[![License: MIT (Tooling)](https://img.shields.io/github/license/soyelx/FS-Pro-?label=license%20%28tooling%29)](LICENSE)
[![Fonts: Apple License](https://img.shields.io/badge/fonts-Apple%20License-94A3B8?logo=apple)](NOTICE.md)

[Core Modules](#core-modules) •
[Architecture](#architecture--repository-tree) •
[Quick Start](#quick-start--verification) •
[Documentation](#documentation)

</div>

> [!IMPORTANT]
> The font binaries under `fonts/` are **© Apple Inc.** and are **not** MIT-licensed. Apple permits their use solely for creating UI mock-ups for Apple platforms (iOS, iPadOS, macOS, tvOS, watchOS, visionOS). The [MIT License](LICENSE) covers this repository's tooling, studio application, configuration, and documentation. Read [`NOTICE.md`](NOTICE.md) before use.

---

## Core Modules

1. **Zero-IO Font Discovery & Naming Parser (`tools/catalog.py`)** — Deterministic catalog builder that scans `fonts/<family>/` and derives structured `FontFile` metadata (`family`, `style`, `italic`, `variable`, `weight`, and `format`) directly from folder layout and file names without opening binary streams. Enforces strict regex patterns (`_STATIC_RE` and `_VARIABLE_RE`) and normalizes Apple's internal Bold weight class (`600`) to standard CSS `font-weight: 700`.
2. **Binary OpenType & TrueType Table Validator (`tools/validate.py`)** — High-speed integrity verifier powered by `fontTools.ttLib.TTFont(lazy=True)`. Cross-checks all 47 font binaries in under one second: verifies mandatory OpenType tables (`name`, `OS/2`, `cmap`, `head`, `hhea`, `hmtx`, `maxp`, `post`), confirms outline formats (`CFF ` for static `.otf`, `glyf` + `fvar` for variable `.ttf`), validates `OS/2.fsSelection` bit `0` against italic file names, and audits Apple's embedded copyright notice (`name` ID `0`).
3. **Cryptographic Manifest Indexer (`tools/manifest.py` & `fonts/manifest.json`)** — Generates and verifies the machine-readable schema v1 index at `fonts/manifest.json`. Streams every font in `1 MiB` chunks to compute deterministic `sha256` digests, exact byte counts, outline formats, and `cssWeight` mappings. Supports `--check` mode for zero-drift CI gating.
4. **Interactive Typography Specimen & Integrity Studio (`src/`)** — Modular React + TypeScript + Vite web application running on port `3000`. Provides a searchable 47-font binary inventory, an interactive variable-axis specimen lab (`wght` `1–1000`, `opsz` `17–28`, `YAXS` `400–1000`), Apple's 20 pt Display vs. Text optical size advisor, live CSS `@font-face` / `font-variation-settings` code generation, and a real-time 47/47 SHA-256 verification matrix.
5. **Dual-Runtime Automated Test Matrix (`tests/` & `src/utils/fontCatalog.test.ts`)** — Comprehensive `pytest` suite (`tests/test_catalog.py`, `tests/test_fonts.py`) validating naming rules, corrupted binary detection, stray root file guards, and manifest freshness alongside Node built-in `node:test` unit tests for client-side catalog and audit logic.

### Font Inventory Summary

| Family         | Directory         | Outline Format     | Weights | Italics | Files |
| -------------- | ----------------- | ------------------ | :-----: | :-----: | :---: |
| SF Pro Display | `fonts/display/`  | OpenType CFF (`otf`) | 9 (`100`–`900`) | Yes | 18 |
| SF Pro Text    | `fonts/text/`     | OpenType CFF (`otf`) | 9 (`100`–`900`) | Yes | 18 |
| SF Pro Rounded | `fonts/rounded/`  | OpenType CFF (`otf`) | 9 (`100`–`900`) | No  | 9  |
| SF Pro         | `fonts/variable/` | TrueType Variable (`ttf`) | `1`–`1000` | Yes | 2 |

> **Optical Sizing Rule:** Apple recommends **SF Pro Text** below `20 pt` and **SF Pro Display** at `20 pt` and above. The variable fonts (`SF-Pro.ttf`, `SF-Pro-Italic.ttf`) transition smoothly via the `opsz` (`17`–`28`) axis, while the italic variable font adds the `YAXS` (`400`–`1000`) vertical axis.

---

## Architecture & Repository Tree

```text
FS-Pro-/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md             # Structured bug report template for tooling & font integrity
│   │   └── feature_request.md        # Structured enhancement proposal template
│   ├── workflows/
│   │   ├── ci.yml                    # Python matrix CI (Ruff, Markdownlint, validate, manifest, pytest)
│   │   └── ci-check.yml              # Unified enterprise CI/CD (Python validation + Node/TS build & tests)
│   └── PULL_REQUEST_TEMPLATE.md      # PR checklist enforcing validation, manifest sync, and test passes
├── docs/
│   ├── ARCHITECTURE.md               # System flow diagram (Mermaid.js) and deep module breakdown
│   └── SETUP_AND_DEPLOYMENT.md       # Environment variables, local/Termux setup, and cloud deployment
├── fonts/
│   ├── display/                      # SF Pro Display — 9 static weights × Roman/Italic (18 .otf files)
│   ├── rounded/                      # SF Pro Rounded — 9 static weights × Roman (9 .otf files)
│   ├── text/                         # SF Pro Text    — 9 static weights × Roman/Italic (18 .otf files)
│   ├── variable/                     # SF-Pro.ttf & SF-Pro-Italic.ttf variable binaries (2 .ttf files)
│   └── manifest.json                 # Schema v1 deterministic index (path, style, cssWeight, bytes, sha256)
├── src/
│   ├── components/
│   │   ├── CatalogView.tsx           # Searchable 47-font data grid with family/posture/format filters
│   │   ├── DocsExplorer.tsx          # Interactive technical documentation and governance viewer
│   │   ├── IntegrityAudit.tsx        # Real-time 47/47 binary rule and SHA-256 verification matrix
│   │   ├── SpecimenLab.tsx           # Live variable-axis specimen tester and CSS snippet generator
│   │   └── TopBar.tsx                # 3-zone enterprise navigation bar and manifest JSON exporter
│   ├── types/
│   │   └── font.ts                   # TypeScript interfaces for manifest entries and audit reports
│   ├── utils/
│   │   ├── fontCatalog.ts            # Pure catalog parser, optical advisor, and validation engine
│   │   └── fontCatalog.test.ts       # Node built-in unit tests (node:test + node:assert/strict)
│   ├── App.tsx                       # Root application workspace shell
│   ├── index.css                     # Tailwind CSS v4 config and local @font-face declarations
│   └── main.tsx                      # React 19 DOM entry point
├── tests/
│   ├── test_catalog.py               # Unit tests for path parsing, CSS weight mapping, and folder guards
│   └── test_fonts.py                 # Collection completeness, corrupt binary detection, and manifest tests
├── tools/
│   ├── __init__.py                   # Python tooling package marker
│   ├── catalog.py                    # Zero-IO font discovery and metadata extraction engine
│   ├── manifest.py                   # SHA-256 manifest builder and CI freshness checker (--check)
│   └── validate.py                   # fontTools OpenType/TrueType binary table validator
├── .editorconfig                     # Cross-editor indentation and newline rules
├── .env.example                      # Optional environment variable overrides (FONTS_DIR, MANIFEST_PATH)
├── .gitattributes                    # Binary diff/merge protection for .otf and .ttf assets
├── .gitignore                        # Python, Node, build, and OS ignore rules
├── .markdownlint.jsonc               # Markdownlint rule configuration
├── CODE_OF_CONDUCT.md                # Contributor Covenant Code of Conduct
├── CONTRIBUTING.md                   # Contribution workflow, Conventional Commits, and naming rules
├── index.html                        # Web studio HTML entry point
├── LICENSE                           # MIT License (covers code, tooling, studio, and documentation)
├── metadata.json                     # Application metadata descriptor
├── NOTICE.md                         # Licensing split between Apple font binaries and MIT tooling
├── package.json                      # Node.js scripts and dependencies for the web studio
├── pyproject.toml                    # Python project metadata, pytest, and Ruff configuration
├── README.md                         # Enterprise project overview and quick-start guide
├── requirements-dev.txt              # Pinned Python dependencies (fonttools, pytest, ruff)
├── SECURITY.md                       # Vulnerability disclosure policy and integrity guarantees
├── tsconfig.json                     # TypeScript compiler configuration
└── vite.config.ts                    # Vite dev/build server configuration (port 3000)
```

---

## Quick Start & Verification

### 1. Clone the Repository

```bash
git clone https://github.com/soyelx/FS-Pro-.git
cd FS-Pro-
```

### 2. Run the Interactive Web Specimen & Integrity Studio (Node.js)

```bash
npm install
npm test                  # Run fast TypeScript unit tests (node:test)
npm run lint              # Run TypeScript typechecking (tsc --noEmit)
npm run dev               # Start the interactive studio on http://localhost:3000
npm run build             # Build production static assets to dist/
```

### 3. Run the Python Font Validation & Manifest Suite

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt

python -m tools.validate           # Parse and verify all 47 font binaries
python -m tools.manifest           # Regenerate fonts/manifest.json
python -m tools.manifest --check   # Verify fonts/manifest.json is up to date (CI gate)
pytest                             # Execute full pytest unit and integrity suite
ruff check . && ruff format --check .
```

### 4. Install Fonts Locally on Your Workstation

| Operating System | Installation Command / Steps |
| ---------------- | ---------------------------- |
| **macOS**        | Select the files in `fonts/` → double-click → **Install Font** in Font Book, or run `cp fonts/*/*.{otf,ttf} ~/Library/Fonts/`. |
| **Linux**        | `mkdir -p ~/.local/share/fonts/sf-pro && cp -r fonts/*/ ~/.local/share/fonts/sf-pro/ && fc-cache -f` |
| **Windows**      | Select desired font files under `fonts/` → right-click → **Install for all users**. |

### 5. Query `fonts/manifest.json` Programmatically

```bash
# List all italic SF Pro Display font paths using jq
jq -r '.fonts[] | select(.family == "SF Pro Display" and .italic) | .path' fonts/manifest.json
```

```python
import json
from pathlib import Path

manifest = json.loads(Path("fonts/manifest.json").read_text(encoding="utf-8"))
bold_fonts = [f["path"] for f in manifest["fonts"] if f.get("cssWeight") == 700]
```

---

## Documentation

Complete technical documentation is maintained in [`docs/`](docs/) and root governance files:

- **[System Architecture (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md)** — Mermaid.js data flow diagram, binary table validation rules, variable font axis specifications, and module internals.
- **[Setup & Deployment Guide (`docs/SETUP_AND_DEPLOYMENT.md`)](docs/SETUP_AND_DEPLOYMENT.md)** — Environment variables (`FONTS_DIR`, `MANIFEST_PATH`), local and Termux setup, Docker/cloud hosting, and CI automation.
- **[Contributing Guidelines (`CONTRIBUTING.md`)](CONTRIBUTING.md)** — Pre-PR verification checklist, Conventional Commits specification, and canonical font naming rules.
- **[Security Policy (`SECURITY.md`)](SECURITY.md)** — SHA-256 supply-chain verification and vulnerability reporting procedures.
- **[Code of Conduct (`CODE_OF_CONDUCT.md`)](CODE_OF_CONDUCT.md)** — Community standards and enforcement guidelines.
- **[Licensing Notice (`NOTICE.md`)](NOTICE.md)** — Detailed separation between Apple Inc. font binary licensing and MIT open-source tooling.

---

## License

- **Tooling, web studio, tests, and documentation:** [MIT License](LICENSE) © 2026 soyelx.
- **Font binaries (`fonts/**`):** © Apple Inc., governed by the *License Agreement for the Apple San Francisco Font*. Not covered by MIT. See [`NOTICE.md`](NOTICE.md).
