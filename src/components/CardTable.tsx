import { Crown, Eye, RefreshCw, Skull, Sparkles, Wand2 } from 'lucide-react';
import {
  formatRank,
  formatSuitSymbol,
  getBoardDynamicHukamSuit,
  getBoardDynamicWildRanks,
  getNeighborRanks,
  getPoisonRank,
} from '../engine';
import type { DealResult, PlayerState, Rank, WildSubstitution } from '../engine';
import { PlayingCard } from './PlayingCard';
import type { CardHighlightState, CardSize } from './PlayingCard';

interface CardTableProps {
  deal: DealResult;
  dealCounter: number;
  allRevealed: boolean;
  onDealNewHand: () => void;
  onTogglePlayerReveal: (playerId: string) => void;
  onSwapCard: (playerId: string, cardId: string) => void;
  onSelectDealerWildRank: (rank: Rank) => void;
  isDemoMode?: boolean;
  hideOpenJoker?: boolean;
  hideCommunityCards?: boolean;
  activeSeatId?: string | null;
}

interface SeatCoords {
  x: number; // percentage 0..100
  y: number; // percentage 0..100
}

const SEAT_LAYOUTS: Record<number, SeatCoords[]> = {
  2: [
    { x: 50, y: 83 },
    { x: 50, y: 15 },
  ],
  3: [
    { x: 50, y: 83 },
    { x: 18, y: 24 },
    { x: 82, y: 24 },
  ],
  4: [
    { x: 50, y: 83 },
    { x: 13, y: 49 },
    { x: 50, y: 14 },
    { x: 87, y: 49 },
  ],
  5: [
    { x: 50, y: 84 },
    { x: 13, y: 56 },
    { x: 25, y: 15 },
    { x: 75, y: 15 },
    { x: 87, y: 56 },
  ],
  6: [
    { x: 50, y: 84 },
    { x: 13, y: 65 },
    { x: 16, y: 26 },
    { x: 50, y: 16 },
    { x: 84, y: 26 },
    { x: 87, y: 65 },
  ],
  7: [
    { x: 50, y: 85 },
    { x: 15, y: 70 },
    { x: 13, y: 33 },
    { x: 34, y: 16 },
    { x: 66, y: 16 },
    { x: 87, y: 33 },
    { x: 85, y: 70 },
  ],
  8: [
    { x: 50, y: 85 },
    { x: 16, y: 75 },
    { x: 11.5, y: 47 },
    { x: 22, y: 17 },
    { x: 50, y: 15 },
    { x: 78, y: 17 },
    { x: 88.5, y: 47 },
    { x: 84, y: 75 },
  ],
};

const ALL_RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

function getSeatCardSizing(
  isHuman: boolean,
  playerCount: number,
  cardCount: number
): { size: CardSize; overlapClass: string; fanSpreadDeg: number } {
  if (isHuman) {
    if (cardCount <= 3) return { size: 'lg', overlapClass: '-ml-2', fanSpreadDeg: 5 };
    if (cardCount === 4) return { size: 'lg', overlapClass: '-ml-4', fanSpreadDeg: 4.5 };
    if (cardCount === 5) return { size: 'md', overlapClass: '-ml-3.5', fanSpreadDeg: 3.5 };
    return { size: 'sm', overlapClass: '-ml-3.5', fanSpreadDeg: 2.5 };
  }

  if (playerCount <= 4) {
    if (cardCount <= 3) return { size: 'md', overlapClass: '-ml-3.5', fanSpreadDeg: 5 };
    if (cardCount <= 5) return { size: 'sm', overlapClass: '-ml-4', fanSpreadDeg: 3.5 };
    return { size: 'xs', overlapClass: '-ml-3.5', fanSpreadDeg: 2.5 };
  }

  if (playerCount <= 6) {
    if (cardCount <= 4) return { size: 'sm', overlapClass: '-ml-4.5', fanSpreadDeg: 3.5 };
    return { size: 'xs', overlapClass: '-ml-4', fanSpreadDeg: 2.5 };
  }

  // 7-8 players
  if (cardCount <= 3) return { size: 'sm', overlapClass: '-ml-5', fanSpreadDeg: 3 };
  return { size: 'xs', overlapClass: '-ml-4.5', fanSpreadDeg: 2 };
}

function getWinnerRibbonText(player: PlayerState, winnerCount: number): string {
  if (player.winBadge) return player.winBadge;
  if (winnerCount > 1) return 'TIE';
  return 'WINNER';
}

interface PlayerSeatProps {
  player: PlayerState;
  deal: DealResult;
  dealCounter: number;
  allRevealed: boolean;
  playerCount: number;
  onToggleReveal: (playerId: string) => void;
  onSwapCard: (playerId: string, cardId: string) => void;
  compactMobile?: boolean;
  isDemoMode?: boolean;
  isSpotlight?: boolean;
}

