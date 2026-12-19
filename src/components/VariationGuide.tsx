import { BookOpen, Lightbulb, Play, Sparkles, Trophy, X } from 'lucide-react';
import type { DifficultyLevel, VariationDefinition } from '../engine';
import { PlayingCard } from './PlayingCard';

interface VariationGuideProps {
  variation: VariationDefinition;
  compact?: boolean;
  onClose?: () => void;
  onStartDemo?: () => void;
}

const DIFFICULTY_BADGE: Record<DifficultyLevel, string> = {
  Beginner: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
  Medium: 'bg-amber-500/15 text-amber-200 border-amber-400/40',
  Complex: 'bg-rose-500/15 text-rose-200 border-rose-400/40',
  'Super Complex': 'bg-fuchsia-500/20 text-fuchsia-100 border-fuchsia-400/50',
};

const CATEGORY_LABEL: Record<VariationDefinition['category'], string> = {
  classic: 'Classic',
  wildcards: 'Wildcards',
  twist: 'Rule Twist',
  'multi-card': 'Multi-Card',
  community: 'Community',
};

export function VariationGuide({
  variation,
  compact = false,
  onClose,
  onStartDemo,
}: VariationGuideProps) {
  return (
    <section
      aria-label={`How to Play ${variation.name}`}
      className={
        compact
          ? 'flex flex-col h-full bg-[#081612]/98 border-l border-amber-400/15'
          : 'rounded-2xl border border-amber-400/20 bg-gradient-to-b from-[#0d221b]/95 to-[#081712]/95 backdrop-blur-md p-4 sm:p-5 shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
      }
    >
      {/* Header */}
      <div
        className={`flex items-start justify-between gap-2.5 ${
          compact ? 'px-4 py-3 border-b border-amber-400/12 shrink-0' : 'pb-4 border-b border-amber-400/12'
        }`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400/20 to-emerald-900/50 border border-amber-300/40 flex items-center justify-center text-lg shrink-0">
            {variation.icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-display text-sm sm:text-base font-bold text-amber-100 tracking-wide leading-tight">
                {variation.name}
              </h2>
            </div>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] leading-none font-bold ${
                  DIFFICULTY_BADGE[variation.difficulty]
                }`}
              >
                {variation.difficulty}
              </span>
              <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] leading-none font-medium text-emerald-200/85">
                {CATEGORY_LABEL[variation.category]}
              </span>
            </div>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules panel"
            title="Hide rules panel"
            className="rounded-lg p-1.5 text-emerald-200/70 hover:text-amber-200 hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Body */}
      <div
        className={
          compact
            ? 'flex-1 overflow-y-auto lounge-scroll px-4 py-3 space-y-3'
            : 'pt-4 space-y-4'
        }
      >
        {/* Overview Tagline */}
        <div className="rounded-xl bg-black/25 border border-emerald-400/12 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300/90">
              <BookOpen className="w-3 h-3" />
              <span>Overview</span>
            </div>
            {onStartDemo && (
              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 active:scale-[0.98] border border-emerald-400/45 px-2 py-0.5 text-[10px] font-extrabold text-emerald-100 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
              >
                <Play className="w-2.5 h-2.5 fill-emerald-200" />
                <span>Play Demo</span>
              </button>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-[13px] text-emerald-50/92 leading-relaxed">
            {variation.tagline}
          </p>
        </div>

        {/* Visual Example Hand (Moved up so users immediately SEE how the game works!) */}
        <div className="rounded-xl bg-gradient-to-b from-[#0b3324]/80 to-[#061c14]/90 border border-amber-400/25 p-3.5 shadow-inner">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300">
              <Sparkles className="w-3 h-3" />
              <span>Example</span>
            </span>
            <span className="rounded-full bg-amber-400/20 border border-amber-300/45 px-2 py-0.5 text-[10px] font-bold text-amber-200 truncate max-w-[180px]">
              {variation.example.resultLabel}
            </span>
          </div>

          <h4 className="text-xs font-bold text-slate-100 mb-2.5">{variation.example.title}</h4>

          <div
            className={`flex items-center justify-center flex-wrap px-2 rounded-lg bg-black/25 border border-emerald-400/15 ${
              variation.example.cards.some((c) => c.isWild)
                ? 'gap-x-3.5 gap-y-4 pt-5 pb-2.5'
                : 'gap-2 py-2.5'
            }`}
          >
            {variation.example.cards.map((spec, idx) => (
              <div key={idx} className="relative z-10">
                <PlayingCard
                  card={spec}
                  faceUp
                  size={variation.example.cards.length >= 4 ? 'xs' : 'sm'}
                  isExampleWild={Boolean(spec.isWild)}
                  exampleWildLabel={spec.becomesLabel}
                />
              </div>
            ))}
          </div>

          <p className="mt-2.5 text-[11.5px] text-emerald-50/88 leading-relaxed">
            {variation.example.explanation}
          </p>
        </div>

        {/* Quick Rules */}
        <div>
          <h3 className="text-[10.5px] font-extrabold uppercase tracking-[0.15em] text-emerald-200/75 mb-2">
            How to Play
          </h3>
          <ol className="space-y-2">
            {variation.howToPlay.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl bg-black/25 border border-emerald-400/12 px-3 py-2"
              >
                <span className="w-5 h-5 rounded-full bg-gradient-to-b from-[#fae09b] to-[#c79130] text-[#1c1002] font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  {idx + 1}
                </span>
                <span className="text-xs text-slate-100/90 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Who Wins */}
        <div className="rounded-xl bg-gradient-to-br from-amber-500/12 to-amber-900/10 border border-amber-400/30 p-3">
          <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-amber-300 mb-1">
            <Trophy className="w-3.5 h-3.5" />
            <span>Who Wins?</span>
          </div>
          <p className="text-xs text-amber-50/90 leading-relaxed">{variation.winningRule}</p>
        </div>

        {/* Pro Tip */}
        <div className="rounded-xl bg-gradient-to-br from-emerald-500/12 to-emerald-950/30 border border-emerald-400/25 p-3">
          <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Pro Tip</span>
          </div>
          <p className="text-xs text-emerald-50/85 leading-relaxed">{variation.funTip}</p>
        </div>
      </div>
    </section>
  );
}
