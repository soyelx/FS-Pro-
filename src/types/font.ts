export type FontFamilyName =
  | 'SF Pro Display'
  | 'SF Pro Text'
  | 'SF Pro Rounded'
  | 'SF Pro';

export type FontFormat = 'opentype-cff' | 'truetype-variable';

export interface FontManifestEntry {
  path: string;
  family: FontFamilyName;
  style: string;
  italic: boolean;
  variable: boolean;
  format: FontFormat;
  bytes: number;
  sha256: string;
  cssWeight?: number;
}

export interface FontManifest {
  schemaVersion: number;
  license: string;
  fonts: FontManifestEntry[];
}

export interface FontFilterState {
  search: string;
  family: 'ALL' | FontFamilyName;
  italicFilter: 'ALL' | 'ROMAN' | 'ITALIC';
  formatFilter: 'ALL' | FontFormat;
}

export interface ValidationCheckResult {
  path: string;
  fileName: string;
  family: FontFamilyName;
  folderValid: boolean;
  namePatternValid: boolean;
  sha256Valid: boolean;
  sizeValid: boolean;
  formatValid: boolean;
  passed: boolean;
  issues: string[];
}

export interface CollectionAuditSummary {
  totalExpected: number;
  totalDiscovered: number;
  passedCount: number;
  failedCount: number;
  totalBytes: number;
  familyCounts: Record<FontFamilyName, number>;
  results: ValidationCheckResult[];
}
