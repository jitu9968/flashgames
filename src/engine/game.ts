import { evaluatePlayerHand, RANKS_DESC, SUITS } from './evaluator';
import type {
  Card,
  DealResult,
  DeckCapacityInfo,
  GameConfig,
  PlayerState,
  Rank,
  VariationDefinition,
} from './types';
import { VARIATIONS } from './variations';

const PLAYER_PROFILES: ReadonlyArray<{ name: string; avatar: string }> = [
  { name: 'You', avatar: '😎' },
  { name: 'Aarav', avatar: '🎩' },
  { name: 'Maya', avatar: '💎' },
  { name: 'Rohan', avatar: '🦊' },
  { name: 'Priya', avatar: '🪷' },
  { name: 'Kabir', avatar: '🦁' },
  { name: 'Zara', avatar: '🌙' },
  { name: 'Dev', avatar: '⚡' },
];

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createDeck(usesDoubleDeck: boolean): Card[] {
  const deck: Card[] = [];
  const copies = usesDoubleDeck ? 2 : 1;

  for (let d = 0; d < copies; d++) {
    const prefix = d === 0 ? '' : 'd2-';
    for (const suit of SUITS) {
      for (const rank of RANKS_DESC) {
        deck.push({
          id: `${prefix}${suit}-${rank}`,
          suit,
          rank,
        });
      }
    }
  }

  return deck;
}

