import {
  card999Digit,
  formatCardShort,
  formatRank,
  formatSuitSymbol,
  getBoardDynamicHukamSuit,
  getBoardDynamicWildRanks,
  getNeighborRanks,
  rankPluralName,
  suitName,
} from './evaluator';
import { dealGame, getVariationById, setDealerWildRank, swapPlayerCard } from './game';
import type { Card, DealResult, GameConfig, PlayerState, Rank, VariationDefinition } from './types';

export type DemoStepKind =
  | 'deal'
  | 'open-joker'
  | 'dealer-wild'
  | 'community-board'
  | 'reveal-human'
  | 'swap-card'
  | 'reveal-opponent'
  | 'showdown';

export type DemoSoundCue = 'deal' | 'flip' | 'swap' | 'click' | 'win';

export interface DemoStep {
  id: string;
  stepNumber: number;
  kind: DemoStepKind;
  badge: string;
  title: string;
  narration: string;
  ruleHint: string;
  dealSnapshot: DealResult;
  hideOpenJoker: boolean;
  hideCommunityCards: boolean;
  activeSeatId: string | null;
  soundCue: DemoSoundCue;
}

export interface DemoSession {
  variationId: string;
  steps: DemoStep[];
}

function withRevealedSeats(deal: DealResult, revealedIds: Set<string>): DealResult {
  return {
    ...deal,
    players: deal.players.map((p) => ({
      ...p,
      revealed: revealedIds.has(p.id),
    })),
  };
}

function scoreDealForDemoInterest(deal: DealResult): number {
  const { variation, players } = deal;
  let score = 0;

  const human = players[0];
  const winners = players.filter((p) => p.isWinner);
  const totalWildSubs = players.reduce((acc, p) => acc + p.evaluation.wildSubstitutions.length, 0);

  if (
    variation.hasOpenJokerCard ||
    variation.hasDealerWildRank ||
    variation.boardWildMode ||
    variation.personalWildMode ||
    (variation.wildRanks && variation.wildRanks.length > 0) ||
    (variation.wildSuits && variation.wildSuits.length > 0) ||
    (variation.wildCards && variation.wildCards.length > 0) ||
    variation.addsPersonalJoker
  ) {
    if (human && human.evaluation.wildSubstitutions.length > 0) score += 8;
    if (totalWildSubs > 0) score += Math.min(6, totalWildSubs * 2);
  }
  if (
    variation.openJokerMode === 'poison-rank' &&
    players.some((p) => (p.evaluation.poisonedCardIds?.length ?? 0) > 0)
  ) {
    score += 7;
  }
  if (
    variation.boardWildMode === 'board-pair-wild' &&
    getBoardDynamicWildRanks(deal.communityCards, variation).length > 0
  ) {
    score += 10;
  }

  if (winners.some((w) => w.evaluation.category === 'trail' || w.evaluation.category === 'pure-sequence')) {
    score += 5;
  }
  if (
    (variation.fixedTrumpSuit ||
      variation.boardWildMode === 'center-pivot-hukam' ||
      variation.boardWildMode === 'peak-card-wild' ||
      variation.openJokerMode === 'hukam' ||
      variation.openJokerMode === 'hukam-only' ||
      variation.openJokerMode === 'hukam-neighbors') &&
    players.some(
      (p) =>
        p.evaluation.categoryLabel === 'Hukam Pure Seq' ||
        p.evaluation.categoryLabel === 'Hukam Color'
    )
  ) {
    score += 8;
  }
  if (
    variation.sameColorCountsAsFlush &&
    players.some(
      (p) => p.evaluation.categoryLabel === 'Red Color' || p.evaluation.categoryLabel === 'Black Color'
    )
  ) {
    score += 6;
  }
  if (variation.isLowball && winners.some((w) => w.evaluation.category === 'high-card')) {
    score += 5;
  }
  if (
    (variation.scoringMode === 'blackjack-21' || variation.scoringMode === '27-flash') &&
    winners.some((w) => w.evaluation.categoryLabel !== 'Bust')
  ) {
    score += 6;
  }
  // Prefer a clean single winner over multi-way tie when possible
  if (!variation.isHighLowSplit && deal.winnerIds.length === 1) {
    score += 3;
  }

  return score;
}