function PlayerSeat({
  player,
  deal,
  dealCounter,
  allRevealed,
  playerCount,
  onToggleReveal,
  onSwapCard,
  compactMobile = false,
  isDemoMode = false,
  isSpotlight = false,
}: PlayerSeatProps) {
  const showWinnerCrown = allRevealed && player.isWinner;
  const maxSwaps = deal.variation.maxSwaps ?? (deal.variation.supportsCardSwap ? 1 : 0);
  const usedSwaps = player.swapCount ?? (player.swappedCardOnce ? 1 : 0);
  const swapsLeft = Math.max(0, maxSwaps - usedSwaps);
  const canSwapCards =
    !isDemoMode &&
    player.isHuman &&
    deal.variation.supportsCardSwap &&
    swapsLeft > 0 &&
    player.revealed &&
    deal.remainingDeck.length > 0;

  const totalPool = player.cards.length + deal.communityCards.length;
  const shouldHighlightBest =
    player.revealed &&
    totalPool > 3 &&
    player.evaluation.bestCardIds.length > 0 &&
    player.evaluation.bestCardIds.length < totalPool;

  const bestSet = new Set(player.evaluation.bestCardIds);
  const poisonSet = new Set(player.evaluation.poisonedCardIds ?? []);
  const wildMap = new Map<string, WildSubstitution>();
  for (const ws of player.evaluation.wildSubstitutions) {
    wildMap.set(ws.originalCardId, ws);
  }

  const sizing = compactMobile
    ? {
        size: (player.isHuman
          ? player.cards.length >= 6
            ? 'sm'
            : 'md'
          : 'xs') as CardSize,
        overlapClass: player.isHuman
          ? player.cards.length >= 5
            ? '-ml-3.5'
            : '-ml-2'
          : player.cards.length >= 5
            ? '-ml-4.5'
            : '-ml-3',
        fanSpreadDeg: 2.5,
      }
    : getSeatCardSizing(player.isHuman, playerCount, player.cards.length);

  const ribbonText = getWinnerRibbonText(player, deal.winnerIds.length);
  const midIdx = (player.cards.length - 1) / 2;
  const hasWildcards =
    player.revealed &&
    (player.evaluation.wildSubstitutions.length > 0 ||
      player.cards.some((c) => poisonSet.has(c.id)));

  return (
    <div
      className={`flex flex-col items-center gap-1 select-none ${
        compactMobile ? 'w-full rounded-xl bg-black/28 border border-emerald-400/15 px-2 py-2.5' : ''
      }`}
    >
      {/* Swap prompt cue above Seat 0 in Discard & Draw / Double Draw */}
      {canSwapCards && (
        <div className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/50 px-2.5 py-0.5 text-[10px] font-bold text-amber-200 shadow-sm animate-pulse">
          <RefreshCw className="w-2.5 h-2.5" />
          <span>Tap card to swap ({swapsLeft} left)</span>
        </div>
      )}

      {/* Winner Crown & Ribbon */}
      {showWinnerCrown && (
        <div
          className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#f7d887] via-[#e5b85c] to-[#f7d887] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#1e1202] shadow-[0_2px_14px_rgba(245,208,122,0.7)] border border-amber-100/80 ${
            hasWildcards ? 'mb-1.5' : ''
          }`}
        >
          <Crown className="w-3 h-3 fill-[#1e1202]" />
          <span>{ribbonText}</span>
        </div>
      )}

      {/* Fanned Cards Row */}
      <div
        className={`flex items-end justify-center pb-1 ${
          hasWildcards ? 'pt-4' : 'pt-2'
        } ${!player.revealed ? 'cursor-pointer' : ''}`}
        onClick={!player.revealed ? () => onToggleReveal(player.id) : undefined}
      >
        {player.cards.map((card, idx) => {
          const wildSub = wildMap.get(card.id);
          let highlightState: CardHighlightState = 'normal';
          if (shouldHighlightBest) {
            highlightState = bestSet.has(card.id) ? 'best' : 'dimmed';
          }

          const angle = (idx - midIdx) * sizing.fanSpreadDeg;
          const arcY = Math.abs(idx - midIdx) * (player.cards.length >= 6 ? 1.5 : 2.5);
          const cardSpacingClass =
            idx === 0
              ? ''
              : hasWildcards
                ? player.cards.length <= 3
                  ? 'ml-1.5'
                  : player.cards.length <= 5
                    ? '-ml-1'
                    : '-ml-2.5'
                : sizing.overlapClass;

          return (
            <div
              key={`${dealCounter}-${card.id}`}
              className={cardSpacingClass}
              style={{
                transform: `rotate(${angle}deg) translateY(${arcY}px)`,
                zIndex: wildSub ? 25 + idx : highlightState === 'best' ? 15 + idx : idx + 1,
              }}
            >
              <PlayingCard
                card={card}
                faceUp={player.revealed}
                size={sizing.size}
                wildSubstitution={wildSub}
                isPoisoned={poisonSet.has(card.id)}
                highlightState={highlightState}
                canSwap={canSwapCards}
                animateDeal
                dealDelayMs={player.seatIndex * 45 + idx * 38}
                onClick={
                  canSwapCards
                    ? () => onSwapCard(player.id, card.id)
                    : !player.revealed
                      ? () => onToggleReveal(player.id)
                      : deal.variation.startsBlind
                        ? () => onToggleReveal(player.id)
                        : undefined
                }
              />
            </div>
          );
        })}
      </div>

      {/* Player Nameplate & Hand Rank Badge */}
      <button
        type="button"
        onClick={() => onToggleReveal(player.id)}
        title={player.revealed ? 'Click to hide cards' : 'Click to peek at cards'}
        className={`group flex flex-col items-center rounded-xl px-2.5 py-1.5 backdrop-blur-md transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/75 ${
          showWinnerCrown
            ? 'bg-gradient-to-b from-amber-950/90 to-[#14291f]/95 border-amber-300/75 winner-seat-glow'
            : isSpotlight
              ? 'bg-[#0e2a1f]/95 border-amber-300/85 ring-2 ring-amber-300/45 shadow-[0_0_24px_rgba(245,208,122,0.45)] scale-105'
              : player.isHuman
                ? 'bg-[#091c15]/92 border-amber-400/45 shadow-[0_6px_18px_rgba(0,0,0,0.45)] hover:border-amber-300/70'
                : 'bg-[#071611]/88 border-emerald-400/20 shadow-[0_6px_16px_rgba(0,0,0,0.4)] hover:border-amber-300/45'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <span className="text-sm leading-none" aria-hidden="true">
            {player.avatar}
          </span>
          <span
            className={`text-xs font-bold tracking-tight whitespace-nowrap ${
              showWinnerCrown
                ? 'text-amber-200'
                : player.isHuman
                  ? 'text-amber-100'
                  : 'text-slate-100'
            }`}
          >
            {player.name}
          </span>
          {player.isHuman && player.name.trim().toLowerCase() !== 'you' && (
            <span className="rounded bg-amber-400/20 border border-amber-300/40 px-1 py-0.5 text-[9px] leading-none font-extrabold uppercase tracking-wider text-amber-200">
              You
            </span>
          )}
          {usedSwaps > 0 && (
            <span className="rounded bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] leading-none font-semibold text-emerald-200">
              {maxSwaps > 1 ? `Swapped ${usedSwaps}/${maxSwaps}` : 'Swapped'}
            </span>
          )}
        </div>

        {/* Hand Rank / Hidden Cue */}
        {player.revealed ? (
          <div className="mt-0.5 flex items-center justify-center gap-1 max-w-[205px]">
            <span
              className={`text-[10px] font-bold uppercase tracking-wide whitespace-nowrap truncate ${
                showWinnerCrown ? 'text-amber-300' : 'text-emerald-300/90'
              }`}
            >
              {player.evaluation.shortLabel || player.evaluation.categoryLabel}
            </span>
            {player.evaluation.chosenBoardLineLabel && (
              <span className="shrink-0 rounded bg-fuchsia-500/22 border border-fuchsia-400/40 px-1 text-[8.5px] font-bold text-fuchsia-200 whitespace-nowrap">
                {player.evaluation.chosenBoardLineLabel}
              </span>
            )}
          </div>
        ) : (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-amber-200/75 group-hover:text-amber-200">
            <Eye className="w-2.5 h-2.5" />
            <span>Peek</span>
          </span>
        )}
      </button>
    </div>
  );
}

export function CardTable({
  deal,
  dealCounter,
  allRevealed,
  onDealNewHand,
  onTogglePlayerReveal,
  onSwapCard,
  onSelectDealerWildRank,
  isDemoMode = false,
  hideOpenJoker = false,
  hideCommunityCards = false,
  activeSeatId = null,
}: CardTableProps) {
  const playerCount = deal.players.length;
  const seatCoords = SEAT_LAYOUTS[playerCount] ?? SEAT_LAYOUTS[4];

  // Collect community card IDs used by "You" (if revealed) or the Winner(s) (if all revealed)
  const humanPlayer = deal.players.find((p) => p.isHuman);
  const humanBestIds = new Set(humanPlayer?.revealed ? humanPlayer.evaluation.bestCardIds : []);
  const winnerBestIds = new Set<string>();
  if (allRevealed) {
    for (const p of deal.players) {
      if (p.isWinner) {
        for (const id of p.evaluation.bestCardIds) winnerBestIds.add(id);
      }
    }
  }

  const hasCenterExtras =
    Boolean(deal.openJokerCard) ||
    deal.communityCards.length > 0 ||
    deal.variation.hasDealerWildRank;

  const boardLayout = deal.variation.boardLayout ?? 'row';
  const isTallStructuredBoard =
    boardLayout === 'cross' ||
    boardLayout === 'x-cross' ||
    boardLayout === 'pyramid' ||
    boardLayout === 'grid-3x3' ||
    (boardLayout === 'dual-row' && deal.variation.hasDealerWildRank);

  const poisonRank = getPoisonRank(deal.openJokerCard, deal.variation);
  const dynamicBoardWildRanks = getBoardDynamicWildRanks(deal.communityCards, deal.variation);
  const dynamicBoardHukam = getBoardDynamicHukamSuit(deal.communityCards, deal.variation);

  const centerFeltContent = (
    <div className="flex flex-col items-center justify-center gap-2.5 px-3 py-2">
      {/* Subtle table emblem watermark when nothing else is in center */}
      {!hasCenterExtras && (
        <div className="text-center pointer-events-none select-none mb-0.5">
          <div className="font-display text-[11px] sm:text-xs font-bold tracking-[0.22em] text-amber-300/30 uppercase">
            Pattebaaz{' '}
            <span className="tracking-normal normal-case" lang="hi">
              | पत्तेबाज़
            </span>
          </div>
          <div className="text-[10px] font-medium tracking-widest text-emerald-100/30 uppercase mt-0.5">
            {deal.variation.name}
          </div>
        </div>
      )}

      {/* Main Center Row: Deck Shoe + Open Joker / Community Cards */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
        {/* Interactive Visual Deck Shoe */}
        <button
          type="button"
          onClick={onDealNewHand}
          title="Click deck to deal a fresh hand"
          className="group relative flex flex-col items-center cursor-pointer rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/75"
        >
          <div className="relative w-[52px] h-[74px] transition-transform duration-200 group-hover:-translate-y-1 group-active:scale-95">
            {/* 3D Stack layers */}
            <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-lg bg-[#091429] border border-amber-400/30 shadow-md" />
            <div className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-lg bg-[#0b1830] border border-amber-400/40 shadow-md" />
            <div className="relative w-full h-full rounded-lg p-1 bg-[#fffdf7] border border-amber-300/75 shadow-[0_8px_18px_rgba(0,0,0,0.55)]">
              <div className="w-full h-full rounded-[5px] card-back-pattern border border-amber-400/60 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-[#091328]/90 border border-amber-300/80 flex items-center justify-center">
                  <span className="text-amber-300 text-xs">♠</span>
                </div>
              </div>
            </div>
          </div>
          <span className="mt-1.5 rounded-full bg-black/40 border border-amber-400/25 px-2 py-0.5 text-[9px] font-semibold text-amber-200/90 group-hover:border-amber-300/60 group-hover:text-amber-100 transition-colors">
            Deal · {deal.remainingDeck.length} left
          </span>
        </button>

        {/* Conditional Open Joker / Poison Card Spotlight */}
        {deal.openJokerCard && (() => {
          const oj = deal.openJokerCard;
          const mode = deal.variation.openJokerMode ?? 'rank';
          const isPoisonMode = mode === 'poison-rank';
          let badgeText = `Open Joker · All ${formatRank(oj.rank)}s Wild!`;
          if (oj.rank !== 0) {
            const [lo, hi] = getNeighborRanks(oj.rank as Rank);
            if (isPoisonMode) {
              badgeText = `Zeher Poison · All ${formatRank(oj.rank)}s DEAD!`;
            } else if (mode === 'suit') {
              badgeText = `Rang Wild · All ${formatSuitSymbol(oj.suit)} Cards Wild!`;
            } else if (mode === 'hukam-only') {
              badgeText = `Pure Hukam · ${formatSuitSymbol(oj.suit)} Trump Suit (No Wilds)`;
            } else if (mode === 'neighbors') {
              badgeText = `Neighbors · ${formatRank(lo)}s & ${formatRank(hi)}s Wild (${formatRank(oj.rank)} normal)`;
            } else if (mode === 'plus-one') {
              badgeText = `Aage (+1) · All ${formatRank(hi)}s Wild!`;
            } else if (mode === 'minus-one') {
              badgeText = `Piche (−1) · All ${formatRank(lo)}s Wild!`;
            } else if (mode === 'plus-one-and-rank') {
              badgeText = `Up-Ladder · ${formatRank(oj.rank)}s & ${formatRank(hi)}s Wild!`;
            } else if (mode === 'minus-one-and-rank') {
              badgeText = `Down-Ladder · ${formatRank(lo)}s & ${formatRank(oj.rank)}s Wild!`;
            } else if (mode === 'hukam') {
              badgeText = `Hukam · ${formatRank(oj.rank)}s Wild & ${formatSuitSymbol(oj.suit)} Trump!`;
            } else if (mode === 'hukam-neighbors') {
              badgeText = `Hukam ±1 · ${formatRank(lo)}s/${formatRank(hi)}s Wild + ${formatSuitSymbol(oj.suit)} Trump!`;
            } else if (mode === 'digit-9') {
              badgeText = `999 Wild · All ${formatRank(oj.rank)}s = 9!`;
            } else if (mode === 'digit-7') {
              badgeText = `777 Wild · All ${formatRank(oj.rank)}s = 7!`;
            } else if (mode === 'bj-wild') {
              badgeText = `21 Wild · All ${formatRank(oj.rank)}s = 1–11!`;
            } else if (mode === 'baccarat-wild') {
              badgeText = `Baccarat Wild · All ${formatRank(oj.rank)}s = 0–9!`;
            }
          }

          return (
            <div className="flex flex-col items-center">
              <div
                className={`relative rounded-xl p-1 border ${
                  isPoisonMode
                    ? 'bg-gradient-to-b from-rose-500/30 to-red-900/15 border-rose-400/60 shadow-[0_0_24px_rgba(225,29,72,0.35)]'
                    : 'bg-gradient-to-b from-amber-400/25 to-amber-500/5 border-amber-300/45 shadow-[0_0_24px_rgba(245,184,92,0.25)]'
                }`}
              >
                <PlayingCard
                  key={`joker-${dealCounter}-${oj.id}`}
                  card={oj}
                  faceUp={!hideOpenJoker}
                  size={isTallStructuredBoard ? 'xs' : deal.communityCards.length >= 3 ? 'sm' : 'md'}
                  isPoisoned={isPoisonMode && !hideOpenJoker}
                  animateDeal
                  dealDelayMs={120}
                />
              </div>
              <div
                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap max-w-[260px] truncate border ${
                  isPoisonMode
                    ? 'bg-rose-500/22 border-rose-400/55 text-rose-100'
                    : 'bg-amber-400/20 border-amber-300/50 text-amber-200'
                }`}
              >
                {isPoisonMode ? (
                  <Skull className="w-3 h-3 text-rose-300 shrink-0" />
                ) : (
                  <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                )}
                <span className="truncate">
                  {hideOpenJoker
                    ? isPoisonMode
                      ? 'Poison Card · Flipping Next'
                      : 'Center Card · Flipping Next'
                    : badgeText}
                </span>
              </div>
            </div>
          );
        })()}

        {/* Conditional Community Cards (Row, Cross, X-Cross, Twin Tracks, Pyramid, 3x3 Matrix) */}
        {deal.communityCards.length > 0 && (() => {
          const constraint =
            deal.variation.boardConstraint ??
            (deal.variation.omahaConstraint ? 'exact-2-private-1-board' : 'any');

          const constraintText =
            constraint === 'exact-2-private-1-board'
              ? '2 Private + 1 Board'
              : constraint === 'exact-1-private-2-board'
                ? '1 Private + 2 Board'
                : constraint === 'at-least-1-each'
                  ? '≥1 Private + ≥1 Board'
                  : constraint === 'at-least-1-private'
                    ? 'Use ≥1 Private'
                    : '';

          const layoutTitle =
            boardLayout === 'cross'
              ? '+ Cross (1 Axis)'
              : boardLayout === 'x-cross'
                ? 'X-Cross (1 Diag)'
                : boardLayout === 'dual-row'
                  ? 'Twin Tracks (A or B)'
                  : boardLayout === 'pyramid'
                    ? 'Pyramid (1 Path)'
                    : boardLayout === 'grid-3x3'
                      ? '3×3 Matrix (1 Line)'
                      : constraint === 'exact-2-private-1-board'
                        ? 'Omaha'
                        : constraint === 'exact-1-private-2-board'
                          ? 'Reverse Omaha'
                          : 'Community Board';

          const boardCaption = constraintText ? `${layoutTitle} · ${constraintText}` : layoutTitle;

          let dynamicRulePill: string | null = null;
          if (!hideCommunityCards && deal.variation.boardWildMode) {
            const bw = deal.variation.boardWildMode;
            if (bw === 'center-pivot-hukam' && dynamicBoardWildRanks.length > 0 && dynamicBoardHukam) {
              dynamicRulePill = `Hub Wild: ${formatRank(dynamicBoardWildRanks[0])}s · Trump ${formatSuitSymbol(dynamicBoardHukam)}`;
            } else if (bw === 'center-pivot-rank' && dynamicBoardWildRanks.length > 0) {
              dynamicRulePill = `Center Pivot: All ${formatRank(dynamicBoardWildRanks[0])}s Wild!`;
            } else if (bw === 'peak-card-wild' && dynamicBoardWildRanks.length > 0 && dynamicBoardHukam) {
              dynamicRulePill = `Peak Wild: ${formatRank(dynamicBoardWildRanks[0])}s · Trump ${formatSuitSymbol(dynamicBoardHukam)}`;
            } else if (bw === 'lowest-board-rank' && dynamicBoardWildRanks.length > 0) {
              dynamicRulePill = `Lowest Board Wild: All ${formatRank(dynamicBoardWildRanks[0])}s Wild!`;
            } else if (bw === 'highest-board-rank' && dynamicBoardWildRanks.length > 0) {
              dynamicRulePill = `Highest Board Wild: All ${formatRank(dynamicBoardWildRanks[0])}s Wild!`;
            } else if (bw === 'board-pair-wild') {
              dynamicRulePill =
                dynamicBoardWildRanks.length > 0
                  ? `Felt Kiss Active: ${dynamicBoardWildRanks.map((r) => `${formatRank(r)}s`).join(' & ')} Wild!`
                  : 'Felt Kiss: No Board Pair (Natural)';
            }
          }

          const isBoardWild = (card: DealResult['communityCards'][number]) => {
            if (card.rank === 0 || card.suit === 'joker') return false;
            if (deal.variation.wildSuits?.includes(card.suit)) return true;
            if (deal.variation.wildRanks?.includes(card.rank)) return true;
            if (dynamicBoardWildRanks.includes(card.rank as Rank)) return true;
            if (deal.variation.hasDealerWildRank && deal.dealerWildRank === card.rank) return true;
            if (!deal.openJokerCard || deal.openJokerCard.rank === 0) return false;
            const mode = deal.variation.openJokerMode ?? 'rank';
            const ojRank = deal.openJokerCard.rank as Rank;
            if (mode === 'suit') return card.suit === deal.openJokerCard.suit;
            if (mode === 'hukam-only' || mode === 'poison-rank') return false;
            if (mode === 'rank' || mode === 'hukam') return card.rank === ojRank;
            if (mode === 'neighbors' || mode === 'hukam-neighbors') {
              const [lo, hi] = getNeighborRanks(ojRank);
              return card.rank === lo || card.rank === hi;
            }
            if (mode === 'plus-one-and-rank') {
              return card.rank === ojRank || card.rank === getNeighborRanks(ojRank)[1];
            }
            if (mode === 'minus-one-and-rank') {
              return card.rank === ojRank || card.rank === getNeighborRanks(ojRank)[0];
            }
            if (mode === 'plus-one') return card.rank === getNeighborRanks(ojRank)[1];
            if (mode === 'minus-one') return card.rank === getNeighborRanks(ojRank)[0];
            return false;
          };

          const renderBoardCard = (
            card: DealResult['communityCards'][number],
            idx: number,
            cardSize: CardSize,
            role?: 'pivot' | 'peak'
          ) => {
            const usedByWinner = winnerBestIds.has(card.id);
            const usedByHuman = humanBestIds.has(card.id);
            const highlighted = !hideCommunityCards && (usedByWinner || usedByHuman);
            const sharedWild = !hideCommunityCards && !hideOpenJoker && isBoardWild(card);
            const sharedPoisoned =
              !hideCommunityCards && !hideOpenJoker && poisonRank !== null && card.rank === poisonRank;

            const wildText =
              role === 'pivot' ? 'HUB ★' : role === 'peak' ? 'PEAK ★' : 'WILD';

            return (
              <div key={`comm-${dealCounter}-${card.id}`} className="flex flex-col items-center">
                <PlayingCard
                  card={card}
                  faceUp={!hideCommunityCards}
                  size={cardSize}
                  isExampleWild={sharedWild}
                  customWildBadgeText={sharedWild ? wildText : undefined}
                  isPoisoned={sharedPoisoned}
                  highlightState={highlighted ? 'best' : 'normal'}
                  animateDeal
                  dealDelayMs={140 + idx * 45}
                  title={
                    hideCommunityCards
                      ? 'Shared board card (face down)'
                      : sharedPoisoned
                        ? 'POISONED / DEAD card — banned from play!'
                        : sharedWild
                          ? role === 'pivot'
                            ? 'Center Pivot Wild — shared hub & turns matching ranks Wild!'
                            : role === 'peak'
                              ? 'Summit Peak Wild — turns matching ranks Wild & sets Hukam Trump!'
                              : 'Shared board card is Wild for everyone!'
                          : usedByWinner && usedByHuman
                            ? 'Shared card used in both Your hand and the Winning hand!'
                            : usedByWinner
                              ? 'Shared card used in the Winning hand'
                              : usedByHuman
                                ? 'Shared card used in Your best 3-card hand'
                                : 'Shared open card placed by dealer'
                  }
                />
              </div>
            );
          };

          const cards = deal.communityCards;
          const isPivotWildMode =
            deal.variation.boardWildMode === 'center-pivot-rank' ||
            deal.variation.boardWildMode === 'center-pivot-hukam';
          const isPeakWildMode = deal.variation.boardWildMode === 'peak-card-wild';

          return (
            <div className="flex flex-col items-center">
              {boardLayout === 'cross' && cards.length >= 5 ? (
                <div className="relative rounded-2xl bg-black/30 border border-fuchsia-400/35 px-3.5 pt-4 pb-2.5 shadow-[0_0_24px_rgba(192,38,211,0.14)]">
                  {/* Subtle Cross Axis Guides */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-4 bottom-3 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-amber-300/35 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 right-3 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-amber-300/35 to-transparent"
                  />
                  <div className="relative z-10 grid grid-cols-3 gap-x-2 gap-y-4.5 items-center justify-items-center">
                    <div />
                    {renderBoardCard(cards[0], 0, 'xxs')}
                    <div />
                    {renderBoardCard(cards[1], 1, 'xxs')}
                    {renderBoardCard(cards[2], 2, 'xxs', isPivotWildMode ? 'pivot' : undefined)}
                    {renderBoardCard(cards[3], 3, 'xxs')}
                    <div />
                    {renderBoardCard(cards[4], 4, 'xxs')}
                    <div />
                  </div>
                </div>
              ) : boardLayout === 'x-cross' && cards.length >= 5 ? (
                <div className="relative rounded-2xl bg-black/30 border border-fuchsia-400/35 px-3.5 pt-4 pb-2.5 shadow-[0_0_24px_rgba(192,38,211,0.14)]">
                  <div className="relative z-10 grid grid-cols-3 gap-x-2 gap-y-4.5 items-center justify-items-center">
                    {renderBoardCard(cards[0], 0, 'xxs')}
                    <div />
                    {renderBoardCard(cards[1], 1, 'xxs')}
                    <div />
                    {renderBoardCard(cards[2], 2, 'xxs', isPivotWildMode ? 'pivot' : undefined)}
                    <div />
                    {renderBoardCard(cards[3], 3, 'xxs')}
                    <div />
                    {renderBoardCard(cards[4], 4, 'xxs')}
                  </div>
                </div>
              ) : boardLayout === 'dual-row' && cards.length >= 6 ? (
                <div className="flex flex-col gap-3 rounded-2xl bg-black/30 border border-fuchsia-400/35 px-3 pt-4 pb-2.5 shadow-[0_0_24px_rgba(192,38,211,0.14)]">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-amber-400/20 border border-amber-300/45 text-[9px] font-black text-amber-200 flex items-center justify-center shrink-0">
                      A
                    </span>
                    <div className="flex items-center gap-2">
                      {cards.slice(0, 3).map((c, idx) => renderBoardCard(c, idx, 'xs'))}
                    </div>
                  </div>
                  <div className="h-px bg-gradient-to-r from-transparent via-fuchsia-400/30 to-transparent" />
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-teal-400/20 border border-teal-300/45 text-[9px] font-black text-teal-200 flex items-center justify-center shrink-0">
                      B
                    </span>
                    <div className="flex items-center gap-2">
                      {cards.slice(3, 6).map((c, idx) => renderBoardCard(c, idx + 3, 'xs'))}
                    </div>
                  </div>
                </div>
              ) : boardLayout === 'pyramid' && cards.length >= 6 ? (
                <div className="flex flex-col items-center gap-4 rounded-2xl bg-black/30 border border-fuchsia-400/35 px-3.5 pt-4 pb-2.5 shadow-[0_0_24px_rgba(192,38,211,0.14)]">
                  <div className="flex items-center justify-center">
                    {renderBoardCard(cards[0], 0, 'xxs', isPeakWildMode ? 'peak' : undefined)}
                  </div>
                  <div className="flex items-center justify-center gap-2.5">
                    {renderBoardCard(cards[1], 1, 'xxs')}
                    {renderBoardCard(cards[2], 2, 'xxs')}
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    {renderBoardCard(cards[3], 3, 'xxs')}
                    {renderBoardCard(cards[4], 4, 'xxs')}
                    {renderBoardCard(cards[5], 5, 'xxs')}
                  </div>
                </div>
              ) : boardLayout === 'grid-3x3' && cards.length >= 9 ? (
                <div className="rounded-2xl bg-black/30 border border-fuchsia-400/35 px-3 pt-4 pb-2.5 shadow-[0_0_24px_rgba(192,38,211,0.16)]">
                  <div className="grid grid-cols-3 gap-x-2 gap-y-4.5 items-center justify-items-center">
                    {cards.slice(0, 9).map((c, idx) =>
                      renderBoardCard(
                        c,
                        idx,
                        'xxs',
                        idx === 4 && isPivotWildMode ? 'pivot' : undefined
                      )
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-xl bg-black/25 border border-amber-400/25 px-3 pt-4 pb-2 flex-wrap">
                  {cards.map((card, idx) =>
                    renderBoardCard(card, idx, cards.length >= 4 ? 'xs' : 'sm')
                  )}
                </div>
              )}

              {dynamicRulePill && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-fuchsia-500/22 border border-fuchsia-400/50 px-2.5 py-0.5 text-[9.5px] leading-none font-bold text-fuchsia-100 whitespace-nowrap">
                  <Sparkles className="w-2.5 h-2.5 text-fuchsia-300 shrink-0" />
                  <span>{dynamicRulePill}</span>
                </span>
              )}

              <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-wider text-amber-200/85 text-center">
                {hideCommunityCards ? 'Dealer Open Board · Revealing Next' : boardCaption}
              </span>
            </div>
          );
        })()}
      </div>

      {/* Conditional Maang Patta Wild Rank Picker */}
      {deal.variation.hasDealerWildRank && (
        <div className="mt-1 flex flex-col items-center gap-1.5 rounded-xl bg-black/40 border border-amber-400/30 px-3 py-2 backdrop-blur-sm max-w-full">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
            <Wand2 className="w-3 h-3 text-amber-300" />
            <span>
              Wild Rank · {deal.dealerWildRank ? `${formatRank(deal.dealerWildRank)}s` : '?'}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1">
            {ALL_RANKS.map((rank) => {
              const active = deal.dealerWildRank === rank;
              return (
                <button
                  key={rank}
                  type="button"
                  onClick={() => onSelectDealerWildRank(rank)}
                  className={`min-w-[26px] h-[26px] px-1.5 rounded-md text-[11px] font-extrabold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/75 ${
                    active
                      ? 'bg-gradient-to-b from-[#fae09b] to-[#d49e3d] text-[#1c1002] shadow-[0_0_12px_rgba(245,208,122,0.75)] scale-105'
                      : 'bg-emerald-950/85 border border-emerald-400/20 text-emerald-100/85 hover:border-amber-300/60 hover:text-amber-200'
                  }`}
                >
                  {formatRank(rank)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full">
      {/* DESKTOP / TABLET OVAL CASINO TABLE (md+) */}
      <div
        className={`hidden md:block relative w-full select-none ${
          isTallStructuredBoard
            ? 'min-h-[640px] lg:min-h-[655px] xl:min-h-[670px]'
            : 'min-h-[525px] lg:min-h-[535px] xl:min-h-[545px]'
        }`}
      >
        {/* Walnut Outer Rail + Emerald Felt Oval */}
        <div className="absolute inset-x-4 inset-y-9 lg:inset-x-6 lg:inset-y-10 rounded-[200px] casino-walnut-rail p-2.5 lg:p-3">
          {/* Champagne Gold Rim Accent */}
          <div className="w-full h-full rounded-[196px] p-[2px] bg-gradient-to-b from-amber-200/45 via-amber-500/20 to-amber-200/35">
            {/* Emerald Felt Surface */}
            <div className="w-full h-full rounded-[194px] casino-felt-surface flex items-center justify-center p-6 lg:p-8">
              {/* Inner Stitched Gold Betting Line */}
              <div className="w-full h-full rounded-[166px] casino-felt-inner-line flex items-center justify-center">
                {/* Center Felt Action Zone */}
                <div className="relative z-20 max-w-[500px]">{centerFeltContent}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Elliptical Player Seats */}
        {deal.players.map((player, idx) => {
          const coord = seatCoords[idx] ?? { x: 50, y: 50 };
          return (
            <div
              key={player.id}
              style={{
                left: `${coord.x}%`,
                top: `${coord.y}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-30"
            >
              <PlayerSeat
                player={player}
                deal={deal}
                dealCounter={dealCounter}
                allRevealed={allRevealed}
                playerCount={playerCount}
                onToggleReveal={onTogglePlayerReveal}
                onSwapCard={onSwapCard}
                isDemoMode={isDemoMode}
                isSpotlight={activeSeatId === player.id}
              />
            </div>
          );
        })}
      </div>

      {/* MOBILE RESPONSIVE FELT TABLE (< md) */}
      <div className="md:hidden rounded-2xl casino-walnut-rail p-2">
        <div className="rounded-[14px] casino-felt-surface p-2.5 flex flex-col gap-2.5">
          {/* Center Deck / Joker / Community / Maang Patta */}
          <div className="rounded-xl casino-felt-inner-line py-1.5">{centerFeltContent}</div>

          {/* Seat 0 ("You") Featured */}
          {humanPlayer && (
            <PlayerSeat
              player={humanPlayer}
              deal={deal}
              dealCounter={dealCounter}
              allRevealed={allRevealed}
              playerCount={playerCount}
              onToggleReveal={onTogglePlayerReveal}
              onSwapCard={onSwapCard}
              compactMobile
              isDemoMode={isDemoMode}
              isSpotlight={activeSeatId === humanPlayer.id}
            />
          )}

          {/* Opponent Seats Grid: Centered 1-col for 2-player, 2-col for 3+ players */}
          <div
            className={`grid gap-2 ${
              deal.players.filter((p) => !p.isHuman).length === 1 ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            {deal.players
              .filter((p) => !p.isHuman)
              .map((player) => (
                <PlayerSeat
                  key={player.id}
                  player={player}
                  deal={deal}
                  dealCounter={dealCounter}
                  allRevealed={allRevealed}
                  playerCount={playerCount}
                  onToggleReveal={onTogglePlayerReveal}
                  onSwapCard={onSwapCard}
                  compactMobile
                  isDemoMode={isDemoMode}
                  isSpotlight={activeSeatId === player.id}
                />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
