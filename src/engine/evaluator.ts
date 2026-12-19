import type {
  BoardConstraint,
  BoardLayout,
  Card,
  EvaluatedHand,
  HandCategory,
  Rank,
  Suit,
  VariationDefinition,
} from './types';

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'] as const;
export const RANKS_DESC: readonly Rank[] = [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2] as const;

const MAX_STANDARD_SCORE = 0x90000;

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
    case 'spades':
      return '♠';
    case 'hearts':
      return '♥';
    case 'diamonds':
      return '♦';
    case 'clubs':
      return '♣';
    case 'joker':
      return '★';
  }
}

export function formatCardShort(rank: Rank | 0, suit: Suit | 'joker'): string {
  if (rank === 0 || suit === 'joker') return 'JKR★';
  return `${formatRank(rank)}${formatSuitSymbol(suit)}`;
}

export function rankName(rank: Rank): string {
  switch (rank) {
    case 14:
      return 'Ace';
    case 13:
      return 'King';
    case 12:
      return 'Queen';
    case 11:
      return 'Jack';
    default:
      return String(rank);
  }
}

export function rankPluralName(rank: Rank): string {
  switch (rank) {
    case 14:
      return 'Aces';
    case 13:
      return 'Kings';
    case 12:
      return 'Queens';
    case 11:
      return 'Jacks';
    default:
      return `${rank}s`;
  }
}

export function suitName(suit: Suit): string {
  switch (suit) {
    case 'spades':
      return 'Spades';
    case 'hearts':
      return 'Hearts';
    case 'diamonds':
      return 'Diamonds';
    case 'clubs':
      return 'Clubs';
  }
}

export function getNeighborRanks(rank: Rank): [Rank, Rank] {
  if (rank === 14) return [13, 2];
  if (rank === 2) return [14, 3];
  return [(rank - 1) as Rank, (rank + 1) as Rank];
}

export function card999Digit(card: Card): number {
  if (card.isPrintedJoker || card.rank === 0) return 9;
  if (card.rank === 14) return 1;
  if (card.rank >= 10) return 0;
  return card.rank;
}

export function cardBaccaratValue(card: Card): number {
  if (card.isPrintedJoker || card.rank === 0) return 9;
  if (card.rank === 14) return 1;
  if (card.rank >= 10) return 0;
  return card.rank;
}

interface ConcreteCard {
  rank: Rank;
  suit: Suit;
}

interface ConcreteEval {
  category: HandCategory;
  categoryLabel: string;
  shortLabel: string;
  plainEnglish: string;
  score: number;
  standardScore: number;
}

interface RankOpts {
  colorBeatsSequence: boolean;
  pureSeqBeatsTrail: boolean;
  sameColorCountsAsFlush: boolean;
  isLowball: boolean;
  hukamSuit: Suit | null;
  allowWrapSequences: boolean;
  allowSkipSequences: boolean;
  aceLowOnly: boolean;
}

function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

function sameSuitColor(a: Suit, b: Suit): boolean {
  return isRedSuit(a) === isRedSuit(b);
}

function areConsecutiveRanks(a: Rank, b: Rank): boolean {
  if (Math.abs(a - b) === 1) return true;
  return (a === 14 && b === 2) || (a === 2 && b === 14);
}

function effRank(rank: Rank, aceLowOnly: boolean): number {
  return aceLowOnly && rank === 14 ? 1 : rank;
}

function get3CardSequenceInfo(
  sortedDesc: [Rank, Rank, Rank],
  opts: RankOpts
): { seqVal: number; label: string; isSkip?: boolean } | null {
  const [r1, r2, r3] = sortedDesc;

  if (opts.aceLowOnly) {
    const e1 = effRank(r1, true);
    const e2 = effRank(r2, true);
    const e3 = effRank(r3, true);
    if (e1 === e2 + 1 && e2 === e3 + 1) {
      return {
        seqVal: 20 + e1,
        label: `${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}`,
      };
    }
    if (opts.allowSkipSequences && e1 === e2 + 2 && e2 === e3 + 2) {
      return {
        seqVal: e1,
        label: `Skip ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}`,
        isSkip: true,
      };
    }
    return null;
  }

  // Standard Teen Patti / Flash sequence order: A-K-Q > A-2-3 > [K-A-2 if wrap] > K-Q-J > ... > 4-3-2
  if (r1 === 14 && r2 === 13 && r3 === 12) {
    return { seqVal: 35, label: 'A-K-Q' };
  }
  if (r1 === 14 && r2 === 3 && r3 === 2) {
    return { seqVal: 34, label: 'A-2-3' };
  }
  if (opts.allowWrapSequences && r1 === 14 && r2 === 13 && r3 === 2) {
    return { seqVal: 33, label: 'K-A-2' };
  }
  if (r1 === r2 + 1 && r2 === r3 + 1) {
    return {
      seqVal: 19 + r1, // K-Q-J = 32 ... 4-3-2 = 23
      label: `${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}`,
    };
  }

  if (opts.allowSkipSequences) {
    if (r1 === 14 && r2 === 5 && r3 === 3) {
      return { seqVal: 14, label: 'Skip A-3-5', isSkip: true };
    }
    if (r1 === r2 + 2 && r2 === r3 + 2) {
      return {
        seqVal: r1,
        label: `Skip ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}`,
        isSkip: true,
      };
    }
  }

  return null;
}

function get2CardSequenceInfo(
  sortedDesc: [Rank, Rank],
  opts: RankOpts
): { seqVal: number; label: string; isSkip?: boolean } | null {
  const [r1, r2] = sortedDesc;

  if (opts.aceLowOnly) {
    const e1 = effRank(r1, true);
    const e2 = effRank(r2, true);
    if (e1 === e2 + 1) {
      return { seqVal: 20 + e1, label: `${formatRank(r1)}-${formatRank(r2)}` };
    }
    if (opts.allowSkipSequences && e1 === e2 + 2) {
      return { seqVal: e1, label: `Skip ${formatRank(r1)}-${formatRank(r2)}`, isSkip: true };
    }
    return null;
  }

  if (r1 === 14 && r2 === 13) {
    return { seqVal: 35, label: 'A-K' };
  }
  if (r1 === 14 && r2 === 2) {
    return { seqVal: 34, label: 'A-2' };
  }
  if (r1 === r2 + 1) {
    return {
      seqVal: 19 + r1,
      label: `${formatRank(r1)}-${formatRank(r2)}`,
    };
  }
  if (opts.allowSkipSequences) {
    if (r1 === 14 && r2 === 3) {
      return { seqVal: 14, label: 'Skip A-3', isSkip: true };
    }
    if (r1 === r2 + 2) {
      return { seqVal: r1, label: `Skip ${formatRank(r1)}-${formatRank(r2)}`, isSkip: true };
    }
  }
  return null;
}

function encodeScore(tier: number, k1: number, k2: number, k3: number): number {
  return tier * 0x10000 + k1 * 0x100 + k2 * 0x10 + k3;
}