function pickOptimalDealerWildRank(deal: DealResult): Rank {
  const human = deal.players[0];
  const candidateRanks = new Set<Rank>();
  if (human) {
    for (const c of human.cards) {
      if (c.rank !== 0) candidateRanks.add(c.rank);
    }
  }
  for (const p of deal.players) {
    for (const c of p.cards) {
      if (c.rank !== 0) candidateRanks.add(c.rank);
    }
  }

  let bestRank: Rank = deal.dealerWildRank ?? 7;
  let bestScore = -1;
  for (const rank of candidateRanks) {
    const trial = setDealerWildRank(deal, rank);
    const interest = scoreDealForDemoInterest(trial);
    if (interest > bestScore) {
      bestScore = interest;
      bestRank = rank;
    }
  }
  return bestRank;
}

function describeOpenJokerRule(variation: VariationDefinition, oj: Card): string {
  const cardText = formatCardShort(oj.rank, oj.suit);
  if (oj.rank === 0 || oj.suit === 'joker') {
    return `Center card ${cardText} is revealed!`;
  }
  const mode = variation.openJokerMode ?? 'rank';
  const [lo, hi] = getNeighborRanks(oj.rank);

  switch (mode) {
    case 'suit':
      return `Center card is ${cardText} — in Rang (Suit Joker), EVERY ${suitName(oj.suit)} (${formatSuitSymbol(oj.suit)}) card at the table turns into a Wildcard!`;
    case 'hukam-only':
      return `Center card is ${cardText} — ${suitName(oj.suit)} (${formatSuitSymbol(oj.suit)}) becomes the Hukam Trump Suit for this round (no wildcards).`;
    case 'hukam':
      return `Center card is ${cardText} — all ${rankPluralName(oj.rank)} turn Wild AND ${suitName(oj.suit)} (${formatSuitSymbol(oj.suit)}) becomes the Hukam Trump Suit!`;
    case 'hukam-neighbors':
      return `Center card is ${cardText} — its ±1 neighbors (${rankPluralName(lo)} & ${rankPluralName(hi)}) turn Wild AND ${suitName(oj.suit)} (${formatSuitSymbol(oj.suit)}) is the Hukam Trump Suit!`;
    case 'neighbors':
      return `Center card is ${cardText} — both ${rankPluralName(lo)} (−1) and ${rankPluralName(hi)} (+1) turn Wild while ${rankPluralName(oj.rank)} stay normal!`;
    case 'plus-one':
      return `Center card is ${cardText} — step one rank UP: every ${formatRank(hi)} (${rankPluralName(hi)}) turns into a Wildcard!`;
    case 'minus-one':
      return `Center card is ${cardText} — step one rank DOWN: every ${formatRank(lo)} (${rankPluralName(lo)}) turns into a Wildcard!`;
    case 'plus-one-and-rank':
      return `Center card is ${cardText} — Up-Ladder Wild activates: both ${rankPluralName(oj.rank)} AND ${rankPluralName(hi)} become Wildcards!`;
    case 'minus-one-and-rank':
      return `Center card is ${cardText} — Down-Ladder Wild activates: both ${rankPluralName(lo)} AND ${rankPluralName(oj.rank)} become Wildcards!`;
    case 'digit-9':
      return `Center card is ${cardText} — every ${formatRank(oj.rank)} transforms into a gleaming Wild Digit 9 to boost your 999 score!`;
    case 'digit-7':
      return `Center card is ${cardText} — every ${formatRank(oj.rank)} transforms into a gleaming Wild Digit 7 to chase 777!`;
    case 'bj-wild':
      return `Center card is ${cardText} — every ${formatRank(oj.rank)} becomes a 21 Wild, flexing to any value (1–11) to hit 21!`;
    case 'baccarat-wild':
      return `Center card is ${cardText} — every ${formatRank(oj.rank)} becomes a Baccarat Wild (any digit 0–9) to manufacture Natural 9!`;
    case 'poison-rank':
      return `Zeher (Poison) card flips: ${cardText}! Every ${rankPluralName(oj.rank)} (${formatRank(oj.rank)}) in hands OR on the open board is DEAD and banned from play!`;
    case 'rank':
    default:
      return `Center card is ${cardText} — every ${formatRank(oj.rank)} (${rankPluralName(oj.rank)}) at the table becomes a Wildcard!`;
  }
}

