import { useCallback, useMemo, useState } from 'react';
import { BookOpen, Crown, LayoutGrid, Sparkles } from 'lucide-react';
import {
  HAND_RANK_GUIDE,
  VARIATIONS,
  dealGame,
  getDeckCapacityInfo,
  getVariationById,
  setAllRevealed,
  setDealerWildRank,
  swapPlayerCard,
  togglePlayerReveal,
} from './engine';
import type { DealResult, Rank, VariationDefinition } from './engine';
import { CardTable } from './components/CardTable';
import { ControlBar } from './components/ControlBar';
import { HandRankingsModal } from './components/HandRankingsModal';
import { VariationGuide } from './components/VariationGuide';
import { VariationSidebar } from './components/VariationSidebar';
import { WinnerVerdictBar } from './components/WinnerVerdictBar';
import {
  playDealSound,
  playFlipSound,
  playSoftClick,
  playSwapSound,
  playWinChime,
} from './utils/sound';

function safeDeal(
  variationId: string,
  playerCount: number,
  cardsPerPlayer: number,
  dealerWildRank: Rank
): DealResult | null {
  if (VARIATIONS.length === 0) return null;
  try {
    return dealGame({
      variationId,
      playerCount,
      cardsPerPlayer,
      dealerWildRank,
    });
  } catch {
    return null;
  }
}