function evaluateConcrete3(
  c1: ConcreteCard,
  c2: ConcreteCard,
  c3: ConcreteCard,
  opts: RankOpts
): ConcreteEval {
  const sorted = [c1, c2, c3].sort(
    (a, b) => effRank(b.rank, opts.aceLowOnly) - effRank(a.rank, opts.aceLowOnly)
  );
  const r1 = sorted[0].rank;
  const r2 = sorted[1].rank;
  const r3 = sorted[2].rank;
  const e1 = effRank(r1, opts.aceLowOnly);
  const e2 = effRank(r2, opts.aceLowOnly);
  const e3 = effRank(r3, opts.aceLowOnly);
  const allSameSuit = sorted[0].suit === sorted[1].suit && sorted[1].suit === sorted[2].suit;
  const allSameColor =
    sameSuitColor(sorted[0].suit, sorted[1].suit) && sameSuitColor(sorted[1].suit, sorted[2].suit);
  const isHalfColorFlush = Boolean(opts.sameColorCountsAsFlush && allSameColor && !allSameSuit);
  const isFlush = allSameSuit || isHalfColorFlush;
  const isHukamTrump = Boolean(opts.hukamSuit && allSameSuit && sorted[0].suit === opts.hukamSuit);
  const suitSym = formatSuitSymbol(sorted[0].suit);
  const seqInfo = get3CardSequenceInfo([r1, r2, r3], opts);

  let category: HandCategory;
  let categoryLabel: string;
  let shortLabel: string;
  let plainEnglish: string;
  let k1 = 0;
  let k2 = 0;
  let k3 = 0;
  let stdTier: number;
  let activeTier: number;

  if (r1 === r2 && r2 === r3) {
    category = 'trail';
    categoryLabel = 'Trail';
    shortLabel = `Trail · ${formatRank(r1)}-${formatRank(r1)}-${formatRank(r1)}`;
    plainEnglish = opts.pureSeqBeatsTrail
      ? `Three ${rankPluralName(r1)} — huge Trail (only beaten by a Pure Sequence here)!`
      : (opts.aceLowOnly && r1 === 13) || (!opts.aceLowOnly && r1 === 14)
        ? `Three ${rankPluralName(r1)} — the #1 unbeatable Trail!`
        : `Three ${rankPluralName(r1)} — top-tier Trail!`;
    k1 = e1;
    k2 = e1;
    k3 = e1;
    stdTier = 6;
    activeTier = opts.hukamSuit
      ? opts.pureSeqBeatsTrail
        ? 6
        : 8
      : opts.pureSeqBeatsTrail
        ? 5
        : 6;
  } else if (seqInfo && allSameSuit) {
    category = 'pure-sequence';
    categoryLabel = isHukamTrump ? 'Hukam Pure Seq' : 'Pure Sequence';
    shortLabel = isHukamTrump
      ? `Hukam Pure · ${seqInfo.label} ${suitSym}`
      : `Pure Seq · ${seqInfo.label} ${suitSym}`;
    plainEnglish = isHukamTrump
      ? `${seqInfo.label} in the Hukam trump suit (${suitName(sorted[0].suit)}) — outranks every non-Hukam Pure Sequence!`
      : opts.pureSeqBeatsTrail
        ? `${seqInfo.label} of ${suitName(sorted[0].suit)} — Pure Sequence is the #1 top tier here (beats Trail)!`
        : seqInfo.isSkip
          ? `Skip-Step Pure Sequence (${seqInfo.label}) all in ${suitName(sorted[0].suit)}!`
          : seqInfo.seqVal === 35
            ? `A-K-Q of ${suitName(sorted[0].suit)} — the highest possible Pure Sequence!`
            : seqInfo.seqVal === 34
              ? `A-2-3 of ${suitName(sorted[0].suit)} — the 2nd-highest Pure Sequence in Flash!`
              : seqInfo.seqVal === 33
                ? `K-A-2 of ${suitName(sorted[0].suit)} — 360° Wheel Pure Sequence!`
                : `${seqInfo.label} all in ${suitName(sorted[0].suit)} — a Pure Sequence!`;
    k1 = seqInfo.seqVal;
    stdTier = 5;
    activeTier = opts.hukamSuit
      ? opts.pureSeqBeatsTrail
        ? isHukamTrump
          ? 8
          : 7
        : isHukamTrump
          ? 7
          : 6
      : opts.pureSeqBeatsTrail
        ? 6
        : 5;
  } else if (seqInfo) {
    category = 'sequence';
    categoryLabel = 'Sequence';
    shortLabel = `Sequence · ${seqInfo.label}`;
    plainEnglish = seqInfo.isSkip
      ? `Skip-Step Sequence (${seqInfo.label}) in mixed suits!`
      : seqInfo.seqVal === 35
        ? 'A-K-Q in mixed suits — the top non-suited Sequence!'
        : seqInfo.seqVal === 34
          ? 'A-2-3 in mixed suits — the 2nd-strongest Sequence (beats K-Q-J)!'
          : seqInfo.seqVal === 33
            ? 'K-A-2 wrap-around Sequence in mixed suits!'
            : `Three consecutive cards (${seqInfo.label}) in mixed suits.`;
    k1 = seqInfo.seqVal;
    stdTier = 4;
    activeTier = opts.colorBeatsSequence ? 3 : 4;
  } else if (isFlush) {
    const colorWord = isRedSuit(sorted[0].suit) ? 'Red' : 'Black';
    category = 'color';
    categoryLabel = isHukamTrump
      ? 'Hukam Color'
      : isHalfColorFlush
        ? `${colorWord} Color`
        : 'Color';
    shortLabel = isHukamTrump
      ? `Hukam Color · ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)} ${suitSym}`
      : isHalfColorFlush
        ? `${colorWord} Color · ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}`
        : `Color · ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)} ${suitSym}`;
    plainEnglish = isHukamTrump
      ? `Three ${suitName(sorted[0].suit)} in the Hukam trump suit (${formatRank(r1)} high) — beats Sequences & regular Colors!`
      : isHalfColorFlush
        ? `All-${colorWord} cards (${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}) form a Color (Flush) in Red & Black Flash!`
        : opts.colorBeatsSequence
          ? `Three ${suitName(sorted[0].suit)} (${formatRank(r1)} high) — promoted ABOVE Sequence in Color War!`
          : `Three ${suitName(sorted[0].suit)} led by ${rankName(r1)} (${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}).`;
    k1 = e1;
    k2 = e2;
    k3 = e3;
    stdTier = 3;
    activeTier = opts.hukamSuit ? (isHukamTrump ? 5 : 3) : opts.colorBeatsSequence ? 4 : 3;
  } else if (r1 === r2 || r2 === r3) {
    const pairRank = r1 === r2 ? r1 : r2;
    const kickerRank = r1 === r2 ? r3 : r1;
    category = 'pair';
    categoryLabel = 'Pair';
    shortLabel = `Pair · ${formatRank(pairRank)}-${formatRank(pairRank)} (${formatRank(kickerRank)})`;
    plainEnglish = `A pair of ${rankPluralName(pairRank)} with a ${rankName(kickerRank)} side card.`;
    k1 = effRank(pairRank, opts.aceLowOnly);
    k2 = effRank(kickerRank, opts.aceLowOnly);
    stdTier = 2;
    activeTier = 2;
  } else {
    category = 'high-card';
    categoryLabel = 'High Card';
    shortLabel = `High Card · ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}`;
    plainEnglish = `No combo — ${rankName(r1)} high (${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}).`;
    k1 = e1;
    k2 = e2;
    k3 = e3;
    stdTier = 1;
    activeTier = 1;
  }

  const standardScore = encodeScore(stdTier, k1, k2, k3);
  const rawActiveScore = encodeScore(activeTier, k1, k2, k3);
  const score = opts.isLowball ? MAX_STANDARD_SCORE - rawActiveScore : rawActiveScore;

  if (opts.isLowball) {
    if (
      category === 'high-card' &&
      ((opts.aceLowOnly && r1 === 4 && r2 === 2 && r3 === 14) ||
        (!opts.aceLowOnly && r1 === 5 && r2 === 3 && r3 === 2))
    ) {
      plainEnglish = opts.aceLowOnly
        ? 'Lowball Jackpot! 4-2-A High Card is the lowest (and #1) hand in Ace-Low Muflis!'
        : 'Lowball Jackpot! 5-3-2 High Card is the lowest (and best) hand in Muflis!';
    } else if (category === 'high-card') {
      plainEnglish = `Lowball: ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)} High Card — low, mismatched cards are great in Muflis!`;
    } else {
      plainEnglish = `Lowball: ${shortLabel} — strong in Classic, which makes it weaker in Lowball.`;
    }
  }

  return {
    category,
    categoryLabel,
    shortLabel,
    plainEnglish,
    score,
    standardScore,
  };
}

function evaluateConcrete2(
  c1: ConcreteCard,
  c2: ConcreteCard,
  opts: RankOpts
): ConcreteEval {
  const sorted = [c1, c2].sort(
    (a, b) => effRank(b.rank, opts.aceLowOnly) - effRank(a.rank, opts.aceLowOnly)
  );
  const r1 = sorted[0].rank;
  const r2 = sorted[1].rank;
  const e1 = effRank(r1, opts.aceLowOnly);
  const e2 = effRank(r2, opts.aceLowOnly);
  const sameSuit = sorted[0].suit === sorted[1].suit;
  const sameColor = sameSuitColor(sorted[0].suit, sorted[1].suit);
  const isHalfColorFlush = Boolean(opts.sameColorCountsAsFlush && sameColor && !sameSuit);
  const isFlush = sameSuit || isHalfColorFlush;
  const isHukamTrump = Boolean(opts.hukamSuit && sameSuit && sorted[0].suit === opts.hukamSuit);
  const suitSym = formatSuitSymbol(sorted[0].suit);
  const seqInfo = get2CardSequenceInfo([r1, r2], opts);

  let category: HandCategory;
  let categoryLabel: string;
  let shortLabel: string;
  let plainEnglish: string;
  let k1 = 0;
  let k2 = 0;
  let stdTier: number;
  let activeTier: number;

  if (r1 === r2) {
    category = 'pair';
    categoryLabel = 'Pair';
    shortLabel = `Pair · ${formatRank(r1)}-${formatRank(r1)}`;
    plainEnglish =
      (opts.aceLowOnly && r1 === 13) || (!opts.aceLowOnly && r1 === 14)
        ? `Pair of ${rankPluralName(r1)} — the #1 unbeatable 2-card Flash hand!`
        : `Pair of ${rankPluralName(r1)} — top tier in 2-card Flash!`;
    k1 = e1;
    k2 = e1;
    stdTier = 5;
    activeTier = opts.hukamSuit ? 7 : 5;
  } else if (seqInfo && sameSuit) {
    category = 'pure-sequence';
    categoryLabel = isHukamTrump ? 'Hukam Pure Seq' : 'Pure Sequence';
    shortLabel = isHukamTrump
      ? `Hukam Pure · ${seqInfo.label} ${suitSym}`
      : `Pure Seq · ${seqInfo.label} ${suitSym}`;
    plainEnglish = isHukamTrump
      ? `${seqInfo.label} in the Hukam trump suit (${suitName(sorted[0].suit)}) — beats non-Hukam Pure Sequences!`
      : `${seqInfo.label} of ${suitName(sorted[0].suit)} — a 2-card Pure Sequence!`;
    k1 = seqInfo.seqVal;
    stdTier = 4;
    activeTier = opts.hukamSuit ? (isHukamTrump ? 6 : 5) : 4;
  } else if (seqInfo) {
    category = 'sequence';
    categoryLabel = 'Sequence';
    shortLabel = `Sequence · ${seqInfo.label}`;
    plainEnglish = `Two consecutive cards (${seqInfo.label}) in mixed suits.`;
    k1 = seqInfo.seqVal;
    stdTier = 3;
    activeTier = opts.colorBeatsSequence ? 2 : 3;
  } else if (isFlush) {
    const colorWord = isRedSuit(sorted[0].suit) ? 'Red' : 'Black';
    category = 'color';
    categoryLabel = isHukamTrump
      ? 'Hukam Color'
      : isHalfColorFlush
        ? `${colorWord} Color`
        : 'Color';
    shortLabel = isHukamTrump
      ? `Hukam Color · ${formatRank(r1)}-${formatRank(r2)} ${suitSym}`
      : isHalfColorFlush
        ? `${colorWord} Color · ${formatRank(r1)}-${formatRank(r2)}`
        : `Color · ${formatRank(r1)}-${formatRank(r2)} ${suitSym}`;
    plainEnglish = isHukamTrump
      ? `Two ${suitName(sorted[0].suit)} in the Hukam trump suit — beats Sequences & regular Colors!`
      : isHalfColorFlush
        ? `Two ${colorWord} cards (${formatRank(r1)}-${formatRank(r2)}) form a Color!`
        : `Two ${suitName(sorted[0].suit)} (${formatRank(r1)}-${formatRank(r2)}).`;
    k1 = e1;
    k2 = e2;
    stdTier = 2;
    activeTier = opts.hukamSuit ? (isHukamTrump ? 4 : 2) : opts.colorBeatsSequence ? 3 : 2;
  } else {
    category = 'high-card';
    categoryLabel = 'High Card';
    shortLabel = `High Card · ${formatRank(r1)}-${formatRank(r2)}`;
    plainEnglish = `No combo — ${rankName(r1)} high (${formatRank(r1)}-${formatRank(r2)}).`;
    k1 = e1;
    k2 = e2;
    stdTier = 1;
    activeTier = 1;
  }

  const standardScore = encodeScore(stdTier, k1, k2, 0);
  const rawActiveScore = encodeScore(activeTier, k1, k2, 0);
  const score = opts.isLowball ? MAX_STANDARD_SCORE - rawActiveScore : rawActiveScore;

  if (opts.isLowball) {
    if (category === 'high-card' && r1 === 4 && r2 === 2) {
      plainEnglish = 'Lowball Jackpot! 4-2 High Card is the lowest possible 2-card hand!';
    } else if (category === 'high-card') {
      plainEnglish = `Lowball: ${formatRank(r1)}-${formatRank(r2)} High Card — low cards win in Lowball!`;
    } else {
      plainEnglish = `Lowball: ${shortLabel} — higher-ranked combos are weaker in Lowball.`;
    }
  }

  return {
    category,
    categoryLabel,
    shortLabel,
    plainEnglish,
    score,
    standardScore,
  };
}

function pickDistinctSuits(used: Suit[], count: number): Suit[] {
  const result: Suit[] = [];
  for (const s of SUITS) {
    if (!used.includes(s)) {
      result.push(s);
      if (result.length === count) return result;
    }
  }
  for (const s of SUITS) {
    if (result.length < count) result.push(s);
  }
  return result;
}