function describeCommunityBoardRule(variation: VariationDefinition, communityCards: Card[]): string {
  const list = communityCards.map((c) => formatCardShort(c.rank, c.suit)).join(', ');
  const constraint =
    variation.boardConstraint ??
    (variation.omahaConstraint ? 'exact-2-private-1-board' : 'any');

  const dynWilds = getBoardDynamicWildRanks(communityCards, variation);
  const dynHukam = getBoardDynamicHukamSuit(communityCards, variation);

  let dynamicNote = '';
  if (variation.boardWildMode === 'center-pivot-hukam' && dynWilds.length > 0 && dynHukam) {
    dynamicNote = ` Center Pivot crowns ${rankPluralName(dynWilds[0])} Wild AND ${suitName(dynHukam)} (${formatSuitSymbol(dynHukam)}) as Hukam Trump!`;
  } else if (variation.boardWildMode === 'center-pivot-rank' && dynWilds.length > 0) {
    dynamicNote = ` Center Pivot turns every ${rankPluralName(dynWilds[0])} across the table Wild!`;
  } else if (variation.boardWildMode === 'peak-card-wild' && dynWilds.length > 0 && dynHukam) {
    dynamicNote = ` Summit Peak turns ${rankPluralName(dynWilds[0])} Wild AND ${suitName(dynHukam)} (${formatSuitSymbol(dynHukam)}) into Hukam Trump!`;
  } else if (variation.boardWildMode === 'lowest-board-rank' && dynWilds.length > 0) {
    dynamicNote = ` Lowest open rank on the felt (${formatRank(dynWilds[0])}) turns every ${rankPluralName(dynWilds[0])} Wild!`;
  } else if (variation.boardWildMode === 'highest-board-rank' && dynWilds.length > 0) {
    dynamicNote = ` Highest open rank on the felt (${formatRank(dynWilds[0])}) turns every ${rankPluralName(dynWilds[0])} Wild!`;
  } else if (variation.boardWildMode === 'board-pair-wild') {
    dynamicNote =
      dynWilds.length > 0
        ? ` Felt Kiss triggered! Paired ${dynWilds.map((r) => rankPluralName(r)).join(' & ')} on the open board turn WILD everywhere!`
        : ' No pair on the open board — Felt Kiss stays dormant (pure natural showdown)!';
  }

  let layoutPrefix = `Shared board flips: ${list}.`;
  if (variation.boardLayout === 'cross') {
    layoutPrefix = `Dealer opens a 5-card + Cross (${list}). Commit strictly to Horizontal OR Vertical!`;
  } else if (variation.boardLayout === 'x-cross') {
    layoutPrefix = `Dealer opens a 5-card X-Cross (${list}). Commit strictly to Diagonal ↘ OR Diagonal ↙!`;
  } else if (variation.boardLayout === 'dual-row') {
    layoutPrefix = `Dealer opens Twin Tracks: Track A & Track B (${list}). Lock strictly into ONE track!`;
  } else if (variation.boardLayout === 'pyramid') {
    layoutPrefix = `Dealer opens a 1-2-3 Pyramid (${list}). Trace ONE connected downward path (Peak → Mid → Base)!`;
  } else if (variation.boardLayout === 'grid-3x3') {
    layoutPrefix = `Dealer opens a 9-card 3×3 Matrix! Lock strictly onto ONE straight line (Row, Col, or Diag)!`;
  }

  if (constraint === 'exact-2-private-1-board') {
    return `${layoutPrefix} Strict 2+1 rule: combine EXACTLY 2 Private cards + 1 Board card!${dynamicNote}`;
  }
  if (constraint === 'exact-1-private-2-board') {
    return `${layoutPrefix} Strict 1+2 rule: combine EXACTLY 1 Private card + 2 Board cards!${dynamicNote}`;
  }
  if (constraint === 'at-least-1-each') {
    return `${layoutPrefix} Must combine ≥1 Private card AND ≥1 Board card!${dynamicNote}`;
  }
  if (constraint === 'at-least-1-private') {
    return `${layoutPrefix} Every player must use at least 1 Private card alongside the board!${dynamicNote}`;
  }
  return `${layoutPrefix} Mix your private cards with the open board to build your best 3-card hand!${dynamicNote}`;
}

