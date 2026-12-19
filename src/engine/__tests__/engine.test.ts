import { describe, expect, it } from 'vitest';
import {
  card999Digit,
  createDemoSession,
  dealGame,
  evaluatePlayerHand,
  getDeckCapacityInfo,
  getNeighborRanks,
  getVariationById,
  HAND_RANK_GUIDE,
  POKER_HAND_RANK_GUIDE,
  setAllRevealed,
  setDealerWildRank,
  swapPlayerCard,
  togglePlayerReveal,
  VARIATIONS,
} from '../index';
import type { Card, Rank, Suit } from '../types';

function makeCard(rank: Rank, suit: Suit, suffix = ''): Card {
  return {
    id: `${suffix}${suit}-${rank}`,
    rank,
    suit,
  };
}

function makeJoker(id = 'joker-0'): Card {
  return {
    id,
    rank: 0,
    suit: 'joker',
    isPrintedJoker: true,
  };
}

describe('Variations & Hand Rank Guide Catalog', () => {
  const EXPECTED_IDS = [
    'classic',
    'muflis',
    'ak47',
    'open-joker',
    'lowest-joker',
    'highest-joker',
    'best-of-four',
    '999',
    '1942-love-story',
    'royal-joker',
    'odd-jokers',
    'two-card-flash',
    'two-plus-joker',
    'five-card-choice',
    'high-low-split',
    'kiss-miss-bliss',
    'community-flash',
    'texas-flash',
    'color-war',
    'red-jacks-wild',
    'maang-patta',
    'discard-draw',
    'seven-card-mega',
    'blind-showdown',
    'aage-piche',
    'hukam',
    'joker-muflis',
    'omaha-flash',
    'texas-joker',
    'double-draw-joker',
    'middle-joker',
    '999-joker',
  ];

  it('defines all 150 distinct Flash variations categorized strictly into Beginner (20), Medium (54), Complex (60), and Super Complex (16)', () => {
    expect(VARIATIONS).toHaveLength(150);
    const ids = VARIATIONS.map((v) => v.id);
    expect(new Set(ids).size).toBe(150);
    for (const expectedId of EXPECTED_IDS) {
      expect(ids).toContain(expectedId);
    }

    const counts = { Beginner: 0, Medium: 0, Complex: 0, 'Super Complex': 0 };

    for (const v of VARIATIONS) {
      expect(['Beginner', 'Medium', 'Complex', 'Super Complex']).toContain(v.difficulty);
      counts[v.difficulty]++;
      if (v.difficulty === 'Super Complex') {
        expect(v.category).toBe('community');
        expect(v.communityCardCount).toBeGreaterThanOrEqual(4);
      }
      expect(v.name.length).toBeGreaterThan(0);
      expect(v.tagline.length).toBeGreaterThan(10);
      expect(v.howToPlay).toHaveLength(3);
      expect(v.winningRule.length).toBeGreaterThan(10);
      expect(v.funTip.length).toBeGreaterThan(10);
      expect(v.example.cards.length).toBeGreaterThanOrEqual(2);
      expect(v.example.explanation.length).toBeGreaterThan(10);
      expect(v.minCardsPerPlayer).toBe(2);
      expect(v.maxCardsPerPlayer).toBe(7);
      expect(v.defaultCardsPerPlayer).toBeGreaterThanOrEqual(2);
      expect(v.defaultCardsPerPlayer).toBeLessThanOrEqual(7);
    }

    expect(counts.Beginner).toBe(20);
    expect(counts.Medium).toBe(54);
    expect(counts.Complex).toBe(60);
    expect(counts['Super Complex']).toBe(16);
  });

  it('defines the 6-tier HAND_RANK_GUIDE in strict descending strength order without duplicate words', () => {
    expect(HAND_RANK_GUIDE).toHaveLength(6);
    expect(HAND_RANK_GUIDE.map((item) => item.rankOrder)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(HAND_RANK_GUIDE.map((item) => item.category)).toEqual([
      'trail',
      'pure-sequence',
      'sequence',
      'color',
      'pair',
      'high-card',
    ]);
    for (const item of HAND_RANK_GUIDE) {
      expect(item.exampleCards).toHaveLength(3);
      const nameWords = new Set(item.name.toLowerCase().split(/\W+/).filter(Boolean));
      const altWords = item.alternateNames.toLowerCase().split(/\W+/).filter(Boolean);
      for (const word of altWords) {
        expect(nameWords.has(word)).toBe(false);
      }
    }
  });

  it('defines the 10-tier POKER_HAND_RANK_GUIDE in strict descending strength order with 5-card examples and no duplicate words', () => {
    expect(POKER_HAND_RANK_GUIDE).toHaveLength(10);
    expect(POKER_HAND_RANK_GUIDE.map((item) => item.rankOrder)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    expect(POKER_HAND_RANK_GUIDE.map((item) => item.category)).toEqual([
      'royal-flush',
      'straight-flush',
      'four-of-a-kind',
      'full-house',
      'flush',
      'straight',
      'three-of-a-kind',
      'two-pair',
      'one-pair',
      'high-card',
    ]);
    for (const item of POKER_HAND_RANK_GUIDE) {
      expect(item.exampleCards).toHaveLength(5);
      const nameWords = new Set(item.name.toLowerCase().split(/\W+/).filter(Boolean));
      const altWords = item.alternateNames.toLowerCase().split(/\W+/).filter(Boolean);
      for (const word of altWords) {
        expect(nameWords.has(word)).toBe(false);
      }
    }
  });
});

describe('3-Card Classic Flash Hand Rankings & Tie-Breakers', () => {
  const classic = getVariationById('classic');
  const evalClassic = (cards: Card[]) => evaluatePlayerHand(cards, [], { variation: classic });

  it('ranks all 6 categories strictly: Trail > Pure Seq > Seq > Color > Pair > High Card', () => {
    const trail = evalClassic([makeCard(2, 'spades'), makeCard(2, 'hearts'), makeCard(2, 'clubs')]);
    const pureSeq = evalClassic([
      makeCard(14, 'spades'),
      makeCard(13, 'spades'),
      makeCard(12, 'spades'),
    ]);
    const seq = evalClassic([
      makeCard(14, 'spades'),
      makeCard(13, 'hearts'),
      makeCard(12, 'clubs'),
    ]);
    const color = evalClassic([
      makeCard(14, 'hearts'),
      makeCard(13, 'hearts'),
      makeCard(11, 'hearts'),
    ]);
    const pair = evalClassic([
      makeCard(14, 'spades'),
      makeCard(14, 'hearts'),
      makeCard(13, 'clubs'),
    ]);
    const highCard = evalClassic([
      makeCard(14, 'spades'),
      makeCard(13, 'hearts'),
      makeCard(11, 'clubs'),
    ]);

    expect(trail.category).toBe('trail');
    expect(pureSeq.category).toBe('pure-sequence');
    expect(seq.category).toBe('sequence');
    expect(color.category).toBe('color');
    expect(pair.category).toBe('pair');
    expect(highCard.category).toBe('high-card');

    expect(trail.score).toBeGreaterThan(pureSeq.score);
    expect(pureSeq.score).toBeGreaterThan(seq.score);
    expect(seq.score).toBeGreaterThan(color.score);
    expect(color.score).toBeGreaterThan(pair.score);
    expect(pair.score).toBeGreaterThan(highCard.score);
  });

  it('orders Flash sequences authentically: A-K-Q > A-2-3 > K-Q-J > ... > 4-3-2, and rejects K-A-2', () => {
    const akqPure = evalClassic([
      makeCard(14, 'spades'),
      makeCard(13, 'spades'),
      makeCard(12, 'spades'),
    ]);
    const a23Pure = evalClassic([
      makeCard(14, 'hearts'),
      makeCard(2, 'hearts'),
      makeCard(3, 'hearts'),
    ]);
    const kqjPure = evalClassic([
      makeCard(13, 'diamonds'),
      makeCard(12, 'diamonds'),
      makeCard(11, 'diamonds'),
    ]);
    const lowPure = evalClassic([
      makeCard(4, 'clubs'),
      makeCard(3, 'clubs'),
      makeCard(2, 'clubs'),
    ]);

    expect(akqPure.score).toBeGreaterThan(a23Pure.score);
    expect(a23Pure.score).toBeGreaterThan(kqjPure.score);
    expect(kqjPure.score).toBeGreaterThan(lowPure.score);

    const akqSeq = evalClassic([
      makeCard(14, 'spades'),
      makeCard(13, 'hearts'),
      makeCard(12, 'clubs'),
    ]);
    const a23Seq = evalClassic([
      makeCard(14, 'spades'),
      makeCard(2, 'hearts'),
      makeCard(3, 'clubs'),
    ]);
    const kqjSeq = evalClassic([
      makeCard(13, 'spades'),
      makeCard(12, 'hearts'),
      makeCard(11, 'clubs'),
    ]);

    expect(akqSeq.score).toBeGreaterThan(a23Seq.score);
    expect(a23Seq.score).toBeGreaterThan(kqjSeq.score);

    // K-A-2 wraparound is NOT a valid sequence in Teen Patti / Flash
    const ka2Mixed = evalClassic([
      makeCard(13, 'spades'),
      makeCard(14, 'hearts'),
      makeCard(2, 'clubs'),
    ]);
    const ka2Suited = evalClassic([
      makeCard(13, 'spades'),
      makeCard(14, 'spades'),
      makeCard(2, 'spades'),
    ]);
    expect(ka2Mixed.category).toBe('high-card');
    expect(ka2Suited.category).toBe('color');
  });

  it('breaks ties properly within Trail, Color, Pair, and High Card', () => {
    const trailA = evalClassic([makeCard(14, 'spades'), makeCard(14, 'hearts'), makeCard(14, 'clubs')]);
    const trailK = evalClassic([makeCard(13, 'spades'), makeCard(13, 'hearts'), makeCard(13, 'clubs')]);
    expect(trailA.score).toBeGreaterThan(trailK.score);

    const pairKHighA = evalClassic([makeCard(13, 'spades'), makeCard(13, 'hearts'), makeCard(14, 'clubs')]);
    const pairKHigh9 = evalClassic([makeCard(13, 'diamonds'), makeCard(13, 'clubs'), makeCard(9, 'spades')]);
    const pairQHighA = evalClassic([makeCard(12, 'spades'), makeCard(12, 'hearts'), makeCard(14, 'diamonds')]);
    expect(pairKHighA.score).toBeGreaterThan(pairKHigh9.score);
    expect(pairKHigh9.score).toBeGreaterThan(pairQHighA.score);

    const colorAK8 = evalClassic([makeCard(14, 'spades'), makeCard(13, 'spades'), makeCard(8, 'spades')]);
    const colorAK7 = evalClassic([makeCard(14, 'hearts'), makeCard(13, 'hearts'), makeCard(7, 'hearts')]);
    expect(colorAK8.score).toBeGreaterThan(colorAK7.score);

    const hcAQ9 = evalClassic([makeCard(14, 'spades'), makeCard(12, 'hearts'), makeCard(9, 'clubs')]);
    const hcAQ8 = evalClassic([makeCard(14, 'diamonds'), makeCard(12, 'clubs'), makeCard(8, 'spades')]);
    expect(hcAQ9.score).toBeGreaterThan(hcAQ8.score);
  });
});

describe('2-Card Mini Flash Rankings', () => {
  const twoCard = getVariationById('two-card-flash');
  const eval2 = (cards: Card[]) => evaluatePlayerHand(cards, [], { variation: twoCard });

  it('ranks Pair > Pure Sequence (A-K > A-2 > K-Q) > Sequence > Color > High Card', () => {
    const pair2 = eval2([makeCard(2, 'spades'), makeCard(2, 'hearts')]);
    const pureAK = eval2([makeCard(14, 'spades'), makeCard(13, 'spades')]);
    const pureA2 = eval2([makeCard(14, 'hearts'), makeCard(2, 'hearts')]);
    const pureKQ = eval2([makeCard(13, 'clubs'), makeCard(12, 'clubs')]);
    const seqAK = eval2([makeCard(14, 'spades'), makeCard(13, 'hearts')]);
    const colorA9 = eval2([makeCard(14, 'diamonds'), makeCard(9, 'diamonds')]);
    const highAKGap = eval2([makeCard(14, 'spades'), makeCard(10, 'hearts')]);

    expect(pair2.category).toBe('pair');
    expect(pureAK.category).toBe('pure-sequence');
    expect(pureA2.category).toBe('pure-sequence');
    expect(seqAK.category).toBe('sequence');
    expect(colorA9.category).toBe('color');
    expect(highAKGap.category).toBe('high-card');

    expect(pair2.score).toBeGreaterThan(pureAK.score);
    expect(pureAK.score).toBeGreaterThan(pureA2.score);
    expect(pureA2.score).toBeGreaterThan(pureKQ.score);
    expect(pureKQ.score).toBeGreaterThan(seqAK.score);
    expect(seqAK.score).toBeGreaterThan(colorA9.score);
    expect(colorA9.score).toBeGreaterThan(highAKGap.score);
  });
});

describe('Wildcard Solver & All Wildcard Variations', () => {
  it('solves 3 wildcards, 2 wildcards, and 1 wildcard optimally in AK47', () => {
    const ak47 = getVariationById('ak47');

    // 3 wildcards -> Trail of Aces
    const threeWilds = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(4, 'hearts'), makeCard(7, 'clubs')],
      [],
      { variation: ak47 }
    );
    expect(threeWilds.category).toBe('trail');
    expect(threeWilds.shortLabel).toContain('A-A-A');
    expect(threeWilds.wildSubstitutions).toHaveLength(3);

    // 2 wildcards + 9♠ -> Trail of 9s
    const twoWilds = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(4, 'diamonds'), makeCard(9, 'spades')],
      [],
      { variation: ak47 }
    );
    expect(twoWilds.category).toBe('trail');
    expect(twoWilds.shortLabel).toContain('9-9-9');
    expect(twoWilds.wildSubstitutions).toHaveLength(2);
    expect(twoWilds.wildSubstitutions.every((s) => s.becomesRank === 9)).toBe(true);

    // 1 wildcard + 2♠, 3♠ -> Pure Sequence A-2-3 ♠ (chooses A♠ over 4♠ because A-2-3 > 4-3-2!)
    const oneWildA23 = evaluatePlayerHand(
      [makeCard(7, 'clubs'), makeCard(2, 'spades'), makeCard(3, 'spades')],
      [],
      { variation: ak47 }
    );
    expect(oneWildA23.category).toBe('pure-sequence');
    expect(oneWildA23.wildSubstitutions).toHaveLength(1);
    expect(oneWildA23.wildSubstitutions[0].becomesRank).toBe(14);
    expect(oneWildA23.wildSubstitutions[0].becomesSuit).toBe('spades');

    // 1 wildcard + 5♠, 8♠ -> Color A-8-5 ♠ (beats Pair of 8s!)
    const oneWildColor = evaluatePlayerHand(
      [makeCard(4, 'hearts'), makeCard(5, 'spades'), makeCard(8, 'spades')],
      [],
      { variation: ak47 }
    );
    expect(oneWildColor.category).toBe('color');
    expect(oneWildColor.wildSubstitutions[0].becomesRank).toBe(14);
    expect(oneWildColor.wildSubstitutions[0].becomesSuit).toBe('spades');
  });

  it('handles 1942-love-story, royal-joker, odd-jokers, and red-jacks-wild accurately', () => {
    // 1942: A, 9, 4, 2 wild
    const love1942 = evaluatePlayerHand(
      [makeCard(13, 'hearts'), makeCard(9, 'clubs'), makeCard(2, 'diamonds')],
      [],
      { variation: getVariationById('1942-love-story') }
    );
    expect(love1942.category).toBe('trail');
    expect(love1942.shortLabel).toContain('K-K-K');

    // Royal Joker: J, Q, K wild
    const royal = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(12, 'hearts'), makeCard(11, 'clubs')],
      [],
      { variation: getVariationById('royal-joker') }
    );
    expect(royal.category).toBe('trail');
    expect(royal.shortLabel).toContain('A-A-A');

    // Lucky Odds: 3, 5, 7 wild
    const odd = evaluatePlayerHand(
      [makeCard(11, 'spades'), makeCard(9, 'hearts'), makeCard(7, 'diamonds')],
      [],
      { variation: getVariationById('odd-jokers') }
    );
    expect(odd.category).toBe('sequence');
    expect(odd.wildSubstitutions[0].becomesRank).toBe(10);

    // One-Eyed Royalty: ONLY J♥, J♦, K♥ are wild; J♠, J♣, K♠ are NOT wild!
    const oneEyedVar = getVariationById('red-jacks-wild');
    const withRedJack = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(14, 'clubs'), makeCard(11, 'hearts')],
      [],
      { variation: oneEyedVar }
    );
    expect(withRedJack.category).toBe('trail');
    expect(withRedJack.wildSubstitutions).toHaveLength(1);

    const withBlackJackAndBlackKing = evaluatePlayerHand(
      [makeCard(11, 'spades'), makeCard(13, 'spades'), makeCard(5, 'hearts')],
      [],
      { variation: oneEyedVar }
    );
    expect(withBlackJackAndBlackKing.wildSubstitutions).toHaveLength(0);
    expect(withBlackJackAndBlackKing.category).toBe('high-card');
  });

  it('handles lowest-joker and highest-joker including tied lowest/highest pairs', () => {
    // Lowest Joker: tied pair of 3s -> both wild -> Trail of Queens!
    const lowestTied = evaluatePlayerHand(
      [makeCard(3, 'spades'), makeCard(3, 'hearts'), makeCard(12, 'clubs')],
      [],
      { variation: getVariationById('lowest-joker') }
    );
    expect(lowestTied.category).toBe('trail');
    expect(lowestTied.shortLabel).toContain('Q-Q-Q');
    expect(lowestTied.wildSubstitutions).toHaveLength(2);

    // Highest Joker: Ace wild + 8♠, 9♠ -> Pure Sequence 10-9-8 ♠
    const highestSingle = evaluatePlayerHand(
      [makeCard(8, 'spades'), makeCard(9, 'spades'), makeCard(14, 'diamonds')],
      [],
      { variation: getVariationById('highest-joker') }
    );
    expect(highestSingle.category).toBe('pure-sequence');
    expect(highestSingle.wildSubstitutions).toHaveLength(1);
    expect(highestSingle.wildSubstitutions[0].becomesRank).toBe(10);
    expect(highestSingle.wildSubstitutions[0].becomesSuit).toBe('spades');
  });

  it('handles open-joker and two-plus-joker properly', () => {
    const openVar = getVariationById('open-joker');
    const evOpen = evaluatePlayerHand(
      [makeCard(14, 'hearts'), makeCard(13, 'hearts'), makeCard(6, 'spades')],
      [],
      { variation: openVar, openJokerCard: makeCard(6, 'clubs') }
    );
    expect(evOpen.category).toBe('pure-sequence');
    expect(evOpen.wildSubstitutions[0].becomesRank).toBe(12);
    expect(evOpen.wildSubstitutions[0].becomesSuit).toBe('hearts');

    const dealTwoPlus = dealGame({
      variationId: 'two-plus-joker',
      playerCount: 4,
      cardsPerPlayer: 2,
      seed: 42,
    });
    for (const p of dealTwoPlus.players) {
      expect(p.cards).toHaveLength(3);
      expect(p.cards.some((c) => c.isPrintedJoker)).toBe(true);
      expect(p.evaluation.wildSubstitutions.length).toBeGreaterThanOrEqual(1);
    }

    const goldenTrail = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(13, 'hearts'), makeJoker('joker-p0')],
      [],
      { variation: getVariationById('two-plus-joker') }
    );
    expect(goldenTrail.category).toBe('trail');
    expect(goldenTrail.shortLabel).toContain('K-K-K');
  });
});

