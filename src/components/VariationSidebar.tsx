import { useMemo, useState } from 'react';
import { Search, Sparkles, X } from 'lucide-react';
import type { DifficultyLevel, VariationCategory, VariationDefinition } from '../engine';

interface VariationSidebarProps {
  variations: VariationDefinition[];
  activeVariationId: string;
  onSelectVariation: (variationId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const CATEGORY_TABS: { id: 'all' | VariationCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'classic', label: 'Classic' },
  { id: 'wildcards', label: 'Wildcards' },
  { id: 'twist', label: 'Twist' },
  { id: 'multi-card', label: 'Multi-Card' },
  { id: 'community', label: 'Community' },
];

const DIFFICULTY_STYLES: Record<DifficultyLevel, string> = {
  Beginner: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
  'Easy Twist': 'bg-sky-500/15 text-sky-200 border-sky-400/30',
  'Wild Fun': 'bg-amber-500/15 text-amber-200 border-amber-400/35',
  Strategic: 'bg-violet-500/15 text-violet-200 border-violet-400/35',
};

export function VariationSidebar({
  variations,
  activeVariationId,
  onSelectVariation,
  mobileOpen,
  onCloseMobile,
}: VariationSidebarProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | VariationCategory>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return variations.filter((v) => {
      if (category !== 'all' && v.category !== category) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.subtitle.toLowerCase().includes(q) ||
        v.tagline.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
      );
    });
  }, [variations, search, category]);

  const handleSelect = (id: string) => {
    onSelectVariation(id);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#091813]/98 border-r border-amber-400/15">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-amber-400/12">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h2 className="font-display text-sm font-bold tracking-wider uppercase text-amber-200">
              {variations.length} Flash Variations
            </h2>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close variation menu"
            className="xl:hidden rounded-lg p-1.5 text-emerald-200/70 hover:text-amber-200 hover:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Search Box */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-emerald-200/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search AK47, Muflis, Joker..."
            aria-label="Search variations"
            className="w-full rounded-xl bg-black/35 border border-emerald-400/20 focus:border-amber-300/60 focus:outline-none pl-8 pr-8 py-2 text-xs text-slate-100 placeholder:text-emerald-200/40 transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-200/50 hover:text-amber-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            const count =
              tab.id === 'all'
                ? variations.length
                : variations.filter((v) => v.category === tab.id).length;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'bg-amber-400/20 border-amber-300/60 text-amber-200 shadow-[0_0_10px_rgba(245,208,122,0.18)]'
                    : 'bg-white/[0.03] border-white/10 text-emerald-100/65 hover:text-emerald-100 hover:border-emerald-300/30'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[9.5px] opacity-70 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Variation List */}
      <div className="flex-1 overflow-y-auto lounge-scroll p-2.5 space-y-1.5">
        {filtered.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs text-emerald-200/65">
              No variations match &ldquo;{search}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('all');
              }}
              className="mt-2 text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filtered.map((variation) => {
            const isActive = variation.id === activeVariationId;
            return (
              <button
                key={variation.id}
                type="button"
                onClick={() => handleSelect(variation.id)}
                className={`w-full text-left rounded-xl px-3 py-2.5 transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-400/18 via-emerald-900/55 to-emerald-950/60 border-amber-300/60 shadow-[0_4px_18px_rgba(229,184,92,0.16)]'
                    : 'bg-white/[0.02] border-transparent hover:bg-emerald-900/30 hover:border-emerald-400/20'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0 border ${
                      isActive
                        ? 'bg-amber-400/20 border-amber-300/50'
                        : 'bg-black/30 border-white/10'
                    }`}
                    aria-hidden="true"
                  >
                    {variation.icon}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-xs font-bold truncate ${
                          isActive ? 'text-amber-200' : 'text-slate-100'
                        }`}
                      >
                        {variation.name}
                      </span>
                      <span className="shrink-0 rounded bg-black/35 border border-white/10 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200/75 tabular-nums">
                        {variation.defaultCardsPerPlayer}c
                      </span>
                    </div>

                    <p className="text-[11px] text-emerald-100/60 truncate mt-0.5">
                      {variation.subtitle}
                    </p>

                    <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`rounded-full border px-1.5 py-0.2 text-[9.5px] font-semibold ${
                          DIFFICULTY_STYLES[variation.difficulty]
                        }`}
                      >
                        {variation.difficulty}
                      </span>
                      {variation.communityCardCount > 0 && (
                        <span className="rounded-full bg-teal-500/15 border border-teal-400/25 px-1.5 py-0.2 text-[9.5px] font-semibold text-teal-200">
                          +{variation.communityCardCount} Shared
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Left Sidebar (xl+) */}
      <aside
        aria-label="Game Variations Explorer"
        className="hidden xl:block w-[310px] shrink-0 sticky top-[65px] h-[calc(100vh-65px)]"
      >
        {sidebarBody}
      </aside>

      {/* Tablet / Mobile Slide-Over Drawer (< xl) */}
      {mobileOpen && (
        <div className="xl:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Game Variations Explorer"
            className="relative z-10 w-[310px] max-w-[86vw] h-full shadow-2xl"
          >
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