function getWildSourceLabel(variation: VariationDefinition): string {
  switch (variation.id) {
    case 'ak47':
    case 'blind-ak47':
    case 'ak47-muflis':
      return 'AK47 Wild';
    case '1942-love-story':
      return '1942 Wild';
    case 'royal-joker':
      return 'Royal Wild';
    case 'odd-jokers':
      return 'Lucky Odd Wild';
    case 'red-jacks-wild':
      return 'One-Eyed Royal Wild';
    case 'two-plus-joker':
      return 'Golden Joker';
    case 'kiss-miss-bliss':
    case 'double-kiss-bliss':
      return 'Kiss Wild';
    case '999-joker':
      return '999 Wild';
    case 'blackjack-21-joker':
      return '21 Wild';
    default:
      if (variation.boardWildMode === 'center-pivot-rank' || variation.boardWildMode === 'center-pivot-hukam') {
        return 'Pivot Wild';
      }
      if (variation.boardWildMode === 'peak-card-wild') return 'Summit Wild';
      if (variation.boardWildMode === 'board-pair-wild') return 'Felt Kiss Wild';
      if (variation.boardWildMode === 'lowest-board-rank') return 'Board Low Wild';
      if (variation.boardWildMode === 'highest-board-rank') return 'Board High Wild';
      if (variation.openJokerMode === 'suit') return 'Suit Wild';
      if (variation.openJokerMode === 'plus-one-and-rank') return 'Up-Ladder Wild';
      if (variation.openJokerMode === 'minus-one-and-rank') return 'Down-Ladder Wild';
      if (variation.openJokerMode === 'neighbors' || variation.openJokerMode === 'hukam-neighbors') {
        return 'Neighbor Wild';
      }
      if (variation.openJokerMode === 'plus-one') return 'Next-Up Wild';
      if (variation.openJokerMode === 'minus-one') return 'Step-Down Wild';
      if (variation.openJokerMode === 'hukam') return 'Hukam Wild';
      if (variation.openJokerMode === 'digit-7') return '777 Wild';
      if (variation.openJokerMode === 'baccarat-wild') return 'Baccarat Wild';
      if (variation.wildSuits && variation.wildSuits.length > 0) return 'Wild Suit';
      if (variation.hasOpenJokerCard && variation.openJokerMode !== 'poison-rank') {
        return variation.isLowball ? 'Lowball Wild' : 'Open Joker';
      }
      if (variation.hasDealerWildRank) return 'Picked Wild';
      if (variation.personalWildMode === 'lowest') return 'Lowest Card Wild';
      if (variation.personalWildMode === 'highest') return 'Highest Card Wild';
      if (variation.personalWildMode === 'middle') return 'Middle Card Wild';
      if (variation.personalWildMode === 'second-highest') return '2nd-High Wild';
      if (variation.personalWildMode === 'second-lowest') return '2nd-Low Wild';
      if (variation.personalWildMode === 'lone-color') return 'Odd Color Wild';
      if (variation.personalWildMode === 'neighbor-kiss') return 'Touch Wild';
      return 'Wild Card';
  }
}

function makeSubReason(
  sourceLabel: string,
  becomesRank: Rank,
  becomesSuit: Suit,
  categoryLabel: string
): string {
  return `${sourceLabel} → ${formatCardShort(becomesRank, becomesSuit)} for ${categoryLabel}`;
}

function evaluateSubset3(
  cards: [Card, Card, Card],
  wildIds: Set<string>,
  variation: VariationDefinition,
  opts: RankOpts
): EvaluatedHand {
  const wilds: Card[] = [];
  const normals: ConcreteCard[] = [];

  for (const c of cards) {
    if (wildIds.has(c.id) || c.isPrintedJoker || c.rank === 0 || c.suit === 'joker') {
      wilds.push(c);
    } else {
      normals.push({ rank: c.rank, suit: c.suit });
    }
  }

  const bestCardIds = cards.map((c) => c.id);
  const sourceLabel = getWildSourceLabel(variation);

  if (wilds.length === 0) {
    const res = evaluateConcrete3(normals[0], normals[1], normals[2], opts);
    return {
      ...res,
      bestCardIds,
      wildSubstitutions: [],
    };
  }

  if (wilds.length === 3) {
    if (opts.isLowball) {
      const target: [ConcreteCard, ConcreteCard, ConcreteCard] = opts.aceLowOnly
        ? [
            { rank: 4, suit: 'spades' },
            { rank: 2, suit: 'hearts' },
            { rank: 14, suit: 'diamonds' },
          ]
        : [
            { rank: 5, suit: 'spades' },
            { rank: 3, suit: 'hearts' },
            { rank: 2, suit: 'diamonds' },
          ];
      const res = evaluateConcrete3(target[0], target[1], target[2], opts);
      return {
        ...res,
        bestCardIds,
        wildSubstitutions: wilds.map((w, i) => ({
          originalCardId: w.id,
          becomesRank: target[i].rank,
          becomesSuit: target[i].suit,
          reason: makeSubReason(sourceLabel, target[i].rank, target[i].suit, res.categoryLabel),
        })),
      };
    }

    const topRank: Rank = opts.aceLowOnly ? 13 : 14;
    const trumpSuit: Suit = opts.hukamSuit ?? 'spades';
    const target: [ConcreteCard, ConcreteCard, ConcreteCard] = opts.pureSeqBeatsTrail
      ? opts.aceLowOnly
        ? [
            { rank: 13, suit: trumpSuit },
            { rank: 12, suit: trumpSuit },
            { rank: 11, suit: trumpSuit },
          ]
        : [
            { rank: 14, suit: trumpSuit },
            { rank: 13, suit: trumpSuit },
            { rank: 12, suit: trumpSuit },
          ]
      : [
          { rank: topRank, suit: 'spades' },
          { rank: topRank, suit: 'hearts' },
          { rank: topRank, suit: 'diamonds' },
        ];
    const res = evaluateConcrete3(target[0], target[1], target[2], opts);
    return {
      ...res,
      plainEnglish: `${res.plainEnglish} (Powered by 3 wildcards!)`,
      bestCardIds,
      wildSubstitutions: wilds.map((w, i) => ({
        originalCardId: w.id,
        becomesRank: target[i].rank,
        becomesSuit: target[i].suit,
        reason: makeSubReason(sourceLabel, target[i].rank, target[i].suit, res.categoryLabel),
      })),
    };
  }

  if (wilds.length === 2) {
    const n = normals[0];
    if (!opts.isLowball) {
      let s1: ConcreteCard;
      let s2: ConcreteCard;
      if (opts.pureSeqBeatsTrail) {
        // Pure Sequence beats Trail: build the highest possible Pure Sequence in n.suit containing n.rank
        let pairRanks: [Rank, Rank];
        if (opts.aceLowOnly) {
          if (n.rank === 14) pairRanks = [2, 3];
          else if (n.rank === 13) pairRanks = [12, 11];
          else if (n.rank === 12) pairRanks = [13, 11];
          else pairRanks = [(n.rank + 1) as Rank, (n.rank + 2) as Rank];
        } else {
          if (n.rank === 14) pairRanks = [13, 12];
          else if (n.rank === 13) pairRanks = [14, 12];
          else if (n.rank === 12) pairRanks = [14, 13];
          else if (n.rank === 2) pairRanks = [14, 3];
          else if (n.rank === 3) pairRanks = [14, 2];
          else pairRanks = [(n.rank + 1) as Rank, (n.rank + 2) as Rank];
        }
        s1 = { rank: pairRanks[0], suit: n.suit };
        s2 = { rank: pairRanks[1], suit: n.suit };
      } else {
        const suits = pickDistinctSuits([n.suit], 2);
        s1 = { rank: n.rank, suit: suits[0] };
        s2 = { rank: n.rank, suit: suits[1] };
      }
      const res = evaluateConcrete3(n, s1, s2, opts);
      return {
        ...res,
        plainEnglish: `${res.plainEnglish} (Powered by 2 wildcards!)`,
        bestCardIds,
        wildSubstitutions: [
          {
            originalCardId: wilds[0].id,
            becomesRank: s1.rank,
            becomesSuit: s1.suit,
            reason: makeSubReason(sourceLabel, s1.rank, s1.suit, res.categoryLabel),
          },
          {
            originalCardId: wilds[1].id,
            becomesRank: s2.rank,
            becomesSuit: s2.suit,
            reason: makeSubReason(sourceLabel, s2.rank, s2.suit, res.categoryLabel),
          },
        ],
      };
    }

    // Lowball with 2 wilds: search lowest distinct ranks & mixed suits (avoiding hukam suit)
    let bestEval: ConcreteEval | null = null;
    let bestSub1: ConcreteCard = { rank: 2, suit: 'spades' };
    let bestSub2: ConcreteCard = { rank: 3, suit: 'hearts' };
    const lowRanks: Rank[] = opts.aceLowOnly ? [14, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7];
    const avoidSuits: Suit[] = opts.hukamSuit ? [n.suit, opts.hukamSuit] : [n.suit];
    const suits = pickDistinctSuits(avoidSuits, 2);
    for (const r1 of lowRanks) {
      for (const r2 of lowRanks) {
        if (r1 === r2) continue;
        const c1: ConcreteCard = { rank: r1, suit: suits[0] };
        const c2: ConcreteCard = { rank: r2, suit: suits[1] };
        const ev = evaluateConcrete3(n, c1, c2, opts);
        if (!bestEval || ev.score > bestEval.score) {
          bestEval = ev;
          bestSub1 = c1;
          bestSub2 = c2;
        }
      }
    }
    const finalEval = bestEval!;
    return {
      ...finalEval,
      bestCardIds,
      wildSubstitutions: [
        {
          originalCardId: wilds[0].id,
          becomesRank: bestSub1.rank,
          becomesSuit: bestSub1.suit,
          reason: makeSubReason(sourceLabel, bestSub1.rank, bestSub1.suit, finalEval.categoryLabel),
        },
        {
          originalCardId: wilds[1].id,
          becomesRank: bestSub2.rank,
          becomesSuit: bestSub2.suit,
          reason: makeSubReason(sourceLabel, bestSub2.rank, bestSub2.suit, finalEval.categoryLabel),
        },
      ],
    };
  }

  // wilds.length === 1: exhaustive 52-card search for guaranteed mathematical optimality
  const a = normals[0];
  const b = normals[1];
  let bestEval: ConcreteEval | null = null;
  let bestSub: ConcreteCard = { rank: 14, suit: 'spades' };
  let bestIsDuplicate = true;

  for (const rank of RANKS_DESC) {
    for (const suit of SUITS) {
      const cand: ConcreteCard = { rank, suit };
      const isDuplicate =
        (a.rank === rank && a.suit === suit) || (b.rank === rank && b.suit === suit);
      const ev = evaluateConcrete3(a, b, cand, opts);

      if (
        !bestEval ||
        ev.score > bestEval.score ||
        (ev.score === bestEval.score && bestIsDuplicate && !isDuplicate)
      ) {
        bestEval = ev;
        bestSub = cand;
        bestIsDuplicate = isDuplicate;
      }
    }
  }

  const finalEval = bestEval!;
  return {
    ...finalEval,
    plainEnglish: `${finalEval.plainEnglish} (${sourceLabel} → ${formatCardShort(bestSub.rank, bestSub.suit)})`,
    bestCardIds,
    wildSubstitutions: [
      {
        originalCardId: wilds[0].id,
        becomesRank: bestSub.rank,
        becomesSuit: bestSub.suit,
        reason: makeSubReason(sourceLabel, bestSub.rank, bestSub.suit, finalEval.categoryLabel),
      },
    ],
  };
}

