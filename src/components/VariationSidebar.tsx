import { useMemo, useState } from 'react';
import { Dices, Search, Sparkles, X } from 'lucide-react';
import type { DifficultyLevel, VariationCategory, VariationDefinition } from '../engine';

interface VariationSidebarProps {
  variations: VariationDefinition[];
  activeVariationId: string;
  onSelectVariation: (variationId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const DIFFICULTY_TABS: {
  id: 'all' | DifficultyLevel;
  label: string;
  activeClass: string;
  dotClass?: string;
  fullWidth?: boolean;
}[] = [
  {
    id: 'all',
    label: 'All',
    activeClass:
      'bg-amber-400/20 border-amber-300/60 text-amber-200 shadow-[0_0_10px_rgba(245,208,122,0.16)]',
  },
  {
    id: 'Beginner',
    label: 'Beginner',
    activeClass:
      'bg-emerald-500/22 border-emerald-400/65 text-emerald-100 shadow-[0_0_10px_rgba(16,185,129,0.2)]',
    dotClass: 'bg-emerald-400',
  },
  {
    id: 'Medium',
    label: 'Medium',
    activeClass:
      'bg-amber-500/22 border-amber-400/65 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.2)]',
    dotClass: 'bg-amber-400',
  },
  {
    id: 'Complex',
    label: 'Complex',
    activeClass:
      'bg-rose-500/22 border-rose-400/65 text-rose-100 shadow-[0_0_10px_rgba(244,63,94,0.22)]',
    dotClass: 'bg-rose-400',
  },
  {
    id: 'Super Complex',
    label: 'Super Complex · Seasoned',
    activeClass:
      'bg-fuchsia-500/25 border-fuchsia-400/70 text-fuchsia-100 shadow-[0_0_12px_rgba(217,70,239,0.28)]',
    dotClass: 'bg-fuchsia-400',
    fullWidth: true,
  },
];

const STYLE_CHIPS: { id: VariationCategory; label: string }[] = [
  { id: 'wildcards', label: 'Wilds' },
  { id: 'twist', label: 'Twists' },
  { id: 'multi-card', label: 'Multi' },
  { id: 'community', label: 'Board' },
  { id: 'classic', label: 'Classic' },
];

const DIFFICULTY_ORDER: DifficultyLevel[] = ['Beginner', 'Medium', 'Complex', 'Super Complex'];

const DIFFICULTY_SECTION_META: Record<
  DifficultyLevel,
  { title: string; dotClass: string; headerBorder: string }
> = {
  Beginner: {
    title: 'Beginner',
    dotClass: 'bg-emerald-400',
    headerBorder: 'border-emerald-400/20',
  },
  Medium: {
    title: 'Medium',
    dotClass: 'bg-amber-400',
    headerBorder: 'border-amber-400/20',
  },
  Complex: {
    title: 'Complex',
    dotClass: 'bg-rose-400',
    headerBorder: 'border-rose-400/20',
  },
  'Super Complex': {
    title: 'Super Complex · Seasoned',
    dotClass: 'bg-fuchsia-400',
    headerBorder: 'border-fuchsia-400/25',
  },
};

const BOARD_LAYOUT_BADGE: Record<NonNullable<VariationDefinition['boardLayout']>, string> = {
  row: 'Board',
  cross: '+ Cross',
  'x-cross': 'X-Cross',
  'dual-row': '2 Tracks',
  pyramid: 'Pyramid',
  'grid-3x3': '3×3 Grid',
};

const CATEGORY_LABELS: Record<VariationCategory, string> = {
  classic: 'Classic',
  wildcards: 'Wild',
  twist: 'Twist',
  'multi-card': 'Multi',
  community: 'Board',
};

export function VariationSidebar({
  variations,
  activeVariationId,
  onSelectVariation,
  mobileOpen,
  onCloseMobile,
}: VariationSidebarProps) {
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | DifficultyLevel>('all');
  const [styleFilter, setStyleFilter] = useState<'all' | VariationCategory>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return variations.filter((v) => {
      if (difficultyFilter !== 'all' && v.difficulty !== difficultyFilter) return false;
      if (styleFilter !== 'all' && v.category !== styleFilter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.subtitle.toLowerCase().includes(q) ||
        v.tagline.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.difficulty.toLowerCase().includes(q)
      );
    });
  }, [variations, search, difficultyFilter, styleFilter]);