function describePlayerHand(player: PlayerState, isHuman: boolean): string {
  const subject = isHuman ? 'You hold' : `${player.name} reveals`;
  const ev = player.evaluation;
  const lineNote = ev.chosenBoardLineLabel ? ` [${ev.chosenBoardLineLabel}]` : '';
  const wildNotes =
    ev.wildSubstitutions.length > 0
      ? ` Wildcard magic: ${ev.wildSubstitutions
          .map((ws) => {
            const orig = player.cards.find((c) => c.id === ws.originalCardId);
            const fromStr = orig ? formatCardShort(orig.rank, orig.suit) : 'Board Wild';
            const toStr =
              ws.displayLabel ?? `${formatRank(ws.becomesRank)}${formatSuitSymbol(ws.becomesSuit)}`;
            return `${fromStr} → ${toStr}`;
          })
          .join(', ')}.`
      : '';

  return `${subject} ${ev.shortLabel}${lineNote} — ${ev.plainEnglish}${wildNotes}`;
}

function isAlreadyNearPerfect(player: PlayerState, variation: VariationDefinition): boolean {
  const ev = player.evaluation;
  const mode = variation.scoringMode ?? (variation.id === '999' || variation.id === '999-joker' ? '999' : 'standard');
  if (mode === '999') return ev.number999Value === 999 || ev.number999Value === 99;
  if (mode === '777') return ev.number999Value === 777 || ev.number999Value === 77;
  if (mode === '555') return ev.number999Value === 555 || ev.number999Value === 55;
  if (mode === '000') return ev.number999Value === 0;
  if (mode === 'blackjack-21') return ev.shortLabel.includes('21 BLACKJACK');
  if (mode === '27-flash') return ev.shortLabel.includes('27 SATTAIS');
  if (mode === 'baccarat-9') return ev.shortLabel.includes('NATURAL 9');
  if (mode === 'point-sum') {
    return variation.isLowball ? ev.standardScore <= 4 : ev.standardScore >= 40;
  }
  if (variation.isLowball) {
    return ev.category === 'high-card' && (ev.shortLabel.includes('5-3-2') || ev.shortLabel.includes('4-2-A'));
  }
  if (variation.pureSeqBeatsTrail) {
    return ev.category === 'pure-sequence' && ev.shortLabel.includes('A-K-Q');
  }
  return ev.category === 'trail' && ev.shortLabel.includes('A-A-A');
}

