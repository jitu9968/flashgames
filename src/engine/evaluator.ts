import type {
  Card,
  EvaluatedHand,
  HandCategory,
  Rank,
  Suit,
  VariationDefinition,
} from './types';

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'] as const;
export const RANKS_DESC: readonly Rank[] = [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2] as const;

const MAX_STANDARD_SCORE = 0x70000;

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

export function card999Digit(card: Card): number {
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

function get3CardSequenceInfo(sortedDesc: [Rank, Rank, Rank]): { seqVal: number; label: string } | null {
  const [r1, r2, r3] = sortedDesc;
  if (r1 === 14 && r2 === 13 && r3 === 12) {
    return { seqVal: 14, label: 'A-K-Q' };
  }
  if (r1 === 14 && r2 === 3 && r3 === 2) {
    return { seqVal: 13, label: 'A-2-3' };
  }
  if (r1 === r2 + 1 && r2 === r3 + 1) {
    return {
      seqVal: r1 - 1,
      label: `${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}`,
    };
  }
  return null;
}

function get2CardSequenceInfo(sortedDesc: [Rank, Rank]): { seqVal: number; label: string } | null {
  const [r1, r2] = sortedDesc;
  if (r1 === 14 && r2 === 13) {
    return { seqVal: 14, label: 'A-K' };
  }
  if (r1 === 14 && r2 === 2) {
    return { seqVal: 13, label: 'A-2' };
  }
  if (r1 === r2 + 1) {
    return {
      seqVal: r1 - 1,
      label: `${formatRank(r1)}-${formatRank(r2)}`,
    };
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
  colorBeatsSequence: boolean,
  isLowball: boolean
): ConcreteEval {
  const sorted = [c1, c2, c3].sort((a, b) => b.rank - a.rank);
  const r1 = sorted[0].rank;
  const r2 = sorted[1].rank;
  const r3 = sorted[2].rank;
  const allSameSuit = sorted[0].suit === sorted[1].suit && sorted[1].suit === sorted[2].suit;
  const suitSym = formatSuitSymbol(sorted[0].suit);
  const seqInfo = get3CardSequenceInfo([r1, r2, r3]);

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
    plainEnglish =
      r1 === 14
        ? 'Three Aces — the #1 unbeatable Trail in Flash!'
        : `Three ${rankPluralName(r1)} — top-tier Trail!`;
    k1 = r1;
    k2 = r1;
    k3 = r1;
    stdTier = 6;
    activeTier = 6;
  } else if (seqInfo && allSameSuit) {
    category = 'pure-sequence';
    categoryLabel = 'Pure Sequence';
    shortLabel = `Pure Seq · ${seqInfo.label} ${suitSym}`;
    plainEnglish =
      seqInfo.seqVal === 14
        ? `A-K-Q of ${suitName(sorted[0].suit)} — the highest possible Pure Sequence!`
        : seqInfo.seqVal === 13
          ? `A-2-3 of ${suitName(sorted[0].suit)} — the 2nd-highest Pure Sequence in Flash!`
          : `${seqInfo.label} all in ${suitName(sorted[0].suit)} — a Pure Sequence!`;
    k1 = seqInfo.seqVal;
    stdTier = 5;
    activeTier = 5;
  } else if (seqInfo) {
    category = 'sequence';
    categoryLabel = 'Sequence';
    shortLabel = `Sequence · ${seqInfo.label}`;
    plainEnglish =
      seqInfo.seqVal === 14
        ? 'A-K-Q in mixed suits — the top non-suited Sequence!'
        : seqInfo.seqVal === 13
          ? 'A-2-3 in mixed suits — the 2nd-strongest Sequence (beats K-Q-J)!'
          : `Three consecutive cards (${seqInfo.label}) in mixed suits.`;
    k1 = seqInfo.seqVal;
    stdTier = 4;
    activeTier = colorBeatsSequence ? 3 : 4;
  } else if (allSameSuit) {
    category = 'color';
    categoryLabel = 'Color';
    shortLabel = `Color · ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)} ${suitSym}`;
    plainEnglish = colorBeatsSequence
      ? `Three ${suitName(sorted[0].suit)} (${formatRank(r1)} high) — promoted ABOVE Sequence in Color War!`
      : `Three ${suitName(sorted[0].suit)} led by ${rankName(r1)} (${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}).`;
    k1 = r1;
    k2 = r2;
    k3 = r3;
    stdTier = 3;
    activeTier = colorBeatsSequence ? 4 : 3;
  } else if (r1 === r2 || r2 === r3) {
    const pairRank = r1 === r2 ? r1 : r2;
    const kickerRank = r1 === r2 ? r3 : r1;
    category = 'pair';
    categoryLabel = 'Pair';
    shortLabel = `Pair · ${formatRank(pairRank)}-${formatRank(pairRank)} (${formatRank(kickerRank)})`;
    plainEnglish = `A pair of ${rankPluralName(pairRank)} with a ${rankName(kickerRank)} side card.`;
    k1 = pairRank;
    k2 = kickerRank;
    stdTier = 2;
    activeTier = 2;
  } else {
    category = 'high-card';
    categoryLabel = 'High Card';
    shortLabel = `High Card · ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}`;
    plainEnglish = `No combo — ${rankName(r1)} high (${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)}).`;
    k1 = r1;
    k2 = r2;
    k3 = r3;
    stdTier = 1;
    activeTier = 1;
  }

  const standardScore = encodeScore(stdTier, k1, k2, k3);
  const rawActiveScore = encodeScore(activeTier, k1, k2, k3);
  const score = isLowball ? MAX_STANDARD_SCORE - standardScore : rawActiveScore;

  if (isLowball) {
    if (category === 'high-card' && r1 === 5 && r2 === 3 && r3 === 2) {
      plainEnglish = 'Lowball Jackpot! 5-3-2 High Card is the lowest (and best) hand in Muflis!';
    } else if (category === 'high-card') {
      plainEnglish = `Lowball: ${formatRank(r1)}-${formatRank(r2)}-${formatRank(r3)} High Card — low, mismatched cards are great in Muflis!`;
    } else {
      plainEnglish = `Lowball: ${shortLabel} — strong in Classic, which makes it weaker in Muflis.`;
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
  colorBeatsSequence: boolean,
  isLowball: boolean
): ConcreteEval {
  const sorted = [c1, c2].sort((a, b) => b.rank - a.rank);
  const r1 = sorted[0].rank;
  const r2 = sorted[1].rank;
  const sameSuit = sorted[0].suit === sorted[1].suit;
  const suitSym = formatSuitSymbol(sorted[0].suit);
  const seqInfo = get2CardSequenceInfo([r1, r2]);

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
      r1 === 14
        ? 'Pair of Aces — the #1 unbeatable 2-card Flash hand!'
        : `Pair of ${rankPluralName(r1)} — top tier in 2-card Flash!`;
    k1 = r1;
    k2 = r1;
    stdTier = 5;
    activeTier = 5;
  } else if (seqInfo && sameSuit) {
    category = 'pure-sequence';
    categoryLabel = 'Pure Sequence';
    shortLabel = `Pure Seq · ${seqInfo.label} ${suitSym}`;
    plainEnglish =
      seqInfo.seqVal === 14
        ? `A-K of ${suitName(sorted[0].suit)} — the highest 2-card Pure Sequence!`
        : seqInfo.seqVal === 13
          ? `A-2 of ${suitName(sorted[0].suit)} — 2nd-highest 2-card Pure Sequence!`
          : `${seqInfo.label} of ${suitName(sorted[0].suit)} — a 2-card Pure Sequence!`;
    k1 = seqInfo.seqVal;
    stdTier = 4;
    activeTier = 4;
  } else if (seqInfo) {
    category = 'sequence';
    categoryLabel = 'Sequence';
    shortLabel = `Sequence · ${seqInfo.label}`;
    plainEnglish = `Two consecutive cards (${seqInfo.label}) in mixed suits.`;
    k1 = seqInfo.seqVal;
    stdTier = 3;
    activeTier = colorBeatsSequence ? 2 : 3;
  } else if (sameSuit) {
    category = 'color';
    categoryLabel = 'Color';
    shortLabel = `Color · ${formatRank(r1)}-${formatRank(r2)} ${suitSym}`;
    plainEnglish = `Two ${suitName(sorted[0].suit)} (${formatRank(r1)}-${formatRank(r2)}).`;
    k1 = r1;
    k2 = r2;
    stdTier = 2;
    activeTier = colorBeatsSequence ? 3 : 2;
  } else {
    category = 'high-card';
    categoryLabel = 'High Card';
    shortLabel = `High Card · ${formatRank(r1)}-${formatRank(r2)}`;
    plainEnglish = `No combo — ${rankName(r1)} high (${formatRank(r1)}-${formatRank(r2)}).`;
    k1 = r1;
    k2 = r2;
    stdTier = 1;
    activeTier = 1;
  }

  const standardScore = encodeScore(stdTier, k1, k2, 0);
  const rawActiveScore = encodeScore(activeTier, k1, k2, 0);
  const score = isLowball ? MAX_STANDARD_SCORE - standardScore : rawActiveScore;

  if (isLowball) {
    if (category === 'high-card' && r1 === 4 && r2 === 2) {
      plainEnglish = 'Lowball Jackpot! 4-2 High Card is the lowest possible 2-card hand!';
    } else if (category === 'high-card') {
      plainEnglish = `Lowball: ${formatRank(r1)}-${formatRank(r2)} High Card — low cards win in Muflis!`;
    } else {
      plainEnglish = `Lowball: ${shortLabel} — higher-ranked combos are weaker in Muflis.`;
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

function getWildSourceLabel(variationId: string): string {
  switch (variationId) {
    case 'ak47':
      return 'AK47 Wild';
    case '1942-love-story':
      return '1942 Wild';
    case 'royal-joker':
      return 'Royal Wild';
    case 'odd-jokers':
      return 'Lucky Odd Wild';
    case 'red-jacks-wild':
      return 'One-Eyed Royal Wild';
    case 'open-joker':
      return 'Open Joker';
    case 'maang-patta':
      return 'Picked Wild';
    case 'lowest-joker':
      return 'Lowest Card Wild';
    case 'highest-joker':
      return 'Highest Card Wild';
    case 'two-plus-joker':
      return 'Golden Joker';
    case 'kiss-miss-bliss':
      return 'Kiss Wild';
    default:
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
  variationId: string,
  colorBeatsSequence: boolean,
  isLowball: boolean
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
  const sourceLabel = getWildSourceLabel(variationId);

  if (wilds.length === 0) {
    const res = evaluateConcrete3(
      normals[0],
      normals[1],
      normals[2],
      colorBeatsSequence,
      isLowball
    );
    return {
      ...res,
      bestCardIds,
      wildSubstitutions: [],
    };
  }

  if (wilds.length === 3) {
    if (isLowball) {
      const target: [ConcreteCard, ConcreteCard, ConcreteCard] = [
        { rank: 5, suit: 'spades' },
        { rank: 3, suit: 'hearts' },
        { rank: 2, suit: 'diamonds' },
      ];
      const res = evaluateConcrete3(target[0], target[1], target[2], colorBeatsSequence, true);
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

    const target: [ConcreteCard, ConcreteCard, ConcreteCard] = [
      { rank: 14, suit: 'spades' },
      { rank: 14, suit: 'hearts' },
      { rank: 14, suit: 'diamonds' },
    ];
    const res = evaluateConcrete3(target[0], target[1], target[2], colorBeatsSequence, false);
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
    if (!isLowball) {
      // Trail of n.rank is strictly optimal for 2 wilds + 1 normal card in all standard & Color War Flash rules
      const suits = pickDistinctSuits([n.suit], 2);
      const s1: ConcreteCard = { rank: n.rank, suit: suits[0] };
      const s2: ConcreteCard = { rank: n.rank, suit: suits[1] };
      const res = evaluateConcrete3(n, s1, s2, colorBeatsSequence, false);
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

    // Lowball fallback with 2 wilds: search lowest distinct ranks & mixed suits
    let bestEval: ConcreteEval | null = null;
    let bestSub1: ConcreteCard = { rank: 2, suit: 'spades' };
    let bestSub2: ConcreteCard = { rank: 3, suit: 'hearts' };
    const lowRanks: Rank[] = [2, 3, 4, 5, 6];
    for (const r1 of lowRanks) {
      for (const r2 of lowRanks) {
        if (r1 === r2) continue;
        const suits = pickDistinctSuits([n.suit], 2);
        const c1: ConcreteCard = { rank: r1, suit: suits[0] };
        const c2: ConcreteCard = { rank: r2, suit: suits[1] };
        const ev = evaluateConcrete3(n, c1, c2, colorBeatsSequence, true);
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
      const ev = evaluateConcrete3(a, b, cand, colorBeatsSequence, isLowball);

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
  variationId: string,
  colorBeatsSequence: boolean,
  isLowball: boolean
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
  const sourceLabel = getWildSourceLabel(variationId);

  if (wilds.length === 0) {
    const res = evaluateConcrete2(normals[0], normals[1], colorBeatsSequence, isLowball);
    return {
      ...res,
      bestCardIds,
      wildSubstitutions: [],
    };
  }

  if (wilds.length === 2) {
    const target: [ConcreteCard, ConcreteCard] = isLowball
      ? [
          { rank: 4, suit: 'spades' },
          { rank: 2, suit: 'hearts' },
        ]
      : [
          { rank: 14, suit: 'spades' },
          { rank: 14, suit: 'hearts' },
        ];
    const res = evaluateConcrete2(target[0], target[1], colorBeatsSequence, isLowball);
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

  // 1 wild + 1 normal card: exhaustive 52-card search
  const a = normals[0];
  let bestEval: ConcreteEval | null = null;
  let bestSub: ConcreteCard = { rank: a.rank, suit: pickDistinctSuits([a.suit], 1)[0] };
  let bestIsDuplicate = true;

  for (const rank of RANKS_DESC) {
    for (const suit of SUITS) {
      const cand: ConcreteCard = { rank, suit };
      const isDuplicate = a.rank === rank && a.suit === suit;
      const ev = evaluateConcrete2(a, cand, colorBeatsSequence, isLowball);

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

function evaluate999Hand(pool: Card[]): EvaluatedHand {
  const sorted = [...pool].sort((a, b) => {
    const diff = card999Digit(b) - card999Digit(a);
    if (diff !== 0) return diff;
    return b.rank - a.rank;
  });

  if (sorted.length === 2) {
    const d1 = card999Digit(sorted[0]);
    const d2 = card999Digit(sorted[1]);
    const value = d1 * 10 + d2;
    const formatted = String(value).padStart(2, '0');
    const gap = 99 - value;
    return {
      category: 'number-999',
      categoryLabel: 'Number 999',
      shortLabel: `${formatted} / 99`,
      plainEnglish:
        gap === 0
          ? 'Perfect 99! Maximum possible 2-card score!'
          : `Arranged as ${formatted} — ${gap} away from 99!`,
      score: value,
      standardScore: value,
      bestCardIds: [sorted[0].id, sorted[1].id],
      wildSubstitutions: [],
      number999Value: value,
    };
  }

  const top3 = sorted.slice(0, 3);
  const d1 = card999Digit(top3[0]);
  const d2 = card999Digit(top3[1]);
  const d3 = card999Digit(top3[2]);
  const value = d1 * 100 + d2 * 10 + d3;
  const formatted = String(value).padStart(3, '0');
  const gap = 999 - value;

  return {
    category: 'number-999',
    categoryLabel: 'Number 999',
    shortLabel: `${formatted} / 999`,
    plainEnglish:
      gap === 0
        ? 'Jackpot 999! The highest possible number!'
        : `Arranged as ${formatted} — just ${gap} away from 999!`,
    score: value,
    standardScore: value,
    bestCardIds: top3.map((c) => c.id),
    wildSubstitutions: [],
    number999Value: value,
  };
}

export interface EvaluationContext {
  variation: VariationDefinition;
  openJokerCard?: Card | null;
  dealerWildRank?: Rank | null;
}

function getStandardWildIds(
  playerCards: Card[],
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

  switch (variation.id) {
    case 'ak47':
      for (const c of pool) {
        if (c.rank === 14 || c.rank === 13 || c.rank === 4 || c.rank === 7) {
          wildIds.add(c.id);
        }
      }
      break;

    case '1942-love-story':
      for (const c of pool) {
        if (c.rank === 14 || c.rank === 9 || c.rank === 4 || c.rank === 2) {
          wildIds.add(c.id);
        }
      }
      break;

    case 'royal-joker':
      for (const c of pool) {
        if (c.rank === 11 || c.rank === 12 || c.rank === 13) {
          wildIds.add(c.id);
        }
      }
      break;

    case 'odd-jokers':
      for (const c of pool) {
        if (c.rank === 3 || c.rank === 5 || c.rank === 7) {
          wildIds.add(c.id);
        }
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

    case 'open-joker':
      if (openJokerCard && openJokerCard.rank !== 0) {
        for (const c of pool) {
          if (c.rank === openJokerCard.rank) {
            wildIds.add(c.id);
          }
        }
      }
      break;

    case 'maang-patta':
      if (dealerWildRank != null) {
        for (const c of pool) {
          if (c.rank === dealerWildRank) {
            wildIds.add(c.id);
          }
        }
      }
      break;

    case 'lowest-joker': {
      const normalRanks = playerCards.filter((c) => c.rank !== 0).map((c) => c.rank as Rank);
      if (normalRanks.length > 0) {
        const minRank = Math.min(...normalRanks);
        for (const c of playerCards) {
          if (c.rank === minRank) {
            wildIds.add(c.id);
          }
        }
      }
      break;
    }

    case 'highest-joker': {
      const normalRanks = playerCards.filter((c) => c.rank !== 0).map((c) => c.rank as Rank);
      if (normalRanks.length > 0) {
        const maxRank = Math.max(...normalRanks);
        for (const c of playerCards) {
          if (c.rank === maxRank) {
            wildIds.add(c.id);
          }
        }
      }
      break;
    }

    default:
      break;
  }

  return wildIds;
}

function isBetterEvaluation(cand: EvaluatedHand, currentBest: EvaluatedHand | null): boolean {
  if (!currentBest) return true;
  if (cand.score !== currentBest.score) {
    return cand.score > currentBest.score;
  }
  // Prefer natural hands (fewer wild substitutions) when scores are identical
  return cand.wildSubstitutions.length < currentBest.wildSubstitutions.length;
}

function evaluateBestFromPool(
  pool: Card[],
  wildIds: Set<string>,
  variationId: string,
  colorBeatsSequence: boolean,
  isLowball: boolean
): EvaluatedHand {
  if (pool.length === 2) {
    return evaluateSubset2(
      [pool[0], pool[1]],
      wildIds,
      variationId,
      colorBeatsSequence,
      isLowball
    );
  }

  let best: EvaluatedHand | null = null;
  const n = pool.length;

  for (let i = 0; i < n - 2; i++) {
    for (let j = i + 1; j < n - 1; j++) {
      for (let k = j + 1; k < n; k++) {
        const ev = evaluateSubset3(
          [pool[i], pool[j], pool[k]],
          wildIds,
          variationId,
          colorBeatsSequence,
          isLowball
        );
        if (isBetterEvaluation(ev, best)) {
          best = ev;
        }
      }
    }
  }

  if (!best) {
    throw new Error(`Cannot evaluate hand with ${pool.length} cards`);
  }

  return best;
}

export function evaluatePlayerHand(
  playerCards: Card[],
  communityCards: Card[],
  ctx: EvaluationContext
): EvaluatedHand {
  const pool = communityCards.length > 0 ? [...playerCards, ...communityCards] : [...playerCards];
  const { variation } = ctx;

  if (variation.id === '999') {
    return evaluate999Hand(pool);
  }

  const colorBeatsSequence = variation.id === 'color-war';
  const isLowball = variation.isLowball;

  if (variation.id === 'kiss-miss-bliss') {
    // Count ranks in player's hand to find any "Kiss" (Pair or better of matching ranks)
    const rankCounts = new Map<number, Card[]>();
    for (const c of playerCards) {
      if (c.rank === 0 || c.isPrintedJoker) continue;
      const list = rankCounts.get(c.rank) ?? [];
      list.push(c);
      rankCounts.set(c.rank, list);
    }

    const kissCandidates: Card[] = [];
    for (const cardsOfRank of rankCounts.values()) {
      if (cardsOfRank.length >= 2) {
        kissCandidates.push(...cardsOfRank);
      }
    }

    if (kissCandidates.length === 0) {
      // "Miss": no pairs, evaluate normally with 0 wilds
      return evaluateBestFromPool(pool, new Set<string>(), variation.id, colorBeatsSequence, isLowball);
    }

    // "Kiss → Bliss": one paired card upgrades into a Wild Joker — pick the optimal choice!
    // Seed with natural (0-wild) evaluation so we don't redundantly substitute if natural hand ties.
    let best: EvaluatedHand | null = evaluateBestFromPool(
      pool,
      new Set<string>(),
      variation.id,
      colorBeatsSequence,
      isLowball
    );
    for (const candidateWild of kissCandidates) {
      const wildSet = new Set<string>([candidateWild.id]);
      const ev = evaluateBestFromPool(pool, wildSet, variation.id, colorBeatsSequence, isLowball);
      if (isBetterEvaluation(ev, best)) {
        best = ev;
      }
    }
    return best!;
  }

  const wildIds = getStandardWildIds(playerCards, pool, ctx);
  return evaluateBestFromPool(pool, wildIds, variation.id, colorBeatsSequence, isLowball);
}
