import React, { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { FontManifestEntry } from '../types/font';
import {
  WEIGHTS_MAP,
  extractFileName,
  formatBytes,
  generateCssSnippet,
  recommendOpticalFamily,
} from '../utils/fontCatalog';

interface SpecimenLabProps {
  fonts: FontManifestEntry[];
  selectedFont: FontManifestEntry;
  onSelectFont: (font: FontManifestEntry) => void;
}

const DEFAULT_SPECIMEN_TEXT =
  'San Francisco Pro — Designed for optical legibility across iOS, macOS, watchOS, and visionOS interfaces. 0123456789';

export const SpecimenLab: React.FC<SpecimenLabProps> = ({
  fonts,
  selectedFont,
  onSelectFont,
}) => {
  const [specimenText, setSpecimenText] = useState(DEFAULT_SPECIMEN_TEXT);
  const [fontSizePx, setFontSizePx] = useState<number>(36);
  const [weight, setWeight] = useState<number>(selectedFont.cssWeight ?? 500);
  const [opsz, setOpsz] = useState<number>(22);
  const [yaxs, setYaxs] = useState<number>(600);
  const [lineHeight, setLineHeight] = useState<number>(1.25);
  const [letterSpacingEm, setLetterSpacingEm] = useState<number>(-0.01);
  const [copiedCss, setCopiedCss] = useState(false);

  const effectiveWeight = selectedFont.variable
    ? weight
    : (selectedFont.cssWeight ?? 400);

  const opticalGuidance = recommendOpticalFamily(fontSizePx);

  const cssSnippet = generateCssSnippet({
    font: selectedFont,
    weight: effectiveWeight,
    opsz,
    yaxs,
    fontSizePx,
    lineHeight,
    letterSpacingEm,
  });

  const handleCopyCss = () => {
    navigator.clipboard?.writeText(cssSnippet);
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 1800);
  };

  const handleReset = () => {
    setSpecimenText(DEFAULT_SPECIMEN_TEXT);
    setFontSizePx(36);
    setWeight(selectedFont.cssWeight ?? 500);
    setOpsz(22);
    setYaxs(600);
    setLineHeight(1.25);
    setLetterSpacingEm(-0.01);
  };

  const getPreviewFontFamily = (entry: FontManifestEntry): string => {
    if (entry.variable) {
      return '"SF Pro Variable Preview", -apple-system, BlinkMacSystemFont, sans-serif';
    }
    if (entry.family === 'SF Pro Rounded') {
      return '"SF Pro Rounded Preview", "SF Pro Variable Preview", -apple-system, sans-serif';
    }
    if (entry.family === 'SF Pro Text') {
      return '"SF Pro Text Preview", "SF Pro Variable Preview", -apple-system, sans-serif';
    }
    return '"SF Pro Display Preview", "SF Pro Variable Preview", -apple-system, sans-serif';
  };

  return (
    <section aria-labelledby="specimen-heading" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls Panel */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 id="specimen-heading" className="text-lg font-bold text-slate-900">
                Specimen &amp; Axis Controls
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure OpenType CFF weights or TrueType variable axes
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Font File Selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="specimen-font-select"
              className="block text-xs font-semibold text-slate-700"
            >
              Target Font File ({fonts.length} available)
            </label>
            <select
              id="specimen-font-select"
              value={selectedFont.path}
              onChange={(e) => {
                const found = fonts.find((f) => f.path === e.target.value);
                if (found) {
                  onSelectFont(found);
                  if (found.cssWeight) {
                    setWeight(found.cssWeight);
                  }
                }
              }}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              {fonts.map((f) => (
                <option key={f.path} value={f.path}>
                  {extractFileName(f.path)} ({f.family} · {f.style}
                  {f.italic ? ' Italic' : ''})
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <span>{selectedFont.format}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{formatBytes(selectedFont.bytes)}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedFont.variable ? 'Variable Axes' : `CSS ${selectedFont.cssWeight}`}</span>
            </div>
          </div>

          {/* Font Size Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-font-size" className="font-semibold text-slate-700">
                Point / Pixel Scale
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {fontSizePx} px
              </span>
            </div>
            <input
              id="slider-font-size"
              type="range"
              min={12}
              max={96}
              step={1}
              value={fontSizePx}
              onChange={(e) => setFontSizePx(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>

          {/* Weight Axis Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-weight" className="font-semibold text-slate-700">
                Weight Axis (<code className="font-mono">wght</code>)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {effectiveWeight}
              </span>
            </div>
            <input
              id="slider-weight"
              type="range"
              min={selectedFont.variable ? 100 : 100}
              max={900}
              step={selectedFont.variable ? 10 : 100}
              value={effectiveWeight}
              disabled={!selectedFont.variable}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full accent-slate-900 disabled:opacity-50"
            />
            {!selectedFont.variable && (
              <p className="text-xs text-slate-500">
                Static CFF font locked to {selectedFont.style} ({selectedFont.cssWeight}). Select{' '}
                <button
                  type="button"
                  onClick={() => {
                    const varFont = fonts.find((f) => f.variable && !f.italic);
                    if (varFont) onSelectFont(varFont);
                  }}
                  className="underline font-medium text-slate-800 hover:text-slate-950"
                >
                  SF-Pro.ttf (Variable)
                </button>{' '}
                for continuous 1–1000 interpolation.
              </p>
            )}
          </div>

          {/* Variable Optical Size (opsz) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-opsz" className="font-semibold text-slate-700">
                Optical Size Axis (<code className="font-mono">opsz</code> 17–28)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {opsz}
              </span>
            </div>
            <input
              id="slider-opsz"
              type="range"
              min={17}
              max={28}
              step={1}
              value={opsz}
              onChange={(e) => setOpsz(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>

          {/* Italic YAXS Axis */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-yaxs" className="font-semibold text-slate-700">
                Italic Vertical Axis (<code className="font-mono">YAXS</code> 400–1000)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {yaxs}
              </span>
            </div>
            <input
              id="slider-yaxs"
              type="range"
              min={400}
              max={1000}
              step={10}
              value={yaxs}
              onChange={(e) => setYaxs(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>

          {/* Line Height & Tracking */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-line-height" className="font-semibold text-slate-700">
                  Line Height
                </label>
                <span className="font-mono tabular-nums text-slate-900">{lineHeight}</span>
              </div>
              <input
                id="slider-line-height"
                type="range"
                min={0.9}
                max={2.0}
                step={0.05}
                value={lineHeight}
                onChange={(e) => setLineHeight(Number(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-tracking" className="font-semibold text-slate-700">
                  Tracking
                </label>
                <span className="font-mono tabular-nums text-slate-900">
                  {letterSpacingEm}em
                </span>
              </div>
              <input
                id="slider-tracking"
                type="range"
                min={-0.05}
                max={0.15}
                step={0.005}
                value={letterSpacingEm}
                onChange={(e) => setLetterSpacingEm(Number(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>
          </div>

          {/* Apple Display vs Text Optical Threshold Advisor */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
            <div className="text-xs font-semibold text-slate-900">
              Apple Optical Threshold Guidance ({fontSizePx} px → {opticalGuidance.recommendedFamily})
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {opticalGuidance.guidance}
            </p>
          </div>
        </div>

        {/* Right Interactive Specimen Canvas & Code Generator */}
        <div className="lg:col-span-8 space-y-6">
          {/* Interactive Live Editable Specimen */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-900">
                  {extractFileName(selectedFont.path)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedFont.family}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedFont.italic ? 'Italic' : 'Roman'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">wght {effectiveWeight}</span>
              </div>
              <span className="text-xs text-slate-500">
                Edit specimen text below
              </span>
            </div>

            <label htmlFor="specimen-textarea" className="sr-only">
              Editable typography specimen preview text
            </label>
            <textarea
              id="specimen-textarea"
              rows={3}
              value={specimenText}
              onChange={(e) => setSpecimenText(e.target.value)}
              style={{
                fontFamily: getPreviewFontFamily(selectedFont),
                fontSize: `${fontSizePx}px`,
                fontWeight: effectiveWeight,
                fontStyle: selectedFont.italic ? 'italic' : 'normal',
                lineHeight,
                letterSpacing: `${letterSpacingEm}em`,
                fontVariationSettings: `'wght' ${effectiveWeight}, 'opsz' ${opsz}, 'YAXS' ${yaxs}`,
              }}
              className="w-full bg-slate-50/60 border border-slate-200 rounded-lg p-5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-y"
            />

            {/* 9-Weight Waterfall Scale */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-600">
                9-Weight Canonical SF Pro Progression (100 Ultralight → 900 Black)
              </h3>
              <div className="divide-y divide-slate-100">
                {Object.entries(WEIGHTS_MAP).map(([styleName, cssW]) => (
                  <div
                    key={styleName}
                    className="py-2 flex items-baseline justify-between gap-4"
                  >
                    <div className="w-36 shrink-0 text-xs text-slate-500 font-mono tabular-nums">
                      {cssW} · {styleName}
                    </div>
                    <div
                      style={{
                        fontFamily: '"SF Pro Variable Preview", -apple-system, sans-serif',
                        fontWeight: cssW,
                        fontStyle: selectedFont.italic ? 'italic' : 'normal',
                        fontVariationSettings: `'wght' ${cssW}, 'opsz' ${opsz}`,
                      }}
                      className="text-base text-slate-900 truncate flex-1"
                    >
                      The quick brown fox jumps over the lazy dog — 0123456789
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Generated CSS & Manifest Record */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  CSS &amp; Manifest Integration Snippet
                </h3>
                <p className="text-xs text-slate-500">
                  SHA-256: <code className="font-mono">{selectedFont.sha256}</code>
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCss}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-900 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {copiedCss ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied CSS</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy CSS</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{cssSnippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
