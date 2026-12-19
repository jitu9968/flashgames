import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Crown,
  Info,
  LayoutGrid,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  HAND_RANK_GUIDE,
  POKER_HAND_RANK_GUIDE,
  VARIATIONS,
  createDemoSession,
  dealGame,
  getDeckCapacityInfo,
  getVariationById,
  setAllRevealed,
  setDealerWildRank,
  swapPlayerCard,
  togglePlayerReveal,
} from './engine';
import type {
  DealResult,
  DemoSession,
  DemoSoundCue,
  DifficultyLevel,
  Rank,
  VariationDefinition,
} from './engine';
import { CardTable } from './components/CardTable';
import { ControlBar } from './components/ControlBar';
import { DemoModeBar } from './components/DemoModeBar';
import type { DemoSpeed } from './components/DemoModeBar';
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

const HEADER_DIFFICULTY_PILL: Record<DifficultyLevel, string> = {
  Beginner: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
  Medium: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
  Complex: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
  'Super Complex':
    'bg-fuchsia-500/25 text-fuchsia-100 border-fuchsia-400/55 shadow-[0_0_10px_rgba(217,70,239,0.28)]',
};

const DEMO_SPEED_MS: Record<DemoSpeed, number> = {
  slow: 4500,
  normal: 2800,
  fast: 1600,
};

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

  // Desktop right-side pinned rules panel (open by default on xl+ so zero scrolling!)
  const [desktopRulesOpen, setDesktopRulesOpen] = useState<boolean>(true);
  // Tablet slide-over rules drawer (md..xl)
  const [tabletRulesOpen, setTabletRulesOpen] = useState<boolean>(false);
  // Mobile segmented tab ('table' | 'rules') so users switch instantly without scrolling!
  const [mobileTab, setMobileTab] = useState<'table' | 'rules'>('table');

  // Interactive Rules-Driven Demo Mode state
  const [demoSession, setDemoSession] = useState<DemoSession | null>(null);
  const [demoStepIndex, setDemoStepIndex] = useState<number>(0);
  const [demoPlaying, setDemoPlaying] = useState<boolean>(false);
  const [demoSpeed, setDemoSpeed] = useState<DemoSpeed>('normal');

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

  const activeDemoStep = demoSession ? (demoSession.steps[demoStepIndex] ?? null) : null;
  const displayedDeal = activeDemoStep ? activeDemoStep.dealSnapshot : deal;
  const isDemoMode = Boolean(activeDemoStep);

  const allRevealed = useMemo(() => {
    if (activeDemoStep) {
      return activeDemoStep.kind === 'showdown';
    }
    return deal ? deal.players.every((p) => p.revealed) : false;
  }, [activeDemoStep, deal]);

  const playDemoCue = useCallback(
    (cue: DemoSoundCue, seats: number) => {
      switch (cue) {
        case 'deal':
          playDealSound(soundEnabled, Math.min(8, seats + 2));
          break;
        case 'flip':
          playFlipSound(soundEnabled);
          break;
        case 'swap':
          playSwapSound(soundEnabled);
          break;
        case 'win':
          playWinChime(soundEnabled);
          break;
        case 'click':
        default:
          playSoftClick(soundEnabled);
          break;
      }
    },
    [soundEnabled]
  );

  const startDemoFor = useCallback(
    (nextVarId: string, nextPlayers: number, nextCards: number, nextWildRank: Rank) => {
      const session = createDemoSession({
        variationId: nextVarId,
        playerCount: nextPlayers,
        cardsPerPlayer: nextCards,
        dealerWildRank: nextWildRank,
      });
      setDemoSession(session);
      setDemoStepIndex(0);
      setDemoPlaying(true);
      setDealCounter((c) => c + 1);
      setMobileTab('table');
      setTabletRulesOpen(false);
      playDemoCue('deal', nextPlayers);
    },
    [playDemoCue]
  );

  const handleExitDemo = useCallback(() => {
    if (demoSession) {
      const finalStep = demoSession.steps[demoSession.steps.length - 1];
      if (finalStep) {
        setDeal(finalStep.dealSnapshot);
      }
    }
    setDemoSession(null);
    setDemoStepIndex(0);
    setDemoPlaying(false);
    playSoftClick(soundEnabled);
  }, [demoSession, soundEnabled]);

  const handleToggleDemoMode = useCallback(() => {
    if (demoSession) {
      handleExitDemo();
    } else {
      startDemoFor(variationId, playerCount, cardsPerPlayer, dealerWildRank);
    }
  }, [cardsPerPlayer, dealerWildRank, demoSession, handleExitDemo, playerCount, startDemoFor, variationId]);

  const goToDemoStep = useCallback(
    (nextIdx: number, pauseAuto = false) => {
      if (!demoSession) return;
      const clamped = Math.max(0, Math.min(demoSession.steps.length - 1, nextIdx));
      setDemoStepIndex(clamped);
      if (pauseAuto || clamped === demoSession.steps.length - 1) {
        setDemoPlaying(false);
      }
      const step = demoSession.steps[clamped];
      if (step) {
        playDemoCue(step.soundCue, step.dealSnapshot.players.length);
      }
    },
    [demoSession, playDemoCue]
  );

  const handleDemoNext = useCallback(() => {
    goToDemoStep(demoStepIndex + 1, true);
  }, [demoStepIndex, goToDemoStep]);

  const handleDemoPrev = useCallback(() => {
    goToDemoStep(demoStepIndex - 1, true);
  }, [demoStepIndex, goToDemoStep]);

  const handleDemoRestart = useCallback(() => {
    if (!demoSession) return;
    setDemoStepIndex(0);
    setDemoPlaying(true);
    setDealCounter((c) => c + 1);
    playDemoCue('deal', playerCount);
  }, [demoSession, playDemoCue, playerCount]);

  const handleCycleDemoSpeed = useCallback(() => {
    setDemoSpeed((prev) => (prev === 'normal' ? 'fast' : prev === 'fast' ? 'slow' : 'normal'));
    playSoftClick(soundEnabled);
  }, [soundEnabled]);

  // Auto-advance timer when Demo Mode is playing
  useEffect(() => {
    if (!demoSession || !demoPlaying) return;
    if (demoStepIndex >= demoSession.steps.length - 1) return;

    const timer = window.setTimeout(() => {
      const nextIdx = demoStepIndex + 1;
      setDemoStepIndex(nextIdx);
      const nextStep = demoSession.steps[nextIdx];
      if (nextStep) {
        playDemoCue(nextStep.soundCue, nextStep.dealSnapshot.players.length);
      }
      if (nextIdx >= demoSession.steps.length - 1) {
        setDemoPlaying(false);
      }
    }, DEMO_SPEED_MS[demoSpeed]);

    return () => window.clearTimeout(timer);
  }, [demoPlaying, demoSession, demoSpeed, demoStepIndex, playDemoCue]);

  const triggerDeal = useCallback(
    (nextVarId: string, nextPlayers: number, nextCards: number, nextWildRank: Rank) => {
      if (demoSession) {
        startDemoFor(nextVarId, nextPlayers, nextCards, nextWildRank);
        return;
      }
      const nextDeal = safeDeal(nextVarId, nextPlayers, nextCards, nextWildRank);
      setDeal(nextDeal);
      setDealCounter((c) => c + 1);
      playDealSound(soundEnabled, Math.min(8, nextPlayers + 2));
    },
    [demoSession, soundEnabled, startDemoFor]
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
    if (demoSession) {
      goToDemoStep(demoSession.steps.length - 1, true);
      return;
    }
    if (!deal) return;
    const nextReveal = !allRevealed;
    setDeal(setAllRevealed(deal, nextReveal));
    if (nextReveal) {
      playWinChime(soundEnabled);
    } else {
      playFlipSound(soundEnabled);
    }
  }, [allRevealed, deal, demoSession, goToDemoStep, soundEnabled]);

  const handleRevealAll = useCallback(() => {
    if (demoSession) {
      goToDemoStep(demoSession.steps.length - 1, true);
      return;
    }
    if (!deal) return;
    setDeal(setAllRevealed(deal, true));
    playWinChime(soundEnabled);
  }, [deal, demoSession, goToDemoStep, soundEnabled]);

  const handleTogglePlayerReveal = useCallback(
    (playerId: string) => {
      if (demoSession) return;
      if (!deal) return;
      const updated = togglePlayerReveal(deal, playerId);
      setDeal(updated);
      const justCompletedReveal = !allRevealed && updated.players.every((p) => p.revealed);
      if (justCompletedReveal) {
        playWinChime(soundEnabled);
      } else {
        playFlipSound(soundEnabled);
      }
    },
    [allRevealed, deal, demoSession, soundEnabled]
  );

  const handleSwapCard = useCallback(
    (playerId: string, cardId: string) => {
      if (demoSession) return;
      if (!deal) return;
      try {
        const updated = swapPlayerCard(deal, playerId, cardId);
        setDeal(updated);
        playSwapSound(soundEnabled);
      } catch {
        // Ignore if engine cannot swap
      }
    },
    [deal, demoSession, soundEnabled]
  );

  const handleSelectDealerWildRank = useCallback(
    (rank: Rank) => {
      setDealerWildRankState(rank);
      playSoftClick(soundEnabled);
      if (demoSession) return;
      if (!deal) return;
      try {
        const updated = setDealerWildRank(deal, rank);
        setDeal(updated);
      } catch {
        // Ignore if engine stub
      }
    },
    [deal, demoSession, soundEnabled]
  );

  const handleOpenRules = useCallback(() => {
    if (window.innerWidth < 768) {
      setMobileTab('rules');
    } else if (window.innerWidth < 1280) {
      setTabletRulesOpen(true);
    } else {
      setDesktopRulesOpen(true);
    }
  }, []);

  return (
    <div className="min-h-dvh flex flex-col">
      {/* SLEEK COMPACT TOP HEADER (56px) */}
      <header className="sticky top-0 z-40 h-[56px] border-b border-amber-400/20 bg-[#071410]/95 backdrop-blur-md">
        <div className="max-w-[1800px] mx-auto px-3 sm:px-5 h-full flex items-center justify-between gap-2">
          {/* Left: Drawer Toggle (< lg) + Brand */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-emerald-950/75 hover:bg-emerald-900/80 active:scale-[0.98] px-2.5 py-1.5 text-xs font-bold text-amber-200 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <LayoutGrid className="w-4 h-4 text-amber-300" />
              <span>Games</span>
              <span className="hidden sm:inline rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] leading-none tabular-nums">
                {VARIATIONS.length}
              </span>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-[#fae09b] via-[#e5b85c] to-[#9b6c1e] flex items-center justify-center shadow-[0_0_16px_rgba(229,184,92,0.28)] shrink-0">
                <Crown className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#1c1002] fill-[#1c1002]/20" />
              </div>
              <div className="shrink-0">
                <h1 className="font-display text-xs sm:text-sm lg:text-base font-extrabold tracking-wide leading-snug flex items-center gap-1.5">
                  <span className="text-gold-gradient">Pattebaaz</span>
                  <span className="text-amber-400/50 font-normal" aria-hidden="true">
                    |
                  </span>
                  <span className="text-gold-gradient tracking-normal py-0.5" lang="hi">
                    पत्तेबाज़
                  </span>
                </h1>
                <p className="hidden sm:block text-[10px] text-emerald-200/70 leading-none mt-0.5">
                  Teen Patti &amp; Flash
                </p>
              </div>
            </div>
          </div>

          {/* Center: Active Variation Quick Pill */}
          {activeVariation && (
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="hidden md:inline-flex lg:pointer-events-none items-center gap-2 rounded-full bg-emerald-950/75 border border-amber-400/25 px-3 py-1 text-xs font-semibold text-amber-100 min-w-0 max-w-[360px] xl:max-w-[440px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <span className="text-sm leading-none shrink-0" aria-hidden="true">
                {activeVariation.icon}
              </span>
              <span className="font-bold text-amber-100 truncate">{activeVariation.name}</span>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[9.5px] leading-none font-bold ${
                  HEADER_DIFFICULTY_PILL[activeVariation.difficulty]
                }`}
              >
                {activeVariation.difficulty}
              </span>
            </button>
          )}

          {/* Right: Rules Panel Toggle + Hand Rankings Modal */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop (xl+) Rules Side Panel Toggle */}
            <button
              type="button"
              onClick={() => setDesktopRulesOpen((prev) => !prev)}
              aria-pressed={desktopRulesOpen}
              title={desktopRulesOpen ? 'Hide Rules panel' : 'Show Rules panel'}
              className={`hidden xl:inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
                desktopRulesOpen
                  ? 'border-emerald-400/45 bg-emerald-500/18 text-emerald-100'
                  : 'border-amber-400/25 bg-black/30 text-amber-200 hover:bg-amber-400/12'
              }`}
            >
              {desktopRulesOpen ? (
                <PanelRightClose className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <PanelRightOpen className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>Rules</span>
            </button>

            {/* Tablet (md..xl) Rules Slide-Over Trigger */}
            <button
              type="button"
              onClick={() => setTabletRulesOpen(true)}
              className="hidden md:inline-flex xl:hidden items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500/25 active:scale-[0.98] px-3 py-1.5 text-xs font-bold text-emerald-100 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
              <span>Rules</span>
            </button>

            {/* Hand Rankings Reference Button */}
            <button
              type="button"
              onClick={() => setShowHandRankings(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-gradient-to-b from-amber-400/18 to-amber-500/8 hover:from-amber-400/28 hover:to-amber-500/15 active:scale-[0.98] px-2.5 sm:px-3 py-1.5 text-xs font-bold text-amber-200 shadow-[0_2px_10px_rgba(229,184,92,0.12)] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Rankings</span>
              <span className="sm:hidden">Ranks</span>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE STICKY GAME BAR + VIEW SWITCHER (< md) — ZERO SCROLL FOR RULES! */}
      {activeVariation && (
        <div className="md:hidden sticky top-[56px] z-30 border-b border-amber-400/15 bg-[#091813]/96 backdrop-blur-md px-3 py-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
            >
              <span className="text-base leading-none shrink-0">{activeVariation.icon}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-amber-100 truncate">
                    {activeVariation.name}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-1.5 text-[9px] font-bold leading-4 ${
                      HEADER_DIFFICULTY_PILL[activeVariation.difficulty]
                    }`}
                  >
                    {activeVariation.difficulty}
                  </span>
                </div>
                <p className="text-[10.5px] text-emerald-200/65 truncate">
                  {activeVariation.subtitle}
                </p>
              </div>
            </button>

            {/* Instant Segmented Switcher: Table | Rules */}
            <div
              className="inline-flex rounded-xl bg-black/40 border border-amber-400/20 p-0.5 shrink-0"
              role="tablist"
              aria-label="Mobile view switcher"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'table'}
                onClick={() => {
                  setMobileTab('table');
                  window.scrollTo({ top: 0 });
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
                  mobileTab === 'table'
                    ? 'bg-gradient-to-b from-[#fae09b] to-[#d49e3d] text-[#1c1002] shadow-sm'
                    : 'text-emerald-200/75 hover:text-amber-100'
                }`}
              >
                Table
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'rules'}
                onClick={() => {
                  setMobileTab('rules');
                  window.scrollTo({ top: 0 });
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
                  mobileTab === 'rules'
                    ? 'bg-gradient-to-b from-[#fae09b] to-[#d49e3d] text-[#1c1002] shadow-sm'
                    : 'text-emerald-200/75 hover:text-amber-100'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span>Rules</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BODY LAYOUT: LEFT SIDEBAR + MAIN STAGE + RIGHT PINNED RULES PANEL (xl+) */}
      <div className="flex-1 flex max-w-[1800px] w-full mx-auto">
        <VariationSidebar
          variations={VARIATIONS}
          activeVariationId={activeVariation?.id ?? ''}
          onSelectVariation={handleSelectVariation}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 px-3 py-2.5 sm:px-4 sm:py-3 space-y-2.5">
          {!activeVariation || !displayedDeal ? (
            <div className="rounded-2xl border border-amber-400/25 bg-[#0a1d17]/90 p-8 text-center max-w-md mx-auto my-12 shadow-2xl">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center text-amber-300 mb-3 animate-pulse">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="font-display text-base font-bold text-amber-100">
                Shuffling Deck
              </h2>
              <p className="mt-1 text-xs text-emerald-200/75">
                Loading {VARIATIONS.length} variations…
              </p>
            </div>
          ) : (
            <>
              {/* MOBILE RULES TAB VIEW (< md when mobileTab === 'rules') */}
              <div className={mobileTab === 'rules' ? 'md:hidden' : 'hidden'}>
                <VariationGuide
                  variation={activeVariation}
                  onStartDemo={() =>
                    startDemoFor(variationId, playerCount, cardsPerPlayer, dealerWildRank)
                  }
                />
              </div>

              {/* MAIN TABLE VIEW (always visible on md+, or on mobile when mobileTab === 'table') */}
              <div className={mobileTab === 'rules' ? 'hidden md:block space-y-2.5' : 'space-y-2.5'}>
                {/* Compact 1-Line Tagline Strip (md+ only when rules sidebar is hidden; mobile already has sticky Table|Rules bar) */}
                <button
                  type="button"
                  onClick={handleOpenRules}
                  className={`hidden md:flex w-full text-left rounded-xl border border-emerald-400/15 bg-black/25 hover:bg-black/35 hover:border-amber-400/25 px-3 py-1.5 items-center justify-between gap-2 transition-colors cursor-pointer ${
                    desktopRulesOpen ? 'xl:hidden' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Info className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <p className="text-[11.5px] text-emerald-50/85 truncate">
                      {activeVariation.tagline}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-amber-200/85 whitespace-nowrap">
                    <span>Guide</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </button>

                {/* 1. Compact Sliders & Action Controls */}
                <ControlBar
                  variation={activeVariation}
                  playerCount={playerCount}
                  cardsPerPlayer={cardsPerPlayer}
                  deckInfo={deckInfo}
                  allRevealed={allRevealed}
                  soundEnabled={soundEnabled}
                  isDemoMode={isDemoMode}
                  onPlayerCountChange={handlePlayerCountChange}
                  onCardsPerPlayerChange={handleCardsPerPlayerChange}
                  onDealNewHand={handleDealNewHand}
                  onToggleRevealAll={handleToggleRevealAll}
                  onToggleDemoMode={handleToggleDemoMode}
                  onToggleSound={() => setSoundEnabled((prev) => !prev)}
                />

                {/* 1B. Interactive Rules-Driven Demo Walkthrough Banner */}
                {demoSession && activeDemoStep && (
                  <DemoModeBar
                    session={demoSession}
                    stepIndex={demoStepIndex}
                    isPlaying={demoPlaying}
                    speed={demoSpeed}
                    onPrev={handleDemoPrev}
                    onNext={handleDemoNext}
                    onJumpTo={(idx) => goToDemoStep(idx, true)}
                    onTogglePlay={() => setDemoPlaying((prev) => !prev)}
                    onCycleSpeed={handleCycleDemoSpeed}
                    onRestart={handleDemoRestart}
                    onNewDemo={() =>
                      startDemoFor(variationId, playerCount, cardsPerPlayer, dealerWildRank)
                    }
                    onExit={handleExitDemo}
                  />
                )}

                {/* 2. Luxury Oval Felt Card Table (2-8 Seats) */}
                <CardTable
                  deal={displayedDeal}
                  dealCounter={dealCounter}
                  allRevealed={allRevealed}
                  onDealNewHand={handleDealNewHand}
                  onTogglePlayerReveal={handleTogglePlayerReveal}
                  onSwapCard={handleSwapCard}
                  onSelectDealerWildRank={handleSelectDealerWildRank}
                  isDemoMode={isDemoMode}
                  hideOpenJoker={activeDemoStep?.hideOpenJoker ?? false}
                  hideCommunityCards={activeDemoStep?.hideCommunityCards ?? false}
                  activeSeatId={activeDemoStep?.activeSeatId ?? null}
                />

                {/* 3. Plain-English Winner Verdict & All-Hands Comparison */}
                <WinnerVerdictBar
                  deal={displayedDeal}
                  allRevealed={allRevealed}
                  onRevealAll={handleRevealAll}
                />
              </div>
            </>
          )}
        </main>

        {/* DESKTOP RIGHT PINNED RULES INSPECTOR (xl+) */}
        {activeVariation && desktopRulesOpen && (
          <aside
            aria-label="Active Game Rules and Example"
            className="hidden xl:block w-[292px] 2xl:w-[330px] shrink-0 sticky top-[56px] h-[calc(100dvh-56px)]"
          >
            <VariationGuide
              variation={activeVariation}
              compact
              onClose={() => setDesktopRulesOpen(false)}
              onStartDemo={() =>
                startDemoFor(variationId, playerCount, cardsPerPlayer, dealerWildRank)
              }
            />
          </aside>
        )}
      </div>

      {/* TABLET SLIDE-OVER RULES DRAWER (md .. xl) */}
      {activeVariation && tabletRulesOpen && (
        <div className="hidden md:flex xl:hidden fixed inset-0 z-50 justify-end">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setTabletRulesOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Active Game Rules and Example"
            className="relative z-10 w-[360px] max-w-[90vw] h-full shadow-2xl"
          >
            <VariationGuide
              variation={activeVariation}
              compact
              onClose={() => setTabletRulesOpen(false)}
              onStartDemo={() =>
                startDemoFor(variationId, playerCount, cardsPerPlayer, dealerWildRank)
              }
            />
          </aside>
        </div>
      )}

      {/* Hand Rankings Reference Modal */}
      <HandRankingsModal
        open={showHandRankings}
        flashItems={HAND_RANK_GUIDE}
        pokerItems={POKER_HAND_RANK_GUIDE}
        onClose={() => setShowHandRankings(false)}
      />
    </div>
  );
}