function chooseCardToSwapForDemo(player: PlayerState, variation: VariationDefinition): Card | null {
  if (player.cards.length === 0) return null;
  if (isAlreadyNearPerfect(player, variation)) return null;

  const wildIds = new Set(player.evaluation.wildSubstitutions.map((ws) => ws.originalCardId));
  const bestIds = new Set(player.evaluation.bestCardIds);

  // 1. Prefer discarding a non-wild card that is NOT even used in bestCardIds (4+ card hands)
  const unusedNormal = player.cards.filter(
    (c) => !bestIds.has(c.id) && !wildIds.has(c.id) && !c.isPrintedJoker
  );
  if (unusedNormal.length > 0) {
    return unusedNormal.sort((a, b) => a.rank - b.rank)[0];
  }

  // 2. Filter out wildcards / printed jokers so demo never throws away a wildcard!
  const nonWilds = player.cards.filter((c) => !wildIds.has(c.id) && !c.isPrintedJoker);
  const candidates = nonWilds.length > 0 ? nonWilds : player.cards;

  const mode =
    variation.scoringMode ??
    (variation.id === '999' || variation.id === '999-joker' ? '999' : 'standard');

  if (mode === '999') {
    return [...candidates].sort((a, b) => card999Digit(a) - card999Digit(b))[0];
  }
  if (mode === '000') {
    return [...candidates].sort((a, b) => card999Digit(b) - card999Digit(a))[0];
  }
  if (mode === '555') {
    return [...candidates].sort(
      (a, b) => Math.abs(card999Digit(b) - 5) - Math.abs(card999Digit(a) - 5)
    )[0];
  }
  if (mode === '777') {
    return [...candidates].sort(
      (a, b) => Math.abs(card999Digit(b) - 7) - Math.abs(card999Digit(a) - 7)
    )[0];
  }
  if (mode === 'blackjack-21' || mode === '27-flash') {
    const isBust = player.evaluation.categoryLabel === 'Bust';
    return [...candidates].sort((a, b) => (isBust ? b.rank - a.rank : a.rank - b.rank))[0];
  }
  if (mode === 'point-sum') {
    return [...candidates].sort((a, b) => {
      const valA = variation.pointSumAceValue === 1 && a.rank === 14 ? 1 : a.rank;
      const valB = variation.pointSumAceValue === 1 && b.rank === 14 ? 1 : b.rank;
      return variation.isLowball ? valB - valA : valA - valB;
    })[0];
  }
  if (variation.isLowball) {
    // Discard highest rank (or a paired card if holding a pair)
    const counts = new Map<number, number>();
    for (const c of candidates) counts.set(c.rank, (counts.get(c.rank) ?? 0) + 1);
    const paired = candidates.filter((c) => (counts.get(c.rank) ?? 0) >= 2);
    if (paired.length > 0) return paired.sort((a, b) => b.rank - a.rank)[0];
    return [...candidates].sort((a, b) => b.rank - a.rank)[0];
  }

  // Standard Flash: if holding a Pair, keep the pair and swap the kicker!
  const counts = new Map<number, number>();
  for (const c of player.cards) counts.set(c.rank, (counts.get(c.rank) ?? 0) + 1);
  const kickers = candidates.filter((c) => (counts.get(c.rank) ?? 0) === 1);
  if (kickers.length > 0 && kickers.length < candidates.length) {
    return [...kickers].sort((a, b) => a.rank - b.rank)[0];
  }

  // Otherwise swap the lowest card
  return [...candidates].sort((a, b) => a.rank - b.rank)[0];
}

