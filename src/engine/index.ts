import type {
  DealResult,
  DeckCapacityInfo,
  GameConfig,
  HandRankGuideItem,
  Rank,
  Suit,
  VariationDefinition,
} from './types';

export * from './types';

export const VARIATIONS: VariationDefinition[] = [];
export const HAND_RANK_GUIDE: HandRankGuideItem[] = [];

export function formatRank(rank: Rank | 0): string {
  if (rank === 0) return 'JKR';
  if (rank === 14) return 'A';
  if (rank === 13) return 'K';
  if (rank === 12) return 'Q';
  if (rank === 11) return 'J';
  return String(rank);
}

export function formatSuitSymbol(suit: Suit | 'joker'): string {
  switch (suit) {
    case 'spades': return '♠';
    case 'hearts': return '♥';
    case 'diamonds': return '♦';
    case 'clubs': return '♣';
    case 'joker': return '★';
  }
}

export function getVariationById(id: string): VariationDefinition {
  const found = VARIATIONS.find((v) => v.id === id) ?? VARIATIONS[0];
  if (!found) {
    throw new Error(`Variation not initialized: ${id}`);
  }
  return found;
}

export function getDeckCapacityInfo(
  _variationId: string,
  playerCount: number,
  cardsPerPlayer: number
): DeckCapacityInfo {
  const neededCards = playerCount * cardsPerPlayer;
  const usesDoubleDeck = neededCards > 52;
  return {
    neededCards,
    deckSize: usesDoubleDeck ? 104 : 52,
    maxCardsForPlayers: Math.min(7, Math.floor(52 / Math.max(2, playerCount))),
    maxPlayersForCards: Math.min(8, Math.floor(52 / Math.max(2, cardsPerPlayer))),
    usesDoubleDeck,
  };
}

export function dealGame(_config: GameConfig): DealResult {
  throw new Error('Engine not implemented yet');
}

export function swapPlayerCard(_deal: DealResult, _playerId: string, _cardId: string): DealResult {
  throw new Error('Engine not implemented yet');
}

export function setDealerWildRank(_deal: DealResult, _rank: Rank): DealResult {
  throw new Error('Engine not implemented yet');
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
