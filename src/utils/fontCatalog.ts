import rawManifest from '../../fonts/manifest.json';
import type {
  CollectionAuditSummary,
  FontFamilyName,
  FontFilterState,
  FontManifest,
  FontManifestEntry,
  ValidationCheckResult,
} from '../types/font';

export const MANIFEST_DATA: FontManifest = rawManifest as FontManifest;

export const WEIGHTS_MAP: Record<string, number> = {
  Ultralight: 100,
  Thin: 200,
  Light: 300,
  Regular: 400,
  Medium: 500,
  Semibold: 600,
  Bold: 700,
  Heavy: 800,
  Black: 900,
};

export const FAMILIES_BY_FOLDER: Record<string, FontFamilyName> = {
  display: 'SF Pro Display',
  text: 'SF Pro Text',
  rounded: 'SF Pro Rounded',
  variable: 'SF Pro',
};

const STATIC_RE =
  /^SF-Pro-(?<family>Display|Text|Rounded)-(?<style>Ultralight|Thin|Light|Regular|Medium|Semibold|Bold|Heavy|Black)(?<italic>Italic)?\.otf$/;
const VARIABLE_RE = /^SF-Pro(?<italic>-Italic)?\.ttf$/;
const SHA256_RE = /^[a-f0-9]{64}$/;

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(2)} MB`;
  }
  const kb = bytes / 1024;
  return `${kb.toFixed(1)} KB`;
}

export function extractFileName(fontPath: string): string {
  const parts = fontPath.split('/');
  return parts[parts.length - 1] || fontPath;
}

export function extractFolderName(fontPath: string): string {
  const parts = fontPath.split('/');
  return parts.length >= 2 ? parts[parts.length - 2] : '';
}

/**
 * Mirrors tools/catalog.py `parse_font_path` and `expected_files`
 */
export function buildExpectedFileSet(): Set<string> {
  const expected = new Set<string>([
    'variable/SF-Pro.ttf',
    'variable/SF-Pro-Italic.ttf',
  ]);
  const weights = Object.keys(WEIGHTS_MAP);
  for (const folder of ['display', 'text', 'rounded'] as const) {
    const familyCap = folder.charAt(0).toUpperCase() + folder.slice(1);
    for (const style of weights) {
      expected.add(`${folder}/SF-Pro-${familyCap}-${style}.otf`);
      if (folder === 'display' || folder === 'text') {
        expected.add(`${folder}/SF-Pro-${familyCap}-${style}Italic.otf`);
      }
    }
  }
  return expected;
}

export function validateFontEntry(entry: FontManifestEntry): ValidationCheckResult {
  const fileName = extractFileName(entry.path);
  const folder = extractFolderName(entry.path);
  const issues: string[] = [];

  const expectedFamily = FAMILIES_BY_FOLDER[folder];
  const folderValid = Boolean(expectedFamily && expectedFamily === entry.family);
  if (!folderValid) {
    issues.push(`Folder "${folder}" does not match family "${entry.family}"`);
  }

  let namePatternValid = false;
  if (folder === 'variable') {
    const match = VARIABLE_RE.exec(fileName);
    namePatternValid = Boolean(match && Boolean(match.groups?.italic) === entry.italic);
  } else {
    const match = STATIC_RE.exec(fileName);
    namePatternValid = Boolean(
      match &&
        match.groups?.family.toLowerCase() === folder &&
        match.groups?.style === entry.style &&
        Boolean(match.groups?.italic) === entry.italic
    );
  }
  if (!namePatternValid) {
    issues.push(`File name "${fileName}" does not follow naming convention`);
  }

  const sha256Valid = SHA256_RE.test(entry.sha256);
  if (!sha256Valid) {
    issues.push('Invalid SHA-256 digest format');
  }

  const sizeValid = typeof entry.bytes === 'number' && entry.bytes > 100_000;
  if (!sizeValid) {
    issues.push(`Unexpected binary size (${entry.bytes} bytes)`);
  }

  const expectedFormat = entry.variable ? 'truetype-variable' : 'opentype-cff';
  const formatValid = entry.format === expectedFormat;
  if (!formatValid) {
    issues.push(`Expected format "${expectedFormat}", found "${entry.format}"`);
  }

  if (!entry.variable) {
    const expectedWeight = WEIGHTS_MAP[entry.style];
    if (entry.cssWeight !== expectedWeight) {
      issues.push(`CSS weight ${entry.cssWeight} does not match style ${entry.style} (${expectedWeight})`);
    }
  }

  return {
    path: entry.path,
    fileName,
    family: entry.family,
    folderValid,
    namePatternValid,
    sha256Valid,
    sizeValid,
    formatValid,
    passed: issues.length === 0,
    issues,
  };
}

export function auditManifestCollection(
  entries: FontManifestEntry[] = MANIFEST_DATA.fonts
): CollectionAuditSummary {
  const expectedSet = buildExpectedFileSet();
  const results = entries.map(validateFontEntry);
  const passedCount = results.filter((r) => r.passed).length;
  const totalBytes = entries.reduce((sum, item) => sum + item.bytes, 0);

  const familyCounts: Record<FontFamilyName, number> = {
    'SF Pro Display': 0,
    'SF Pro Text': 0,
    'SF Pro Rounded': 0,
    'SF Pro': 0,
  };

  for (const entry of entries) {
    if (familyCounts[entry.family] !== undefined) {
      familyCounts[entry.family] += 1;
    }
  }

  return {
    totalExpected: expectedSet.size,
    totalDiscovered: entries.length,
    passedCount,
    failedCount: results.length - passedCount,
    totalBytes,
    familyCounts,
    results,
  };
}

export function filterFonts(
  entries: FontManifestEntry[],
  filters: FontFilterState
): FontManifestEntry[] {
  const query = filters.search.trim().toLowerCase();

  return entries.filter((font) => {
    if (filters.family !== 'ALL' && font.family !== filters.family) {
      return false;
    }
    if (filters.italicFilter === 'ROMAN' && font.italic) {
      return false;
    }
    if (filters.italicFilter === 'ITALIC' && !font.italic) {
      return false;
    }
    if (filters.formatFilter !== 'ALL' && font.format !== filters.formatFilter) {
      return false;
    }
    if (!query) {
      return true;
    }
    const weightStr = font.cssWeight ? String(font.cssWeight) : 'variable 1-1000';
    const haystack = `${font.path} ${font.family} ${font.style} ${weightStr} ${font.sha256}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function recommendOpticalFamily(pointSize: number): {
  recommendedFamily: 'SF Pro Text' | 'SF Pro Display';
  opszValue: number;
  guidance: string;
} {
  const clampedOpsz = Math.min(28, Math.max(17, Math.round(pointSize)));
  if (pointSize < 20) {
    return {
      recommendedFamily: 'SF Pro Text',
      opszValue: clampedOpsz,
      guidance: 'Below 20 pt: Use SF Pro Text (wider aperture and generous letter spacing for body legibility).',
    };
  }
  return {
    recommendedFamily: 'SF Pro Display',
    opszValue: clampedOpsz,
    guidance: '20 pt and above: Use SF Pro Display (tighter tracking and refined stroke contrast for headlines).',
  };
}