export function createDemoSession(config: GameConfig): DemoSession {
  const variation = getVariationById(config.variationId);
  const baseSeed = config.seed ?? Math.floor(Math.random() * 900_000) + 1000;

  let chosenDeal = dealGame({ ...config, seed: baseSeed });
  if (config.seed === undefined) {
    let bestInterest = scoreDealForDemoInterest(chosenDeal);
    for (let attempt = 1; attempt <= 9; attempt++) {
      const trial = dealGame({ ...config, seed: baseSeed + attempt * 17 });
      const interest = scoreDealForDemoInterest(trial);
      if (interest > bestInterest) {
        bestInterest = interest;
        chosenDeal = trial;
      }
    }
  }

  const steps: DemoStep[] = [];
  let stepNum = 1;
  let currentDeal = chosenDeal;
  const revealedIds = new Set<string>();

  const hasOpenJoker = Boolean(variation.hasOpenJokerCard && currentDeal.openJokerCard);
  const hasCommunity = currentDeal.communityCards.length > 0;

  // STEP 1: Deal all hands face-down
  const doubleDeckNote =
    currentDeal.deckTotalCount > 52 ? ' Using a 104-card double deck automatically!' : '';
  const extraParts: string[] = [];
  if (variation.addsPersonalJoker) extraParts.push('+1 personal Golden Joker each');
  if (hasOpenJoker) extraParts.push('1 center Open Joker');
  if (hasCommunity) extraParts.push(`${currentDeal.communityCards.length} shared board cards`);
  const extraSummary = extraParts.length > 0 ? ` (${extraParts.join(', ')})` : '';

  steps.push({
    id: `step-${stepNum}`,
    stepNumber: stepNum++,
    kind: 'deal',
    badge: 'The Deal',
    title: `Dealing ${variation.name}`,
    narration: `Dealt ${currentDeal.config.cardsPerPlayer} cards face-down to ${currentDeal.players.length} players${extraSummary}.${doubleDeckNote}`,
    ruleHint: variation.howToPlay[0],
    dealSnapshot: withRevealedSeats(currentDeal, revealedIds),
    hideOpenJoker: hasOpenJoker,
    hideCommunityCards: hasCommunity,
    activeSeatId: null,
    soundCue: 'deal',
  });

  // STEP 2A: Flip Center Open Joker / Poison Card (if active)
  if (hasOpenJoker && currentDeal.openJokerCard) {
    const isPoison = variation.openJokerMode === 'poison-rank';
    steps.push({
      id: `step-${stepNum}`,
      stepNumber: stepNum++,
      kind: 'open-joker',
      badge: isPoison ? 'Zeher Poison Card' : 'Center Wild Rule',
      title: isPoison
        ? `Poison Rank Flips: ${formatCardShort(currentDeal.openJokerCard.rank, currentDeal.openJokerCard.suit)}`
        : `Open Card Flips: ${formatCardShort(currentDeal.openJokerCard.rank, currentDeal.openJokerCard.suit)}`,
      narration: describeOpenJokerRule(variation, currentDeal.openJokerCard),
      ruleHint: variation.howToPlay[1] ?? variation.tagline,
      dealSnapshot: withRevealedSeats(currentDeal, revealedIds),
      hideOpenJoker: false,
      hideCommunityCards: hasCommunity,
      activeSeatId: null,
      soundCue: 'flip',
    });
  }

  // STEP 2B: Pick Live Dealer Wild Rank (Maang Patta & variants)
  if (variation.hasDealerWildRank) {
    const pickedRank = pickOptimalDealerWildRank(currentDeal);
    currentDeal = setDealerWildRank(currentDeal, pickedRank);
    steps.push({
      id: `step-${stepNum}`,
      stepNumber: stepNum++,
      kind: 'dealer-wild',
      badge: 'Maang Patta Pick',
      title: `Dealer Calls Wild Rank: ${formatRank(pickedRank)}`,
      narration: `In ${variation.name}, the dealer chooses the live wild rank — calling ${rankPluralName(pickedRank)} (${formatRank(pickedRank)}) turns every ${formatRank(pickedRank)} at the table Wild!`,
      ruleHint: variation.howToPlay[1] ?? variation.tagline,
      dealSnapshot: withRevealedSeats(currentDeal, revealedIds),
      hideOpenJoker: false,
      hideCommunityCards: hasCommunity,
      activeSeatId: null,
      soundCue: 'click',
    });
  }

  // STEP 2C: Reveal Community Board (if active)
  if (hasCommunity) {
    steps.push({
      id: `step-${stepNum}`,
      stepNumber: stepNum++,
      kind: 'community-board',
      badge: 'Community Board',
      title: `${currentDeal.communityCards.length}-Card Shared Board Revealed`,
      narration: describeCommunityBoardRule(variation, currentDeal.communityCards),
      ruleHint: variation.howToPlay[1] ?? variation.tagline,
      dealSnapshot: withRevealedSeats(currentDeal, revealedIds),
      hideOpenJoker: false,
      hideCommunityCards: false,
      activeSeatId: null,
      soundCue: 'flip',
    });
  }

  // STEP 3: Reveal Seat 0 ("You")
  const human = currentDeal.players[0];
  if (human) {
    revealedIds.add(human.id);
    steps.push({
      id: `step-${stepNum}`,
      stepNumber: stepNum++,
      kind: 'reveal-human',
      badge: 'Your Hand',
      title: `You Peek: ${human.evaluation.shortLabel}`,
      narration: describePlayerHand(human, true),
      ruleHint: variation.howToPlay[2] ?? variation.funTip,
      dealSnapshot: withRevealedSeats(currentDeal, revealedIds),
      hideOpenJoker: false,
      hideCommunityCards: false,
      activeSeatId: human.id,
      soundCue: 'flip',
    });
  }

  // STEP 4: Interactive Swap Demonstration (if variation supports swaps)
  const maxSwaps = variation.maxSwaps ?? (variation.supportsCardSwap ? 1 : 0);
  if (variation.supportsCardSwap && maxSwaps > 0 && human) {
    for (let s = 1; s <= maxSwaps; s++) {
      const liveHuman = currentDeal.players[0];
      if (!liveHuman || currentDeal.remainingDeck.length === 0) break;
      const discardCard = chooseCardToSwapForDemo(liveHuman, variation);
      if (!discardCard) break;

      const beforeScore = liveHuman.evaluation.score;
      const beforeLabel = liveHuman.evaluation.shortLabel;
      const drawnCard = currentDeal.remainingDeck[0];
      currentDeal = swapPlayerCard(currentDeal, liveHuman.id, discardCard.id);
      const afterHuman = currentDeal.players[0];
      const deltaNote =
        afterHuman.evaluation.score > beforeScore
          ? `Upgraded from ${beforeLabel} to ${afterHuman.evaluation.shortLabel}!`
          : afterHuman.evaluation.score === beforeScore
            ? `Hand holds steady at ${afterHuman.evaluation.shortLabel}.`
            : `Hand shifts to ${afterHuman.evaluation.shortLabel} (swaps carry real draw risk!).`;

      steps.push({
        id: `step-${stepNum}`,
        stepNumber: stepNum++,
        kind: 'swap-card',
        badge: maxSwaps > 1 ? `Tactical Swap ${s}/${maxSwaps}` : 'Tactical Swap',
        title: `Swap ${formatCardShort(discardCard.rank, discardCard.suit)} → ${formatCardShort(drawnCard.rank, drawnCard.suit)}`,
        narration: `You discard ${formatCardShort(discardCard.rank, discardCard.suit)} and draw ${formatCardShort(drawnCard.rank, drawnCard.suit)} from the deck. ${deltaNote}`,
        ruleHint: variation.funTip,
        dealSnapshot: withRevealedSeats(currentDeal, revealedIds),
        hideOpenJoker: false,
        hideCommunityCards: false,
        activeSeatId: liveHuman.id,
        soundCue: 'swap',
      });
    }
  }

  // STEP 5: Reveal Opponents Seat-by-Seat
  for (let i = 1; i < currentDeal.players.length; i++) {
    const opp = currentDeal.players[i];
    revealedIds.add(opp.id);
    steps.push({
      id: `step-${stepNum}`,
      stepNumber: stepNum++,
      kind: 'reveal-opponent',
      badge: `Seat ${i + 1} Reveal`,
      title: `${opp.name}: ${opp.evaluation.shortLabel}`,
      narration: describePlayerHand(opp, false),
      ruleHint: variation.winningRule,
      dealSnapshot: withRevealedSeats(currentDeal, revealedIds),
      hideOpenJoker: false,
      hideCommunityCards: false,
      activeSeatId: opp.id,
      soundCue: 'flip',
    });
  }

  // STEP 6: Final Showdown Verdict
  const winners = currentDeal.players.filter((p) => p.isWinner);
  const showdownTitle = variation.isHighLowSplit
    ? 'Split Pot Showdown!'
    : winners.length > 1
      ? 'Showdown Tie — Split Pot!'
      : winners[0]?.isHuman
        ? `You Win With ${winners[0].evaluation.shortLabel}!`
        : `${winners[0]?.name ?? 'Winner'} Wins With ${winners[0]?.evaluation.shortLabel ?? ''}!`;

  steps.push({
    id: `step-${stepNum}`,
    stepNumber: stepNum++,
    kind: 'showdown',
    badge: 'Showdown Verdict',
    title: showdownTitle,
    narration: currentDeal.winnerExplanation,
    ruleHint: variation.winningRule,
    dealSnapshot: withRevealedSeats(currentDeal, revealedIds),
    hideOpenJoker: false,
    hideCommunityCards: false,
    activeSeatId: currentDeal.winnerIds[0] ?? null,
    soundCue: 'win',
  });

  return {
    variationId: variation.id,
    steps,
  };
}