export default function App() {
  const initialVariation: VariationDefinition | undefined = VARIATIONS[0];

  const [variationId, setVariationId] = useState<string>(initialVariation?.id ?? 'classic');
  const [playerCount, setPlayerCount] = useState<number>(4);
  const [cardsPerPlayer, setCardsPerPlayer] = useState<number>(
    initialVariation?.defaultCardsPerPlayer ?? 3
  );
  const [dealerWildRank, setDealerWildRankState] = useState<Rank>(7);
  const [dealCounter, setDealCounter] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showHandRankings, setShowHandRankings] = useState<boolean>(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const [deal, setDeal] = useState<DealResult | null>(() =>
    safeDeal(
      initialVariation?.id ?? 'classic',
      4,
      initialVariation?.defaultCardsPerPlayer ?? 3,
      7
    )
  );

  const activeVariation: VariationDefinition | null = useMemo(() => {
    if (VARIATIONS.length === 0) return null;
    try {
      return getVariationById(variationId);
    } catch {
      return VARIATIONS[0] ?? null;
    }
  }, [variationId]);

  const deckInfo = useMemo(
    () => getDeckCapacityInfo(variationId, playerCount, cardsPerPlayer),
    [variationId, playerCount, cardsPerPlayer]
  );

  const allRevealed = useMemo(
    () => (deal ? deal.players.every((p) => p.revealed) : false),
    [deal]
  );

  const triggerDeal = useCallback(
    (nextVarId: string, nextPlayers: number, nextCards: number, nextWildRank: Rank) => {
      const nextDeal = safeDeal(nextVarId, nextPlayers, nextCards, nextWildRank);
      setDeal(nextDeal);
      setDealCounter((c) => c + 1);
      playDealSound(soundEnabled, Math.min(8, nextPlayers + 2));
    },
    [soundEnabled]
  );

  const handleSelectVariation = useCallback(
    (nextId: string) => {
      if (VARIATIONS.length === 0) return;
      const target = getVariationById(nextId);
      setVariationId(target.id);
      setCardsPerPlayer(target.defaultCardsPerPlayer);
      playSoftClick(soundEnabled);
      triggerDeal(target.id, playerCount, target.defaultCardsPerPlayer, dealerWildRank);
    },
    [dealerWildRank, playerCount, soundEnabled, triggerDeal]
  );

  const handlePlayerCountChange = useCallback(
    (nextCount: number) => {
      const clamped = Math.min(8, Math.max(2, nextCount));
      setPlayerCount(clamped);
      triggerDeal(variationId, clamped, cardsPerPlayer, dealerWildRank);
    },
    [cardsPerPlayer, dealerWildRank, triggerDeal, variationId]
  );

  const handleCardsPerPlayerChange = useCallback(
    (nextCards: number) => {
      const clamped = Math.min(7, Math.max(2, nextCards));
      setCardsPerPlayer(clamped);
      triggerDeal(variationId, playerCount, clamped, dealerWildRank);
    },
    [dealerWildRank, playerCount, triggerDeal, variationId]
  );

  const handleDealNewHand = useCallback(() => {
    triggerDeal(variationId, playerCount, cardsPerPlayer, dealerWildRank);
  }, [cardsPerPlayer, dealerWildRank, playerCount, triggerDeal, variationId]);

  const handleToggleRevealAll = useCallback(() => {
    if (!deal) return;
    const nextReveal = !allRevealed;
    setDeal(setAllRevealed(deal, nextReveal));
    if (nextReveal) {
      playWinChime(soundEnabled);
    } else {
      playFlipSound(soundEnabled);
    }
  }, [allRevealed, deal, soundEnabled]);

  const handleRevealAll = useCallback(() => {
    if (!deal) return;
    setDeal(setAllRevealed(deal, true));
    playWinChime(soundEnabled);
  }, [deal, soundEnabled]);

  const handleTogglePlayerReveal = useCallback(
    (playerId: string) => {
      if (!deal) return;
      const updated = togglePlayerReveal(deal, playerId);
      setDeal(updated);
      const justCompletedReveal =
        !allRevealed && updated.players.every((p) => p.revealed);
      if (justCompletedReveal) {
        playWinChime(soundEnabled);
      } else {
        playFlipSound(soundEnabled);
      }
    },
    [allRevealed, deal, soundEnabled]
  );

  const handleSwapCard = useCallback(
    (playerId: string, cardId: string) => {
      if (!deal) return;
      try {
        const updated = swapPlayerCard(deal, playerId, cardId);
        setDeal(updated);
        playSwapSound(soundEnabled);
      } catch {
        // Ignore if engine cannot swap
      }
    },
    [deal, soundEnabled]
  );

  const handleSelectDealerWildRank = useCallback(
    (rank: Rank) => {
      setDealerWildRankState(rank);
      playSoftClick(soundEnabled);
      if (!deal) return;
      try {
        const updated = setDealerWildRank(deal, rank);
        setDeal(updated);
      } catch {
        // Ignore if engine stub
      }
    },
    [deal, soundEnabled]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* LUXURY TOP LOUNGE HEADER */}
      <header className="sticky top-0 z-40 border-b border-amber-400/18 bg-[#071410]/92 backdrop-blur-md">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 h-[65px] flex items-center justify-between gap-3">
          {/* Left: Mobile Drawer Toggle + Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="xl:hidden inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-emerald-950/70 hover:bg-emerald-900/80 px-3 py-2 text-xs font-bold text-amber-200 transition-colors cursor-pointer shrink-0"
            >
              <LayoutGrid className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Variations</span>
              {VARIATIONS.length > 0 && (
                <span className="rounded-full bg-amber-400/20 px-1.5 py-0.2 text-[10px] tabular-nums">
                  {VARIATIONS.length}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#fae09b] via-[#e5b85c] to-[#9b6c1e] flex items-center justify-center shadow-[0_0_20px_rgba(229,184,92,0.3)] shrink-0">
                <Crown className="w-5 h-5 text-[#1c1002] fill-[#1c1002]/20" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-extrabold tracking-wide text-gold-gradient truncate">
                  Royal Flash Studio
                </h1>
                <p className="hidden sm:block text-[11px] text-emerald-200/65 leading-none mt-0.5 truncate">
                  Interactive Teen Patti &amp; Flash Card Lounge
                </p>
              </div>
            </div>
          </div>

          {/* Center: Active Variation Pill (Quick Context) */}
          {activeVariation && (
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="hidden md:inline-flex xl:pointer-events-none items-center gap-2 rounded-full bg-emerald-950/75 border border-amber-400/25 px-4 py-1.5 text-xs font-semibold text-amber-100 max-w-[440px] lg:max-w-[560px] xl:max-w-[660px]"
            >
              <span className="text-sm leading-none shrink-0" aria-hidden="true">
                {activeVariation.icon}
              </span>
              <span className="shrink-0 font-bold text-amber-100">{activeVariation.name}</span>
              <span className="text-amber-300/60 shrink-0">·</span>
              <span className="text-emerald-200/80 text-[11px] truncate">
                {activeVariation.subtitle}
              </span>
            </button>
          )}

          {/* Right: Hand Rankings Guide Modal Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowHandRankings(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-gradient-to-b from-amber-400/18 to-amber-500/8 hover:from-amber-400/28 hover:to-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 shadow-[0_2px_12px_rgba(229,184,92,0.14)] transition-all cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Hand Rankings Guide</span>
              <span className="sm:hidden">Rankings</span>
            </button>
          </div>
        </div>
      </header>

      {/* BODY LAYOUT: LEFT SIDEBAR + MAIN CASINO STAGE */}
      <div className="flex-1 flex max-w-[1680px] w-full mx-auto">
        <VariationSidebar
          variations={VARIATIONS}
          activeVariationId={activeVariation?.id ?? ''}
          onSelectVariation={handleSelectVariation}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 px-3.5 py-3 sm:px-6 sm:py-4 space-y-3.5">
          {!activeVariation || !deal ? (
            /* Graceful Guard State while Engine is Initializing / Stubbed */
            <div className="rounded-3xl border border-amber-400/25 bg-[#0a1d17]/90 p-10 text-center max-w-xl mx-auto my-12 shadow-2xl">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center text-amber-300 mb-4">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl font-bold text-amber-100">
                Preparing the Royal Felt Table
              </h2>
              <p className="mt-2 text-sm text-emerald-100/75 leading-relaxed">
                Shuffling the 24 Flash variations and dealing engine. Once the game engine finishes
                loading, your interactive table will appear right here.
              </p>
            </div>
          ) : (
            <>
              {/* 1. Prominent Interactive Sliders & Controls */}
              <ControlBar
                variation={activeVariation}
                playerCount={playerCount}
                cardsPerPlayer={cardsPerPlayer}
                deckInfo={deckInfo}
                allRevealed={allRevealed}
                soundEnabled={soundEnabled}
                onPlayerCountChange={handlePlayerCountChange}
                onCardsPerPlayerChange={handleCardsPerPlayerChange}
                onDealNewHand={handleDealNewHand}
                onToggleRevealAll={handleToggleRevealAll}
                onToggleSound={() => setSoundEnabled((prev) => !prev)}
              />

              {/* 2. Luxury Oval Felt Card Table (2-8 Seats) */}
              <CardTable
                deal={deal}
                dealCounter={dealCounter}
                allRevealed={allRevealed}
                onDealNewHand={handleDealNewHand}
                onTogglePlayerReveal={handleTogglePlayerReveal}
                onSwapCard={handleSwapCard}
                onSelectDealerWildRank={handleSelectDealerWildRank}
              />

              {/* 3. Plain-English Winner Verdict & All-Hands Comparison */}
              <WinnerVerdictBar
                deal={deal}
                allRevealed={allRevealed}
                onRevealAll={handleRevealAll}
              />

              {/* 4. Ultra-Easy Variation Guide & Visual Example Hand */}
              <VariationGuide variation={activeVariation} />
            </>
          )}
        </main>
      </div>

      {/* Hand Rankings Reference Modal */}
      <HandRankingsModal
        open={showHandRankings}
        items={HAND_RANK_GUIDE}
        onClose={() => setShowHandRankings(false)}
      />
    </div>
  );
}