function shuffleCards(cards: Card[], rng: () => number): Card[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function getVariationById(id: string): VariationDefinition {
  const found = VARIATIONS.find((v) => v.id === id) ?? VARIATIONS[0];
  if (!found) {
    throw new Error(`Variation not initialized: ${id}`);
  }
  return found;
}

export function getDeckCapacityInfo(
  variationId: string,
  playerCount: number,
  cardsPerPlayer: number
): DeckCapacityInfo {
  const variation = getVariationById(variationId);
  const safePlayers = Math.max(2, Math.min(8, Math.round(playerCount)));
  const safeCards = Math.max(2, Math.min(7, Math.round(cardsPerPlayer)));
  const extraCards = variation.communityCardCount + (variation.hasOpenJokerCard ? 1 : 0);
  const swapReserve = variation.maxSwaps ?? (variation.supportsCardSwap ? 1 : 0);
  const neededCards = safePlayers * safeCards + extraCards;
  const usesDoubleDeck = neededCards + swapReserve > 52;

  return {
    neededCards,
    deckSize: usesDoubleDeck ? 104 : 52,
    maxCardsForPlayers: Math.min(7, Math.max(2, Math.floor((52 - extraCards) / safePlayers))),
    maxPlayersForCards: Math.min(8, Math.max(2, Math.floor((52 - extraCards) / safeCards))),
    usesDoubleDeck,
  };
}

function formatNameList(players: PlayerState[]): string {
  if (players.length === 0) return '';
  if (players.length === 1) return players[0].name;
  if (players.length === 2) return `${players[0].name} & ${players[1].name}`;
  const allButLast = players
    .slice(0, -1)
    .map((p) => p.name)
    .join(', ');
  return `${allButLast} & ${players[players.length - 1].name}`;
}

function winVerb(players: PlayerState[]): string {
  if (players.length > 1) return 'win';
  return players[0]?.name === 'You' ? 'win' : 'wins';
}

function possessive(name: string): string {
  return name === 'You' ? 'your' : `${name}'s`;
}

function buildWinnerExplanation(
  variation: VariationDefinition,
  players: PlayerState[],
  winnerIds: string[],
  highWinnerIds: string[],
  lowWinnerIds: string[]
): string {
  if (variation.isHighLowSplit) {
    const highWinners = players.filter((p) => highWinnerIds.includes(p.id));
    const lowWinners = players.filter((p) => lowWinnerIds.includes(p.id));
    const allTie =
      highWinners.length === players.length && lowWinners.length === players.length;

    if (allTie) {
      return `Exact tie! ${formatNameList(players)} split both HIGH and LOW with ${highWinners[0].evaluation.shortLabel}!`;
    }

    const highLabel = highWinners[0].evaluation.shortLabel;
    const lowLabel = lowWinners[0].evaluation.shortLabel;
    const highLine = highWinners[0].evaluation.chosenBoardLineLabel
      ? ` on ${highWinners[0].evaluation.chosenBoardLineLabel}`
      : '';
    const lowLine = lowWinners[0].evaluation.chosenBoardLineLabel
      ? ` on ${lowWinners[0].evaluation.chosenBoardLineLabel}`
      : '';
    return `Split Pot! ${formatNameList(highWinners)} ${winVerb(highWinners)} HIGH with ${highLabel}${highLine}, and ${formatNameList(lowWinners)} ${winVerb(lowWinners)} LOW with ${lowLabel}${lowLine}!`;
  }

  const winners = players.filter((p) => winnerIds.includes(p.id));
  if (winners.length === 0) return '';

  const topEval = winners[0].evaluation;

  if (winners.length > 1) {
    return `It's a tie! ${formatNameList(winners)} split the pot with identical ${topEval.shortLabel}!`;
  }

  const winner = winners[0];
  const others = players
    .filter((p) => p.id !== winner.id)
    .sort((a, b) => b.evaluation.score - a.evaluation.score);
  const runnerUp = others[0];

  if (!runnerUp) {
    return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}!`;
  }

  const runEval = runnerUp.evaluation;
  const beatTarget = `${possessive(runnerUp.name)} ${runEval.shortLabel}`;
  const lineTag = topEval.chosenBoardLineLabel ? ` (via ${topEval.chosenBoardLineLabel})` : '';

  const scoringMode =
    variation.scoringMode ??
    (variation.id === '999' || variation.id === '999-joker' ? '999' : 'standard');

  if (scoringMode === '999') {
    const gap =
      topEval.number999Value != null
        ? (topEval.bestCardIds.length === 2 ? 99 : 999) - topEval.number999Value
        : null;
    const gapHint =
      gap === 0 ? ' (exact jackpot!)' : gap != null ? ` (only ${gap} away)` : '';
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}${gapHint}, beating ${beatTarget}!`;
  }

  if (scoringMode === '777') {
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}, beating ${beatTarget} — closest to 777 takes the pot!`;
  }

  if (scoringMode === '000') {
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}, beating ${beatTarget} — lowest 3-digit number wins!`;
  }

  if (scoringMode === '555') {
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}, beating ${beatTarget} — closest to 555 takes the pot!`;
  }

  if (scoringMode === 'blackjack-21') {
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}, beating ${beatTarget}!`;
  }

  if (scoringMode === '27-flash') {
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}, beating ${beatTarget} — closest to 27 without busting!`;
  }

  if (scoringMode === 'point-sum') {
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}, beating ${beatTarget} — ${variation.isLowball ? 'lowest point total wins!' : 'highest point total wins!'}`;
  }

  if (scoringMode === 'baccarat-9') {
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}, beating ${beatTarget}!`;
  }

  if (variation.isLowball) {
    return `${winner.name} ${winVerb(winners)} ${variation.name} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} — lowest hand takes the pot!`;
  }

  if (
    variation.pureSeqBeatsTrail &&
    topEval.category === 'pure-sequence' &&
    runEval.category === 'trail'
  ) {
    return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} — Pure Sequence outranks Trail here!`;
  }

  if (
    (variation.fixedTrumpSuit ||
      variation.boardWildMode === 'center-pivot-hukam' ||
      variation.boardWildMode === 'peak-card-wild' ||
      variation.openJokerMode === 'hukam' ||
      variation.openJokerMode === 'hukam-only' ||
      variation.openJokerMode === 'hukam-neighbors' ||
      variation.id === 'hukam') &&
    topEval.categoryLabel !== runEval.categoryLabel &&
    (topEval.categoryLabel === 'Hukam Pure Seq' || topEval.categoryLabel === 'Hukam Color')
  ) {
    return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} — Hukam trump suit outranks ${runEval.categoryLabel}!`;
  }

  if (
    (variation.colorBeatsSequence || variation.id === 'color-war') &&
    topEval.category === 'color' &&
    runEval.category === 'sequence'
  ) {
    return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} — Color outranks Sequence here!`;
  }

  if (topEval.category !== runEval.category) {
    return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} (${topEval.categoryLabel} outranks ${runEval.categoryLabel}).`;
  }

  switch (topEval.category) {
    case 'trail':
      return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} on a higher Trail!`;
    case 'pure-sequence':
    case 'sequence':
      return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} on a stronger sequence!`;
    case 'color':
      return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} on higher cards!`;
    case 'pair':
      return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} on a higher pair or kicker!`;
    default:
      return `${winner.name} ${winVerb(winners)} with ${topEval.shortLabel}${lineTag}, beating ${beatTarget} on a higher card!`;
  }
}

function resolveDealEvaluation(
  baseDeal: Omit<
    DealResult,
    'players' | 'winnerIds' | 'highWinnerIds' | 'lowWinnerIds' | 'winnerExplanation'
  >,
  rawPlayers: Array<Omit<PlayerState, 'evaluation' | 'isWinner' | 'winBadge'>>
): DealResult {
  const { variation, communityCards, openJokerCard, dealerWildRank } = baseDeal;

  const evaluatedPlayers: PlayerState[] = rawPlayers.map((p) => {
    const evaluation = evaluatePlayerHand(p.cards, communityCards, {
      variation,
      openJokerCard,
      dealerWildRank,
    });
    return {
      ...p,
      evaluation,
      isWinner: false,
      winBadge: undefined,
    };
  });

  let winnerIds: string[] = [];
  let highWinnerIds: string[] = [];
  let lowWinnerIds: string[] = [];

  if (variation.isHighLowSplit) {
    const maxStd = Math.max(...evaluatedPlayers.map((p) => p.evaluation.standardScore));
    const minStd = Math.min(...evaluatedPlayers.map((p) => p.evaluation.standardScore));

    highWinnerIds = evaluatedPlayers
      .filter((p) => p.evaluation.standardScore === maxStd)
      .map((p) => p.id);
    lowWinnerIds = evaluatedPlayers
      .filter((p) => p.evaluation.standardScore === minStd)
      .map((p) => p.id);

    const winSet = new Set([...highWinnerIds, ...lowWinnerIds]);
    winnerIds = evaluatedPlayers.filter((p) => winSet.has(p.id)).map((p) => p.id);

    for (const p of evaluatedPlayers) {
      const isHigh = highWinnerIds.includes(p.id);
      const isLow = lowWinnerIds.includes(p.id);
      p.isWinner = isHigh || isLow;
      if (isHigh && isLow) {
        p.winBadge = 'HIGH & LOW';
      } else if (isHigh) {
        p.winBadge = 'HIGH WINNER';
      } else if (isLow) {
        p.winBadge = 'LOW WINNER';
      }
    }
  } else {
    const maxScore = Math.max(...evaluatedPlayers.map((p) => p.evaluation.score));
    winnerIds = evaluatedPlayers
      .filter((p) => p.evaluation.score === maxScore)
      .map((p) => p.id);

    if (variation.isLowball) {
      lowWinnerIds = [...winnerIds];
      highWinnerIds = [];
    } else {
      highWinnerIds = [...winnerIds];
      lowWinnerIds = [];
    }

    const badge = winnerIds.length > 1 ? 'TIE' : 'WINNER';
    for (const p of evaluatedPlayers) {
      if (winnerIds.includes(p.id)) {
        p.isWinner = true;
        p.winBadge = badge;
      }
    }
  }

  const winnerExplanation = buildWinnerExplanation(
    variation,
    evaluatedPlayers,
    winnerIds,
    highWinnerIds,
    lowWinnerIds
  );

  return {
    ...baseDeal,
    players: evaluatedPlayers,
    winnerIds,
    highWinnerIds,
    lowWinnerIds,
    winnerExplanation,
  };
}

export function dealGame(config: GameConfig): DealResult {
  const variation = getVariationById(config.variationId);
  const playerCount = Math.max(2, Math.min(8, Math.round(config.playerCount)));
  const cardsPerPlayer = Math.max(2, Math.min(7, Math.round(config.cardsPerPlayer)));
  const normalizedConfig: GameConfig = {
    ...config,
    variationId: variation.id,
    playerCount,
    cardsPerPlayer,
  };

  const capacity = getDeckCapacityInfo(variation.id, playerCount, cardsPerPlayer);
  const rng = config.seed !== undefined ? createSeededRng(config.seed) : Math.random;
  const shuffledDeck = shuffleCards(createDeck(capacity.usesDoubleDeck), rng);

  let cursor = 0;
  const hands: Card[][] = Array.from({ length: playerCount }, () => []);

  // Round-robin dealing, authentic to table card games
  for (let round = 0; round < cardsPerPlayer; round++) {
    for (let seat = 0; seat < playerCount; seat++) {
      hands[seat].push(shuffledDeck[cursor++]);
    }
  }

  // Personal printed Golden Joker (e.g. Two + Golden Joker)
  if (variation.addsPersonalJoker) {
    for (let seat = 0; seat < playerCount; seat++) {
      hands[seat].push({
        id: `joker-p${seat}`,
        suit: 'joker',
        rank: 0,
        isPrintedJoker: true,
      });
    }
  }

  const openJokerCard = variation.hasOpenJokerCard ? shuffledDeck[cursor++] : null;
  const communityCards: Card[] = [];
  for (let i = 0; i < variation.communityCardCount; i++) {
    communityCards.push(shuffledDeck[cursor++]);
  }

  const dealerWildRank: Rank | null = variation.hasDealerWildRank
    ? (config.dealerWildRank ?? 14)
    : null;

  if (variation.hasDealerWildRank) {
    normalizedConfig.dealerWildRank = dealerWildRank ?? 14;
  }

  const remainingDeck = shuffledDeck.slice(cursor);

  const rawPlayers = Array.from({ length: playerCount }, (_, seatIndex) => {
    const profile = PLAYER_PROFILES[seatIndex] ?? {
      name: `Player ${seatIndex + 1}`,
      avatar: '🃏',
    };
    return {
      id: `player-${seatIndex}`,
      name: profile.name,
      avatar: profile.avatar,
      seatIndex,
      isHuman: seatIndex === 0,
      cards: hands[seatIndex],
      revealed: !variation.startsBlind,
      swappedCardOnce: false,
      swapCount: 0,
    };
  });

  return resolveDealEvaluation(
    {
      config: normalizedConfig,
      variation,
      communityCards,
      openJokerCard,
      dealerWildRank,
      remainingDeck,
      deckUsedCount: cursor,
      deckTotalCount: capacity.deckSize,
    },
    rawPlayers
  );
}

export function swapPlayerCard(deal: DealResult, playerId: string, cardId: string): DealResult {
  const maxSwaps = deal.variation.maxSwaps ?? (deal.variation.supportsCardSwap ? 1 : 0);
  if (!deal.variation.supportsCardSwap || maxSwaps <= 0) return deal;
  if (deal.remainingDeck.length === 0) return deal;

  const targetPlayer = deal.players.find((p) => p.id === playerId);
  const currentSwaps = targetPlayer?.swapCount ?? (targetPlayer?.swappedCardOnce ? 1 : 0);
  if (!targetPlayer || currentSwaps >= maxSwaps) return deal;
  if (!targetPlayer.cards.some((c) => c.id === cardId)) return deal;

  const [drawnCard, ...restDeck] = deal.remainingDeck;

  const updatedRawPlayers = deal.players.map((p) => {
    const prevSwaps = p.swapCount ?? (p.swappedCardOnce ? 1 : 0);
    if (p.id !== playerId) {
      return {
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        seatIndex: p.seatIndex,
        isHuman: p.isHuman,
        cards: p.cards,
        revealed: p.revealed,
        swappedCardOnce: p.swappedCardOnce,
        swapCount: prevSwaps,
      };
    }

    const nextSwaps = prevSwaps + 1;
    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      seatIndex: p.seatIndex,
      isHuman: p.isHuman,
      cards: p.cards.map((c) => (c.id === cardId ? drawnCard : c)),
      revealed: p.revealed,
      swappedCardOnce: true,
      swapCount: nextSwaps,
    };
  });

  return resolveDealEvaluation(
    {
      config: deal.config,
      variation: deal.variation,
      communityCards: deal.communityCards,
      openJokerCard: deal.openJokerCard,
      dealerWildRank: deal.dealerWildRank,
      remainingDeck: restDeck,
      deckUsedCount: deal.deckUsedCount + 1,
      deckTotalCount: deal.deckTotalCount,
    },
    updatedRawPlayers
  );
}

export function setDealerWildRank(deal: DealResult, rank: Rank): DealResult {
  const updatedConfig: GameConfig = {
    ...deal.config,
    dealerWildRank: rank,
  };

  const rawPlayers = deal.players.map((p) => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    seatIndex: p.seatIndex,
    isHuman: p.isHuman,
    cards: p.cards,
    revealed: p.revealed,
    swappedCardOnce: p.swappedCardOnce,
    swapCount: p.swapCount ?? (p.swappedCardOnce ? 1 : 0),
  }));

  return resolveDealEvaluation(
    {
      config: updatedConfig,
      variation: deal.variation,
      communityCards: deal.communityCards,
      openJokerCard: deal.openJokerCard,
      dealerWildRank: rank,
      remainingDeck: deal.remainingDeck,
      deckUsedCount: deal.deckUsedCount,
      deckTotalCount: deal.deckTotalCount,
    },
    rawPlayers
  );
}

export function togglePlayerReveal(deal: DealResult, playerId: string): DealResult {
  return {
    ...deal,
    players: deal.players.map((p) => (p.id === playerId ? { ...p, revealed: !p.revealed } : p)),
  };
}

export function setAllRevealed(deal: DealResult, revealed: boolean): DealResult {
  return {
    ...deal,
    players: deal.players.map((p) => ({ ...p, revealed })),
  };
}