describe('Special Twist & Multi-Card Variations', () => {
  it('evaluates Muflis (Lowball) accurately for 3 cards and 4+ cards', () => {
    const muflis = getVariationById('muflis');
    const evalM = (cards: Card[]) => evaluatePlayerHand(cards, [], { variation: muflis });

    const nut532 = evalM([makeCard(5, 'spades'), makeCard(3, 'hearts'), makeCard(2, 'clubs')]);
    const hc632 = evalM([makeCard(6, 'spades'), makeCard(3, 'hearts'), makeCard(2, 'clubs')]);
    const seq432 = evalM([makeCard(4, 'spades'), makeCard(3, 'hearts'), makeCard(2, 'clubs')]);
    const color532 = evalM([makeCard(5, 'spades'), makeCard(3, 'spades'), makeCard(2, 'spades')]);
    const trailA = evalM([makeCard(14, 'spades'), makeCard(14, 'hearts'), makeCard(14, 'clubs')]);

    // Inverted score: lower standard hand -> higher Muflis score
    expect(nut532.score).toBeGreaterThan(hc632.score);
    expect(hc632.score).toBeGreaterThan(color532.score);
    expect(color532.score).toBeGreaterThan(seq432.score);
    expect(seq432.score).toBeGreaterThan(trailA.score);

    // standardScore preserves standard Flash rank
    expect(trailA.standardScore).toBeGreaterThan(nut532.standardScore);

    // 4-card Muflis selects the LOWEST 3-card combo (drops the Ace!)
    const fourCards = evalM([
      makeCard(14, 'diamonds'),
      makeCard(5, 'spades'),
      makeCard(3, 'hearts'),
      makeCard(2, 'clubs'),
    ]);
    expect(fourCards.score).toBe(nut532.score);
    expect(fourCards.bestCardIds).not.toContain('diamonds-14');
  });

  it('evaluates 999 digit mapping and best-3 selection accurately', () => {
    expect(card999Digit(makeCard(14, 'spades'))).toBe(1);
    expect(card999Digit(makeCard(13, 'spades'))).toBe(0);
    expect(card999Digit(makeCard(12, 'spades'))).toBe(0);
    expect(card999Digit(makeCard(11, 'spades'))).toBe(0);
    expect(card999Digit(makeCard(10, 'spades'))).toBe(0);
    expect(card999Digit(makeCard(9, 'spades'))).toBe(9);
    expect(card999Digit(makeCard(2, 'spades'))).toBe(2);

    const var999 = getVariationById('999');
    const hand999 = evaluatePlayerHand(
      [makeCard(9, 'spades'), makeCard(9, 'hearts'), makeCard(9, 'clubs')],
      [],
      { variation: var999 }
    );
    const hand981 = evaluatePlayerHand(
      [makeCard(9, 'spades'), makeCard(8, 'hearts'), makeCard(14, 'clubs')],
      [],
      { variation: var999 }
    );
    const hand980 = evaluatePlayerHand(
      [makeCard(9, 'spades'), makeCard(8, 'hearts'), makeCard(13, 'clubs')],
      [],
      { variation: var999 }
    );
    const hand5Card = evaluatePlayerHand(
      [
        makeCard(13, 'spades'),
        makeCard(9, 'hearts'),
        makeCard(2, 'clubs'),
        makeCard(8, 'diamonds'),
        makeCard(7, 'spades'),
      ],
      [],
      { variation: var999 }
    );

    expect(hand999.number999Value).toBe(999);
    expect(hand981.number999Value).toBe(981);
    expect(hand980.number999Value).toBe(980);
    expect(hand5Card.number999Value).toBe(987);
    expect(hand999.score).toBeGreaterThan(hand981.score);
    expect(hand981.score).toBeGreaterThan(hand980.score);
  });

  it('evaluates Color War with Color promoted ABOVE Sequence', () => {
    const colorWar = getVariationById('color-war');
    const lowColor = evaluatePlayerHand(
      [makeCard(7, 'hearts'), makeCard(4, 'hearts'), makeCard(2, 'hearts')],
      [],
      { variation: colorWar }
    );
    const topSeq = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(13, 'hearts'), makeCard(12, 'clubs')],
      [],
      { variation: colorWar }
    );
    const pureSeq = evaluatePlayerHand(
      [makeCard(4, 'clubs'), makeCard(3, 'clubs'), makeCard(2, 'clubs')],
      [],
      { variation: colorWar }
    );

    expect(lowColor.score).toBeGreaterThan(topSeq.score);
    expect(pureSeq.score).toBeGreaterThan(lowColor.score);
    // standardScore preserves standard Flash order (Sequence > Color)
    expect(topSeq.standardScore).toBeGreaterThan(lowColor.standardScore);
  });

  it('evaluates Kiss, Miss, Bliss upgrading 1 paired card to Wild when a Kiss exists', () => {
    const kmb = getVariationById('kiss-miss-bliss');

    // Kiss -> Bliss: pair of 5s upgrades one 5 into Q♥ to join A♥-K♥!
    const kissHand = evaluatePlayerHand(
      [
        makeCard(14, 'hearts'),
        makeCard(13, 'hearts'),
        makeCard(5, 'spades'),
        makeCard(5, 'clubs'),
        makeCard(2, 'diamonds'),
      ],
      [],
      { variation: kmb }
    );
    expect(kissHand.category).toBe('pure-sequence');
    expect(kissHand.wildSubstitutions).toHaveLength(1);
    expect(kissHand.wildSubstitutions[0].becomesRank).toBe(12);
    expect(kissHand.wildSubstitutions[0].becomesSuit).toBe('hearts');

    // Miss: all distinct ranks -> 0 wildcards
    const missHand = evaluatePlayerHand(
      [
        makeCard(14, 'hearts'),
        makeCard(12, 'spades'),
        makeCard(9, 'clubs'),
        makeCard(6, 'diamonds'),
        makeCard(2, 'hearts'),
      ],
      [],
      { variation: kmb }
    );
    expect(missHand.wildSubstitutions).toHaveLength(0);
    expect(missHand.category).toBe('high-card');
  });

  it('computes both HIGH WINNER and LOW WINNER in High-Low Split', () => {
    const deal = dealGame({
      variationId: 'high-low-split',
      playerCount: 5,
      cardsPerPlayer: 3,
      seed: 101,
    });
    expect(deal.highWinnerIds.length).toBeGreaterThanOrEqual(1);
    expect(deal.lowWinnerIds.length).toBeGreaterThanOrEqual(1);
    expect(deal.winnerIds.length).toBeGreaterThanOrEqual(2);

    const highPlayer = deal.players.find((p) => p.id === deal.highWinnerIds[0])!;
    const lowPlayer = deal.players.find((p) => p.id === deal.lowWinnerIds[0])!;
    expect(highPlayer.isWinner).toBe(true);
    expect(lowPlayer.isWinner).toBe(true);
    expect(highPlayer.winBadge).toBe('HIGH WINNER');
    expect(lowPlayer.winBadge).toBe('LOW WINNER');
    expect(highPlayer.evaluation.standardScore).toBeGreaterThan(lowPlayer.evaluation.standardScore);
  });

  it('supports live wild rank switching in Maang Patta via setDealerWildRank', () => {
    const deal = dealGame({
      variationId: 'maang-patta',
      playerCount: 4,
      cardsPerPlayer: 3,
      dealerWildRank: 14,
      seed: 2025,
    });
    expect(deal.dealerWildRank).toBe(14);

    // Pick a rank held by player-0 to guarantee a wild substitution appears
    const targetRank = deal.players[0].cards[0].rank as Rank;
    const updated = setDealerWildRank(deal, targetRank);

    expect(updated.dealerWildRank).toBe(targetRank);
    expect(updated.config.dealerWildRank).toBe(targetRank);
    expect(updated.players[0].cards).toEqual(deal.players[0].cards);
    expect(updated.players[0].evaluation.wildSubstitutions.length).toBeGreaterThanOrEqual(1);
  });

  it('supports swapping 1 card in Discard & Draw via swapPlayerCard', () => {
    const deal = dealGame({
      variationId: 'discard-draw',
      playerCount: 4,
      cardsPerPlayer: 3,
      seed: 777,
    });

    const p0 = deal.players[0];
    const oldCardId = p0.cards[0].id;
    const expectedDrawnId = deal.remainingDeck[0].id;
    const beforeRemaining = deal.remainingDeck.length;

    const swapped = swapPlayerCard(deal, p0.id, oldCardId);
    const updatedP0 = swapped.players[0];

    expect(updatedP0.swappedCardOnce).toBe(true);
    expect(updatedP0.cards[0].id).toBe(expectedDrawnId);
    expect(updatedP0.cards.some((c) => c.id === oldCardId)).toBe(false);
    expect(swapped.remainingDeck).toHaveLength(beforeRemaining - 1);
    expect(swapped.deckUsedCount).toBe(deal.deckUsedCount + 1);

    // Second swap attempt on the same player should be a no-op
    const secondAttempt = swapPlayerCard(swapped, p0.id, updatedP0.cards[1].id);
    expect(secondAttempt).toBe(swapped);
  });

  it('starts face-down in Blind Showdown and supports togglePlayerReveal & setAllRevealed', () => {
    const deal = dealGame({
      variationId: 'blind-showdown',
      playerCount: 4,
      cardsPerPlayer: 3,
      seed: 33,
    });
    expect(deal.players.every((p) => p.revealed === false)).toBe(true);

    const peekOne = togglePlayerReveal(deal, 'player-0');
    expect(peekOne.players[0].revealed).toBe(true);
    expect(peekOne.players[1].revealed).toBe(false);

    const revealedAll = setAllRevealed(peekOne, true);
    expect(revealedAll.players.every((p) => p.revealed === true)).toBe(true);
  });

  it('combines private and shared community cards in Community Flash and Texas Flash', () => {
    const comm = dealGame({
      variationId: 'community-flash',
      playerCount: 4,
      cardsPerPlayer: 2,
      seed: 99,
    });
    expect(comm.communityCards).toHaveLength(1);
    for (const p of comm.players) {
      expect(p.cards).toHaveLength(2);
      expect(p.evaluation.bestCardIds).toHaveLength(3);
      expect(p.evaluation.bestCardIds).toContain(comm.communityCards[0].id);
    }

    const texas = dealGame({
      variationId: 'texas-flash',
      playerCount: 4,
      cardsPerPlayer: 2,
      seed: 100,
    });
    expect(texas.communityCards).toHaveLength(3);
    for (const p of texas.players) {
      expect(p.cards).toHaveLength(2);
      expect(p.evaluation.bestCardIds).toHaveLength(3);
    }
  });
});