function evaluateSubset2(
  cards: [Card, Card],
  wildIds: Set<string>,
  variation: VariationDefinition,
  opts: RankOpts
): EvaluatedHand {
  const wilds: Card[] = [];
  const normals: ConcreteCard[] = [];

  for (const c of cards) {
    if (wildIds.has(c.id) || c.isPrintedJoker || c.rank === 0 || c.suit === 'joker') {
      wilds.push(c);
    } else {
      normals.push({ rank: c.rank, suit: c.suit });
    }
  }

  const bestCardIds = cards.map((c) => c.id);
  const sourceLabel = getWildSourceLabel(variation);

  if (wilds.length === 0) {
    const res = evaluateConcrete2(normals[0], normals[1], opts);
    return {
      ...res,
      bestCardIds,
      wildSubstitutions: [],
    };
  }

  if (wilds.length === 2) {
    const topRank: Rank = opts.aceLowOnly ? 13 : 14;
    const target: [ConcreteCard, ConcreteCard] = opts.isLowball
      ? opts.aceLowOnly
        ? [
            { rank: 3, suit: 'spades' },
            { rank: 14, suit: 'hearts' },
          ]
        : [
            { rank: 4, suit: 'spades' },
            { rank: 2, suit: 'hearts' },
          ]
      : [
          { rank: topRank, suit: 'spades' },
          { rank: topRank, suit: 'hearts' },
        ];
    const res = evaluateConcrete2(target[0], target[1], opts);
    return {
      ...res,
      plainEnglish: `${res.plainEnglish} (Powered by 2 wildcards!)`,
      bestCardIds,
      wildSubstitutions: wilds.map((w, i) => ({
        originalCardId: w.id,
        becomesRank: target[i].rank,
        becomesSuit: target[i].suit,
        reason: makeSubReason(sourceLabel, target[i].rank, target[i].suit, res.categoryLabel),
      })),
    };
  }

  const a = normals[0];
  let bestEval: ConcreteEval | null = null;
  let bestSub: ConcreteCard = { rank: a.rank, suit: pickDistinctSuits([a.suit], 1)[0] };
  let bestIsDuplicate = true;

  for (const rank of RANKS_DESC) {
    for (const suit of SUITS) {
      const cand: ConcreteCard = { rank, suit };
      const isDuplicate = a.rank === rank && a.suit === suit;
      const ev = evaluateConcrete2(a, cand, opts);

      if (
        !bestEval ||
        ev.score > bestEval.score ||
        (ev.score === bestEval.score && bestIsDuplicate && !isDuplicate)
      ) {
        bestEval = ev;
        bestSub = cand;
        bestIsDuplicate = isDuplicate;
      }
    }
  }

  const finalEval = bestEval!;
  return {
    ...finalEval,
    plainEnglish: `${finalEval.plainEnglish} (${sourceLabel} → ${formatCardShort(bestSub.rank, bestSub.suit)})`,
    bestCardIds,
    wildSubstitutions: [
      {
        originalCardId: wilds[0].id,
        becomesRank: bestSub.rank,
        becomesSuit: bestSub.suit,
        reason: makeSubReason(sourceLabel, bestSub.rank, bestSub.suit, finalEval.categoryLabel),
      },
    ],
  };
}

// ---------- SPECIAL SCORING MODES: 999 / 000 / 555 / BLACKJACK 21 / BACCARAT 9 ----------

function evaluate999Hand(
  pool: Card[],
  openJokerCard?: Card | null,
  isWild999 = false
): EvaluatedHand {
  const wildRank =
    isWild999 && openJokerCard && openJokerCard.rank !== 0 ? openJokerCard.rank : null;
  const isWildCard = (c: Card) =>
    Boolean(c.isPrintedJoker || c.rank === 0 || (wildRank !== null && c.rank === wildRank));
  const digitOf = (c: Card) => (isWildCard(c) ? 9 : card999Digit(c));

  const sorted = [...pool].sort((a, b) => {
    const diff = digitOf(b) - digitOf(a);
    if (diff !== 0) return diff;
    const aWild = isWildCard(a) ? 1 : 0;
    const bWild = isWildCard(b) ? 1 : 0;
    if (aWild !== bWild) return aWild - bWild;
    return b.rank - a.rank;
  });

  const buildWildSubs = (chosen: Card[]) =>
    chosen
      .filter((c) => isWildCard(c) && c.rank !== 9)
      .map((c) => ({
        originalCardId: c.id,
        becomesRank: 9 as Rank,
        becomesSuit: (c.suit === 'joker' ? 'spades' : c.suit) as Suit,
        displayLabel: '9',
        reason: '999 Wild → Digit 9',
      }));

  if (sorted.length === 2) {
    const chosen = [sorted[0], sorted[1]];
    const value = digitOf(chosen[0]) * 10 + digitOf(chosen[1]);
    const formatted = String(value).padStart(2, '0');
    const gap = 99 - value;
    const wildSubstitutions = buildWildSubs(chosen);
    return {
      category: 'number-999',
      categoryLabel: 'Number 999',
      shortLabel: `${formatted} / 99`,
      plainEnglish:
        gap === 0
          ? 'Perfect 99! Maximum possible 2-card score!'
          : `Arranged as ${formatted} — ${gap} away from 99!${wildSubstitutions.length > 0 ? ' (Boosted by Wild 9!)' : ''}`,
      score: value,
      standardScore: value,
      bestCardIds: chosen.map((c) => c.id),
      wildSubstitutions,
      number999Value: value,
    };
  }

  const top3 = sorted.slice(0, 3);
  const value = digitOf(top3[0]) * 100 + digitOf(top3[1]) * 10 + digitOf(top3[2]);
  const formatted = String(value).padStart(3, '0');
  const gap = 999 - value;
  const wildSubstitutions = buildWildSubs(top3);

  return {
    category: 'number-999',
    categoryLabel: 'Number 999',
    shortLabel: `${formatted} / 999`,
    plainEnglish:
      gap === 0
        ? 'Jackpot 999! The highest possible number!'
        : `Arranged as ${formatted} — just ${gap} away from 999!${wildSubstitutions.length > 0 ? ' (Boosted by Wild 9!)' : ''}`,
    score: value,
    standardScore: value,
    bestCardIds: top3.map((c) => c.id),
    wildSubstitutions,
    number999Value: value,
  };
}

function evaluate000Hand(pool: Card[]): EvaluatedHand {
  const sorted = [...pool].sort((a, b) => {
    const diff = card999Digit(a) - card999Digit(b);
    if (diff !== 0) return diff;
    return a.rank - b.rank;
  });

  if (sorted.length === 2) {
    const chosen = [sorted[0], sorted[1]];
    const value = card999Digit(chosen[0]) * 10 + card999Digit(chosen[1]);
    const formatted = String(value).padStart(2, '0');
    return {
      category: 'number-999',
      categoryLabel: 'Zero Hunt 000',
      shortLabel: `${formatted} → 00`,
      plainEnglish:
        value === 0
          ? 'Perfect 00! Unbeatable 2-card Zero Hunt!'
          : `Arranged lowest-first as ${formatted} — ${value} away from 00!`,
      score: 99 - value,
      standardScore: 99 - value,
      bestCardIds: chosen.map((c) => c.id),
      wildSubstitutions: [],
      number999Value: value,
    };
  }

  const low3 = sorted.slice(0, 3);
  const value = card999Digit(low3[0]) * 100 + card999Digit(low3[1]) * 10 + card999Digit(low3[2]);
  const formatted = String(value).padStart(3, '0');
  return {
    category: 'number-999',
    categoryLabel: 'Zero Hunt 000',
    shortLabel: `${formatted} → 000`,
    plainEnglish:
      value === 0
        ? 'Jackpot 000! Three zero-value cards — unbeatable!'
        : `Arranged lowest-first as ${formatted} — only ${value} away from 000!`,
    score: 999 - value,
    standardScore: 999 - value,
    bestCardIds: low3.map((c) => c.id),
    wildSubstitutions: [],
    number999Value: value,
  };
}

function evaluate555Hand(pool: Card[]): EvaluatedHand {
  if (pool.length === 2) {
    const d0 = card999Digit(pool[0]);
    const d1 = card999Digit(pool[1]);
    const cands = [d0 * 10 + d1, d1 * 10 + d0];
    cands.sort((a, b) => {
      const da = Math.abs(a - 55);
      const db = Math.abs(b - 55);
      return da !== db ? da - db : b - a;
    });
    const bestVal = cands[0];
    const dist = Math.abs(bestVal - 55);
    const formatted = String(bestVal).padStart(2, '0');
    return {
      category: 'number-999',
      categoryLabel: 'Bulls-Eye 555',
      shortLabel: `${formatted} (±${dist})`,
      plainEnglish:
        dist === 0
          ? 'Bulls-Eye 55! Exact target hit!'
          : `Best arrangement is ${formatted} — ${dist} away from 55!`,
      score: (1000 - dist) * 1000 + bestVal,
      standardScore: (1000 - dist) * 1000 + bestVal,
      bestCardIds: [pool[0].id, pool[1].id],
      wildSubstitutions: [],
      number999Value: bestVal,
    };
  }

  let bestVal = 0;
  let bestDist = Infinity;
  let bestIds: string[] = [pool[0].id, pool[1].id, pool[2].id];
  const n = pool.length;

  for (let i = 0; i < n - 2; i++) {
    for (let j = i + 1; j < n - 1; j++) {
      for (let k = j + 1; k < n; k++) {
        const d = [card999Digit(pool[i]), card999Digit(pool[j]), card999Digit(pool[k])];
        const perms = [
          d[0] * 100 + d[1] * 10 + d[2],
          d[0] * 100 + d[2] * 10 + d[1],
          d[1] * 100 + d[0] * 10 + d[2],
          d[1] * 100 + d[2] * 10 + d[0],
          d[2] * 100 + d[0] * 10 + d[1],
          d[2] * 100 + d[1] * 10 + d[0],
        ];
        for (const val of perms) {
          const dist = Math.abs(val - 555);
          if (dist < bestDist || (dist === bestDist && val > bestVal)) {
            bestDist = dist;
            bestVal = val;
            bestIds = [pool[i].id, pool[j].id, pool[k].id];
          }
        }
      }
    }
  }

  const formatted = String(bestVal).padStart(3, '0');
  const score = (1000 - bestDist) * 1000 + bestVal;
  return {
    category: 'number-999',
    categoryLabel: 'Bulls-Eye 555',
    shortLabel: bestDist === 0 ? '555 BULLSEYE!' : `${formatted} (±${bestDist})`,
    plainEnglish:
      bestDist === 0
        ? 'Exact 555 Bulls-Eye! Unbeatable dead-center score!'
        : `Arranged as ${formatted} — just ${bestDist} away from 555!`,
    score,
    standardScore: score,
    bestCardIds: bestIds,
    wildSubstitutions: [],
    number999Value: bestVal,
  };
}