export function generateCssSnippet(options: {
  font: FontManifestEntry;
  weight: number;
  opsz: number;
  yaxs: number;
  fontSizePx: number;
  lineHeight: number;
  letterSpacingEm: number;
}): string {
  const { font, weight, opsz, yaxs, fontSizePx, lineHeight, letterSpacingEm } = options;

  if (font.variable) {
    const axes = font.italic
      ? `'wght' ${weight}, 'opsz' ${opsz}, 'YAXS' ${yaxs}`
      : `'wght' ${weight}, 'opsz' ${opsz}`;
    return `/* Variable Font Axis Configuration (${extractFileName(font.path)}) */
.sf-pro-specimen {
  font-family: "${font.family}", -apple-system, BlinkMacSystemFont, sans-serif;
  font-style: ${font.italic ? 'italic' : 'normal'};
  font-weight: ${weight};
  font-size: ${fontSizePx}px;
  line-height: ${lineHeight};
  letter-spacing: ${letterSpacingEm}em;
  font-variation-settings: ${axes};
}`;
  }

  return `/* Static OpenType CFF Configuration (${extractFileName(font.path)}) */
.sf-pro-specimen {
  font-family: "${font.family}", -apple-system, BlinkMacSystemFont, sans-serif;
  font-style: ${font.italic ? 'italic' : 'normal'};
  font-weight: ${font.cssWeight ?? 400};
  font-size: ${fontSizePx}px;
  line-height: ${lineHeight};
  letter-spacing: ${letterSpacingEm}em;
}`;
}
