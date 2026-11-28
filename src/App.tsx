import React, { useMemo, useState } from 'react';
import { TopBar, type ActiveTab } from './components/TopBar';
import { CatalogView } from './components/CatalogView';
import { SpecimenLab } from './components/SpecimenLab';
import { IntegrityAudit } from './components/IntegrityAudit';
import { DocsExplorer } from './components/DocsExplorer';
import type { FontFilterState, FontManifestEntry } from './types/font';
import {
  MANIFEST_DATA,
  auditManifestCollection,
  filterFonts,
  formatBytes,
} from './utils/fontCatalog';

const INITIAL_FILTERS: FontFilterState = {
  search: '',
  family: 'ALL',
  italicFilter: 'ALL',
  formatFilter: 'ALL',
};

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [filters, setFilters] = useState<FontFilterState>(INITIAL_FILTERS);
  const [selectedFont, setSelectedFont] = useState<FontManifestEntry>(
    () =>
      MANIFEST_DATA.fonts.find((f) => f.variable && !f.italic) ||
      MANIFEST_DATA.fonts[0]
  );
  const [exportConfirmed, setExportConfirmed] = useState(false);
  const [auditRevision, setAuditRevision] = useState(0);

  const filteredFonts = useMemo(
    () => filterFonts(MANIFEST_DATA.fonts, filters),
    [filters]
  );

  const auditSummary = useMemo(() => {
    void auditRevision;
    return auditManifestCollection(MANIFEST_DATA.fonts);
  }, [auditRevision]);

  const handleUpdateFilters = (next: Partial<FontFilterState>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleInspectFont = (font: FontManifestEntry) => {
    setSelectedFont(font);
    setActiveTab('specimen');
  };

  const handleExportManifest = () => {
    const jsonString = JSON.stringify(MANIFEST_DATA, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'manifest.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportConfirmed(true);
    setTimeout(() => setExportConfirmed(false), 2200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportManifest={handleExportManifest}
        exportConfirmed={exportConfirmed}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Hero / Collection Overview Header */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Apple San Francisco Pro Collection</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Schema v{MANIFEST_DATA.schemaVersion}</span>
                <span aria-hidden="true">·</span>
                <span>MIT Tooling &amp; Docs</span>
              </div>
              <h1
                className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
                style={{ textWrap: 'balance' }}
              >
                Enterprise SF Pro Font Catalog, Variable Specimen Lab &amp; SHA-256 Integrity Auditor
              </h1>
              <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                Curated, validated, and machine-indexed repository of all 47 official Apple San Francisco Pro binaries across{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">display/</code>,{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">text/</code>,{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">rounded/</code>, and{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">variable/</code> families.
              </p>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs text-slate-500">Validated Files</div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {auditSummary.passedCount} / {auditSummary.totalExpected}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  45 CFF · 2 Variable
                </div>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs text-slate-500">Collection Size</div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {formatBytes(auditSummary.totalBytes)}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  SHA-256 Indexed
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Active View Content */}
        {activeTab === 'catalog' && (
          <CatalogView
            fonts={MANIFEST_DATA.fonts}
            filteredFonts={filteredFonts}
            filters={filters}
            onUpdateFilters={handleUpdateFilters}
            onResetFilters={handleResetFilters}
            onInspectFont={handleInspectFont}
          />
        )}

        {activeTab === 'specimen' && (
          <SpecimenLab
            fonts={MANIFEST_DATA.fonts}
            selectedFont={selectedFont}
            onSelectFont={setSelectedFont}
          />
        )}

        {activeTab === 'audit' && (
          <IntegrityAudit
            audit={auditSummary}
            onRerunAudit={() => setAuditRevision((r) => r + 1)}
          />
        )}

        {activeTab === 'docs' && <DocsExplorer />}
      </main>

      <footer className="border-t border-slate-200 bg-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Tooling, documentation, and web studio licensed under MIT © 2026 soyelx.
          </div>
          <div>
            Font binaries © Apple Inc. Governed by the Apple San Francisco Font License (see NOTICE.md).
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
