import { useEffect, useRef, useState } from 'react';
import { Crown, Info, X } from 'lucide-react';
import type { HandRankGuideItem, PokerHandRankGuideItem } from '../engine';
import { PlayingCard } from './PlayingCard';

export type RankingGameMode = 'flash' | 'poker';

interface HandRankingsModalProps {
  open: boolean;
  flashItems: HandRankGuideItem[];
  pokerItems: PokerHandRankGuideItem[];
  onClose: () => void;
}

const MODE_OPTIONS: {
  id: RankingGameMode;
  label: string;
  meta: string;
}[] = [
  { id: 'flash', label: 'Flash', meta: '3-Card · 6 Ranks' },
  { id: 'poker', label: 'Poker', meta: '5-Card · 10 Ranks' },
];

export function HandRankingsModal({
  open,
  flashItems,
  pokerItems,
  onClose,
}: HandRankingsModalProps) {
  const [mode, setMode] = useState<RankingGameMode>('flash');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleModeChange = (nextMode: RankingGameMode) => {
    setMode(nextMode);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  if (!open) return null;

  const activeItems = mode === 'flash' ? flashItems : pokerItems;
  const totalRanks = activeItems.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hand-rankings-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-5"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-2xl sm:rounded-3xl border border-amber-300/35 bg-gradient-to-b from-[#0f271f] to-[#071510] shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Sticky Header + Radio Switcher */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-amber-400/15 bg-black/25 space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-amber-300/25 to-amber-500/10 border border-amber-300/45 flex items-center justify-center text-amber-300 shrink-0">
                <Crown className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </div>
              <div className="min-w-0">
                <h2
                  id="hand-rankings-title"
                  className="font-display text-sm sm:text-lg font-bold text-amber-100 truncate"
                >
                  Hand Rankings
                </h2>
                <p className="text-[11px] text-emerald-200/70">
                  #1 Strongest to #{totalRanks} Weakest
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Hand Rankings"
              className="rounded-xl p-2 text-emerald-200/75 hover:text-amber-200 hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Radio Button Switcher: Flash vs Poker */}
          <fieldset className="border-0 p-0 m-0">
            <legend className="sr-only">Choose card game ranking chart</legend>
            <div
              role="radiogroup"
              aria-label="Game type"
              className="grid grid-cols-2 gap-2"
            >
              {MODE_OPTIONS.map((option) => {
                const checked = mode === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 sm:px-3.5 sm:py-2.5 transition-all cursor-pointer select-none focus-within:ring-2 focus-within:ring-amber-300/60 ${
                      checked
                        ? 'border-amber-300/65 bg-gradient-to-r from-amber-400/18 to-emerald-900/40 shadow-[0_0_16px_rgba(245,208,122,0.14)]'
                        : 'border-emerald-400/18 bg-black/25 hover:border-amber-300/35 hover:bg-white/[0.04]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="hand-ranking-mode"
                      value={option.id}
                      checked={checked}
                      onChange={() => handleModeChange(option.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'border-amber-300 bg-amber-300/15'
                          : 'border-emerald-200/45 bg-transparent'
                      }`}
                    >
                      {checked && (
                        <span className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.9)]" />
                      )}
                    </span>
                    <div className="min-w-0 flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                      <span
                        className={`text-xs sm:text-sm font-bold leading-tight ${
                          checked ? 'text-amber-100' : 'text-slate-200/80'
                        }`}
                      >
                        {option.label}
                      </span>
                      <span
                        className={`text-[10px] sm:text-[11px] font-medium truncate ${
                          checked ? 'text-amber-200/80' : 'text-emerald-200/55'
                        }`}
                      >
                        {option.meta}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Scrollable Body */}
        <div
          ref={scrollRef}
          className="overflow-y-auto lounge-scroll px-3.5 py-3 sm:px-5 sm:py-4 space-y-2"
        >
          {activeItems.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center gap-2 text-xs text-emerald-200/75">
              <Crown className="w-5 h-5 text-amber-300/60" />
              <span>No rankings available</span>
            </div>
          ) : (
            activeItems.map((item) => {
              const isTop = item.rankOrder === 1;
              const isFiveCard = item.exampleCards.length >= 5;

              return (
                <div
                  key={`${mode}-${item.category}`}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 rounded-xl border px-3 py-2.5 sm:px-3.5 sm:py-2.5 transition-colors ${
                    isTop
                      ? 'bg-gradient-to-r from-amber-500/15 via-emerald-950/70 to-emerald-950/60 border-amber-300/45'
                      : 'bg-black/25 border-emerald-400/15'
                  }`}
                >
                  <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
                    <span
                      className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-black shrink-0 mt-0.5 tabular-nums ${
                        isTop
                          ? 'bg-gradient-to-b from-[#fae09b] to-[#c79130] text-[#1c1002] shadow-md'
                          : 'bg-amber-400/15 border border-amber-300/35 text-amber-200'
                      }`}
                    >
                      {item.rankOrder}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-x-2 gap-y-0.5 flex-wrap">
                        <h3 className="text-xs sm:text-sm font-extrabold text-amber-100">
                          {item.name}
                        </h3>
                        {item.alternateNames && (
                          <span className="text-[11px] font-medium text-emerald-200/65">
                            {item.alternateNames}
                          </span>
                        )}
                        <span className="text-[10px] font-semibold text-amber-300/80 tabular-nums sm:ml-auto">
                          {item.probabilityHint}
                        </span>
                      </div>

                      <p className="mt-1 text-[11.5px] sm:text-xs text-slate-200/85 leading-snug">
                        {item.simpleRule}
                      </p>
                    </div>
                  </div>

                  {/* PlayingCard Visual Example */}
                  <div
                    className={`flex items-center justify-center sm:justify-end shrink-0 ${
                      isFiveCard ? 'gap-0 sm:gap-1' : 'gap-1.5'
                    }`}
                  >
                    {item.exampleCards.map((spec, idx) => (
                      <div
                        key={idx}
                        className={isFiveCard && idx > 0 ? '-ml-1.5 sm:ml-0' : ''}
                      >
                        <PlayingCard
                          card={spec}
                          faceUp
                          size="xs"
                          isExampleWild={Boolean(spec.isWild)}
                          exampleWildLabel={spec.becomesLabel}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}

          {/* Contextual Key Note */}
          <div className="rounded-xl bg-emerald-950/60 border border-amber-400/20 px-3.5 py-2.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            {mode === 'flash' ? (
              <div className="text-[11.5px] text-emerald-100/85 leading-snug space-y-1">
                <p>
                  <strong className="text-amber-200">Ace Rule:</strong>{' '}
                  <strong className="text-white">A-K-Q</strong> is the #1 run and{' '}
                  <strong className="text-white">A-2-3</strong> is #2 (beating K-Q-J). K-A-2 does
                  not wrap.
                </p>
                <p>
                  <strong className="text-amber-200">Twists:</strong> In <em>Muflis</em>, lowest
                  hand wins. In <em>Color War</em>, Color beats Sequence.
                </p>
              </div>
            ) : (
              <div className="text-[11.5px] text-emerald-100/85 leading-snug space-y-1">
                <p>
                  <strong className="text-amber-200">Poker vs. Flash:</strong> Poker uses your best{' '}
                  <strong className="text-white">5 cards</strong>, and{' '}
                  <strong className="text-white">Flush beats Straight</strong> (the reverse of
                  3-card Flash).
                </p>
                <p>
                  <strong className="text-amber-200">Ace-Low Wheel:</strong>{' '}
                  <strong className="text-white">A-2-3-4-5</strong> is the lowest straight, while{' '}
                  <strong className="text-white">10-J-Q-K-A</strong> is the highest.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
