export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14; // 11=J, 12=Q, 13=K, 14=A

export interface Card {
  id: string;
  suit: Suit | 'joker';
  rank: Rank | 0; // 0 represents a printed Joker
  isPrintedJoker?: boolean;
}

export type HandCategory =
  | 'trail'          // Three of a kind
  | 'pure-sequence'  // Straight Flush
  | 'sequence'       // Straight / Run
  | 'color'          // Flush
  | 'pair'           // Pair
  | 'high-card'      // High Card
  | 'number-999';    // Closest to 999 variation

export interface WildSubstitution {
  originalCardId: string;
  becomesRank: Rank;
  becomesSuit: Suit;
  reason: string;
}

export interface EvaluatedHand {
  category: HandCategory;
  categoryLabel: string;
  shortLabel: string;
  plainEnglish: string;
  score: number;
  standardScore: number;
  bestCardIds: string[];
  wildSubstitutions: WildSubstitution[];
  number999Value?: number;
}

export type VariationCategory =
  | 'classic'
  | 'wildcards'
  | 'twist'
  | 'multi-card'
  | 'community';

export type DifficultyLevel = 'Beginner' | 'Easy Twist' | 'Wild Fun' | 'Strategic';

export interface ExampleCardSpec {
  rank: Rank | 0;
  suit: Suit | 'joker';
  isWild?: boolean;
  becomesLabel?: string;
}

export interface VariationExample {
  title: string;
  cards: ExampleCardSpec[];
  resultLabel: string;
  explanation: string;
}

export interface VariationDefinition {
  id: string;
  name: string;
  subtitle: string;
  category: VariationCategory;
  difficulty: DifficultyLevel;
  icon: string;
  accentColor: string;
  defaultCardsPerPlayer: number;
  minCardsPerPlayer: number;
  maxCardsPerPlayer: number;
  communityCardCount: number;
  hasOpenJokerCard: boolean;
  hasDealerWildRank: boolean;
  addsPersonalJoker: boolean;
  supportsCardSwap: boolean;
  startsBlind: boolean;
  isLowball: boolean;
  isHighLowSplit: boolean;
  tagline: string;
  howToPlay: string[];
  winningRule: string;
  funTip: string;
  example: VariationExample;
}

export interface PlayerState {
  id: string;
  name: string;
  avatar: string;
  seatIndex: number;
  isHuman: boolean;
  cards: Card[];
  revealed: boolean;
  evaluation: EvaluatedHand;
  isWinner: boolean;
  winBadge?: string;
  swappedCardOnce?: boolean;
}

export interface GameConfig {
  variationId: string;
  playerCount: number;
  cardsPerPlayer: number;
  dealerWildRank?: Rank;
  seed?: number;
}

export interface DealResult {
  config: GameConfig;
  variation: VariationDefinition;
  players: PlayerState[];
  communityCards: Card[];
  openJokerCard: Card | null;
  dealerWildRank: Rank | null;
  remainingDeck: Card[];
  winnerIds: string[];
  highWinnerIds: string[];
  lowWinnerIds: string[];
  winnerExplanation: string;
  deckUsedCount: number;
  deckTotalCount: number;
}

export interface DeckCapacityInfo {
  neededCards: number;
  deckSize: number;
  maxCardsForPlayers: number;
  maxPlayersForCards: number;
  usesDoubleDeck: boolean;
}

export interface HandRankGuideItem {
  rankOrder: number;
  category: HandCategory;
  name: string;
  alternateNames: string;
  simpleRule: string;
  probabilityHint: string;
  exampleCards: ExampleCardSpec[];
}
