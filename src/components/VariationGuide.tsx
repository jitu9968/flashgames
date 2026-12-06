import { BookOpen, Lightbulb, Sparkles, Trophy } from 'lucide-react';
import type { DifficultyLevel, VariationDefinition } from '../engine';
import { PlayingCard } from './PlayingCard';

interface VariationGuideProps {
  variation: VariationDefinition;
}

const DIFFICULTY_BADGE: Record<DifficultyLevel, string> = {
  Beginner: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
  'Easy Twist': 'bg-sky-500/15 text-sky-200 border-sky-400/35',
  'Wild Fun': 'bg-amber-500/15 text-amber-200 border-amber-400/40',
  Strategic: 'bg-violet-500/15 text-violet-200 border-violet-400/40',
};

const CATEGORY_LABEL: Record<VariationDefinition['category'], string> = {
  classic: 'Classic',
  wildcards: 'Wildcards',
  twist: 'Rule Twist',
  'multi-card': 'Multi-Card',
  community: 'Community Cards',
};

export function VariationGuide({ variation }: VariationGuideProps) {
  return (
    <section
      aria-label={`How to Play ${variation.name}`}
      className="rounded-2xl border border-amber-400/20 bg-gradient-to-b from-[#0d221b]/95 to-[#081712]/95 backdrop-blur-md p-5 sm:p-6 shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
    >
      {/* Top Header: Icon, Name, Difficulty, Plain-English Summary */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-amber-400/12">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400/20 to-emerald-900/50 border border-amber-300/40 flex items-center justify-center text-2xl shrink-0 shadow-[0_4px_18px_rgba(229,184,92,0.18)]">
            {variation.icon}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100 tracking-wide">
                {variation.name}
              </h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  DIFFICULTY_BADGE[variation.difficulty]
                }`}
              >
                {variation.difficulty}
              </span>
              <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200/80">
                {CATEGORY_LABEL[variation.category]}
              </span>
            </div>

            <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-amber-300/90">
              <BookOpen className="w-3.5 h-3.5" />
              <span>In Plain English</span>
            </div>
            <p className="mt-0.5 text-sm sm:text-[15px] text-emerald-50/90 leading-relaxed max-w-2xl">
              {variation.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content: Rules Steps + Visual Example Hand */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5">
        {/* Left: 3 Short How-to-Play Steps + Who Wins + Pro Tip */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* 3-Step Quick Rules */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.15em] text-emerald-200/75 mb-2.5">
              How It Works in 3 Easy Steps
            </h3>
            <ol className="space-y-2.5">
              {variation.howToPlay.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl bg-black/25 border border-emerald-400/12 px-3.5 py-2.5"
                >
                  <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#fae09b] to-[#c79130] text-[#1c1002] font-black text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    {idx + 1}
                  </span>
                  <span className="text-sm text-slate-100/90 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Who Wins & Pro Tip Callouts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-gradient-to-br from-amber-500/12 to-amber-900/10 border border-amber-400/30 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-1">
                <Trophy className="w-3.5 h-3.5" />
                <span>Who Wins?</span>
              </div>
              <p className="text-xs sm:text-[13px] text-amber-50/90 leading-relaxed">
                {variation.winningRule}
              </p>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-emerald-500/12 to-emerald-950/30 border border-emerald-400/25 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Pro Tip</span>
              </div>
              <p className="text-xs sm:text-[13px] text-emerald-50/85 leading-relaxed">
                {variation.funTip}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Visual Example Hand Card */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-gradient-to-b from-[#0b3324]/80 to-[#061c14]/90 border border-amber-400/25 p-4 sm:p-5 shadow-inner">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Visual Example</span>
              </span>
              <span className="rounded-full bg-amber-400/20 border border-amber-300/45 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                {variation.example.resultLabel}
              </span>
            </div>

            <h4 className="text-sm font-bold text-slate-100 mb-4">{variation.example.title}</h4>

            {/* Real Mini PlayingCard Visuals */}
            <div
              className={`flex items-center justify-center flex-wrap py-3 px-3 rounded-xl bg-black/25 border border-emerald-400/15 ${
                variation.example.cards.some((c) => c.isWild)
                  ? 'gap-x-4 gap-y-3 pt-4'
                  : 'gap-2'
              }`}
            >
              {variation.example.cards.map((spec, idx) => (
                <div key={idx} className={spec.isWild ? 'pt-2 relative z-10' : 'pt-2'}>
                  <PlayingCard
                    card={spec}
                    faceUp
                    size={variation.example.cards.length >= 5 ? 'xs' : 'sm'}
                    isExampleWild={Boolean(spec.isWild)}
                    exampleWildLabel={spec.becomesLabel}
                  />
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 text-xs sm:text-[13px] text-emerald-50/90 leading-relaxed bg-black/25 rounded-xl px-3.5 py-2.5 border border-white/5">
            {variation.example.explanation}
          </p>
        </div>
      </div>
    </section>
  );
}
