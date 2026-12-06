import {
  Eye,
  EyeOff,
  Layers,
  RotateCcw,
  Shuffle,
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
  onPlayerCountChange: (count: number) => void;
  onCardsPerPlayerChange: (cards: number) => void;
  onDealNewHand: () => void;
  onToggleRevealAll: () => void;
  onToggleSound: () => void;
}

export function ControlBar({
  variation,
  playerCount,
  cardsPerPlayer,
  deckInfo,
  allRevealed,
  soundEnabled,
  onPlayerCountChange,
  onCardsPerPlayerChange,
  onDealNewHand,
  onToggleRevealAll,
  onToggleSound,
}: ControlBarProps) {
  const isCustomCardCount = cardsPerPlayer !== variation.defaultCardsPerPlayer;

  return (
    <section
      aria-label="Table Controls"
      className="rounded-2xl border border-amber-400/20 bg-gradient-to-b from-[#0d221b]/95 to-[#091813]/95 backdrop-blur-md px-4 py-2.5 sm:px-5 sm:py-3 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
        {/* SLIDER 1: Number of Players (2-8) */}
        <div className="lg:col-span-4 flex flex-col gap-1.5 bg-black/25 rounded-xl px-3.5 py-2 border border-emerald-400/10">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="players-slider"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-100/80"
            >
              <Users className="w-3.5 h-3.5 text-amber-300" />
              <span>Players at Table</span>
            </label>
            <span className="inline-flex items-center rounded-full bg-amber-400/15 border border-amber-300/35 px-2.5 py-0.5 text-xs font-bold text-amber-200 tabular-nums">
              {playerCount} Players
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

          <div className="flex justify-between text-[10px] font-medium text-emerald-200/45 px-0.5 tabular-nums">
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <span
                key={n}
                className={n === playerCount ? 'text-amber-300 font-bold' : undefined}
              >
                {n}
              </span>
            ))}
          </div>
        </div>

        {/* SLIDER 2: Cards to Distribute (2-7) */}
        <div className="lg:col-span-4 flex flex-col gap-1.5 bg-black/25 rounded-xl px-3.5 py-2 border border-emerald-400/10">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label
              htmlFor="cards-slider"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-100/80"
            >
              <Layers className="w-3.5 h-3.5 text-amber-300" />
              <span>Cards to Deal</span>
            </label>

            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center rounded-full bg-amber-400/15 border border-amber-300/35 px-2.5 py-0.5 text-xs font-bold text-amber-200 tabular-nums">
                {cardsPerPlayer} Cards
              </span>
              {isCustomCardCount ? (
                <button
                  type="button"
                  onClick={() => onCardsPerPlayerChange(variation.defaultCardsPerPlayer)}
                  title={`Reset to classic ${variation.defaultCardsPerPlayer} cards for ${variation.name}`}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  Classic: {variation.defaultCardsPerPlayer}
                </button>
              ) : (
                <span className="inline-flex items-center rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] font-medium text-emerald-200/65">
                  Classic: {variation.defaultCardsPerPlayer}
                </span>
              )}
            </div>
          </div>

          <input
            id="cards-slider"
            type="range"
            min={2}
            max={7}
            step={1}
            value={cardsPerPlayer}
            onChange={(e) => onCardsPerPlayerChange(Number(e.target.value))}
            className="gold-slider"
          />

          <div className="flex items-center justify-between gap-2">
            <div className="flex justify-between flex-1 text-[10px] font-medium text-emerald-200/45 px-0.5 tabular-nums">
              {[2, 3, 4, 5, 6, 7].map((n) => (
                <span
                  key={n}
                  className={n === cardsPerPlayer ? 'text-amber-300 font-bold' : undefined}
                >
                  {n}
                </span>
              ))}
            </div>

            {/* Deck Usage Badge */}
            <span
              title={
                deckInfo.usesDoubleDeck
                  ? 'Automatically using a 2-deck shoe (104 cards) so every seat gets enough cards!'
                  : 'Standard 52-card casino deck'
              }
              className={`shrink-0 inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums border ${
                deckInfo.usesDoubleDeck
                  ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                  : 'bg-emerald-950/70 border-emerald-500/25 text-emerald-200/80'
              }`}
            >
              {deckInfo.usesDoubleDeck
                ? `Double Deck · ${deckInfo.neededCards} / ${deckInfo.deckSize}`
                : `${deckInfo.neededCards} / ${deckInfo.deckSize} cards`}
            </span>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="lg:col-span-4 flex flex-wrap sm:flex-nowrap items-center justify-stretch lg:justify-end gap-2">
          <button
            type="button"
            onClick={onDealNewHand}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#fae09b] via-[#e5b85c] to-[#c28e2e] hover:from-[#fff0bf] hover:via-[#f0c66c] hover:to-[#d19a34] active:scale-[0.98] px-4 py-3 text-sm font-extrabold text-[#1c1002] shadow-[0_6px_22px_rgba(229,184,92,0.35),inset_0_1px_0_rgba(255,255,255,0.65)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-4 h-4 stroke-[2.5]" />
            <span>Deal New Hand</span>
          </button>

          <button
            type="button"
            onClick={onToggleRevealAll}
            title={allRevealed ? 'Flip all cards face down' : 'Reveal every player’s cards'}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/25 bg-emerald-950/70 hover:bg-emerald-900/80 hover:border-amber-300/45 px-3.5 py-3 text-xs font-semibold text-amber-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            {allRevealed ? (
              <>
                <EyeOff className="w-4 h-4 text-amber-300" />
                <span>Hide All</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-amber-300" />
                <span>Reveal All</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
            className={`inline-flex items-center justify-center rounded-xl border px-3 py-3 text-xs font-semibold transition-colors cursor-pointer ${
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
