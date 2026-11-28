# Setup & Deployment Guide (`FS-Pro-`)

This guide covers local workstation setup, environment variables, Termux (Android) usage, CI verification, and static/cloud deployment for **`FS-Pro-`**.

---

## 1. Prerequisites

| Tool | Minimum Version | Purpose |
| ---- | --------------- | ------- |
| **Git** | `2.30+` | Cloning the repository and preserving binary `.gitattributes` |
| **Python** | `3.10+` (`3.10`–`3.12` tested) | Running `tools.validate`, `tools.manifest`, `pytest`, and `ruff` |
| **Node.js & npm** | `20+` (`22.x` recommended) | Running the interactive Web Specimen & Integrity Studio (`src/`) |

---

## 2. Environment Variables

All environment variables are optional and default to the repository's standard layout. Copy `.env.example` to `.env` only if you need custom path overrides:

```bash
cp .env.example .env
```

| Variable | Default Value | Used By | Description |
| -------- | ------------- | ------- | ----------- |
| `FONTS_DIR` | `fonts` | `tools/catalog.py`, `tools/validate.py`, `tools/manifest.py` | Root directory containing the `display/`, `text/`, `rounded/`, and `variable/` subfolders. Accepts relative or absolute paths. |
| `MANIFEST_PATH` | `fonts/manifest.json` | `tools/manifest.py` | Output or verification file path for the generated JSON manifest. |

---

## 3. Local Development Setup

### 3.1 Python Validation & Testing Environment

```bash
# Clone the repository
git clone https://github.com/soyelx/FS-Pro-.git
cd FS-Pro-

# Create and activate an isolated virtual environment
python -m venv .venv
source .venv/bin/activate          # Windows PowerShell: .\.venv\Scripts\Activate.ps1

# Install pinned development dependencies
pip install -r requirements-dev.txt

# Run the full validation and test pipeline
python -m tools.validate           # Verify all 47 font binaries
python -m tools.manifest --check   # Verify fonts/manifest.json matches binaries
pytest                             # Run 54 unit and integrity tests
ruff check . && ruff format --check .
```

### 3.2 Interactive Web Specimen & Integrity Studio

```bash
# Install Node dependencies
npm install

# Run fast TypeScript unit tests (node:test)
npm test

# Run TypeScript compiler check
npm run lint

# Launch the development server on http://0.0.0.0:3000
npm run dev
```

---

## 4. Termux (Android) & Headless CLI Setup

`FS-Pro-`'s Python validation suite and Node.js studio run cleanly inside **Termux** on Android without root access:

```bash
pkg update && pkg upgrade -y
pkg install -y git python nodejs-lts

git clone https://github.com/soyelx/FS-Pro-.git
cd FS-Pro-

# Run Python binary validation and manifest checks
pip install -r requirements-dev.txt
python -m tools.validate
python -m tools.manifest --check
pytest

# Run Node unit tests and start the studio on localhost:3000
npm install
npm test
npm run dev
```

---

## 5. Production Build & Cloud Hosting

To compile the interactive web studio into a self-contained static bundle:

```bash
npm run build
```

This outputs optimized static assets to `dist/`. You can preview the production build locally on port `3000`:

```bash
npm run preview
```

### Cloud Deployment Notes

- **Cloud Run / Docker / Node Host**: Expose port `3000` and bind to `0.0.0.0` (`npm run dev` or `npm run preview -- --port=3000 --host=0.0.0.0`).
- **Licensing Reminder**: Keep deployments restricted to internal team inspection or licensed Apple platform UI mock-up workflows in accordance with [`NOTICE.md`](../NOTICE.md).