function evaluateBlackjackSubset(
  cards: Card[],
  openJokerCard?: Card | null,
  hasWild = false
): EvaluatedHand {
  const wildRank = hasWild && openJokerCard && openJokerCard.rank !== 0 ? openJokerCard.rank : null;
  const wildCards: Card[] = [];
  let fixedSum = 0;
  let aceCount = 0;

  for (const c of cards) {
    if (c.isPrintedJoker || c.rank === 0 || (wildRank !== null && c.rank === wildRank)) {
      wildCards.push(c);
    } else if (c.rank === 14) {
      aceCount++;
    } else if (c.rank >= 10) {
      fixedSum += 10;
    } else {
      fixedSum += c.rank;
    }
  }

  // Possible base sums from fixed + aces (each ace is 1 or 11)
  const aceSums = new Set<number>([fixedSum]);
  for (let a = 0; a < aceCount; a++) {
    const next = new Set<number>();
    for (const s of aceSums) {
      next.add(s + 1);
      next.add(s + 11);
    }
    aceSums.clear();
    for (const s of next) aceSums.add(s);
  }

  let bestTotal = 999;
  let bestScore = -1;
  let bestWildVals: number[] = [];

  const scoreTotal = (total: number) =>
    total <= 21 ? 1000 + total * 10 : Math.max(1, 500 - total);

  if (wildCards.length === 0) {
    for (const s of aceSums) {
      const sc = scoreTotal(s);
      if (sc > bestScore) {
        bestScore = sc;
        bestTotal = s;
      }
    }
  } else if (wildCards.length === 1) {
    for (const s of aceSums) {
      for (let v = 1; v <= 11; v++) {
        const tot = s + v;
        const sc = scoreTotal(tot);
        if (sc > bestScore) {
          bestScore = sc;
          bestTotal = tot;
          bestWildVals = [v];
        }
      }
    }
  } else if (wildCards.length === 2) {
    for (const s of aceSums) {
      for (let v1 = 1; v1 <= 11; v1++) {
        for (let v2 = 1; v2 <= 11; v2++) {
          const tot = s + v1 + v2;
          const sc = scoreTotal(tot);
          if (sc > bestScore) {
            bestScore = sc;
            bestTotal = tot;
            bestWildVals = [v1, v2];
          }
        }
      }
    }
  } else {
    // 3 wilds -> exact 21 (e.g. 10 + 10 + 1)
    bestTotal = 21;
    bestScore = scoreTotal(21);
    bestWildVals = [10, 10, 1];
  }

  const wildSubstitutions = wildCards.map((w, idx) => {
    const val = bestWildVals[idx] ?? 10;
    const becomesRank: Rank = val === 1 || val === 11 ? 14 : (val as Rank);
    return {
      originalCardId: w.id,
      becomesRank,
      becomesSuit: (w.suit === 'joker' ? 'spades' : w.suit) as Suit,
      displayLabel: `+${val}`,
      reason: `21 Wild → Value ${val}`,
    };
  });

  const isBust = bestTotal > 21;
  const shortLabel = isBust
    ? `BUST (${bestTotal})`
    : bestTotal === 21
      ? '21 BLACKJACK!'
      : `Total ${bestTotal} / 21`;
  const plainEnglish = isBust
    ? `Busted at ${bestTotal} (over 21) — loses to any hand 21 or under.`
    : bestTotal === 21
      ? `Perfect 21! Maximum Blackjack Flash score!${wildSubstitutions.length > 0 ? ' (Crafted with 21 Wild!)' : ''}`
      : `Total of ${bestTotal} — ${21 - bestTotal} away from 21 without busting.${wildSubstitutions.length > 0 ? ' (Boosted by 21 Wild!)' : ''}`;

  return {
    category: 'blackjack-21',
    categoryLabel: isBust ? 'Bust' : '21 Flash',
    shortLabel,
    plainEnglish,
    score: bestScore,
    standardScore: bestScore,
    bestCardIds: cards.map((c) => c.id),
    wildSubstitutions,
  };
}

function evaluate777Hand(
  pool: Card[],
  openJokerCard?: Card | null,
  isWild777 = false
): EvaluatedHand {
  const wildRank =
    isWild777 && openJokerCard && openJokerCard.rank !== 0 ? openJokerCard.rank : null;
  const isWildCard = (c: Card) =>
    Boolean(c.isPrintedJoker || c.rank === 0 || (wildRank !== null && c.rank === wildRank));
  const digitOf = (c: Card) => (isWildCard(c) ? 7 : card999Digit(c));

  const buildWildSubs = (chosen: Card[]) =>
    chosen
      .filter((c) => isWildCard(c) && c.rank !== 7)
      .map((c) => ({
        originalCardId: c.id,
        becomesRank: 7 as Rank,
        becomesSuit: (c.suit === 'joker' ? 'spades' : c.suit) as Suit,
        displayLabel: '7',
        reason: '777 Wild → Digit 7',
      }));

  if (pool.length === 2) {
    const d0 = digitOf(pool[0]);
    const d1 = digitOf(pool[1]);
    const cands = [d0 * 10 + d1, d1 * 10 + d0];
    cands.sort((a, b) => {
      const da = Math.abs(a - 77);
      const db = Math.abs(b - 77);
      return da !== db ? da - db : b - a;
    });
    const bestVal = cands[0];
    const dist = Math.abs(bestVal - 77);
    const formatted = String(bestVal).padStart(2, '0');
    const wildSubstitutions = buildWildSubs(pool);
    return {
      category: 'number-999',
      categoryLabel: 'Lucky 777',
      shortLabel: dist === 0 ? '77 JACKPOT!' : `${formatted} (±${dist})`,
      plainEnglish:
        dist === 0
          ? 'Exact 77! Maximum 2-card Lucky 777 jackpot!'
          : `Best arrangement is ${formatted} — ${dist} away from 77!${wildSubstitutions.length > 0 ? ' (Boosted by Wild 7!)' : ''}`,
      score: (1000 - dist) * 1000 + bestVal,
      standardScore: (1000 - dist) * 1000 + bestVal,
      bestCardIds: [pool[0].id, pool[1].id],
      wildSubstitutions,
      number999Value: bestVal,
    };
  }

  let bestVal = 0;
  let bestDist = Infinity;
  let bestCards: Card[] = [pool[0], pool[1], pool[2]];
  const n = pool.length;

  for (let i = 0; i < n - 2; i++) {
    for (let j = i + 1; j < n - 1; j++) {
      for (let k = j + 1; k < n; k++) {
        const d = [digitOf(pool[i]), digitOf(pool[j]), digitOf(pool[k])];
        const perms = [
          d[0] * 100 + d[1] * 10 + d[2],
          d[0] * 100 + d[2] * 10 + d[1],
          d[1] * 100 + d[0] * 10 + d[2],
          d[1] * 100 + d[2] * 10 + d[0],
          d[2] * 100 + d[0] * 10 + d[1],
          d[2] * 100 + d[1] * 10 + d[0],
        ];
        for (const val of perms) {
          const dist = Math.abs(val - 777);
          if (dist < bestDist || (dist === bestDist && val > bestVal)) {
            bestDist = dist;
            bestVal = val;
            bestCards = [pool[i], pool[j], pool[k]];
          }
        }
      }
    }
  }

  const formatted = String(bestVal).padStart(3, '0');
  const score = (1000 - bestDist) * 1000 + bestVal;
  const wildSubstitutions = buildWildSubs(bestCards);
  return {
    category: 'number-999',
    categoryLabel: 'Lucky 777',
    shortLabel: bestDist === 0 ? '777 JACKPOT!' : `${formatted} (±${bestDist})`,
    plainEnglish:
      bestDist === 0
        ? 'Triple Sevens (777)! Unbeatable Lucky 777 jackpot!'
        : `Arranged as ${formatted} — just ${bestDist} away from 777!${wildSubstitutions.length > 0 ? ' (Boosted by Wild 7!)' : ''}`,
    score,
    standardScore: score,
    bestCardIds: bestCards.map((c) => c.id),
    wildSubstitutions,
    number999Value: bestVal,
  };
}

function evaluate27Subset(
  cards: Card[],
  openJokerCard?: Card | null,
  hasWild = false
): EvaluatedHand {
  const wildRank = hasWild && openJokerCard && openJokerCard.rank !== 0 ? openJokerCard.rank : null;
  const wildCards: Card[] = [];
  let fixedSum = 0;
  let aceCount = 0;

  for (const c of cards) {
    if (c.isPrintedJoker || c.rank === 0 || (wildRank !== null && c.rank === wildRank)) {
      wildCards.push(c);
    } else if (c.rank === 14) {
      aceCount++;
    } else if (c.rank >= 10) {
      fixedSum += 10;
    } else {
      fixedSum += c.rank;
    }
  }

  const aceSums = new Set<number>([fixedSum]);
  for (let a = 0; a < aceCount; a++) {
    const next = new Set<number>();
    for (const s of aceSums) {
      next.add(s + 1);
      next.add(s + 11);
    }
    aceSums.clear();
    for (const s of next) aceSums.add(s);
  }

  let bestTotal = 999;
  let bestScore = -1;
  let bestWildVals: number[] = [];

  const scoreTotal = (total: number) =>
    total <= 27 ? 1000 + total * 10 : Math.max(1, 500 - total);

  if (wildCards.length === 0) {
    for (const s of aceSums) {
      const sc = scoreTotal(s);
      if (sc > bestScore) {
        bestScore = sc;
        bestTotal = s;
      }
    }
  } else if (wildCards.length === 1) {
    for (const s of aceSums) {
      for (let v = 1; v <= 11; v++) {
        const tot = s + v;
        const sc = scoreTotal(tot);
        if (sc > bestScore) {
          bestScore = sc;
          bestTotal = tot;
          bestWildVals = [v];
        }
      }
    }
  } else if (wildCards.length === 2) {
    for (const s of aceSums) {
      for (let v1 = 1; v1 <= 11; v1++) {
        for (let v2 = 1; v2 <= 11; v2++) {
          const tot = s + v1 + v2;
          const sc = scoreTotal(tot);
          if (sc > bestScore) {
            bestScore = sc;
            bestTotal = tot;
            bestWildVals = [v1, v2];
          }
        }
      }
    }
  } else {
    bestTotal = 27;
    bestScore = scoreTotal(27);
    bestWildVals = [10, 10, 7];
  }

  const wildSubstitutions = wildCards.map((w, idx) => {
    const val = bestWildVals[idx] ?? 10;
    const becomesRank: Rank = val === 1 || val === 11 ? 14 : (val as Rank);
    return {
      originalCardId: w.id,
      becomesRank,
      becomesSuit: (w.suit === 'joker' ? 'spades' : w.suit) as Suit,
      displayLabel: `+${val}`,
      reason: `27 Wild → Value ${val}`,
    };
  });

  const isBust = bestTotal > 27;
  const shortLabel = isBust
    ? `BUST (${bestTotal})`
    : bestTotal === 27
      ? '27 SATTAIS!'
      : `Total ${bestTotal} / 27`;
  const plainEnglish = isBust
    ? `Busted at ${bestTotal} (over 27) — loses to any hand 27 or under.`
    : bestTotal === 27
      ? `Perfect 27 (Sattais)! Maximum possible 27 Flash score!${wildSubstitutions.length > 0 ? ' (Crafted with Wild!)' : ''}`
      : `Total of ${bestTotal} — ${27 - bestTotal} away from 27 without busting.${wildSubstitutions.length > 0 ? ' (Boosted by Wild!)' : ''}`;

  return {
    category: 'twenty-seven',
    categoryLabel: isBust ? 'Bust' : '27 Flash',
    shortLabel,
    plainEnglish,
    score: bestScore,
    standardScore: bestScore,
    bestCardIds: cards.map((c) => c.id),
    wildSubstitutions,
  };
}