describe('Complex Variations (Aage-Piche, Hukam, Joker Muflis, Omaha, Texas Joker, Double Draw, Middle Joker, 999 Wild)', () => {
  it('evaluates Aage-Piche Neighbor Wilds with Ace wraparound and normal center rank', () => {
    expect(getNeighborRanks(8)).toEqual([7, 9]);
    expect(getNeighborRanks(14)).toEqual([13, 2]);
    expect(getNeighborRanks(2)).toEqual([14, 3]);

    const aagePiche = getVariationById('aage-piche');

    // Center 8♦ -> 7 and 9 are wild, 8 itself is NOT wild
    const twoNeighbors = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(7, 'hearts'), makeCard(9, 'clubs')],
      [],
      { variation: aagePiche, openJokerCard: makeCard(8, 'diamonds') }
    );
    expect(twoNeighbors.category).toBe('trail');
    expect(twoNeighbors.shortLabel).toContain('K-K-K');
    expect(twoNeighbors.wildSubstitutions).toHaveLength(2);

    const centerRankTrap = evaluatePlayerHand(
      [makeCard(8, 'spades'), makeCard(11, 'hearts'), makeCard(4, 'clubs')],
      [],
      { variation: aagePiche, openJokerCard: makeCard(8, 'diamonds') }
    );
    expect(centerRankTrap.wildSubstitutions).toHaveLength(0);
    expect(centerRankTrap.category).toBe('high-card');

    // Wraparound: Center A♠ -> K and 2 are wild!
    const aceWrap = evaluatePlayerHand(
      [makeCard(13, 'hearts'), makeCard(2, 'clubs'), makeCard(10, 'diamonds')],
      [],
      { variation: aagePiche, openJokerCard: makeCard(14, 'spades') }
    );
    expect(aceWrap.category).toBe('trail');
    expect(aceWrap.shortLabel).toContain('10-10-10');
  });

  it('evaluates Hukam Royal Trump Suit + Wild Rank hierarchy accurately', () => {
    const hukam = getVariationById('hukam');
    const hukamCard = makeCard(6, 'hearts'); // 6 is Wild, Hearts ♥ is Trump Suit

    const trail2 = evaluatePlayerHand(
      [makeCard(2, 'spades'), makeCard(2, 'clubs'), makeCard(2, 'diamonds')],
      [],
      { variation: hukam, openJokerCard: hukamCard }
    );
    const hukamPure = evaluatePlayerHand(
      [makeCard(4, 'hearts'), makeCard(3, 'hearts'), makeCard(2, 'hearts')],
      [],
      { variation: hukam, openJokerCard: hukamCard }
    );
    const normalPure = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(13, 'spades'), makeCard(12, 'spades')],
      [],
      { variation: hukam, openJokerCard: hukamCard }
    );
    const hukamColor = evaluatePlayerHand(
      [makeCard(9, 'hearts'), makeCard(5, 'hearts'), makeCard(2, 'hearts')],
      [],
      { variation: hukam, openJokerCard: hukamCard }
    );
    const topSeq = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(13, 'clubs'), makeCard(12, 'diamonds')],
      [],
      { variation: hukam, openJokerCard: hukamCard }
    );
    const normalColor = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(13, 'spades'), makeCard(10, 'spades')],
      [],
      { variation: hukam, openJokerCard: hukamCard }
    );

    expect(trail2.score).toBeGreaterThan(hukamPure.score);
    expect(hukamPure.score).toBeGreaterThan(normalPure.score);
    expect(normalPure.score).toBeGreaterThan(hukamColor.score);
    expect(hukamColor.score).toBeGreaterThan(topSeq.score);
    expect(topSeq.score).toBeGreaterThan(normalColor.score);
    expect(hukamColor.categoryLabel).toBe('Hukam Color');
    expect(hukamPure.categoryLabel).toBe('Hukam Pure Seq');

    // Wildcard (6♣) with 2 Hearts chooses A♥ for Hukam Color (outranks Pair & Sequence!)
    const wildToHukamColor = evaluatePlayerHand(
      [makeCard(12, 'hearts'), makeCard(8, 'hearts'), makeCard(6, 'clubs')],
      [],
      { variation: hukam, openJokerCard: hukamCard }
    );
    expect(wildToHukamColor.categoryLabel).toBe('Hukam Color');
    expect(wildToHukamColor.wildSubstitutions[0].becomesRank).toBe(14);
    expect(wildToHukamColor.wildSubstitutions[0].becomesSuit).toBe('hearts');
  });

  it('evaluates Joker Muflis solving wildcards in reverse for Lowball', () => {
    const jokerMuflis = getVariationById('joker-muflis');
    const ev = evaluatePlayerHand(
      [makeCard(5, 'spades'), makeCard(2, 'hearts'), makeCard(11, 'diamonds')],
      [],
      { variation: jokerMuflis, openJokerCard: makeCard(11, 'clubs') }
    );
    expect(ev.category).toBe('high-card');
    expect(ev.wildSubstitutions).toHaveLength(1);
    expect(ev.wildSubstitutions[0].becomesRank).toBe(3);
    expect(ev.shortLabel).toContain('5-3-2');
  });

  it('enforces strict 2 private + 1 board card in Omaha Flash', () => {
    const omaha = getVariationById('omaha-flash');
    // Board has 3 Spades (A♠-K♠-Q♠), but player only holds 1 Spade!
    // In Omaha Flash, player CANNOT use 2 or 3 board spades -> cannot make Pure Seq or Color!
    const playerCards = [
      makeCard(10, 'spades'),
      makeCard(9, 'hearts'),
      makeCard(7, 'clubs'),
      makeCard(4, 'diamonds'),
    ];
    const communityCards = [
      makeCard(14, 'spades'),
      makeCard(13, 'spades'),
      makeCard(12, 'spades'),
    ];
    const ev = evaluatePlayerHand(playerCards, communityCards, { variation: omaha });
    expect(ev.category).not.toBe('pure-sequence');
    expect(ev.category).not.toBe('color');

    const privateIds = new Set(playerCards.map((c) => c.id));
    const commIds = new Set(communityCards.map((c) => c.id));
    const usedPrivate = ev.bestCardIds.filter((id) => privateIds.has(id)).length;
    const usedComm = ev.bestCardIds.filter((id) => commIds.has(id)).length;
    expect(usedPrivate).toBe(2);
    expect(usedComm).toBe(1);
  });

  it('allows shared community cards to become Wild in Texas Joker', () => {
    const texasJoker = getVariationById('texas-joker');
    const ev = evaluatePlayerHand(
      [makeCard(14, 'diamonds'), makeCard(14, 'clubs')],
      [makeCard(5, 'hearts'), makeCard(9, 'spades'), makeCard(3, 'clubs')],
      { variation: texasJoker, openJokerCard: makeCard(5, 'diamonds') }
    );
    expect(ev.category).toBe('trail');
    expect(ev.shortLabel).toContain('A-A-A');
    expect(ev.wildSubstitutions).toHaveLength(1);
    expect(ev.wildSubstitutions[0].originalCardId).toBe('hearts-5');
  });

  it('supports up to 2 swaps in Double Draw & Wild and stops on the 3rd swap', () => {
    const deal = dealGame({
      variationId: 'double-draw-joker',
      playerCount: 4,
      cardsPerPlayer: 4,
      seed: 555,
    });
    const p0 = deal.players[0];
    const after1 = swapPlayerCard(deal, p0.id, p0.cards[0].id);
    expect(after1.players[0].swapCount).toBe(1);
    expect(after1.players[0].swappedCardOnce).toBe(true);

    const after2 = swapPlayerCard(after1, p0.id, after1.players[0].cards[1].id);
    expect(after2.players[0].swapCount).toBe(2);
    expect(after2.remainingDeck).toHaveLength(deal.remainingDeck.length - 2);

    // 3rd swap should be ignored
    const after3 = swapPlayerCard(after2, p0.id, after2.players[0].cards[2].id);
    expect(after3).toBe(after2);
  });

  it('evaluates Middle Card Joker turning strictly 1 median card wild with optimal suit choice', () => {
    const middle = getVariationById('middle-joker');

    // [4♦, 9♣, A♥] -> 9♣ is middle card -> turns into A for Pair of Aces
    const ev1 = evaluatePlayerHand(
      [makeCard(14, 'hearts'), makeCard(9, 'clubs'), makeCard(4, 'diamonds')],
      [],
      { variation: middle }
    );
    expect(ev1.category).toBe('pair');
    expect(ev1.wildSubstitutions).toHaveLength(1);
    expect(ev1.wildSubstitutions[0].originalCardId).toBe('clubs-9');

    // Tied median rank [7♠, 7♥, K♠]: strictly 1 card wild -> picks 7♥ so 7♠ + K♠ + A♠ = Spades Color!
    const ev2 = evaluatePlayerHand(
      [makeCard(7, 'spades'), makeCard(7, 'hearts'), makeCard(13, 'spades')],
      [],
      { variation: middle }
    );
    expect(ev2.category).toBe('color');
    expect(ev2.wildSubstitutions).toHaveLength(1);
    expect(ev2.wildSubstitutions[0].originalCardId).toBe('hearts-7');
    expect(ev2.wildSubstitutions[0].becomesSuit).toBe('spades');
  });

  it('evaluates 999 Wild Blitz transforming Open Joker rank into wild digit 9', () => {
    const var999Wild = getVariationById('999-joker');
    const ev = evaluatePlayerHand(
      [makeCard(12, 'spades'), makeCard(9, 'hearts'), makeCard(8, 'clubs')],
      [],
      { variation: var999Wild, openJokerCard: makeCard(12, 'diamonds') }
    );
    expect(ev.number999Value).toBe(998);
    expect(ev.wildSubstitutions).toHaveLength(1);
    expect(ev.wildSubstitutions[0].displayLabel).toBe('9');
  });

  it('evaluates new Medium & Complex mechanics: 360° Wrap, Skip-Step, Ace-Low, 21 Flash, Baccarat 9, 000, 555, Reverse Omaha, Double Kiss, Triple Draw', () => {
    // 360° Wrap: K-A-2 beats K-Q-J
    const wrap = getVariationById('wrap-flash');
    const ka2 = evaluatePlayerHand(
      [makeCard(13, 'hearts'), makeCard(14, 'hearts'), makeCard(2, 'hearts')],
      [],
      { variation: wrap }
    );
    const kqj = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(12, 'spades'), makeCard(11, 'spades')],
      [],
      { variation: wrap }
    );
    expect(ka2.category).toBe('pure-sequence');
    expect(ka2.score).toBeGreaterThan(kqj.score);

    // Skip-Step Run (Chaukdi): 10-8-6 suited is Pure Sequence
    const skip = getVariationById('skip-sequence');
    const skipPure = evaluatePlayerHand(
      [makeCard(10, 'hearts'), makeCard(8, 'hearts'), makeCard(6, 'hearts')],
      [],
      { variation: skip }
    );
    expect(skipPure.category).toBe('pure-sequence');

    // Ace-Low Flash: K-K-K > A-A-A, and Ace-Low Muflis: 4-2-A beats 5-3-2
    const aceLow = getVariationById('ace-low-flash');
    const trailK = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(13, 'hearts'), makeCard(13, 'clubs')],
      [],
      { variation: aceLow }
    );
    const trailA = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(14, 'hearts'), makeCard(14, 'clubs')],
      [],
      { variation: aceLow }
    );
    expect(trailK.score).toBeGreaterThan(trailA.score);

    const aceLowMuflis = getVariationById('ace-low-muflis');
    const hand42A = evaluatePlayerHand(
      [makeCard(4, 'spades'), makeCard(2, 'hearts'), makeCard(14, 'clubs')],
      [],
      { variation: aceLowMuflis }
    );
    const hand532 = evaluatePlayerHand(
      [makeCard(5, 'spades'), makeCard(3, 'hearts'), makeCard(2, 'clubs')],
      [],
      { variation: aceLowMuflis }
    );
    expect(hand42A.score).toBeGreaterThan(hand532.score);

    // Baccarat 9: 7 + 8 + 4 = 19 -> 9 beats 10 + 5 + 3 = 8
    const bacc = getVariationById('baccarat-9');
    const nat9 = evaluatePlayerHand(
      [makeCard(7, 'hearts'), makeCard(8, 'spades'), makeCard(4, 'clubs')],
      [],
      { variation: bacc }
    );
    const pts8 = evaluatePlayerHand(
      [makeCard(10, 'hearts'), makeCard(5, 'spades'), makeCard(3, 'clubs')],
      [],
      { variation: bacc }
    );
    expect(nat9.shortLabel).toContain('NATURAL 9');
    expect(nat9.score).toBeGreaterThan(pts8.score);

    // Blackjack 21 + 21 Wild
    const bj21 = getVariationById('blackjack-21');
    const exact21 = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(13, 'hearts'), makeCard(10, 'diamonds')],
      [],
      { variation: bj21 }
    );
    const bust24 = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(12, 'hearts'), makeCard(4, 'diamonds')],
      [],
      { variation: bj21 }
    );
    expect(exact21.shortLabel).toContain('21');
    expect(bust24.shortLabel).toContain('BUST');
    expect(exact21.score).toBeGreaterThan(bust24.score);

    const bjWild = getVariationById('blackjack-21-joker');
    const wild21 = evaluatePlayerHand(
      [makeCard(10, 'spades'), makeCard(6, 'hearts'), makeCard(3, 'clubs')],
      [],
      { variation: bjWild, openJokerCard: makeCard(3, 'diamonds') }
    );
    expect(wild21.shortLabel).toContain('21');
    expect(wild21.wildSubstitutions[0].displayLabel).toBe('+5');

    // 000 Zero Hunt & 555 Bulls-Eye
    const zeroHunt = getVariationById('zero-hunt-000');
    const hand001 = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(10, 'hearts'), makeCard(14, 'clubs')],
      [],
      { variation: zeroHunt }
    );
    const hand234 = evaluatePlayerHand(
      [makeCard(2, 'spades'), makeCard(3, 'hearts'), makeCard(4, 'clubs')],
      [],
      { variation: zeroHunt }
    );
    expect(hand001.number999Value).toBe(1);
    expect(hand001.score).toBeGreaterThan(hand234.score);

    const bull555 = getVariationById('555-bullseye');
    const hand561 = evaluatePlayerHand(
      [makeCard(5, 'spades'), makeCard(6, 'hearts'), makeCard(14, 'clubs')],
      [],
      { variation: bull555 }
    );
    expect(hand561.number999Value).toBe(561);

    // Reverse Omaha (1 private + 2 board)
    const revOmaha = getVariationById('reverse-omaha');
    const pCards = [makeCard(14, 'spades'), makeCard(14, 'hearts'), makeCard(14, 'diamonds')];
    const bCards = [makeCard(9, 'clubs'), makeCard(5, 'diamonds'), makeCard(2, 'hearts')];
    const evRev = evaluatePlayerHand(pCards, bCards, { variation: revOmaha });
    // Even with pocket Trail of Aces, Reverse Omaha forces 1 private + 2 board!
    expect(evRev.category).not.toBe('trail');
    const pIds = new Set(pCards.map((c) => c.id));
    expect(evRev.bestCardIds.filter((id) => pIds.has(id))).toHaveLength(1);

    // Double Kiss Bliss (2 pairs in 6 cards -> 2 wilds -> Trail of Aces!)
    const dblKiss = getVariationById('double-kiss-bliss');
    const evDK = evaluatePlayerHand(
      [
        makeCard(14, 'spades'),
        makeCard(9, 'hearts'),
        makeCard(9, 'clubs'),
        makeCard(4, 'spades'),
        makeCard(4, 'diamonds'),
        makeCard(2, 'hearts'),
      ],
      [],
      { variation: dblKiss }
    );
    expect(evDK.category).toBe('trail');
    expect(evDK.shortLabel).toContain('A-A-A');
    expect(evDK.wildSubstitutions).toHaveLength(2);

    // Triple Draw Sculptor supports 3 swaps and blocks 4th
    let td = dealGame({ variationId: 'triple-draw-flash', playerCount: 4, cardsPerPlayer: 3, seed: 91 });
    td = swapPlayerCard(td, 'player-0', td.players[0].cards[0].id);
    td = swapPlayerCard(td, 'player-0', td.players[0].cards[1].id);
    td = swapPlayerCard(td, 'player-0', td.players[0].cards[2].id);
    expect(td.players[0].swapCount).toBe(3);
    const td4 = swapPlayerCard(td, 'player-0', td.players[0].cards[0].id);
    expect(td4).toBe(td);
  });

  it('evaluates all 50-expansion mechanics: Three Card Poker, Red/Black Color, Fixed Trump, Suit Wilds, Ladder Wilds, Odd Color Out, Touch & Wild, 2nd-Lowest, 777, 27 Sattais, Point Sum, Golf, and Wild Baccarat', () => {
    // 1. Three Card Poker: Pure Sequence beats Trail of Aces, and 2 wilds build Pure Seq over Trail
    const tcp = getVariationById('three-card-poker');
    const pure987 = evaluatePlayerHand(
      [makeCard(9, 'hearts'), makeCard(8, 'hearts'), makeCard(7, 'hearts')],
      [],
      { variation: tcp }
    );
    const trailAAA = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(14, 'hearts'), makeCard(14, 'clubs')],
      [],
      { variation: tcp }
    );
    expect(pure987.score).toBeGreaterThan(trailAAA.score);

    const royalPokerDraw = getVariationById('poker-supremacy-swap');
    const twoWildsPure = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(5, 'hearts'), makeCard(5, 'clubs')],
      [],
      { variation: royalPokerDraw, openJokerCard: makeCard(5, 'diamonds') }
    );
    expect(twoWildsPure.category).toBe('pure-sequence');
    expect(twoWildsPure.shortLabel).toContain('A-K-Q');

    // 2. Red & Black Flash: All-Red (♥/♦) counts as Color
    const rb = getVariationById('red-black-flash');
    const redColor = evaluatePlayerHand(
      [makeCard(14, 'hearts'), makeCard(11, 'diamonds'), makeCard(6, 'hearts')],
      [],
      { variation: rb }
    );
    expect(redColor.category).toBe('color');
    expect(redColor.categoryLabel).toBe('Red Color');

    // 3. Spade Supremacy (fixedTrumpSuit) & Pure Hukam Trump (no wilds)
    const spadeTrump = getVariationById('spade-trump');
    const spadeColor = evaluatePlayerHand(
      [makeCard(10, 'spades'), makeCard(6, 'spades'), makeCard(2, 'spades')],
      [],
      { variation: spadeTrump }
    );
    const mixedAKQ = evaluatePlayerHand(
      [makeCard(14, 'hearts'), makeCard(13, 'diamonds'), makeCard(12, 'clubs')],
      [],
      { variation: spadeTrump }
    );
    expect(spadeColor.categoryLabel).toBe('Hukam Color');
    expect(spadeColor.score).toBeGreaterThan(mixedAKQ.score);

    const pureHukam = getVariationById('hukam-suit-only');
    const noWildSameRank = evaluatePlayerHand(
      [makeCard(7, 'clubs'), makeCard(9, 'diamonds'), makeCard(2, 'hearts')],
      [],
      { variation: pureHukam, openJokerCard: makeCard(7, 'spades') }
    );
    expect(noWildSameRank.wildSubstitutions).toHaveLength(0);

    // 4. Suit Joker (Rang) & Fixed Wild Suit (All Spades Wild)
    const rang = getVariationById('suit-joker');
    const rangTrail = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(3, 'hearts'), makeCard(8, 'hearts')],
      [],
      { variation: rang, openJokerCard: makeCard(4, 'hearts') }
    );
    expect(rangTrail.category).toBe('trail');
    expect(rangTrail.shortLabel).toContain('A-A-A');
    expect(rangTrail.wildSubstitutions).toHaveLength(2);

    const spadesWild = getVariationById('spades-wild');
    const swTrail = evaluatePlayerHand(
      [makeCard(12, 'hearts'), makeCard(5, 'spades'), makeCard(2, 'spades')],
      [],
      { variation: spadesWild }
    );
    expect(swTrail.category).toBe('trail');
    expect(swTrail.shortLabel).toContain('Q-Q-Q');

    // 5. Up-Ladder (0/+1) & Down-Ladder (0/-1)
    const upLadder = getVariationById('up-ladder-joker');
    const upEval = evaluatePlayerHand(
      [makeCard(14, 'hearts'), makeCard(7, 'spades'), makeCard(8, 'diamonds')],
      [],
      { variation: upLadder, openJokerCard: makeCard(7, 'clubs') }
    );
    expect(upEval.category).toBe('trail');
    expect(upEval.shortLabel).toContain('A-A-A');

    const downLadder = getVariationById('down-ladder-joker');
    const downWrap = evaluatePlayerHand(
      [makeCard(13, 'hearts'), makeCard(2, 'spades'), makeCard(14, 'diamonds')],
      [],
      { variation: downLadder, openJokerCard: makeCard(2, 'clubs') }
    );
    expect(downWrap.category).toBe('trail');
    expect(downWrap.shortLabel).toContain('K-K-K');

    // 6. Odd Color Out (lone-color)
    const oddColor = getVariationById('lone-color-wild');
    const loneRedTrail = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(13, 'clubs'), makeCard(4, 'hearts')],
      [],
      { variation: oddColor }
    );
    expect(loneRedTrail.category).toBe('trail');
    expect(loneRedTrail.wildSubstitutions).toHaveLength(1);
    expect(loneRedTrail.wildSubstitutions[0].originalCardId).toBe('hearts-4');

    const allBlackNoWild = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(13, 'clubs'), makeCard(4, 'spades')],
      [],
      { variation: oddColor }
    );
    expect(allBlackNoWild.category).toBe('pair');
    expect(allBlackNoWild.wildSubstitutions).toHaveLength(0);

    // 7. Touch & Wild (neighbor-kiss)
    const touchWild = getVariationById('neighbor-kiss');
    const touchPure = evaluatePlayerHand(
      [
        makeCard(10, 'spades'),
        makeCard(9, 'spades'),
        makeCard(8, 'diamonds'),
        makeCard(3, 'clubs'),
      ],
      [],
      { variation: touchWild }
    );
    expect(touchPure.category).toBe('pure-sequence');
    expect(touchPure.wildSubstitutions).toHaveLength(1);

    // 8. 2nd-Lowest Wild
    const secondLow = getVariationById('second-lowest-joker');
    const slTrail = evaluatePlayerHand(
      [
        makeCard(2, 'spades'),
        makeCard(6, 'hearts'),
        makeCard(14, 'diamonds'),
        makeCard(14, 'clubs'),
      ],
      [],
      { variation: secondLow }
    );
    expect(slTrail.category).toBe('trail');
    expect(slTrail.wildSubstitutions[0].originalCardId).toBe('hearts-6');

    // 9. Lucky 777 & 777 Wild Blitz
    const lucky777 = getVariationById('lucky-777');
    const hand781 = evaluatePlayerHand(
      [makeCard(7, 'hearts'), makeCard(8, 'spades'), makeCard(14, 'diamonds')],
      [],
      { variation: lucky777 }
    );
    expect(hand781.number999Value).toBe(781);

    const wild777 = getVariationById('lucky-777-wild');
    const hand778 = evaluatePlayerHand(
      [makeCard(11, 'spades'), makeCard(7, 'hearts'), makeCard(8, 'diamonds')],
      [],
      { variation: wild777, openJokerCard: makeCard(11, 'clubs') }
    );
    expect(hand778.number999Value).toBe(778);
    expect(hand778.wildSubstitutions[0].displayLabel).toBe('7');

    // 10. 27 Flash (Sattais)
    const sattais = getVariationById('twenty-seven');
    const exact27 = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(12, 'hearts'), makeCard(7, 'diamonds')],
      [],
      { variation: sattais }
    );
    const bust28 = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(12, 'hearts'), makeCard(8, 'diamonds')],
      [],
      { variation: sattais }
    );
    expect(exact27.shortLabel).toContain('27');
    expect(bust28.shortLabel).toContain('BUST');
    expect(exact27.score).toBeGreaterThan(bust28.score);

    // 11. High Points & Golf Flash (Low Sum)
    const highPts = getVariationById('high-points');
    const pts39 = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(13, 'diamonds'), makeCard(12, 'clubs')],
      [],
      { variation: highPts }
    );
    const pts30 = evaluatePlayerHand(
      [makeCard(10, 'spades'), makeCard(10, 'hearts'), makeCard(10, 'clubs')],
      [],
      { variation: highPts }
    );
    expect(pts39.shortLabel).toBe('39 pts');
    expect(pts39.score).toBeGreaterThan(pts30.score);

    const golf = getVariationById('golf-low-sum');
    const golf4 = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(14, 'hearts'), makeCard(2, 'clubs')],
      [],
      { variation: golf }
    );
    const golf30 = evaluatePlayerHand(
      [makeCard(13, 'spades'), makeCard(12, 'hearts'), makeCard(11, 'clubs')],
      [],
      { variation: golf }
    );
    expect(golf4.shortLabel).toBe('4 pts');
    expect(golf4.score).toBeGreaterThan(golf30.score);

    // 12. Baccarat 9 Wild
    const baccWild = getVariationById('baccarat-9-wild');
    const baccNat9 = evaluatePlayerHand(
      [makeCard(14, 'spades'), makeCard(5, 'hearts'), makeCard(4, 'clubs')],
      [],
      { variation: baccWild, openJokerCard: makeCard(4, 'diamonds') }
    );
    expect(baccNat9.shortLabel).toContain('NATURAL 9');
    expect(baccNat9.wildSubstitutions[0].displayLabel).toBe('+3');

    // 13. Chaukdi Muflis: 5-3-2 beats 6-4-2 because 6-4-2 is a Skip-Step Sequence trap!
    const chaukdiMuflis = getVariationById('skip-sequence-muflis');
    const safe532 = evaluatePlayerHand(
      [makeCard(5, 'spades'), makeCard(3, 'hearts'), makeCard(2, 'clubs')],
      [],
      { variation: chaukdiMuflis }
    );
    const trap642 = evaluatePlayerHand(
      [makeCard(6, 'spades'), makeCard(4, 'hearts'), makeCard(2, 'clubs')],
      [],
      { variation: chaukdiMuflis }
    );
    expect(trap642.category).toBe('sequence');
    expect(safe532.score).toBeGreaterThan(trap642.score);
  });
});

