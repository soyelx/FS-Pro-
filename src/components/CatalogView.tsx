import React, { useState } from 'react';
import { Check, Copy, Search, SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import type { FontFamilyName, FontFilterState, FontFormat, FontManifestEntry } from '../types/font';
import { extractFileName, formatBytes } from '../utils/fontCatalog';

interface CatalogViewProps {
  fonts: FontManifestEntry[];
  filteredFonts: FontManifestEntry[];
  filters: FontFilterState;
  onUpdateFilters: (next: Partial<FontFilterState>) => void;
  onResetFilters: () => void;
  onInspectFont: (font: FontManifestEntry) => void;
}

const FAMILIES: ('ALL' | FontFamilyName)[] = [
  'ALL',
  'SF Pro Display',
  'SF Pro Text',
  'SF Pro Rounded',
  'SF Pro',
];

export const CatalogView: React.FC<CatalogViewProps> = ({
  fonts,
  filteredFonts,
  filters,
  onUpdateFilters,
  onResetFilters,
  onInspectFont,
}) => {
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleCopySha = (sha: string) => {
    navigator.clipboard?.writeText(sha);
    setCopiedHash(sha);
    setTimeout(() => setCopiedHash(null), 1800);
  };

  return (
    <section aria-labelledby="catalog-heading" className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 id="catalog-heading" className="text-xl font-bold text-slate-900">
              Font Binary Inventory
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Showing <span className="font-mono font-semibold text-slate-900 tabular-nums">{filteredFonts.length}</span> of{' '}
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{fonts.length}</span> validated Apple SF Pro font files indexed in{' '}
              <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">fonts/manifest.json</code>
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full lg:w-80">
            <label htmlFor="font-search-input" className="sr-only">
              Search fonts by file name, family, style, weight, or SHA-256
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="font-search-input"
              type="search"
              value={filters.search}
              onChange={(e) => onUpdateFilters({ search: e.target.value })}
              placeholder="Search weight, style, path, or SHA-256..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Interactive Segmented Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {/* Family Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Filter by font family">
            {FAMILIES.map((family) => {
              const active = filters.family === family;
              return (
                <button
                  key={family}
                  type="button"
                  onClick={() => onUpdateFilters({ family })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {family === 'ALL' ? 'All Families (47)' : family}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Posture Filter */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Filter by posture">
              {(['ALL', 'ROMAN', 'ITALIC'] as const).map((posture) => {
                const active = filters.italicFilter === posture;
                return (
                  <button
                    key={posture}
                    type="button"
                    onClick={() => onUpdateFilters({ italicFilter: posture })}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {posture === 'ALL' ? 'All Postures' : posture === 'ROMAN' ? 'Roman' : 'Italic'}
                  </button>
                );
              })}
            </div>

            {/* Outline Format Filter */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Filter by outline format">
              {(
                [
                  { id: 'ALL', label: 'All Formats' },
                  { id: 'opentype-cff', label: 'OpenType CFF (.otf)' },
                  { id: 'truetype-variable', label: 'TrueType Variable (.ttf)' },
                ] as { id: 'ALL' | FontFormat; label: string }[]
              ).map((fmt) => {
                const active = filters.formatFilter === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => onUpdateFilters({ formatFilter: fmt.id })}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {fmt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* High-Density Data Grid */}
      {filteredFonts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <SlidersHorizontal className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900">No Matching Font Files</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            No font entries in <code className="font-mono text-xs">fonts/manifest.json</code> matched your current family, posture, or search query.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">File &amp; Repository Path</th>
                  <th className="py-3 px-4">Family</th>
                  <th className="py-3 px-4">Style &amp; Posture</th>
                  <th className="py-3 px-4 text-right">CSS Weight</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4 text-right">Binary Size</th>
                  <th className="py-3 px-4">SHA-256 Digest</th>
                  <th className="py-3 px-4 text-right">Specimen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredFonts.map((font) => {
                  const fileName = extractFileName(font.path);
                  const isCopied = copiedHash === font.sha256;
                  return (
                    <tr
                      key={font.path}
                      className="hover:bg-slate-50/90 transition-colors group"
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{fileName}</div>
                        <div className="text-xs font-mono text-slate-500">{font.path}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-800 whitespace-nowrap">
                        {font.family}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        <span>{font.style}</span>
                        <span aria-hidden="true" className="mx-1.5 text-slate-300">
                          ·
                        </span>
                        <span className="text-xs text-slate-500">
                          {font.italic ? 'Italic' : 'Roman'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                        {font.variable ? '1–1000 (var)' : font.cssWeight}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-slate-600 whitespace-nowrap">
                        {font.format}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {formatBytes(font.bytes)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            {font.sha256.slice(0, 12)}…
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopySha(font.sha256)}
                            aria-label={`Copy SHA-256 for ${fileName}`}
                            className="p-1 text-slate-400 hover:text-slate-900 rounded transition-colors"
                            title="Copy full SHA-256 digest"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onInspectFont(font)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-900 hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
