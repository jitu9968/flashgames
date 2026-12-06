import { useEffect } from 'react';
import { Crown, Info, Sparkles, X } from 'lucide-react';
import type { HandRankGuideItem } from '../engine';
import { PlayingCard } from './PlayingCard';

interface HandRankingsModalProps {
  open: boolean;
  items: HandRankGuideItem[];
  onClose: () => void;
}

export function HandRankingsModal({ open, items, onClose }: HandRankingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hand-rankings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl border border-amber-300/35 bg-gradient-to-b from-[#0f271f] to-[#071510] shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3 sm:px-6 border-b border-amber-400/15 bg-black/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300/25 to-amber-500/10 border border-amber-300/45 flex items-center justify-center text-amber-300">
              <Crown className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2
                id="hand-rankings-title"
                className="font-display text-base sm:text-lg font-bold text-amber-100"
              >
                Flash (Teen Patti) Hand Rankings
              </h2>
              <p className="text-[11px] text-emerald-200/75">
                Ranked from #1 Strongest to #6 Weakest — learn the entire hierarchy in 30 seconds!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Hand Rankings Guide"
            className="rounded-xl p-1.5 text-emerald-200/75 hover:text-amber-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto lounge-scroll px-4 py-3 sm:px-5 sm:py-3.5 space-y-2">
          {items.length === 0 ? (
            <div className="py-10 text-center text-sm text-emerald-200/70">
              Hand rankings are loading...
            </div>
          ) : (
            items.map((item) => {
              const isTop = item.rankOrder === 1;
              return (
                <div
                  key={item.category}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border px-3.5 py-2 transition-colors ${
                    isTop
                      ? 'bg-gradient-to-r from-amber-500/15 via-emerald-950/70 to-emerald-950/60 border-amber-300/45'
                      : 'bg-black/25 border-emerald-400/15'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                        isTop
                          ? 'bg-gradient-to-b from-[#fae09b] to-[#c79130] text-[#1c1002] shadow-md'
                          : 'bg-amber-400/15 border border-amber-300/35 text-amber-200'
                      }`}
                    >
                      #{item.rankOrder}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-extrabold text-amber-100">
                          {item.name}
                        </h3>
                        <span className="text-[11px] font-medium text-emerald-200/65">
                          ({item.alternateNames})
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-amber-300/85">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>{item.probabilityHint}</span>
                        </span>
                      </div>

                      <p className="mt-0.5 text-xs text-slate-200/90 leading-snug">
                        {item.simpleRule}
                      </p>
                    </div>
                  </div>

                  {/* Real PlayingCard Visual Example */}
                  <div className="flex items-center justify-center sm:justify-end shrink-0 gap-1.5 pl-10 sm:pl-0">
                    {item.exampleCards.map((spec, idx) => (
                      <PlayingCard
                        key={idx}
                        card={spec}
                        faceUp
                        size="xs"
                        isExampleWild={Boolean(spec.isWild)}
                        exampleWildLabel={spec.becomesLabel}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          )}

          {/* Helpful Flash-Specific Golden Note */}
          <div className="rounded-xl bg-emerald-950/60 border border-amber-400/20 px-3.5 py-2.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-[11.5px] text-emerald-100/85 leading-snug space-y-0.5">
              <p>
                <strong className="text-amber-200">Ace Rule in Flash:</strong> For Sequences &amp;
                Pure Sequences, <strong className="text-white">A-K-Q</strong> is the #1 highest run
                and <strong className="text-white">A-2-3</strong> is the #2 highest run (beating
                K-Q-J)! K-A-2 does not wrap around.
              </p>
              <p>
                <strong className="text-amber-200">Special Variation Twists:</strong> In{' '}
                <em>Muflis</em>, the ranking flips completely upside-down (lowest hand wins!). In{' '}
                <em>Color War</em>, a Color (Flush) is promoted above a Sequence.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