function evaluatePointSumSubset(cards: Card[], variation: VariationDefinition): EvaluatedHand {
  const isGolf = variation.pointSumAceValue === 1;
  const cardPts = (c: Card): number => {
    if (c.isPrintedJoker || c.rank === 0) return variation.isLowball ? 1 : isGolf ? 10 : 14;
    if (isGolf) {
      if (c.rank === 14) return 1;
      if (c.rank >= 10) return 10;
      return c.rank;
    }
    return c.rank; // 2..10, J=11, Q=12, K=13, A=14
  };

  const total = cards.reduce((acc, c) => acc + cardPts(c), 0);
  const score = variation.isLowball ? 1000 - total : total;
  const maxPossible = cards.length * (isGolf ? 10 : 14);
  const minPossible = cards.length * (isGolf ? 1 : 2);

  return {
    category: 'point-sum',
    categoryLabel: isGolf ? 'Golf Points' : 'Point Sum',
    shortLabel: `${total} pts`,
    plainEnglish: variation.isLowball
      ? total === minPossible
        ? `Perfect ${total} points! Lowest possible Golf score!`
        : `Total of ${total} points (A=1, 2–10=face, J/Q/K=10) — lowest sum wins!`
      : total === maxPossible
        ? `Maximum ${total} points! Unbeatable High Points total!`
        : `Total of ${total} points (2–10, J=11, Q=12, K=13, A=14) — highest total wins!`,
    score,
    standardScore: total,
    bestCardIds: cards.map((c) => c.id),
    wildSubstitutions: [],
  };
}

function evaluateBaccaratSubset(
  cards: Card[],
  openJokerCard?: Card | null,
  hasWild = false
): EvaluatedHand {
  const wildRank = hasWild && openJokerCard && openJokerCard.rank !== 0 ? openJokerCard.rank : null;
  const wildCards: Card[] = [];
  let fixedSum = 0;

  for (const c of cards) {
    if (c.isPrintedJoker || c.rank === 0 || (wildRank !== null && c.rank === wildRank)) {
      wildCards.push(c);
    } else {
      fixedSum += cardBaccaratValue(c);
    }
  }

  let modVal = fixedSum % 10;
  let totalSum = fixedSum;
  const wildSubstitutions: EvaluatedHand['wildSubstitutions'] = [];

  if (wildCards.length > 0) {
    // Pick optimal digit for the first wild to reach 9 mod 10; extra wilds become 0
    const needed = (9 - (fixedSum % 10) + 10) % 10;
    modVal = 9;
    totalSum = fixedSum + needed;
    wildCards.forEach((w, idx) => {
      const d = idx === 0 ? needed : 0;
      const becomesRank: Rank = d === 0 ? 10 : d === 1 ? 14 : (d as Rank);
      wildSubstitutions.push({
        originalCardId: w.id,
        becomesRank,
        becomesSuit: (w.suit === 'joker' ? 'spades' : w.suit) as Suit,
        displayLabel: `+${d}`,
        reason: `Baccarat Wild → Digit ${d}`,
      });
    });
  }

  const sortedRanks = cards.map((c) => (c.rank === 0 ? 14 : c.rank)).sort((a, b) => b - a);
  const r1 = sortedRanks[0] ?? 0;
  const r2 = sortedRanks[1] ?? 0;
  const r3 = sortedRanks[2] ?? 0;
  const score = modVal * 0x1000 + r1 * 0x100 + r2 * 0x10 + r3;

  return {
    category: 'baccarat-9',
    categoryLabel: 'Baccarat 9',
    shortLabel: modVal === 9 ? 'NATURAL 9!' : `Points · ${modVal} / 9`,
    plainEnglish:
      modVal === 9
        ? `Natural 9 (${totalSum} mod 10 = 9) — the #1 Baccarat Flash score!${wildSubstitutions.length > 0 ? ' (Crafted with Baccarat Wild!)' : ''}`
        : `Cards total ${totalSum} → last digit is ${modVal} (closest to 9 wins; high card breaks ties).`,
    score,
    standardScore: score,
    bestCardIds: cards.map((c) => c.id),
    wildSubstitutions,
  };
}

// ---------- STRUCTURED OPEN-BOARD TOPOLOGIES & DYNAMIC BOARD RULES ----------

export interface BoardLine {
  label: string;
  cards: Card[];
}

export function getBoardLines(communityCards: Card[], layout?: BoardLayout): BoardLine[] {
  if (!layout || layout === 'row' || communityCards.length === 0) {
    return communityCards.length > 0 ? [{ label: 'Board', cards: communityCards }] : [];
  }

  if (layout === 'cross' && communityCards.length >= 5) {
    // [0]=Top, [1]=Left, [2]=Center Pivot, [3]=Right, [4]=Bottom
    return [
      { label: 'Horizontal', cards: [communityCards[1], communityCards[2], communityCards[3]] },
      { label: 'Vertical', cards: [communityCards[0], communityCards[2], communityCards[4]] },
    ];
  }

  if (layout === 'x-cross' && communityCards.length >= 5) {
    // [0]=TL, [1]=TR, [2]=Center Pivot, [3]=BL, [4]=BR
    return [
      { label: 'Diagonal ↘', cards: [communityCards[0], communityCards[2], communityCards[4]] },
      { label: 'Diagonal ↙', cards: [communityCards[1], communityCards[2], communityCards[3]] },
    ];
  }

  if (layout === 'dual-row' && communityCards.length >= 6) {
    return [
      { label: 'Track A', cards: [communityCards[0], communityCards[1], communityCards[2]] },
      { label: 'Track B', cards: [communityCards[3], communityCards[4], communityCards[5]] },
    ];
  }

  if (layout === 'pyramid' && communityCards.length >= 6) {
    // Peak [0], Mid [1,2], Base [3,4,5] -> 4 connected downward paths
    return [
      { label: 'Left Edge', cards: [communityCards[0], communityCards[1], communityCards[3]] },
      { label: 'Center-Left', cards: [communityCards[0], communityCards[1], communityCards[4]] },
      { label: 'Center-Right', cards: [communityCards[0], communityCards[2], communityCards[4]] },
      { label: 'Right Edge', cards: [communityCards[0], communityCards[2], communityCards[5]] },
    ];
  }

  if (layout === 'grid-3x3' && communityCards.length >= 9) {
    return [
      { label: 'Row 1', cards: [communityCards[0], communityCards[1], communityCards[2]] },
      { label: 'Row 2', cards: [communityCards[3], communityCards[4], communityCards[5]] },
      { label: 'Row 3', cards: [communityCards[6], communityCards[7], communityCards[8]] },
      { label: 'Col 1', cards: [communityCards[0], communityCards[3], communityCards[6]] },
      { label: 'Col 2', cards: [communityCards[1], communityCards[4], communityCards[7]] },
      { label: 'Col 3', cards: [communityCards[2], communityCards[5], communityCards[8]] },
      { label: 'Diag ↘', cards: [communityCards[0], communityCards[4], communityCards[8]] },
      { label: 'Diag ↙', cards: [communityCards[2], communityCards[4], communityCards[6]] },
    ];
  }

  return [{ label: 'Board', cards: communityCards }];
}

export function getBoardPivotCard(communityCards: Card[], layout?: BoardLayout): Card | null {
  if (communityCards.length === 0) return null;
  if ((layout === 'cross' || layout === 'x-cross') && communityCards.length >= 5) {
    return communityCards[2];
  }
  if (layout === 'grid-3x3' && communityCards.length >= 9) {
    return communityCards[4];
  }
  if (layout === 'pyramid' && communityCards.length >= 1) {
    return communityCards[0];
  }
  return null;
}

export function getBoardDynamicWildRanks(
  communityCards: Card[],
  variation: VariationDefinition
): Rank[] {
  const mode = variation.boardWildMode;
  if (!mode || communityCards.length === 0) return [];
  const normalBoard = communityCards.filter((c) => !c.isPrintedJoker && c.rank !== 0);
  if (normalBoard.length === 0) return [];

  if (mode === 'lowest-board-rank') {
    const minRank = Math.min(...normalBoard.map((c) => c.rank as Rank)) as Rank;
    return [minRank];
  }
  if (mode === 'highest-board-rank') {
    const maxRank = Math.max(...normalBoard.map((c) => c.rank as Rank)) as Rank;
    return [maxRank];
  }
  if (mode === 'center-pivot-rank' || mode === 'center-pivot-hukam') {
    const pivot = getBoardPivotCard(communityCards, variation.boardLayout);
    if (pivot && pivot.rank !== 0) return [pivot.rank as Rank];
    return [];
  }
  if (mode === 'peak-card-wild') {
    const peak = communityCards[0];
    if (peak && peak.rank !== 0) return [peak.rank as Rank];
    return [];
  }
  if (mode === 'board-pair-wild') {
    const counts = new Map<Rank, number>();
    for (const c of normalBoard) {
      const r = c.rank as Rank;
      counts.set(r, (counts.get(r) ?? 0) + 1);
    }
    const pairedRanks: Rank[] = [];
    for (const [r, cnt] of counts.entries()) {
      if (cnt >= 2) pairedRanks.push(r);
    }
    return pairedRanks.sort((a, b) => b - a);
  }

  return [];
}

export function getBoardDynamicHukamSuit(
  communityCards: Card[],
  variation: VariationDefinition
): Suit | null {
  const mode = variation.boardWildMode;
  if (mode === 'center-pivot-hukam') {
    const pivot = getBoardPivotCard(communityCards, variation.boardLayout);
    if (pivot && pivot.suit !== 'joker') return pivot.suit;
  }
  if (mode === 'peak-card-wild') {
    const peak = communityCards[0];
    if (peak && peak.suit !== 'joker') return peak.suit;
  }
  return null;
}

export function getPoisonRank(
  openJokerCard: Card | null | undefined,
  variation: VariationDefinition
): Rank | null {
  if (
    variation.hasOpenJokerCard &&
    variation.openJokerMode === 'poison-rank' &&
    openJokerCard &&
    openJokerCard.rank !== 0
  ) {
    return openJokerCard.rank as Rank;
  }
  return null;
}

// ---------- SUBSET ENUMERATION WITH BOARD CONSTRAINTS ----------

interface CandidateSubset {
  cards: Card[];
  boardLineLabel?: string;
}

