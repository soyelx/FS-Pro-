# System Architecture (`FS-Pro-`)

This document describes the internal architecture, data flow, binary table validation rules, and web studio design of **`FS-Pro-`**.

---

## 1. High-Level System Flow

`FS-Pro-` is structured around a deterministic source of truth: the 47 official Apple San Francisco Pro font files under `fonts/`. Zero-IO path discovery (`tools/catalog.py`) feeds both the binary OpenType/TrueType table validator (`tools/validate.py`) and the SHA-256 manifest generator (`tools/manifest.py`), producing `fonts/manifest.json` for downstream tools and the interactive web studio (`src/`).

```mermaid
flowchart TD
    subgraph Assets["Font Binary Storage (fonts/)"]
        D["fonts/display/*.otf (18 files)"]
        T["fonts/text/*.otf (18 files)"]
        R["fonts/rounded/*.otf (9 files)"]
        V["fonts/variable/*.ttf (2 files)"]
    end

    subgraph PythonEngine["Python Validation & Indexing Engine (tools/)"]
        CAT["tools/catalog.py\nZero-IO Discovery & Regex Parser\nFontFile dataclass"]
        VAL["tools/validate.py\nfontTools TTFont(lazy=True)\nSFNT Table & Outline Verifier"]
        MAN["tools/manifest.py\n1 MiB Streaming SHA-256\nSchema v1 Indexer"]
    end

    subgraph Artifact["Machine-Readable Index"]
        JSON["fonts/manifest.json\npath, family, style, italic,\nvariable, format, bytes, sha256, cssWeight"]
    end

    subgraph WebStudio["Interactive Specimen & Audit Studio (src/)"]
        TS_CAT["src/utils/fontCatalog.ts\nTypeScript Catalog & Audit Logic"]
        UI_CAT["src/components/CatalogView.tsx\n47-Font Search & Filter Grid"]
        UI_SPEC["src/components/SpecimenLab.tsx\nLive Variable Axes (wght, opsz, YAXS)"]
        UI_AUD["src/components/IntegrityAudit.tsx\n47/47 Verification Matrix"]
    end

    subgraph CI["GitHub Actions CI/CD (.github/workflows/)"]
        PYTEST["pytest (54 unit & binary tests)"]
        NODETEST["node:test + tsc + vite build"]
    end

    D & T & R & V --> CAT
    CAT --> VAL
    CAT --> MAN
    MAN --> JSON
    JSON --> TS_CAT
    D & T & R & V --> UI_SPEC
    TS_CAT --> UI_CAT & UI_SPEC & UI_AUD
    VAL & MAN --> PYTEST
    TS_CAT --> NODETEST
```

---

## 2. Core Python Modules (`tools/`)

### 2.1 `tools/catalog.py` — Zero-IO Discovery & Metadata Derivation

`tools/catalog.py` computes catalog metadata purely from directory names and file names so scripts can enumerate the collection without reading binary font tables:

- **`FAMILIES`**: Maps folder names (`display`, `text`, `rounded`, `variable`) to canonical typographic family strings (`SF Pro Display`, `SF Pro Text`, `SF Pro Rounded`, `SF Pro`).
- **`WEIGHTS`**: Maps the 9 canonical style names (`Ultralight` through `Black`) to standard CSS weights (`100` through `900`).
  - *Normalization Note*: Apple's static Bold binaries store `OS/2.usWeightClass = 600` internally (identical to Semibold). `WEIGHTS["Bold"]` normalizes this to `700` for CSS compatibility.
- **`FontFile` Dataclass**: Frozen, slotted dataclass (`@dataclass(frozen=True, slots=True)`) exposing `path`, `folder`, `family`, `style`, `italic`, `variable`, computed `weight`, `format` (`opentype-cff` or `truetype-variable`), and POSIX `relative_path()`.
- **`parse_font_path(path)`**: Validates file paths against `_STATIC_RE` (`^SF-Pro-(?P<family>Display|Text|Rounded)-(?P<style>...)(?P<italic>Italic)?\.otf$`) and `_VARIABLE_RE` (`^SF-Pro(?P<italic>-Italic)?\.ttf$`), raising `ValueError` on mismatched folders or non-canonical names.
- **`expected_files()`**: Returns the exact 47-element set of `<folder>/<filename>` paths expected in a complete collection.

### 2.2 `tools/validate.py` — Binary Table & Outline Verifier

`tools/validate.py` cross-checks every `FontFile` against its embedded SFNT tables using `fontTools.ttLib.TTFont(entry.path, lazy=True)`:

1. **Required SFNT Tables**: Confirms presence of `name`, `OS/2`, `cmap`, `head`, `hhea`, `hmtx`, `maxp`, and `post`.
2. **Outline Format Parity**:
   - Variable `.ttf` files must contain `glyf` (TrueType outlines) and `fvar` (variation axes).
   - Static `.otf` files must contain `CFF ` (Compact Font Format outlines) and must *not* contain `fvar`.
3. **Typographic Family Verification**: Reads `name` table ID `16` (Typographic Family) with fallback to ID `1` (Font Family) and compares against `entry.family`.
4. **Posture Bit Check**: Inspects `OS/2.fsSelection` bit `0` (`_FS_SELECTION_ITALIC = 1 << 0`) and ensures it matches `entry.italic`.
5. **Copyright Provenance**: Confirms `"Apple"` is present in `name` table ID `0`.

### 2.3 `tools/manifest.py` — Deterministic SHA-256 Indexer

`tools/manifest.py` serializes the discovered catalog into `fonts/manifest.json`:

- Reads each file in `1 MiB` (`1 << 20` bytes) binary chunks to compute its `hashlib.sha256().hexdigest()`.
- Records `schemaVersion: 1`, licensing attribution, and the ordered `fonts` array.
- Provides a `--check` CLI flag used in GitHub Actions to verify that the committed `fonts/manifest.json` matches the live working tree byte-for-byte.

---

## 3. Interactive Web Specimen & Integrity Studio (`src/`)

The web application in `src/` provides a browser-based workspace running on port `3000`:

| Module | Responsibility |
| ------ | -------------- |
| `src/types/font.ts` | Strict TypeScript contracts for `FontManifestEntry`, `FontFilterState`, `ValidationCheckResult`, and `CollectionAuditSummary`. |
| `src/utils/fontCatalog.ts` | Pure functions mirroring `tools/catalog.py` and `tools/validate.py`, plus `recommendOpticalFamily()` (Apple's 20 pt threshold rule) and `generateCssSnippet()`. |
| `src/utils/fontCatalog.test.ts` | Fast unit test suite executed via `node:test` and `node:assert/strict` (`npm test`). |
| `src/components/CatalogView.tsx` | Searchable 47-font table with segmented filters for family, Roman/Italic posture, and OpenType CFF vs. TrueType Variable formats. |
| `src/components/SpecimenLab.tsx` | Live typography canvas binding `@font-face` rules to `/fonts/variable/SF-Pro.ttf`, `/fonts/variable/SF-Pro-Italic.ttf`, and static faces with interactive sliders for `wght` (`100`–`900`), `opsz` (`17`–`28`), and `YAXS` (`400`–`1000`). |
| `src/components/IntegrityAudit.tsx` | Real-time 47/47 rule verification matrix auditing folder placement, naming convention, outline format, byte size, and 64-hex SHA-256 digests. |
| `src/components/DocsExplorer.tsx` | In-app technical documentation reader synchronized with `README.md` and `docs/`. |
