import {
  Eye,
  EyeOff,
  Layers,
  Play,
  RotateCcw,
  Shuffle,
  Square,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { DeckCapacityInfo, VariationDefinition } from '../engine';

interface ControlBarProps {
  variation: VariationDefinition;
  playerCount: number;
  cardsPerPlayer: number;
  deckInfo: DeckCapacityInfo;
  allRevealed: boolean;
  soundEnabled: boolean;
  isDemoMode: boolean;
  onPlayerCountChange: (count: number) => void;
  onCardsPerPlayerChange: (cards: number) => void;
  onDealNewHand: () => void;
  onToggleRevealAll: () => void;
  onToggleDemoMode: () => void;
  onToggleSound: () => void;
}

export function ControlBar({
  variation,
  playerCount,
  cardsPerPlayer,
  deckInfo,
  allRevealed,
  soundEnabled,
  isDemoMode,
  onPlayerCountChange,
  onCardsPerPlayerChange,
  onDealNewHand,
  onToggleRevealAll,
  onToggleDemoMode,
  onToggleSound,
}: ControlBarProps) {
  const isCustomCardCount = cardsPerPlayer !== variation.defaultCardsPerPlayer;

  return (
    <section
      aria-label="Table Controls"
      className="rounded-2xl border border-amber-400/20 bg-gradient-to-b from-[#0d221b]/95 to-[#091813]/95 backdrop-blur-md px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.42)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
        {/* SLIDERS ROW: Compact 2-column grid on mobile & tablet, flexible row on desktop */}
        <div className="grid grid-cols-2 gap-2 flex-1 min-w-0">
          {/* SLIDER 1: Players (2-8) */}
          <div className="flex flex-col gap-1 bg-black/25 rounded-xl px-2.5 py-1.5 border border-emerald-400/10 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <label
                htmlFor="players-slider"
                className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-emerald-100/80 truncate"
              >
                <Users className="w-3 h-3 text-amber-300 shrink-0" />
                <span className="truncate">Players</span>
              </label>
              <span className="rounded-full bg-amber-400/15 border border-amber-300/35 px-2 py-0.5 text-[11px] leading-none font-bold text-amber-200 tabular-nums shrink-0">
                {playerCount}
              </span>
            </div>

            <input
              id="players-slider"
              type="range"
              min={2}
              max={8}
              step={1}
              value={playerCount}
              onChange={(e) => onPlayerCountChange(Number(e.target.value))}
              className="gold-slider"
            />
          </div>

          {/* SLIDER 2: Cards (2-7) */}
          <div className="flex flex-col gap-1 bg-black/25 rounded-xl px-2.5 py-1.5 border border-emerald-400/10 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <label
                htmlFor="cards-slider"
                className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-emerald-100/80 truncate"
              >
                <Layers className="w-3 h-3 text-amber-300 shrink-0" />
                <span className="truncate">Cards</span>
              </label>

              <div className="flex items-center gap-1 shrink-0">
                <span className="rounded-full bg-amber-400/15 border border-amber-300/35 px-2 py-0.5 text-[11px] leading-none font-bold text-amber-200 tabular-nums">
                  {cardsPerPlayer}
                </span>
                {isCustomCardCount && (
                  <button
                    type="button"
                    onClick={() => onCardsPerPlayerChange(variation.defaultCardsPerPlayer)}
                    title={`Reset to default ${variation.defaultCardsPerPlayer} cards`}
                    className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 px-1.5 py-0.5 text-[9.5px] leading-none font-semibold text-emerald-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>{variation.defaultCardsPerPlayer}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="cards-slider"
                type="range"
                min={2}
                max={7}
                step={1}
                value={cardsPerPlayer}
                onChange={(e) => onCardsPerPlayerChange(Number(e.target.value))}
                className="gold-slider flex-1"
              />
              <span
                title={
                  deckInfo.usesDoubleDeck
                    ? 'Double deck (104 cards) active'
                    : 'Standard 52-card deck'
                }
                className={`inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[9.5px] leading-none font-semibold tabular-nums border ${
                  deckInfo.usesDoubleDeck
                    ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                    : 'bg-emerald-950/70 border-emerald-500/25 text-emerald-200/80'
                }`}
              >
                {deckInfo.usesDoubleDeck ? '2x' : `${deckInfo.neededCards}/52`}
              </span>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS: Clean, touch-friendly row */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onDealNewHand}
            className="flex-1 lg:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#fae09b] via-[#e5b85c] to-[#c28e2e] hover:from-[#fff0bf] hover:via-[#f0c66c] hover:to-[#d19a34] active:scale-[0.98] px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#1c1002] shadow-[0_5px_18px_rgba(229,184,92,0.32),inset_0_1px_0_rgba(255,255,255,0.65)] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            <Shuffle className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
            <span className="sm:hidden">Deal</span>
            <span className="hidden sm:inline">Deal Hand</span>
          </button>

          <button
            type="button"
            onClick={onToggleDemoMode}
            title={
              isDemoMode
                ? 'Exit live Demo'
                : 'Watch a step-by-step live Demo'
            }
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
              isDemoMode
                ? 'border-emerald-300/65 bg-emerald-500/25 text-emerald-100 shadow-[0_0_14px_rgba(16,185,129,0.28)]'
                : 'border-emerald-400/35 bg-emerald-500/12 hover:bg-emerald-500/22 hover:border-emerald-300/55 text-emerald-200'
            }`}
          >
            {isDemoMode ? (
              <>
                <Square className="w-3 h-3 fill-emerald-200 text-emerald-200" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-emerald-300 text-emerald-300" />
                <span>Demo</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleRevealAll}
            title={allRevealed ? 'Flip all cards face down' : 'Reveal every player’s cards'}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/25 bg-emerald-950/70 hover:bg-emerald-900/80 hover:border-amber-300/45 active:scale-[0.98] px-3 py-2.5 text-xs font-semibold text-amber-100 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
          >
            {allRevealed ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-amber-300" />
                <span>Hide</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-amber-300" />
                <span>Reveal</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
            className={`inline-flex items-center justify-center rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
              soundEnabled
                ? 'border-amber-400/30 bg-amber-400/12 text-amber-200 hover:bg-amber-400/20'
                : 'border-white/10 bg-black/30 text-slate-400 hover:text-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