function collectRawSubsetsForBoard(
  playerCards: Card[],
  boardCards: Card[],
  constraint: BoardConstraint
): Card[][] {
  const pool = boardCards.length > 0 ? [...playerCards, ...boardCards] : [...playerCards];
  if (pool.length === 2) {
    return [[pool[0], pool[1]]];
  }

  const subsets: Card[][] = [];

  if (
    constraint === 'exact-2-private-1-board' &&
    playerCards.length >= 2 &&
    boardCards.length >= 1
  ) {
    for (let i = 0; i < playerCards.length - 1; i++) {
      for (let j = i + 1; j < playerCards.length; j++) {
        for (let k = 0; k < boardCards.length; k++) {
          subsets.push([playerCards[i], playerCards[j], boardCards[k]]);
        }
      }
    }
    return subsets;
  }

  if (
    constraint === 'exact-1-private-2-board' &&
    playerCards.length >= 1 &&
    boardCards.length >= 2
  ) {
    for (let i = 0; i < playerCards.length; i++) {
      for (let j = 0; j < boardCards.length - 1; j++) {
        for (let k = j + 1; k < boardCards.length; k++) {
          subsets.push([playerCards[i], boardCards[j], boardCards[k]]);
        }
      }
    }
    return subsets;
  }

  if (
    constraint === 'at-least-1-each' &&
    playerCards.length >= 1 &&
    boardCards.length >= 1
  ) {
    // 2 Private + 1 Board
    if (playerCards.length >= 2) {
      for (let i = 0; i < playerCards.length - 1; i++) {
        for (let j = i + 1; j < playerCards.length; j++) {
          for (let k = 0; k < boardCards.length; k++) {
            subsets.push([playerCards[i], playerCards[j], boardCards[k]]);
          }
        }
      }
    }
    // 1 Private + 2 Board
    if (boardCards.length >= 2) {
      for (let i = 0; i < playerCards.length; i++) {
        for (let j = 0; j < boardCards.length - 1; j++) {
          for (let k = j + 1; k < boardCards.length; k++) {
            subsets.push([playerCards[i], boardCards[j], boardCards[k]]);
          }
        }
      }
    }
    if (subsets.length > 0) return subsets;
  }

  const privateIds = new Set(playerCards.map((c) => c.id));
  const requirePrivate = constraint === 'at-least-1-private' && boardCards.length > 0;
  const n = pool.length;

  for (let i = 0; i < n - 2; i++) {
    for (let j = i + 1; j < n - 1; j++) {
      for (let k = j + 1; k < n; k++) {
        if (
          requirePrivate &&
          !privateIds.has(pool[i].id) &&
          !privateIds.has(pool[j].id) &&
          !privateIds.has(pool[k].id)
        ) {
          continue;
        }
        subsets.push([pool[i], pool[j], pool[k]]);
      }
    }
  }

  return subsets;
}