  const groupedSections = useMemo(() => {
    const levelsToShow = difficultyFilter === 'all' ? DIFFICULTY_ORDER : [difficultyFilter];
    return levelsToShow
      .map((level) => ({
        level,
        items: filtered.filter((v) => v.difficulty === level),
      }))
      .filter((section) => section.items.length > 0);
  }, [filtered, difficultyFilter]);

  const handleSelect = (id: string) => {
    onSelectVariation(id);
    onCloseMobile();
  };

  const handleRandomGame = () => {
    const pool = filtered.length > 1 ? filtered : variations;
    const candidates = pool.filter((v) => v.id !== activeVariationId);
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    handleSelect(pick.id);
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#081612]/98 border-r border-amber-400/15">
      {/* Header */}
      <div className="px-3.5 pt-3.5 pb-2.5 border-b border-amber-400/12">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <h2 className="font-display text-xs font-bold tracking-wider uppercase text-amber-200 truncate">
              {variations.length} Games
            </h2>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleRandomGame}
              title="Pick a random game from the current filter"
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/25 bg-amber-400/10 hover:bg-amber-400/20 active:scale-[0.98] px-2 py-1 text-[10px] font-bold text-amber-200 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <Dices className="w-3 h-3" />
              <span>Random</span>
            </button>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close games menu"
              className="lg:hidden rounded-lg p-1.5 text-emerald-200/75 hover:text-amber-200 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Search Box */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-emerald-200/60 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Hukam, Omaha, 21..."
            aria-label="Search variations"
            className="w-full rounded-xl bg-black/35 border border-emerald-400/20 focus:border-amber-300/65 focus:ring-2 focus:ring-amber-300/25 focus:outline-none pl-8 pr-7 py-1.5 text-xs text-slate-100 placeholder:text-emerald-200/50 transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-emerald-200/60 hover:text-amber-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Primary Difficulty Filter Pills: All / Beginners / Medium / Complex */}
        <div
          className="grid grid-cols-2 gap-1.5 mt-2.5"
          role="tablist"
          aria-label="Filter games by difficulty"
        >
          {DIFFICULTY_TABS.map((tab) => {
            const active = difficultyFilter === tab.id;
            const count =
              tab.id === 'all'
                ? variations.length
                : variations.filter((v) => v.difficulty === tab.id).length;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDifficultyFilter(tab.id)}
                className={`inline-flex items-center justify-between gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
                  tab.fullWidth ? 'col-span-2' : ''
                } ${
                  active
                    ? tab.activeClass
                    : tab.fullWidth
                      ? 'bg-fuchsia-500/[0.06] border-fuchsia-400/25 text-fuchsia-100/85 hover:text-fuchsia-100 hover:border-fuchsia-400/50'
                      : 'bg-white/[0.03] border-white/10 text-emerald-100/75 hover:text-emerald-100 hover:border-emerald-300/30'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  {tab.dotClass && (
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tab.dotClass}`} />
                  )}
                  <span className="truncate">{tab.label}</span>
                </span>
                <span className="text-[10px] opacity-80 tabular-nums shrink-0">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Compact Style Toggle Chips (single balanced row) */}
        <div className="flex items-center justify-between gap-1 mt-2">
          {STYLE_CHIPS.map((chip) => {
            const active = styleFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStyleFilter(active ? 'all' : chip.id)}
                className={`flex-auto rounded-md px-1.5 py-1 text-[10px] leading-none font-semibold text-center whitespace-nowrap transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
                  active
                    ? 'bg-emerald-500/22 border-emerald-400/55 text-emerald-100'
                    : 'bg-transparent border-white/10 text-emerald-200/70 hover:text-emerald-100 hover:border-white/25'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Grouped Variation List */}
      <div className="flex-1 overflow-y-auto lounge-scroll p-2 space-y-3.5">
        {groupedSections.length === 0 ? (
          <div className="px-4 py-10 text-center flex flex-col items-center">
            <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-emerald-400/20 flex items-center justify-center text-emerald-200/60 mb-2.5">
              <Search className="w-4 h-4" />
            </div>
            <p className="text-xs font-medium text-emerald-100/80">
              No matching games
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDifficultyFilter('all');
                setStyleFilter('all');
              }}
              className="mt-2.5 rounded-lg border border-amber-400/35 bg-amber-400/12 hover:bg-amber-400/22 px-3 py-1 text-[11px] font-bold text-amber-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              Reset filters
            </button>
          </div>
        ) : (
          groupedSections.map(({ level, items }) => {
            const meta = DIFFICULTY_SECTION_META[level];
            return (
              <div key={level} className="space-y-1">
                {/* Sticky Section Header */}
                <div
                  className={`sticky top-0 z-10 flex items-center justify-between gap-2 px-2 py-1 bg-[#081612]/95 backdrop-blur-xs border-b ${meta.headerBorder}`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`} />
                    <span className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-slate-100">
                      {meta.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-200/65 tabular-nums shrink-0">
                    {items.length}
                  </span>
                </div>

                {/* Games in this tier */}
                <div className="space-y-1">
                  {items.map((variation) => {
                    const isActive = variation.id === activeVariationId;
                    const maxSwaps =
                      variation.maxSwaps ?? (variation.supportsCardSwap ? 1 : 0);

                    return (
                      <button
                        key={variation.id}
                        type="button"
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => handleSelect(variation.id)}
                        className={`w-full text-left rounded-xl px-2.5 py-2 transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
                          isActive
                            ? 'bg-gradient-to-r from-amber-400/18 via-emerald-900/55 to-emerald-950/60 border-amber-300/60 shadow-[0_4px_16px_rgba(229,184,92,0.16)]'
                            : 'bg-white/[0.02] border-transparent hover:bg-emerald-900/30 hover:border-emerald-400/20'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm shrink-0 border ${
                              isActive
                                ? 'bg-amber-400/20 border-amber-300/50'
                                : 'bg-black/30 border-white/10'
                            }`}
                            aria-hidden="true"
                          >
                            {variation.icon}
                          </span>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`text-[11.5px] font-bold truncate ${
                                  isActive ? 'text-amber-200' : 'text-slate-100'
                                }`}
                              >
                                {variation.name}
                              </span>
                              <span className="shrink-0 rounded bg-black/35 border border-white/10 px-1.5 py-0.5 text-[9px] leading-none font-bold text-emerald-200/80 tabular-nums">
                                {variation.defaultCardsPerPlayer}c
                              </span>
                            </div>

                            <p className="text-[10.5px] text-emerald-100/70 truncate mt-0.5">
                              {variation.subtitle}
                            </p>

                            <div className="mt-1 flex items-center gap-1 flex-wrap">
                              {!(variation.category === 'community' && variation.communityCardCount > 0) && (
                                <span className="rounded-full bg-white/[0.05] border border-white/10 px-1.5 text-[9px] font-medium text-emerald-100/70 leading-4">
                                  {CATEGORY_LABELS[variation.category]}
                                </span>
                              )}
                              {variation.communityCardCount > 0 && (
                                <span
                                  className={`rounded-full px-1.5 text-[9px] font-semibold leading-4 border ${
                                    variation.boardLayout && variation.boardLayout !== 'row'
                                      ? 'bg-fuchsia-500/18 border-fuchsia-400/35 text-fuchsia-200'
                                      : 'bg-teal-500/15 border-teal-400/25 text-teal-200'
                                  }`}
                                >
                                  +{variation.communityCardCount}{' '}
                                  {variation.boardLayout && variation.boardLayout !== 'row'
                                    ? BOARD_LAYOUT_BADGE[variation.boardLayout]
                                    : 'Board'}
                                </span>
                              )}
                              {maxSwaps > 0 && (
                                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-1.5 text-[9px] font-semibold text-emerald-200 leading-4">
                                  {maxSwaps === 1 ? 'Swap' : `${maxSwaps} Swaps`}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Left Sidebar (lg+) */}
      <aside
        aria-label="Game Variations Explorer"
        className="hidden lg:block w-[252px] 2xl:w-[276px] shrink-0 sticky top-[56px] h-[calc(100dvh-56px)]"
      >
        {sidebarBody}
      </aside>

      {/* Tablet / Mobile Slide-Over Drawer (< lg) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Game Variations Explorer"
            className="relative z-10 w-[292px] max-w-[85vw] h-full shadow-2xl"
          >
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
