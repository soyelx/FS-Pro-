import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MANIFEST_DATA,
  auditManifestCollection,
  buildExpectedFileSet,
  filterFonts,
  formatBytes,
  generateCssSnippet,
  recommendOpticalFamily,
  validateFontEntry,
} from './fontCatalog';

test('manifest contains all 47 official SF Pro font files', () => {
  assert.equal(MANIFEST_DATA.schemaVersion, 1);
  assert.equal(MANIFEST_DATA.fonts.length, 47);
  assert.equal(buildExpectedFileSet().size, 47);
});

test('auditManifestCollection passes 47/47 fonts with zero failures', () => {
  const summary = auditManifestCollection();
  assert.equal(summary.totalExpected, 47);
  assert.equal(summary.totalDiscovered, 47);
  assert.equal(summary.passedCount, 47);
  assert.equal(summary.failedCount, 0);
  assert.equal(summary.familyCounts['SF Pro Display'], 18);
  assert.equal(summary.familyCounts['SF Pro Text'], 18);
  assert.equal(summary.familyCounts['SF Pro Rounded'], 9);
  assert.equal(summary.familyCounts['SF Pro'], 2);
});

test('filterFonts filters by family, style, format, and search query', () => {
  const roundedOnly = filterFonts(MANIFEST_DATA.fonts, {
    search: '',
    family: 'SF Pro Rounded',
    italicFilter: 'ALL',
    formatFilter: 'ALL',
  });
  assert.equal(roundedOnly.length, 9);

  const variableItalics = filterFonts(MANIFEST_DATA.fonts, {
    search: '',
    family: 'ALL',
    italicFilter: 'ITALIC',
    formatFilter: 'truetype-variable',
  });
  assert.equal(variableItalics.length, 1);
  assert.equal(variableItalics[0].path, 'fonts/variable/SF-Pro-Italic.ttf');

  const semiboldSearch = filterFonts(MANIFEST_DATA.fonts, {
    search: 'semibold',
    family: 'SF Pro Display',
    italicFilter: 'ROMAN',
    formatFilter: 'ALL',
  });
  assert.equal(semiboldSearch.length, 1);
  assert.equal(semiboldSearch[0].cssWeight, 600);
});

test('recommendOpticalFamily follows Apple 20pt threshold rule', () => {
  const bodyRec = recommendOpticalFamily(15);
  assert.equal(bodyRec.recommendedFamily, 'SF Pro Text');
  assert.equal(bodyRec.opszValue, 17);

  const displayRec = recommendOpticalFamily(24);
  assert.equal(displayRec.recommendedFamily, 'SF Pro Display');
  assert.equal(displayRec.opszValue, 24);
});

test('validateFontEntry detects corrupted path or invalid checksum', () => {
  const badEntry = {
    ...MANIFEST_DATA.fonts[0],
    path: 'fonts/text/SF-Pro-Display-Black.otf',
    sha256: 'invalid-hash',
  };
  const res = validateFontEntry(badEntry);
  assert.equal(res.passed, false);
  assert.equal(res.folderValid, false);
  assert.equal(res.sha256Valid, false);
  assert.ok(res.issues.length >= 2);
});

test('generateCssSnippet and formatBytes produce clean output', () => {
  assert.equal(formatBytes(2230172), '2.13 MB');
  const variableFont = MANIFEST_DATA.fonts.find((f) => f.variable && f.italic)!;
  const snippet = generateCssSnippet({
    font: variableFont,
    weight: 650,
    opsz: 24,
    yaxs: 500,
    fontSizePx: 32,
    lineHeight: 1.2,
    letterSpacingEm: -0.01,
  });
  assert.ok(snippet.includes("'wght' 650, 'opsz' 24, 'YAXS' 500"));
});
