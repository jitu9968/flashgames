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
  | 'number-999'     // Closest to 999 / 000 / 555 / 777 variation
  | 'blackjack-21'   // Closest to 21 without busting
  | 'twenty-seven'   // Closest to 27 (Sattais) without busting
  | 'baccarat-9'     // Sum mod 10 closest to 9
  | 'point-sum';     // Total card point sum (High Points / Golf Low Sum)

export interface WildSubstitution {
  originalCardId: string;
  becomesRank: Rank;
  becomesSuit: Suit;
  reason: string;
  displayLabel?: string;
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
  chosenBoardLineLabel?: string;
  poisonedCardIds?: string[];
}

export type VariationCategory =
  | 'classic'
  | 'wildcards'
  | 'twist'
  | 'multi-card'
  | 'community';

export type DifficultyLevel = 'Beginner' | 'Medium' | 'Complex' | 'Super Complex';

export type BoardLayout =
  | 'row'
  | 'cross'
  | 'x-cross'
  | 'dual-row'
  | 'pyramid'
  | 'grid-3x3';

export type BoardWildMode =
  | 'lowest-board-rank'
  | 'highest-board-rank'
  | 'center-pivot-rank'
  | 'center-pivot-hukam'
  | 'board-pair-wild'
  | 'peak-card-wild';

export type OpenJokerMode =
  | 'rank'
  | 'suit'
  | 'neighbors'
  | 'plus-one'
  | 'minus-one'
  | 'plus-one-and-rank'
  | 'minus-one-and-rank'
  | 'hukam'
  | 'hukam-only'
  | 'hukam-neighbors'
  | 'digit-9'
  | 'digit-7'
  | 'bj-wild'
  | 'baccarat-wild'
  | 'poison-rank';

export type PersonalWildMode =
  | 'lowest'
  | 'highest'
  | 'middle'
  | 'second-highest'
  | 'second-lowest'
  | 'lone-color'
  | 'neighbor-kiss'
  | 'kiss-pair'
  | 'double-kiss';

export type BoardConstraint =
  | 'any'
  | 'exact-2-private-1-board'
  | 'exact-1-private-2-board'
  | 'at-least-1-private'
  | 'at-least-1-each';

export type ScoringMode =
  | 'standard'
  | '999'
  | '777'
  | '000'
  | '555'
  | 'blackjack-21'
  | '27-flash'
  | 'baccarat-9'
  | 'point-sum';

export interface SpecificWildCard {
  rank: Rank;
  suit: Suit;
}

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
  openJokerMode?: OpenJokerMode;
  hasDealerWildRank: boolean;
  addsPersonalJoker: boolean;
  supportsCardSwap: boolean;
  maxSwaps?: number;
  omahaConstraint?: boolean;
  boardConstraint?: BoardConstraint;
  boardLayout?: BoardLayout;
  boardWildMode?: BoardWildMode;
  scoringMode?: ScoringMode;
  pointSumAceValue?: 1 | 11 | 14;
  wildRanks?: Rank[];
  wildSuits?: Suit[];
  wildCards?: SpecificWildCard[];
  fixedTrumpSuit?: Suit;
  personalWildMode?: PersonalWildMode;
  colorBeatsSequence?: boolean;
  pureSeqBeatsTrail?: boolean;
  sameColorCountsAsFlush?: boolean;
  allowWrapSequences?: boolean;
  allowSkipSequences?: boolean;
  aceLowOnly?: boolean;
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
  swapCount?: number;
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

export type PokerHandCategory =
  | 'royal-flush'
  | 'straight-flush'
  | 'four-of-a-kind'
  | 'full-house'
  | 'flush'
  | 'straight'
  | 'three-of-a-kind'
  | 'two-pair'
  | 'one-pair'
  | 'high-card';

export interface HandRankGuideItem {
  rankOrder: number;
  category: HandCategory;
  name: string;
  alternateNames: string;
  simpleRule: string;
  probabilityHint: string;
  exampleCards: ExampleCardSpec[];
}

export interface PokerHandRankGuideItem {
  rankOrder: number;
  category: PokerHandCategory;
  name: string;
  alternateNames: string;
  simpleRule: string;
  probabilityHint: string;
  exampleCards: ExampleCardSpec[];
}