describe('Determinism, Double Deck & Full Slider Matrix (150 variations × 2..8 players × 2..7 cards)', () => {
  it('produces identical deals for the same seed', () => {
    const a = dealGame({ variationId: 'ak47', playerCount: 6, cardsPerPlayer: 5, seed: 123456 });
    const b = dealGame({ variationId: 'ak47', playerCount: 6, cardsPerPlayer: 5, seed: 123456 });
    expect(a).toEqual(b);
  });

  it('seamlessly switches to a 104-card double deck with d2-* IDs whenever needed > 52', () => {
    const cap = getDeckCapacityInfo('seven-card-mega', 8, 7);
    expect(cap.neededCards).toBe(56);
    expect(cap.usesDoubleDeck).toBe(true);
    expect(cap.deckSize).toBe(104);

    const deal = dealGame({
      variationId: 'seven-card-mega',
      playerCount: 8,
      cardsPerPlayer: 7,
      seed: 888,
    });
    expect(deal.deckTotalCount).toBe(104);
    expect(deal.deckUsedCount).toBe(56);
    expect(deal.remainingDeck).toHaveLength(48);

    const allCards = [...deal.players.flatMap((p) => p.cards), ...deal.remainingDeck];
    expect(allCards).toHaveLength(104);
    expect(new Set(allCards.map((c) => c.id)).size).toBe(104);
    expect(allCards.some((c) => c.id.startsWith('d2-'))).toBe(true);
  });

  it('handles every combination of 150 variations × 2..8 players × 2..7 cards cleanly', () => {
    for (const variation of VARIATIONS) {
      for (let playerCount = 2; playerCount <= 8; playerCount++) {
        for (let cardsPerPlayer = 2; cardsPerPlayer <= 7; cardsPerPlayer++) {
          const deal = dealGame({
            variationId: variation.id,
            playerCount,
            cardsPerPlayer,
            seed: playerCount * 100 + cardsPerPlayer,
          });

          expect(deal.players).toHaveLength(playerCount);
          expect(deal.winnerIds.length).toBeGreaterThanOrEqual(1);
          expect(deal.winnerExplanation.length).toBeGreaterThan(5);

          const expectedHandLen = cardsPerPlayer + (variation.addsPersonalJoker ? 1 : 0);
          const expectedBestLen =
            expectedHandLen + variation.communityCardCount === 2 ? 2 : 3;

          const seenDeckIds = new Set<string>();
          for (const p of deal.players) {
            expect(p.cards).toHaveLength(expectedHandLen);
            expect(p.evaluation.bestCardIds).toHaveLength(expectedBestLen);
            for (const c of p.cards) {
              expect(seenDeckIds.has(c.id)).toBe(false);
              seenDeckIds.add(c.id);
            }
          }

          if (deal.openJokerCard) {
            expect(seenDeckIds.has(deal.openJokerCard.id)).toBe(false);
            seenDeckIds.add(deal.openJokerCard.id);
          }
          for (const c of deal.communityCards) {
            expect(seenDeckIds.has(c.id)).toBe(false);
            seenDeckIds.add(c.id);
          }
          for (const c of deal.remainingDeck) {
            expect(seenDeckIds.has(c.id)).toBe(false);
            seenDeckIds.add(c.id);
          }

          const personalJokerCount = variation.addsPersonalJoker ? playerCount : 0;
          expect(seenDeckIds.size).toBe(deal.deckTotalCount + personalJokerCount);
        }
      }
    }
  }, 15000);
});