function collectCandidateSubsets(
  playerCards: Card[],
  communityCards: Card[],
  constraint: BoardConstraint,
  boardLayout?: BoardLayout,
  poisonRank: Rank | null = null
): CandidateSubset[] {
  let candidates: CandidateSubset[] = [];

  if (boardLayout && boardLayout !== 'row' && communityCards.length > 0) {
    const lines = getBoardLines(communityCards, boardLayout);
    const seenKeys = new Set<string>();
    for (const line of lines) {
      const lineSubsets = collectRawSubsetsForBoard(playerCards, line.cards, constraint);
      for (const cards of lineSubsets) {
        const key =
          cards.length === 3
            ? `${cards[0].id}|${cards[1].id}|${cards[2].id}`
            : `${cards[0].id}|${cards[1].id}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        candidates.push({ cards, boardLineLabel: line.label });
      }
    }
  } else {
    const raw = collectRawSubsetsForBoard(playerCards, communityCards, constraint);
    candidates = raw.map((cards) => ({ cards }));
  }

  if (poisonRank !== null && candidates.length > 0) {
    let minPoisonCount = Infinity;
    const counted = candidates.map((cand) => {
      const pCount = cand.cards.reduce((acc, c) => acc + (c.rank === poisonRank ? 1 : 0), 0);
      if (pCount < minPoisonCount) minPoisonCount = pCount;
      return { cand, pCount };
    });
    return counted.filter((item) => item.pCount === minPoisonCount).map((item) => item.cand);
  }

  return candidates;
}

export interface EvaluationContext {
  variation: VariationDefinition;
  openJokerCard?: Card | null;
  dealerWildRank?: Rank | null;
}

function getStandardWildIds(
  playerCards: Card[],
  communityCards: Card[],
  pool: Card[],
  ctx: EvaluationContext
): Set<string> {
  const wildIds = new Set<string>();
  const { variation, openJokerCard, dealerWildRank } = ctx;

  // Printed Jokers are always wild
  for (const c of pool) {
    if (c.isPrintedJoker || c.rank === 0) {
      wildIds.add(c.id);
    }
  }

  // Declarative fixed wild ranks
  if (variation.wildRanks && variation.wildRanks.length > 0) {
    const rankSet = new Set<number>(variation.wildRanks);
    for (const c of pool) {
      if (rankSet.has(c.rank)) wildIds.add(c.id);
    }
  }

  // Declarative fixed wild suits (e.g. All Spades Wild)
  if (variation.wildSuits && variation.wildSuits.length > 0) {
    const suitSet = new Set<string>(variation.wildSuits);
    for (const c of pool) {
      if (suitSet.has(c.suit)) wildIds.add(c.id);
    }
  }

  // Declarative specific suit+rank wild cards
  if (variation.wildCards && variation.wildCards.length > 0) {
    for (const c of pool) {
      if (variation.wildCards.some((wc) => wc.rank === c.rank && wc.suit === c.suit)) {
        wildIds.add(c.id);
      }
    }
  }

  // Dynamic open-board wild ranks (Center Pivot, Summit Peak, Board Lowest/Highest, Felt Kiss Pair)
  if (variation.boardWildMode && communityCards.length > 0) {
    const dynRanks = getBoardDynamicWildRanks(communityCards, variation);
    if (dynRanks.length > 0) {
      const dynSet = new Set<number>(dynRanks);
      for (const c of pool) {
        if (dynSet.has(c.rank)) wildIds.add(c.id);
      }
    }
  }

  // Legacy fixed-ID rules (preserved cleanly alongside declarative rules)
  switch (variation.id) {
    case 'ak47':
      for (const c of pool) {
        if (c.rank === 14 || c.rank === 13 || c.rank === 4 || c.rank === 7) wildIds.add(c.id);
      }
      break;
    case '1942-love-story':
      for (const c of pool) {
        if (c.rank === 14 || c.rank === 9 || c.rank === 4 || c.rank === 2) wildIds.add(c.id);
      }
      break;
    case 'royal-joker':
      for (const c of pool) {
        if (c.rank === 11 || c.rank === 12 || c.rank === 13) wildIds.add(c.id);
      }
      break;
    case 'odd-jokers':
      for (const c of pool) {
        if (c.rank === 3 || c.rank === 5 || c.rank === 7) wildIds.add(c.id);
      }
      break;
    case 'red-jacks-wild':
      for (const c of pool) {
        if (
          (c.rank === 11 && (c.suit === 'hearts' || c.suit === 'diamonds')) ||
          (c.rank === 13 && c.suit === 'hearts')
        ) {
          wildIds.add(c.id);
        }
      }
      break;
    default:
      break;
  }

  // Open Joker rules
  if (variation.hasOpenJokerCard && openJokerCard && openJokerCard.rank !== 0) {
    const mode = variation.openJokerMode ?? 'rank';
    const ojRank = openJokerCard.rank as Rank;
    if (mode === 'suit' && openJokerCard.suit !== 'joker') {
      for (const c of pool) {
        if (c.suit === openJokerCard.suit) wildIds.add(c.id);
      }
    } else if (mode === 'hukam-only' || mode === 'poison-rank') {
      // Pure trump suit or Poison/Dead rank — no wildcards added
    } else if (mode === 'neighbors' || mode === 'hukam-neighbors') {
      const [belowRank, aboveRank] = getNeighborRanks(ojRank);
      for (const c of pool) {
        if (c.rank === belowRank || c.rank === aboveRank) wildIds.add(c.id);
      }
    } else if (mode === 'plus-one-and-rank') {
      const [, aboveRank] = getNeighborRanks(ojRank);
      for (const c of pool) {
        if (c.rank === ojRank || c.rank === aboveRank) wildIds.add(c.id);
      }
    } else if (mode === 'minus-one-and-rank') {
      const [belowRank] = getNeighborRanks(ojRank);
      for (const c of pool) {
        if (c.rank === ojRank || c.rank === belowRank) wildIds.add(c.id);
      }
    } else if (mode === 'plus-one') {
      const [, aboveRank] = getNeighborRanks(ojRank);
      for (const c of pool) {
        if (c.rank === aboveRank) wildIds.add(c.id);
      }
    } else if (mode === 'minus-one') {
      const [belowRank] = getNeighborRanks(ojRank);
      for (const c of pool) {
        if (c.rank === belowRank) wildIds.add(c.id);
      }
    } else if (mode === 'rank' || mode === 'hukam') {
      for (const c of pool) {
        if (c.rank === ojRank) wildIds.add(c.id);
      }
    }
  }

  // Dealer-picked wild rank (Maang Patta & variants)
  if (variation.hasDealerWildRank && dealerWildRank != null) {
    for (const c of pool) {
      if (c.rank === dealerWildRank) wildIds.add(c.id);
    }
  }

  // Personal wilds that apply to all tied ranks (lowest / highest)
  const pMode =
    variation.personalWildMode ??
    (variation.id === 'lowest-joker'
      ? 'lowest'
      : variation.id === 'highest-joker'
        ? 'highest'
        : undefined);

  if (pMode === 'lowest') {
    const normalRanks = playerCards.filter((c) => c.rank !== 0).map((c) => c.rank as Rank);
    if (normalRanks.length > 0) {
      const minRank = Math.min(...normalRanks);
      for (const c of playerCards) {
        if (c.rank === minRank) wildIds.add(c.id);
      }
    }
  } else if (pMode === 'highest') {
    const normalRanks = playerCards.filter((c) => c.rank !== 0).map((c) => c.rank as Rank);
    if (normalRanks.length > 0) {
      const maxRank = Math.max(...normalRanks);
      for (const c of playerCards) {
        if (c.rank === maxRank) wildIds.add(c.id);
      }
    }
  }

  return wildIds;
}

function isBetterEvaluation(cand: EvaluatedHand, currentBest: EvaluatedHand | null): boolean {
  if (!currentBest) return true;
  if (cand.score !== currentBest.score) {
    return cand.score > currentBest.score;
  }
  return cand.wildSubstitutions.length < currentBest.wildSubstitutions.length;
}

function evaluateSubsetsWithWilds(
  subsets: CandidateSubset[],
  wildIds: Set<string>,
  variation: VariationDefinition,
  opts: RankOpts,
  poisonedCardIds?: string[]
): EvaluatedHand {
  let best: EvaluatedHand | null = null;
  for (const candidate of subsets) {
    const subset = candidate.cards;
    const ev =
      subset.length === 2
        ? evaluateSubset2([subset[0], subset[1]], wildIds, variation, opts)
        : evaluateSubset3([subset[0], subset[1], subset[2]], wildIds, variation, opts);
    if (candidate.boardLineLabel) {
      ev.chosenBoardLineLabel = candidate.boardLineLabel;
    }
    if (poisonedCardIds && poisonedCardIds.length > 0) {
      ev.poisonedCardIds = poisonedCardIds;
    }
    if (isBetterEvaluation(ev, best)) {
      best = ev;
    }
  }
  if (!best) {
    throw new Error(`Cannot evaluate hand for ${variation.id}`);
  }
  return best;
}

export function evaluatePlayerHand(
  playerCards: Card[],
  communityCards: Card[],
  ctx: EvaluationContext
): EvaluatedHand {
  const pool = communityCards.length > 0 ? [...playerCards, ...communityCards] : [...playerCards];
  const { variation, openJokerCard } = ctx;

  const scoringMode =
    variation.scoringMode ??
    (variation.id === '999' || variation.id === '999-joker' ? '999' : 'standard');

  const boardConstraint: BoardConstraint =
    variation.boardConstraint ??
    (variation.omahaConstraint ? 'exact-2-private-1-board' : 'any');

  const poisonRank = getPoisonRank(openJokerCard, variation);
  const poisonedCardIds =
    poisonRank !== null ? pool.filter((c) => c.rank === poisonRank).map((c) => c.id) : undefined;

  if (scoringMode === '999') {
    const isWild999 = variation.id === '999-joker' || variation.openJokerMode === 'digit-9';
    return evaluate999Hand(pool, openJokerCard, isWild999);
  }
  if (scoringMode === '777') {
    const isWild777 = variation.openJokerMode === 'digit-7' || variation.hasOpenJokerCard;
    return evaluate777Hand(pool, openJokerCard, isWild777);
  }
  if (scoringMode === '000') {
    return evaluate000Hand(pool);
  }
  if (scoringMode === '555') {
    return evaluate555Hand(pool);
  }
  if (scoringMode === 'blackjack-21') {
    const subsets = collectCandidateSubsets(
      playerCards,
      communityCards,
      boardConstraint,
      variation.boardLayout,
      poisonRank
    );
    const hasWild = variation.openJokerMode === 'bj-wild' || variation.hasOpenJokerCard;
    let best: EvaluatedHand | null = null;
    for (const sub of subsets) {
      const ev = evaluateBlackjackSubset(sub.cards, openJokerCard, hasWild);
      if (sub.boardLineLabel) ev.chosenBoardLineLabel = sub.boardLineLabel;
      if (poisonedCardIds && poisonedCardIds.length > 0) ev.poisonedCardIds = poisonedCardIds;
      if (isBetterEvaluation(ev, best)) best = ev;
    }
    return best!;
  }
  if (scoringMode === '27-flash') {
    const subsets = collectCandidateSubsets(
      playerCards,
      communityCards,
      boardConstraint,
      variation.boardLayout,
      poisonRank
    );
    const hasWild = variation.hasOpenJokerCard;
    let best: EvaluatedHand | null = null;
    for (const sub of subsets) {
      const ev = evaluate27Subset(sub.cards, openJokerCard, hasWild);
      if (sub.boardLineLabel) ev.chosenBoardLineLabel = sub.boardLineLabel;
      if (poisonedCardIds && poisonedCardIds.length > 0) ev.poisonedCardIds = poisonedCardIds;
      if (isBetterEvaluation(ev, best)) best = ev;
    }
    return best!;
  }
  if (scoringMode === 'point-sum') {
    const subsets = collectCandidateSubsets(
      playerCards,
      communityCards,
      boardConstraint,
      variation.boardLayout,
      poisonRank
    );
    let best: EvaluatedHand | null = null;
    for (const sub of subsets) {
      const ev = evaluatePointSumSubset(sub.cards, variation);
      if (sub.boardLineLabel) ev.chosenBoardLineLabel = sub.boardLineLabel;
      if (poisonedCardIds && poisonedCardIds.length > 0) ev.poisonedCardIds = poisonedCardIds;
      if (isBetterEvaluation(ev, best)) best = ev;
    }
    return best!;
  }
  if (scoringMode === 'baccarat-9') {
    const subsets = collectCandidateSubsets(
      playerCards,
      communityCards,
      boardConstraint,
      variation.boardLayout,
      poisonRank
    );
    const hasWild = variation.openJokerMode === 'baccarat-wild' || variation.hasOpenJokerCard;
    let best: EvaluatedHand | null = null;
    for (const sub of subsets) {
      const ev = evaluateBaccaratSubset(sub.cards, openJokerCard, hasWild);
      if (sub.boardLineLabel) ev.chosenBoardLineLabel = sub.boardLineLabel;
      if (poisonedCardIds && poisonedCardIds.length > 0) ev.poisonedCardIds = poisonedCardIds;
      if (isBetterEvaluation(ev, best)) best = ev;
    }
    return best!;
  }

  const isHukamMode =
    variation.id === 'hukam' ||
    variation.openJokerMode === 'hukam' ||
    variation.openJokerMode === 'hukam-only' ||
    variation.openJokerMode === 'hukam-neighbors';

  const dynamicBoardHukam = getBoardDynamicHukamSuit(communityCards, variation);

  const hukamSuit: Suit | null =
    variation.fixedTrumpSuit ??
    dynamicBoardHukam ??
    (isHukamMode && openJokerCard && openJokerCard.suit !== 'joker' ? openJokerCard.suit : null);

  const opts: RankOpts = {
    colorBeatsSequence: Boolean(variation.colorBeatsSequence || variation.id === 'color-war'),
    pureSeqBeatsTrail: Boolean(variation.pureSeqBeatsTrail),
    sameColorCountsAsFlush: Boolean(variation.sameColorCountsAsFlush),
    isLowball: variation.isLowball,
    hukamSuit,
    allowWrapSequences: Boolean(variation.allowWrapSequences),
    allowSkipSequences: Boolean(variation.allowSkipSequences),
    aceLowOnly: Boolean(variation.aceLowOnly),
  };

  const subsets = collectCandidateSubsets(
    playerCards,
    communityCards,
    boardConstraint,
    variation.boardLayout,
    poisonRank
  );
  const baseWildIds = getStandardWildIds(playerCards, communityCards, pool, ctx);

  const pMode =
    variation.personalWildMode ??
    (variation.id === 'kiss-miss-bliss'
      ? 'kiss-pair'
      : variation.id === 'middle-joker'
        ? 'middle'
        : undefined);

  if (pMode === 'kiss-pair' || pMode === 'double-kiss') {
    const rankCounts = new Map<number, Card[]>();
    for (const c of playerCards) {
      if (c.rank === 0 || c.isPrintedJoker) continue;
      const list = rankCounts.get(c.rank) ?? [];
      list.push(c);
      rankCounts.set(c.rank, list);
    }

    const pairGroups = Array.from(rankCounts.values()).filter((list) => list.length >= 2);
    if (pairGroups.length === 0) {
      return evaluateSubsetsWithWilds(subsets, baseWildIds, variation, opts, poisonedCardIds);
    }

    let best: EvaluatedHand | null = evaluateSubsetsWithWilds(
      subsets,
      baseWildIds,
      variation,
      opts,
      poisonedCardIds
    );

    if (pMode === 'double-kiss' && pairGroups.length >= 2) {
      // Pick 1 wild card from each of 2 distinct paired ranks (try all pairs of groups & suit options)
      for (let g1 = 0; g1 < pairGroups.length - 1; g1++) {
        for (let g2 = g1 + 1; g2 < pairGroups.length; g2++) {
          for (const c1 of pairGroups[g1]) {
            for (const c2 of pairGroups[g2]) {
              const wildSet = new Set<string>([...baseWildIds, c1.id, c2.id]);
              const ev = evaluateSubsetsWithWilds(subsets, wildSet, variation, opts, poisonedCardIds);
              if (isBetterEvaluation(ev, best)) best = ev;
            }
          }
        }
      }
      return best!;
    }

    for (const group of pairGroups) {
      for (const candidateWild of group) {
        const wildSet = new Set<string>([...baseWildIds, candidateWild.id]);
        const ev = evaluateSubsetsWithWilds(subsets, wildSet, variation, opts, poisonedCardIds);
        if (isBetterEvaluation(ev, best)) best = ev;
      }
    }
    return best!;
  }

  if (pMode === 'middle' || pMode === 'second-highest' || pMode === 'second-lowest') {
    const normalCards = playerCards
      .filter((c) => !c.isPrintedJoker && c.rank !== 0)
      .sort((a, b) => a.rank - b.rank);

    if (normalCards.length === 0) {
      return evaluateSubsetsWithWilds(subsets, baseWildIds, variation, opts, poisonedCardIds);
    }

    const targetRank =
      pMode === 'middle'
        ? normalCards[Math.floor((normalCards.length - 1) / 2)].rank
        : pMode === 'second-highest'
          ? normalCards[Math.max(0, normalCards.length - 2)].rank
          : normalCards[Math.min(normalCards.length - 1, 1)].rank;

    const candidates = normalCards.filter((c) => c.rank === targetRank);
    let best: EvaluatedHand | null = null;
    for (const cand of candidates) {
      const wildSet = new Set<string>([...baseWildIds, cand.id]);
      const ev = evaluateSubsetsWithWilds(subsets, wildSet, variation, opts, poisonedCardIds);
      if (isBetterEvaluation(ev, best)) best = ev;
    }
    return best!;
  }

  if (pMode === 'lone-color') {
    const normalCards = playerCards.filter((c) => !c.isPrintedJoker && c.rank !== 0 && c.suit !== 'joker');
    const reds = normalCards.filter((c) => isRedSuit(c.suit as Suit));
    const blacks = normalCards.filter((c) => !isRedSuit(c.suit as Suit));
    const loneCandidates: Card[] = [];
    if (reds.length === 1) loneCandidates.push(reds[0]);
    if (blacks.length === 1) loneCandidates.push(blacks[0]);

    if (loneCandidates.length === 0) {
      return evaluateSubsetsWithWilds(subsets, baseWildIds, variation, opts, poisonedCardIds);
    }
    if (loneCandidates.length === 1) {
      const wildSet = new Set<string>([...baseWildIds, loneCandidates[0].id]);
      return evaluateSubsetsWithWilds(subsets, wildSet, variation, opts, poisonedCardIds);
    }
    // 2-card hand with 1 red + 1 black: strictly 1 card turns wild, pick whichever is better
    let best: EvaluatedHand | null = null;
    for (const cand of loneCandidates) {
      const wildSet = new Set<string>([...baseWildIds, cand.id]);
      const ev = evaluateSubsetsWithWilds(subsets, wildSet, variation, opts, poisonedCardIds);
      if (isBetterEvaluation(ev, best)) best = ev;
    }
    return best!;
  }

  if (pMode === 'neighbor-kiss') {
    const normalCards = playerCards.filter((c) => !c.isPrintedJoker && c.rank !== 0);
    const touching = new Map<string, Card>();
    for (let i = 0; i < normalCards.length - 1; i++) {
      for (let j = i + 1; j < normalCards.length; j++) {
        if (areConsecutiveRanks(normalCards[i].rank as Rank, normalCards[j].rank as Rank)) {
          touching.set(normalCards[i].id, normalCards[i]);
          touching.set(normalCards[j].id, normalCards[j]);
        }
      }
    }

    if (touching.size === 0) {
      return evaluateSubsetsWithWilds(subsets, baseWildIds, variation, opts, poisonedCardIds);
    }

    let best: EvaluatedHand | null = evaluateSubsetsWithWilds(
      subsets,
      baseWildIds,
      variation,
      opts,
      poisonedCardIds
    );
    for (const cand of touching.values()) {
      const wildSet = new Set<string>([...baseWildIds, cand.id]);
      const ev = evaluateSubsetsWithWilds(subsets, wildSet, variation, opts, poisonedCardIds);
      if (isBetterEvaluation(ev, best)) best = ev;
    }
    return best!;
  }

  return evaluateSubsetsWithWilds(subsets, baseWildIds, variation, opts, poisonedCardIds);
}
