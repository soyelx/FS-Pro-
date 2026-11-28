import React, { useState } from 'react';
import { BookOpen, FileCode2, GitBranch, ShieldCheck } from 'lucide-react';

type DocSectionId = 'overview' | 'architecture' | 'deployment' | 'community';

export const DocsExplorer: React.FC = () => {
  const [activeDoc, setActiveDoc] = useState<DocSectionId>('overview');

  const docNav: { id: DocSectionId; title: string; subtitle: string }[] = [
    {
      id: 'overview',
      title: '01. Enterprise Repository Overview',
      subtitle: 'Core modules, licensing boundaries & directory layout',
    },
    {
      id: 'architecture',
      title: '02. System Architecture (docs/ARCHITECTURE.md)',
      subtitle: 'Catalog discovery, fontTools table parser & manifest pipeline',
    },
    {
      id: 'deployment',
      title: '03. Setup & Deployment (docs/SETUP_AND_DEPLOYMENT.md)',
      subtitle: 'Local venv, Termux, environment variables & cloud hosting',
    },
    {
      id: 'community',
      title: '04. CI/CD & Governance (.github/)',
      subtitle: 'GitHub Actions workflows, issue templates & security policy',
    },
  ];

  return (
    <section aria-labelledby="docs-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Navigation */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-2">
        <div className="px-2 py-1.5 border-b border-slate-100">
          <h2 id="docs-heading" className="text-base font-bold text-slate-900">
            Technical Documentation
          </h2>
          <p className="text-xs text-slate-500">
            Synchronized with repository Markdown guides
          </p>
        </div>
        <div className="space-y-1">
          {docNav.map((item) => {
            const isSelected = activeDoc === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveDoc(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-semibold">{item.title}</div>
                <div
                  className={`text-xs mt-0.5 ${
                    isSelected ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {item.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Content Area */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        {activeDoc === 'overview' && (
          <article className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900">
              <BookOpen className="w-5 h-5" />
              <h3 className="text-lg font-bold">FS-Pro Enterprise Repository Structure</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>FS-Pro</strong> (<code className="font-mono text-xs">soyelx/FS-Pro-</code>) provides a deterministic, cryptographically indexed mirror of Apple&apos;s 47 official San Francisco Pro font files alongside automated Python validation tooling (<code className="font-mono text-xs">tools/</code>) and an interactive web specimen &amp; audit studio (<code className="font-mono text-xs">src/</code>).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="text-xs font-bold text-slate-900">1. Discovery Engine (tools/catalog.py)</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Zero-IO path parser that derives family, style, CSS weight (100–900), italic flag, and outline format directly from canonical file names.
                </p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="text-xs font-bold text-slate-900">2. Binary Validator (tools/validate.py)</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Lazy <code className="font-mono">fontTools.ttLib.TTFont</code> inspector verifying required OpenType tables, <code className="font-mono">CFF </code>/<code className="font-mono">glyf</code> outlines, <code className="font-mono">OS/2</code> italic bit, and Apple copyright records.
                </p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="text-xs font-bold text-slate-900">3. Manifest Indexer (tools/manifest.py)</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Streams 1 MiB chunks to compute SHA-256 digests and byte counts, writing <code className="font-mono">fonts/manifest.json</code> and enforcing <code className="font-mono">--check</code> in CI.
                </p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="text-xs font-bold text-slate-900">4. Interactive Specimen Studio (src/)</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  React + TypeScript + Vite web application serving live variable-axis testing, Apple 20pt optical guidance, and SHA-256 verification on port 3000.
                </p>
              </div>
            </div>
          </article>
        )}

        {activeDoc === 'architecture' && (
          <article className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900">
              <FileCode2 className="w-5 h-5" />
              <h3 className="text-lg font-bold">Architecture &amp; Data Flow (docs/ARCHITECTURE.md)</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              The architecture separates zero-IO path discovery from binary table inspection and SHA-256 manifest generation so that both CLI scripts and the web studio operate deterministically.
            </p>
            <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{`fonts/<family>/*.otf|ttf (47 official Apple font binaries)
  │
  ├──► tools/catalog.py   ──► FontFile(path, folder, family, style, italic, variable)
  │      │
  │      ├──► tools/validate.py  ──► TTFont(lazy=True) checks name, OS/2, CFF/glyf, fvar
  │      └──► tools/manifest.py  ──► SHA-256 + byte size ──► fonts/manifest.json
  │
  └──► src/utils/fontCatalog.ts ──► Live Web Catalog, Variable Specimen Lab & Audit Matrix`}</code>
            </pre>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <div className="text-xs font-semibold text-slate-900">
                Bold CSS Weight Normalization (600 vs 700)
              </div>
              <p className="text-xs text-slate-600">
                Apple&apos;s internal <code className="font-mono">OS/2.usWeightClass</code> stores 600 for both Semibold and Bold static files. <code className="font-mono">tools/catalog.py</code> normalizes Bold to standard CSS weight <code className="font-mono">700</code> in <code className="font-mono">fonts/manifest.json</code>.
              </p>
            </div>
          </article>
        )}

        {activeDoc === 'deployment' && (
          <article className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900">
              <GitBranch className="w-5 h-5" />
              <h3 className="text-lg font-bold">Setup &amp; Deployment (docs/SETUP_AND_DEPLOYMENT.md)</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Supports macOS, Linux, Windows, Termux (Android), and containerized CI/CD environments. Configure optional path overrides via <code className="font-mono text-xs">FONTS_DIR</code> and <code className="font-mono text-xs">MANIFEST_PATH</code> in <code className="font-mono text-xs">.env</code>.
            </p>
            <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{`# 1. Python Tooling & Validation Suite
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
python -m tools.validate
python -m tools.manifest --check
pytest

# 2. Interactive Web Studio (Port 3000)
npm install
npm test
npm run dev`}</code>
            </pre>
          </article>
        )}

        {activeDoc === 'community' && (
          <article className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-lg font-bold">CI/CD Workflows &amp; Community Health</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              The repository ships complete GitHub community health files and automated workflows:
            </p>
            <ul className="space-y-2 text-xs text-slate-700">
              <li>
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">.github/workflows/ci.yml</code> &amp;{' '}
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">.github/workflows/ci-check.yml</code> — Automated Ruff lint/format, Markdownlint, font binary validation, manifest check, pytest matrix (Python 3.10 &amp; 3.12), TypeScript typecheck, unit tests, and Vite build.
              </li>
              <li>
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">.github/ISSUE_TEMPLATE/bug_report.md</code> &amp;{' '}
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">feature_request.md</code> — Structured issue templates for tooling and catalog reports.
              </li>
              <li>
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">.github/PULL_REQUEST_TEMPLATE.md</code> — Checklist enforcing <code className="font-mono">tools.validate</code>, <code className="font-mono">tools.manifest --check</code>, and <code className="font-mono">pytest</code> before merge.
              </li>
              <li>
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">CODE_OF_CONDUCT.md</code>,{' '}
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">CONTRIBUTING.md</code>,{' '}
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">SECURITY.md</code>,{' '}
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">LICENSE</code>, and{' '}
                <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">NOTICE.md</code>.
              </li>
            </ul>
          </article>
        )}
      </div>
    </section>
  );
};