describe('Rules-Driven Demo Mode', () => {
  it('generates valid rule-accurate demo scripts for all 150 variations', () => {
    for (const variation of VARIATIONS) {
      const session = createDemoSession({
        variationId: variation.id,
        playerCount: 4,
        cardsPerPlayer: variation.defaultCardsPerPlayer,
        seed: 777,
      });

      expect(session.variationId).toBe(variation.id);
      expect(session.steps.length).toBeGreaterThanOrEqual(6);

      const first = session.steps[0];
      const last = session.steps[session.steps.length - 1];
      expect(first.kind).toBe('deal');
      expect(first.dealSnapshot.players.every((p) => !p.revealed)).toBe(true);
      expect(first.hideOpenJoker).toBe(variation.hasOpenJokerCard);
      expect(first.hideCommunityCards).toBe(variation.communityCardCount > 0);

      expect(last.kind).toBe('showdown');
      expect(last.dealSnapshot.players.every((p) => p.revealed)).toBe(true);
      expect(last.hideOpenJoker).toBe(false);
      expect(last.hideCommunityCards).toBe(false);
      expect(last.dealSnapshot.winnerIds.length).toBeGreaterThanOrEqual(1);

      const kinds = session.steps.map((s) => s.kind);
      expect(kinds).toContain('reveal-human');
      expect(kinds.filter((k) => k === 'reveal-opponent')).toHaveLength(3);

      if (variation.hasOpenJokerCard) {
        expect(kinds).toContain('open-joker');
      }
      if (variation.hasDealerWildRank) {
        expect(kinds).toContain('dealer-wild');
      }
      if (variation.communityCardCount > 0) {
        expect(kinds).toContain('community-board');
      }
    }
  });

  it('executes real deck swaps during swap-card demo steps for Discard & Draw and Triple Draw', () => {
    const discardDemo = createDemoSession({
      variationId: 'discard-draw',
      playerCount: 4,
      cardsPerPlayer: 3,
      seed: 123,
    });
    const swapSteps = discardDemo.steps.filter((s) => s.kind === 'swap-card');
    expect(swapSteps).toHaveLength(1);
    expect(swapSteps[0].dealSnapshot.players[0].swapCount).toBe(1);
    expect(swapSteps[0].dealSnapshot.remainingDeck.length).toBe(
      discardDemo.steps[0].dealSnapshot.remainingDeck.length - 1
    );

    const tripleDemo = createDemoSession({
      variationId: 'triple-draw-flash',
      playerCount: 4,
      cardsPerPlayer: 3,
      seed: 123,
    });
    const tripleSwaps = tripleDemo.steps.filter((s) => s.kind === 'swap-card');
    expect(tripleSwaps.length).toBeGreaterThanOrEqual(1);
    expect(tripleSwaps.length).toBeLessThanOrEqual(3);
  });
});

