import {
  ChevronLeft,
  ChevronRight,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import type { DemoSession, DemoStep } from '../engine';

export type DemoSpeed = 'slow' | 'normal' | 'fast';

interface DemoModeBarProps {
  session: DemoSession;
  stepIndex: number;
  isPlaying: boolean;
  speed: DemoSpeed;
  onPrev: () => void;
  onNext: () => void;
  onJumpTo: (index: number) => void;
  onTogglePlay: () => void;
  onCycleSpeed: () => void;
  onRestart: () => void;
  onNewDemo: () => void;
  onExit: () => void;
}

const SPEED_LABEL: Record<DemoSpeed, string> = {
  slow: 'Slow',
  normal: '1x',
  fast: 'Fast',
};

const KIND_ACCENT: Record<DemoStep['kind'], string> = {
  deal: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200',
  'open-joker': 'bg-amber-500/20 border-amber-300/50 text-amber-200',
  'dealer-wild': 'bg-amber-500/20 border-amber-300/50 text-amber-200',
  'community-board': 'bg-teal-500/20 border-teal-300/45 text-teal-200',
  'reveal-human': 'bg-sky-500/20 border-sky-300/45 text-sky-200',
  'swap-card': 'bg-violet-500/20 border-violet-300/45 text-violet-200',
  'reveal-opponent': 'bg-indigo-500/20 border-indigo-300/40 text-indigo-200',
  showdown: 'bg-amber-400/25 border-amber-300/70 text-amber-100',
};

export function DemoModeBar({
  session,
  stepIndex,
  isPlaying,
  speed,
  onPrev,
  onNext,
  onJumpTo,
  onTogglePlay,
  onCycleSpeed,
  onRestart,
  onNewDemo,
  onExit,
}: DemoModeBarProps) {
  const step = session.steps[stepIndex];
  if (!step) return null;

  const totalSteps = session.steps.length;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;

  return (
    <section
      aria-label="Interactive Rules Demo Mode"
      className="rounded-2xl border border-amber-300/45 bg-gradient-to-r from-[#132c22]/96 via-[#0d221a]/96 to-[#18271b]/96 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.45),0_0_24px_rgba(245,208,122,0.12)] overflow-hidden"
    >
      {/* Top Progress Segments */}
      <div className="flex items-center gap-1 px-3 pt-2.5 sm:px-4">
        {session.steps.map((s, idx) => {
          const isCurrent = idx === stepIndex;
          const isDone = idx < stepIndex;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onJumpTo(idx)}
              title={`Step ${s.stepNumber}: ${s.title}`}
              aria-label={`Jump to step ${s.stepNumber}: ${s.badge}`}
              className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 ${
                isCurrent
                  ? 'bg-gradient-to-r from-[#fae09b] to-[#d49e3d] shadow-[0_0_8px_rgba(245,208,122,0.75)]'
                  : isDone
                    ? 'bg-emerald-400/65 hover:bg-emerald-300/80'
                    : 'bg-white/12 hover:bg-white/25'
              }`}
            />
          );
        })}
      </div>

      {/* Main Content + Controls */}
      <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Narration Block */}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/50 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-amber-200">
              <Sparkles className="w-2.5 h-2.5" />
              <span>
                Step {step.stepNumber}/{totalSteps}
              </span>
            </span>

            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${KIND_ACCENT[step.kind]}`}
            >
              {step.badge}
            </span>

            <h3 className="text-xs sm:text-sm font-extrabold text-amber-100 truncate">
              {step.title}
            </h3>
          </div>

          <p className="text-xs sm:text-[13px] text-emerald-50/92 leading-snug">
            {step.narration}
          </p>

          <p className="text-[11px] text-amber-200/75 leading-snug">
            <span className="font-bold uppercase tracking-wider text-amber-300/90 mr-1.5">
              Rule:
            </span>
            {step.ruleHint}
          </p>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={isFirst}
            title="Previous step"
            aria-label="Previous demo step"
            className="inline-flex items-center justify-center rounded-xl border border-amber-400/25 bg-black/30 hover:bg-amber-400/15 active:scale-[0.97] disabled:opacity-35 disabled:pointer-events-none px-2 py-2 text-xs font-bold text-amber-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#fae09b] to-[#d49e3d] hover:from-[#fff0bf] hover:to-[#e5b85c] active:scale-[0.98] px-3 py-2 text-xs font-extrabold text-[#1c1002] shadow-md transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#fae09b] to-[#d49e3d] hover:from-[#fff0bf] hover:to-[#e5b85c] active:scale-[0.98] px-3 py-2 text-xs font-extrabold text-[#1c1002] shadow-md transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            disabled={isLast}
            title="Next step"
            aria-label="Next demo step"
            className="inline-flex items-center justify-center rounded-xl border border-amber-400/25 bg-black/30 hover:bg-amber-400/15 active:scale-[0.97] disabled:opacity-35 disabled:pointer-events-none px-2 py-2 text-xs font-bold text-amber-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onCycleSpeed}
            title="Change auto-play speed"
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/25 bg-emerald-950/70 hover:bg-emerald-900/80 active:scale-[0.98] px-2.5 py-2 text-[11px] font-bold text-emerald-100 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          >
            <Gauge className="w-3.5 h-3.5 text-emerald-300" />
            <span>{SPEED_LABEL[speed]}</span>
          </button>

          <button
            type="button"
            onClick={onNewDemo}
            title="Deal a fresh hand for this walkthrough"
            className="inline-flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-400/12 hover:bg-amber-400/22 active:scale-[0.98] px-2.5 py-2 text-[11px] font-bold text-amber-200 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>New Hand</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            title="Exit Demo Mode"
            aria-label="Exit Demo Mode"
            className="inline-flex items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/12 hover:bg-rose-500/22 active:scale-[0.98] px-2.5 py-2 text-[11px] font-bold text-rose-200 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/70"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </div>
    </section>
  );
}
