import React from 'react';

export type ActiveTab = 'catalog' | 'specimen' | 'audit' | 'docs';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onExportManifest: () => void;
  exportConfirmed: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onExportManifest,
  exportConfirmed,
}) => {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'catalog', label: 'Catalog' },
    { id: 'specimen', label: 'Specimen Lab' },
    { id: 'audit', label: 'Integrity Audit' },
    { id: 'docs', label: 'Documentation' },
  ];

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-6 py-4 bg-white/95 backdrop-blur border-b border-slate-200">
      {/* Zone 1: Single text element wordmark */}
      <a
        href="#catalog"
        onClick={(e) => {
          e.preventDefault();
          onSelectTab('catalog');
        }}
        className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
      >
        FS-Pro Studio
      </a>

      {/* Zone 2: 4 clean single-line text navigation links */}
      <nav
        aria-label="Primary Navigation"
        className="flex items-center gap-6 text-sm font-medium text-slate-600 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive
                  ? 'text-slate-900 border-slate-900 font-semibold'
                  : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onExportManifest}
          className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {exportConfirmed ? 'Manifest Downloaded' : 'Export Manifest'}
        </button>
      </div>
    </header>
  );
};