describe('Super Complex Seasoned Open-Board Variations', () => {
  it('enforces single-axis Cross (+) rules without mixing Horizontal and Vertical arms', () => {
    const cross = getVariationById('crucifix-cross');
    // Board: [0]=Top A♠, [1]=Left A♥, [2]=Center 5♣, [3]=Right 9♦, [4]=Bottom 2♣
    // Private: A♦, 7♠, 10♥ (no sequences, no flushes!)
    // If mixing Top (A♠) + Left (A♥) were allowed, A♦ + A♠ + A♥ would make Trail of Aces!
    // Under legal Cross rules, player CANNOT mix Top and Left, so best is Pair of Aces (A♦ + A♥ + 10♥ or A♦ + A♠ + 10♥).
    const board = [
      makeCard(14, 'spades', 'b0-'),
      makeCard(14, 'hearts', 'b1-'),
      makeCard(5, 'clubs', 'b2-'),
      makeCard(11, 'diamonds', 'b3-'),
      makeCard(2, 'clubs', 'b4-'),
    ];
    const hand = [
      makeCard(14, 'diamonds', 'p0-'),
      makeCard(7, 'spades', 'p1-'),
      makeCard(9, 'hearts', 'p2-'),
    ];
    const ev = evaluatePlayerHand(hand, board, { variation: cross });
    expect(ev.category).toBe('pair');
    expect(ev.shortLabel).toContain('A-A');
    expect(ev.chosenBoardLineLabel).toBe('Horizontal'); // A♦ + A♥ + J♦ beats A♦ + A♠ + 9♥!
  });

  it('activates Center Pivot Wild & strict 2+1 in Pivot Wild Cross (+)', () => {
    const pivotCross = getVariationById('crucifix-pivot-wild');
    // Center Pivot [2] is 6♠ -> every 6 is Wild!
    const board = [
      makeCard(10, 'hearts', 'b0-'),
      makeCard(4, 'clubs', 'b1-'),
      makeCard(6, 'spades', 'b2-'), // Center Pivot (Wild!)
      makeCard(8, 'diamonds', 'b3-'),
      makeCard(2, 'hearts', 'b4-'),
    ];
    const hand = [
      makeCard(13, 'hearts', 'p0-'),
      makeCard(13, 'clubs', 'p1-'),
      makeCard(3, 'diamonds', 'p2-'),
    ];
    const ev = evaluatePlayerHand(hand, board, { variation: pivotCross });
    expect(ev.category).toBe('trail');
    expect(ev.shortLabel).toContain('K-K-K');
    expect(ev.wildSubstitutions).toHaveLength(1);
    expect(ev.bestCardIds).toContain('b2-spades-6');
  });

  it('enforces X-Cross diagonals & Center Hub Wild + Hukam Trump in Crossroads Hukam (X)', () => {
    const xHukam = getVariationById('crossroads-x-hukam');
    // Board: [0]=TL K♥, [1]=TR 2♣, [2]=Center 5♥ (Wild + ♥ Trump!), [3]=BL 9♦, [4]=BR 7♠
    // Private: A♥, 4♣, 8♠
    // Diagonal ↘ = [K♥, 5♥(Wild), 7♠] -> 1 Private (A♥) + 2 Board (K♥ + 5♥→Q♥) = Hukam Pure Seq A-K-Q ♥!
    const board = [
      makeCard(13, 'hearts', 'b0-'),
      makeCard(2, 'clubs', 'b1-'),
      makeCard(5, 'hearts', 'b2-'),
      makeCard(9, 'diamonds', 'b3-'),
      makeCard(7, 'spades', 'b4-'),
    ];
    const hand = [
      makeCard(14, 'hearts', 'p0-'),
      makeCard(4, 'clubs', 'p1-'),
      makeCard(8, 'spades', 'p2-'),
    ];
    const ev = evaluatePlayerHand(hand, board, { variation: xHukam });
    expect(ev.category).toBe('pure-sequence');
    expect(ev.categoryLabel).toBe('Hukam Pure Seq');
    expect(ev.chosenBoardLineLabel).toBe('Diagonal ↘');
  });

  it('prevents mixing Track A and Track B in Twin Tracks Omaha (dual-row)', () => {
    const tracks = getVariationById('twin-tracks-omaha');
    // Track A: [2♣, 5♦, 8♠], Track B: [12♦, 4♥, 9♣]
    // Private: Q♠, Q♥, 3♣, 7♦ -> commits to Track B for Trail of Queens!
    const board = [
      makeCard(2, 'clubs', 'a0-'),
      makeCard(5, 'diamonds', 'a1-'),
      makeCard(8, 'spades', 'a2-'),
      makeCard(12, 'diamonds', 'b0-'),
      makeCard(4, 'hearts', 'b1-'),
      makeCard(9, 'clubs', 'b2-'),
    ];
    const hand = [
      makeCard(12, 'spades', 'p0-'),
      makeCard(12, 'hearts', 'p1-'),
      makeCard(3, 'clubs', 'p2-'),
      makeCard(7, 'diamonds', 'p3-'),
    ];
    const ev = evaluatePlayerHand(hand, board, { variation: tracks });
    expect(ev.category).toBe('trail');
    expect(ev.shortLabel).toContain('Q-Q-Q');
    expect(ev.chosenBoardLineLabel).toBe('Track B');
  });

  it('enforces connected downward paths on 1-2-3 Pyramid and rejects disconnected jumps', () => {
    const pyramid = getVariationById('pyramid-climb');
    // Peak[0]=2♣, Mid[1]=A♠, Mid[2]=5♦, Base[3]=7♥, Base[4]=10♣, Base[5]=A♥
    // Notice Mid[1]=A♠ and Base[5]=A♥ are DISCONNECTED (no path has both [1] and [5]!)
    // Private: A♦, 8♣, 4♠ -> CANNOT make Trail of Aces because [1] and [5] cannot be paired!
    const board = [
      makeCard(2, 'clubs', 'py0-'),
      makeCard(14, 'spades', 'py1-'),
      makeCard(5, 'diamonds', 'py2-'),
      makeCard(7, 'hearts', 'py3-'),
      makeCard(10, 'hearts', 'py4-'),
      makeCard(14, 'hearts', 'py5-'),
    ];
    const hand = [
      makeCard(14, 'diamonds', 'p0-'),
      makeCard(8, 'clubs', 'p1-'),
      makeCard(4, 'spades', 'p2-'),
    ];
    const ev = evaluatePlayerHand(hand, board, { variation: pyramid });
    expect(ev.category).toBe('pair');
    expect(ev.shortLabel).toContain('A-A');
    expect(ev.chosenBoardLineLabel).toBe('Center-Left'); // A♦ + A♠ + 10♥ (kicker 10)
  });

  it('enforces 8 straight lines on 3x3 Matrix and rejects non-collinear board squares', () => {
    const matrix = getVariationById('matrix-3x3-lines');
    // 3x3 Grid (no 3-card sequences or flushes possible with private hand!):
    // [0]=A♠, [1]=2♣, [2]=5♦
    // [3]=4♥, [4]=7♣, [5]=A♥   <- [0] and [5] are NOT collinear!
    // [6]=10♦, [7]=8♠, [8]=2♥
    // Private: A♦, 11♠ -> CANNOT combine [0] A♠ + [5] A♥ for Trail! Best is Pair of Aces via Col 1 (A♦ + A♠ + 10♦)!
    const board = [
      makeCard(14, 'spades', 'g0-'),
      makeCard(2, 'clubs', 'g1-'),
      makeCard(5, 'diamonds', 'g2-'),
      makeCard(4, 'hearts', 'g3-'),
      makeCard(7, 'clubs', 'g4-'),
      makeCard(14, 'hearts', 'g5-'),
      makeCard(10, 'clubs', 'g6-'),
      makeCard(8, 'spades', 'g7-'),
      makeCard(2, 'hearts', 'g8-'),
    ];
    const hand = [makeCard(14, 'diamonds', 'p0-'), makeCard(11, 'spades', 'p1-')];
    const ev = evaluatePlayerHand(hand, board, { variation: matrix });
    expect(ev.category).toBe('pair');
    expect(ev.shortLabel).toContain('A-A');
    expect(ev.chosenBoardLineLabel).toBe('Col 1'); // A♦ + A♠ + 10♣ (kicker 10!)
  });

  it('bans Poisoned Rank cards in Zeher (Poison) Board and falls back gracefully when unavoidable', () => {
    const poisonVar = getVariationById('poison-board-omaha');
    const poisonCard = makeCard(14, 'clubs', 'oj-'); // Aces are POISONED / DEAD!
    const board = [
      makeCard(14, 'spades', 'b0-'), // DEAD
      makeCard(9, 'hearts', 'b1-'),
      makeCard(8, 'hearts', 'b2-'),
      makeCard(2, 'clubs', 'b3-'),
    ];
    // Private has pocket Aces (DEAD!) + 10♥ (clean!)
    // Must reject A-A-A Trail and instead build clean 10♥-9♥-8♥ Pure Sequence!
    const hand = [
      makeCard(14, 'hearts', 'p0-'),
      makeCard(14, 'diamonds', 'p1-'),
      makeCard(10, 'hearts', 'p2-'),
    ];
    const ev = evaluatePlayerHand(hand, board, {
      variation: poisonVar,
      openJokerCard: poisonCard,
    });
    expect(ev.category).toBe('pure-sequence');
    expect(ev.shortLabel).toContain('10-9-8');
    expect(ev.poisonedCardIds).toContain('p0-hearts-14');
    expect(ev.poisonedCardIds).toContain('b0-spades-14');

    // Graceful fallback if every private card is poisoned
    const allPoisonedHand = [
      makeCard(14, 'hearts', 'ap0-'),
      makeCard(14, 'diamonds', 'ap1-'),
    ];
    const fallbackEv = evaluatePlayerHand(allPoisonedHand, board, {
      variation: poisonVar,
      openJokerCard: poisonCard,
    });
    expect(fallbackEv.bestCardIds).toHaveLength(3);
  });

  it('triggers Felt Kiss wilds ONLY when the open Cross contains a board pair', () => {
    const feltKiss = getVariationById('felt-kiss-board');
    // Unpaired Cross -> 0 wilds
    const unpairedBoard = [
      makeCard(13, 'spades', 'u0-'),
      makeCard(9, 'hearts', 'u1-'),
      makeCard(6, 'clubs', 'u2-'),
      makeCard(4, 'diamonds', 'u3-'),
      makeCard(2, 'spades', 'u4-'),
    ];
    const hand = [
      makeCard(9, 'clubs', 'p0-'),
      makeCard(14, 'diamonds', 'p1-'),
      makeCard(7, 'hearts', 'p2-'),
    ];
    const evNatural = evaluatePlayerHand(hand, unpairedBoard, { variation: feltKiss });
    expect(evNatural.wildSubstitutions).toHaveLength(0);
    expect(evNatural.category).toBe('pair');

    // Paired Cross (two 9s on board: [1] 9♥ and [4] 9♦) -> every 9 turns Wild!
    const pairedBoard = [
      makeCard(13, 'spades', 'k0-'),
      makeCard(9, 'hearts', 'k1-'),
      makeCard(6, 'clubs', 'k2-'),
      makeCard(4, 'diamonds', 'k3-'),
      makeCard(9, 'diamonds', 'k4-'),
    ];
    const evKiss = evaluatePlayerHand(hand, pairedBoard, { variation: feltKiss });
    expect(evKiss.wildSubstitutions.length).toBeGreaterThanOrEqual(2);
    expect(evKiss.category).toBe('trail');
    expect(evKiss.shortLabel).toContain('A-A-A');
  });

  it('runs Grandmaster’s Gauntlet with 3x3 Matrix, Hub Wild/Hukam, Wrap/Skip, and 2 Swaps', () => {
    const deal = dealGame({
      variationId: 'grandmaster-gauntlet',
      playerCount: 4,
      cardsPerPlayer: 4,
      seed: 2026,
    });
    expect(deal.communityCards).toHaveLength(9);
    expect(deal.players[0].cards).toHaveLength(4);
    expect(deal.players[0].evaluation.chosenBoardLineLabel).toBeTruthy();

    // Perform 2 interactive swaps cleanly
    const swap1 = swapPlayerCard(deal, 'player-0', deal.players[0].cards[0].id);
    expect(swap1.players[0].swapCount).toBe(1);
    const swap2 = swapPlayerCard(swap1, 'player-0', swap1.players[0].cards[1].id);
    expect(swap2.players[0].swapCount).toBe(2);
    // 3rd swap is blocked
    const swap3 = swapPlayerCard(swap2, 'player-0', swap2.players[0].cards[2].id);
    expect(swap3).toBe(swap2);
  });
});
