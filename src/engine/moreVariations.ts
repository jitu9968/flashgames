import type { VariationDefinition } from './types';

type VariationPatch = Partial<VariationDefinition> &
  Pick<
    VariationDefinition,
    | 'id'
    | 'name'
    | 'subtitle'
    | 'category'
    | 'difficulty'
    | 'icon'
    | 'accentColor'
    | 'tagline'
    | 'howToPlay'
    | 'winningRule'
    | 'funTip'
    | 'example'
  >;

function v(spec: VariationPatch): VariationDefinition {
  return {
    defaultCardsPerPlayer: 3,
    minCardsPerPlayer: 2,
    maxCardsPerPlayer: 7,
    communityCardCount: 0,
    hasOpenJokerCard: false,
    hasDealerWildRank: false,
    addsPersonalJoker: false,
    supportsCardSwap: false,
    startsBlind: false,
    isLowball: false,
    isHighLowSplit: false,
    ...spec,
  };
}

export const MORE_BEGINNER_VARIATIONS: VariationDefinition[] = [
  v({
    id: 'three-card-poker',
    name: 'Three Card Poker',
    subtitle: 'Pure Sequence Beats Trail!',
    category: 'classic',
    difficulty: 'Beginner',
    icon: '🎰',
    accentColor: '#f59e0b',
    pureSeqBeatsTrail: true,
    tagline:
      'Authentic Vegas 3-Card Poker hierarchy — Pure Sequence (Straight Flush) is the #1 crown and beats Trail!',
    howToPlay: [
      'Every player is dealt 3 standard cards with zero wildcards.',
      'Because a Pure Sequence is statistically rarer than a Trail, it moves into the #1 slot!',
      'Hierarchy: Pure Sequence > Trail > Sequence > Color > Pair > High Card.',
    ],
    winningRule:
      'Pure Sequence (A-K-Q suited #1) outranks every Trail — even Three Aces!',
    funTip:
      'In a 52-card deck there are 52 Trails but only 48 Pure Sequences — Vegas ranks them by true rarity!',
    example: {
      title: 'Straight Flush Takes Down Three Aces!',
      cards: [
        { rank: 9, suit: 'hearts' },
        { rank: 8, suit: 'hearts' },
        { rank: 7, suit: 'hearts' },
      ],
      resultLabel: 'Pure Seq · 9-8-7 ♥',
      explanation:
        'Under Three Card Poker rules, 9♥-8♥-7♥ beats even A-A-A Trail because Pure Sequence is #1!',
    },
  }),
  v({
    id: 'red-black-flash',
    name: 'Red & Black Flash',
    subtitle: 'All-Red or All-Black = Color!',
    category: 'twist',
    difficulty: 'Beginner',
    icon: '🔴',
    accentColor: '#ef4444',
    sameColorCountsAsFlush: true,
    tagline:
      'Color-easy Teen Patti! Any 3 All-Red cards (♥/♦) or All-Black cards (♠/♣) count as a full Color (Flush)!',
    howToPlay: [
      'Suits pair up by ink color: Hearts + Diamonds = Red, Spades + Clubs = Black.',
      'Hold 3 all-red or 3 all-black cards and you instantly score a Red Color or Black Color!',
      'Pure Sequences still require 3 cards in the exact same suit.',
    ],
    winningRule:
      'Highest Flash hand wins with Red/Black Half-Color Flushes counting as full Colors!',
    funTip:
      'All-Red and All-Black hands appear 4× more often than single-suit Colors — high-card kickers inside Color become crucial!',
    example: {
      title: 'Hearts + Diamonds = Red Color!',
      cards: [
        { rank: 14, suit: 'hearts' },
        { rank: 11, suit: 'diamonds' },
        { rank: 6, suit: 'hearts' },
      ],
      resultLabel: 'Red Color · A-J-6',
      explanation:
        'Even though suits mix ♥ and ♦, all 3 cards are Red — scoring a strong Ace-high Red Color!',
    },
  }),
  v({
    id: 'spade-trump',
    name: 'Spade Supremacy',
    subtitle: 'Permanent Spades (♠) Trump Suit',
    category: 'classic',
    difficulty: 'Beginner',
    icon: '♠️',
    accentColor: '#38bdf8',
    fixedTrumpSuit: 'spades',
    tagline:
      'Spades rule the kingdom! Every Spades Color beats Sequences, and Spades Pure Sequences beat all other Pure Sequences.',
    howToPlay: [
      'Play standard 3-card Flash with Spades (♠) permanently locked as the Hukam trump suit.',
      'A Spades Color outranks regular Sequences AND all Hearts, Diamonds, or Clubs Colors!',
      'A Spades Pure Sequence beats every non-Spades Pure Sequence (even A-K-Q ♥).',
    ],
    winningRule:
      'Trail > Spades Pure Seq > Regular Pure Seq > Spades Color > Sequence > Regular Color > Pair > High Card.',
    funTip:
      'Even a tiny 7♠-4♠-2♠ Spades Color crushes an A-K-Q mixed Sequence!',
    example: {
      title: 'Spades Color Crushes Mixed Sequences',
      cards: [
        { rank: 10, suit: 'spades' },
        { rank: 6, suit: 'spades' },
        { rank: 2, suit: 'spades' },
      ],
      resultLabel: 'Hukam Color · 10-6-2 ♠',
      explanation:
        'Because Spades is the permanent trump suit, this 10-high Spades Color beats any mixed Sequence!',
    },
  }),
  v({
    id: 'heart-trump',
    name: 'Hearts Royal Trump',
    subtitle: 'Permanent Hearts (♥) Trump Suit',
    category: 'classic',
    difficulty: 'Beginner',
    icon: '♥️',
    accentColor: '#f43f5e',
    fixedTrumpSuit: 'hearts',
    tagline:
      'Crimson royalty! Hearts (♥) are permanently promoted to the Hukam trump suit — zero wildcards, pure suit power.',
    howToPlay: [
      'Standard 3-card Flash where Hearts (♥) always act as the supreme trump suit.',
      'Any 3-card Hearts Color jumps ABOVE mixed-suit Sequences and every other Color.',
      'Any Hearts Pure Sequence outranks Spades, Diamonds, and Clubs Pure Sequences.',
    ],
    winningRule:
      'Trail > Hearts Pure Seq > Other Pure Seq > Hearts Color > Sequence > Other Color > Pair > High Card.',
    funTip:
      'Keep your eyes glued to Hearts — 4♥-3♥-2♥ Pure Sequence outranks A♠-K♠-Q♠ Pure Sequence!',
    example: {
      title: 'Hearts Pure Sequence Beats A-K-Q Spades!',
      cards: [
        { rank: 6, suit: 'hearts' },
        { rank: 5, suit: 'hearts' },
        { rank: 4, suit: 'hearts' },
      ],
      resultLabel: 'Hukam Pure · 6-5-4 ♥',
      explanation:
        'As the permanent Hearts trump suit, 6♥-5♥-4♥ outranks every non-Hearts Pure Sequence at the table!',
    },
  }),
  v({
    id: 'aces-wild',
    name: 'Aces Wild',
    subtitle: 'Only the 4 Aces Are Wild',
    category: 'wildcards',
    difficulty: 'Beginner',
    icon: '🅰️',
    accentColor: '#eab308',
    wildRanks: [14],
    tagline:
      'Clean, classic wildcard Flash! Every Ace (♠ ♥ ♦ ♣) transforms into whatever card maximizes your hand.',
    howToPlay: [
      'Only the four Aces act as Wildcards — every other card (2 through King) stays normal.',
      'One Ace paired with a natural Pair instantly upgrades into a Trail!',
      'Hold two Aces with any card for an automatic Trail, or three Aces for a Trail of Aces!',
    ],
    winningRule:
      'Highest standard Flash hand wins after all Aces morph into their strongest possible cards.',
    funTip:
      'An Ace with K♠ and Q♠ stays A♠ for an A-K-Q Pure Sequence — unless you already hold a pair!',
    example: {
      title: 'Ace Upgrades a Pair into a Trail',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 13, suit: 'hearts' },
        { rank: 14, suit: 'clubs', isWild: true, becomesLabel: 'K♦' },
      ],
      resultLabel: 'Trail · K-K-K',
      explanation:
        'Your Wild Ace transforms into K♦ to complete a powerhouse Trail of Kings!',
    },
  }),
  v({
    id: 'kings-wild',
    name: 'Kings Wild',
    subtitle: 'Only the 4 Kings Are Wild',
    category: 'wildcards',
    difficulty: 'Beginner',
    icon: '👑',
    accentColor: '#d97706',
    wildRanks: [13],
    tagline:
      'Long live the Kings! All four Kings become Wild Jokers while Aces remain the top natural rank.',
    howToPlay: [
      'Every King (♠, ♥, ♦, ♣) transforms into any rank and suit you need.',
      'Two natural Aces + any King creates an unbeatable Trail of Aces!',
      'With just 4 wildcards in the deck, natural hands still shine alongside wild combos.',
    ],
    winningRule:
      'Highest Flash hand wins after all Kings transform into their optimal cards.',
    funTip:
      'Hold K + A♠ + Q♠ and your King happily remains K♠ to lock in an A-K-Q Pure Sequence!',
    example: {
      title: 'Wild King Forges a Trail of Aces',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 14, suit: 'diamonds' },
        { rank: 13, suit: 'clubs', isWild: true, becomesLabel: 'A♥' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        'Your Wild King morphs into A♥ to unlock the #1 unbeatable Trail of Aces!',
    },
  }),
  v({
    id: 'jacks-wild',
    name: 'Jacks Wild',
    subtitle: 'Only the 4 Jacks Are Wild',
    category: 'wildcards',
    difficulty: 'Beginner',
    icon: '🃏',
    accentColor: '#8b5cf6',
    wildRanks: [11],
    tagline:
      'The original parlor wildcard! Every Jack in the deck is a Wild Joker ready to complete Trails and Pure Runs.',
    howToPlay: [
      'All four Jacks (J♠, J♥, J♦, J♣) act as Wildcards.',
      'Hold one Jack with suited connectors (like 9♦-10♦) to complete a Pure Sequence!',
      'Hold two Jacks with any Ace or King for an instant top-tier Trail!',
    ],
    winningRule:
      'Highest standard Flash hand wins after all Jacks transform optimally.',
    funTip:
      'A single Jack + 2♥ + 3♥ transforms into A♥ (not 4♥) because A-2-3 beats 4-3-2!',
    example: {
      title: 'Wild Jack Picks A♥ Over 4♥!',
      cards: [
        { rank: 2, suit: 'hearts' },
        { rank: 3, suit: 'hearts' },
        { rank: 11, suit: 'spades', isWild: true, becomesLabel: 'A♥' },
      ],
      resultLabel: 'Pure Seq · A-2-3 ♥',
      explanation:
        'Your Wild Jack smartly morphs into A♥ to build A-2-3 Pure Sequence — beating K-Q-J!',
    },
  }),
  v({
    id: 'suit-joker',
    name: 'Rang (Suit Joker)',
    subtitle: 'Center Card Picks the Wild Suit!',
    category: 'wildcards',
    difficulty: 'Beginner',
    icon: '🌈',
    accentColor: '#06b6d4',
    hasOpenJokerCard: true,
    openJokerMode: 'suit',
    tagline:
      'Beloved Indian party classic! One center card is flipped — EVERY card of its SUIT becomes a Wildcard (13 wilds)!',
    howToPlay: [
      'Look at the center Open Joker card and note its SUIT (♠, ♥, ♦, or ♣).',
      'Every single card of that suit anywhere at the table turns into a Wild Joker!',
      'With 12–13 wilds in play, Trails and Pure Sequences fly across the table!',
    ],
    winningRule:
      'Highest Flash hand wins after all cards matching the center card’s suit transform optimally.',
    funTip:
      'Ignore the rank of the center card here — ONLY its suit matters! Even a 2 of the wild suit is pure gold!',
    example: {
      title: 'If Center Card Is 4♥ (All Hearts Wild!)',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 3, suit: 'hearts', isWild: true, becomesLabel: 'A♥' },
        { rank: 8, suit: 'hearts', isWild: true, becomesLabel: 'A♦' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        'Both Hearts are wild in Rang Joker, copying your A♠ for an unbeatable Trail of Aces!',
    },
  }),
  v({
    id: 'high-points',
    name: 'High Points (Sum)',
    subtitle: 'Add Your Cards — Highest Total Wins',
    category: 'twist',
    difficulty: 'Beginner',
    icon: '➕',
    accentColor: '#10b981',
    scoringMode: 'point-sum',
    pointSumAceValue: 14,
    tagline:
      'Zero hand charts to memorize! Just add up your card values (2–10, J=11, Q=12, K=13, A=14) — highest total wins!',
    howToPlay: [
      'Number cards 2–10 count at face value; Jack = 11, Queen = 12, King = 13, Ace = 14.',
      'Add the values of your best 3 cards together (maximum possible is 42 with A-A-A!).',
      'No pairs, flushes, or sequences — pure highest arithmetic total takes the pot!',
    ],
    winningRule:
      'Highest 3-card point sum wins (identical totals split the pot as a tie).',
    funTip:
      'An A-K-Q (39 pts) beats a Trail of 10s (30 pts) here — raw card size is everything!',
    example: {
      title: 'Ace + King + Queen = 39 Points!',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 13, suit: 'diamonds' },
        { rank: 12, suit: 'clubs' },
      ],
      resultLabel: '39 pts',
      explanation:
        'A (14) + K (13) + Q (12) = 39 points — one of the biggest hands possible in High Points!',
    },
  }),
  v({
    id: 'golf-low-sum',
    name: 'Golf Flash (Low Sum)',
    subtitle: 'A=1, Faces=10 · Lowest Total Wins',
    category: 'twist',
    difficulty: 'Beginner',
    icon: '⛳',
    accentColor: '#22c55e',
    scoringMode: 'point-sum',
    pointSumAceValue: 1,
    isLowball: true,
    tagline:
      'Just like the classic Golf card game! Aces = 1, 2–10 = face value, Face Cards = 10 — LOWEST score wins!',
    howToPlay: [
      'Scoring: Ace = 1 point, 2–10 = face value, and J / Q / K = 10 points each.',
      'Add your 3 cards together — just like real Golf, the LOWEST total wins!',
      'Three Aces (1 + 1 + 1 = 3 pts) is the legendary Hole-in-One!',
    ],
    winningRule:
      'Lowest total point sum wins (A-A-A = 3 pts is the #1 unbeatable score).',
    funTip:
      'Unlike Muflis where pairs hurt you, a pair of Aces (1 + 1 = 2) is AMAZING in Golf Flash!',
    example: {
      title: 'A-A-2 = 4 Points (Under Par!)',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 14, suit: 'hearts' },
        { rank: 2, suit: 'clubs' },
      ],
      resultLabel: '4 pts',
      explanation:
        'Aces are worth only 1 point each: 1 + 1 + 2 = 4 points — nearly impossible to beat!',
    },
  }),
  v({
    id: 'lucky-777',
    name: 'Lucky 777',
    subtitle: 'Arrange Digits Closest to 777!',
    category: 'twist',
    difficulty: 'Beginner',
    icon: '🍀',
    accentColor: '#14b8a6',
    scoringMode: '777',
    tagline:
      'Slot-machine Flash! Convert your cards into digits and arrange them in any order closest to 777!',
    howToPlay: [
      'Digit values: 2–9 keep their number, Ace = 1, and 10 / J / Q / K = 0.',
      'Arrange your 3 digits in ANY order to land as close as possible to 777 (above OR below!).',
      'If two hands sit at the exact same distance from 777 (like 776 vs 778), the higher number wins.',
    ],
    winningRule:
      'The 3-digit number closest to 777 wins (exact 777 is the jackpot!).',
    funTip:
      'Holding 8-0-0? Arrange it as 800 (only 23 away from 777) — way closer than 080!',
    example: {
      title: 'Arrange 7, 8, and Ace Into 781!',
      cards: [
        { rank: 7, suit: 'hearts' },
        { rank: 8, suit: 'spades' },
        { rank: 14, suit: 'diamonds' },
      ],
      resultLabel: '781 (±4)',
      explanation:
        'With digits 7, 8, and 1, arranging them as 781 lands just 4 away from 777!',
    },
  }),
  v({
    id: 'three-plus-golden',
    name: '3 + Golden Joker',
    subtitle: '3 Private Cards + Guaranteed Joker',
    category: 'multi-card',
    difficulty: 'Beginner',
    icon: '🌟',
    accentColor: '#f59e0b',
    addsPersonalJoker: true,
    tagline:
      'Supercharged Two + Golden Joker! Everyone gets 3 real cards PLUS a guaranteed Golden Joker — pick your best 3!',
    howToPlay: [
      'Every player receives 3 regular cards plus 1 personal printed Golden Joker (4 cards total).',
      'Your engine automatically selects the strongest 3-card combo out of your 4 cards.',
      'Any natural Pair becomes an instant Trail, and any two suited connectors make a Pure Sequence!',
    ],
    winningRule:
      'Highest 3-card Flash hand built from your 3 private cards + Golden Joker wins.',
    funTip:
      'With 3 normal cards + 1 Joker, you drop your weakest card and turn your best 2 cards + Joker into a powerhouse!',
    example: {
      title: 'Drop 4♣, Pair Golden Joker With K♠-Q♠!',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 12, suit: 'spades' },
        { rank: 4, suit: 'clubs' },
        { rank: 0, suit: 'joker', isWild: true, becomesLabel: 'A♠' },
      ],
      resultLabel: 'Pure Seq · A-K-Q ♠',
      explanation:
        'Leave out 4♣ and turn your Golden Joker into A♠ to lock in an A-K-Q Pure Sequence!',
    },
  }),
];

export const MORE_MEDIUM_VARIATIONS: VariationDefinition[] = [
  v({
    id: 'twenty-seven',
    name: '27 Flash (Sattais)',
    subtitle: '3-Card Total Closest to 27!',
    category: 'twist',
    difficulty: 'Medium',
    icon: '🎯',
    accentColor: '#f97316',
    scoringMode: '27-flash',
    tagline:
      'Iconic Indian party game Sattais! Add your 3 cards to get as close to 27 as possible WITHOUT going over!',
    howToPlay: [
      'Card values: 2–10 = face value, J / Q / K = 10, and Ace = 1 or 11 (auto-picks best!).',
      'Aim for 27 or under — going to 28+ is a BUST and loses to every non-busted hand.',
      'Unlike 21 Flash where big hands bust constantly, 27 lets K + Q + 7 hit exact perfection!',
    ],
    winningRule:
      'Highest total ≤ 27 wins! Exact 27 (Sattais) is #1; over 27 busts.',
    funTip:
      'An Ace is your safety net: A + K + Q = 31? Your Ace automatically drops from 11 to 1, saving you at 21!',
    example: {
      title: 'King + Queen + 7 = Exact 27!',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 12, suit: 'hearts' },
        { rank: 7, suit: 'diamonds' },
      ],
      resultLabel: '27 SATTAIS!',
      explanation:
        '10 + 10 + 7 = 27 on the nose — the unbeatable Sattais jackpot!',
    },
  }),
  v({
    id: 'spades-wild',
    name: 'All Spades Wild',
    subtitle: 'Every Spade (♠) Is a Wildcard',
    category: 'wildcards',
    difficulty: 'Medium',
    icon: '🖤',
    accentColor: '#64748b',
    wildSuits: ['spades'],
    tagline:
      'Black-suit mayhem! All 13 Spades in the deck (from 2♠ to A♠) transform into Wild Jokers!',
    howToPlay: [
      'Every Spade (♠) in your hand or on the board acts as a Wildcard.',
      'Hearts, Diamonds, and Clubs behave normally — keep your highest non-Spade anchor!',
      'Hold two Spades + an Ace of another suit for an instant Trail of Aces!',
    ],
    winningRule:
      'Highest Flash hand wins after every Spade transforms into its optimal card.',
    funTip:
      'Watch out for low Trails: two Spades + 3♥ makes Trail of 3s, while two Spades + A♦ makes Trail of Aces!',
    example: {
      title: 'Two Spades Copy Your Queen of Hearts',
      cards: [
        { rank: 12, suit: 'hearts' },
        { rank: 5, suit: 'spades', isWild: true, becomesLabel: 'Q♠' },
        { rank: 2, suit: 'spades', isWild: true, becomesLabel: 'Q♦' },
      ],
      resultLabel: 'Trail · Q-Q-Q',
      explanation:
        '5♠ and 2♠ are both Wild Spades, instantly turning into Queens for a Trail of Queens!',
    },
  }),
  v({
    id: 'hearts-wild',
    name: 'All Hearts Wild',
    subtitle: 'Every Heart (♥) Is a Wildcard',
    category: 'wildcards',
    difficulty: 'Medium',
    icon: '❤️',
    accentColor: '#e11d48',
    wildSuits: ['hearts'],
    tagline:
      'Follow your heart! Every single Heart (♥) in the deck turns into a gleaming Wildcard.',
    howToPlay: [
      'All 13 Hearts (2♥ through A♥) act as Wild Jokers.',
      'Spades, Diamonds, and Clubs stay normal and anchor your final hand.',
      'Three Hearts in one hand automatically transform into an unbeatable Trail of Aces!',
    ],
    winningRule:
      'Highest Flash hand wins after all Hearts transform optimally.',
    funTip:
      'One Heart + two matching Diamonds? Your Heart clones them for an instant Trail!',
    example: {
      title: 'One Wild Heart Finishes a Pure Run',
      cards: [
        { rank: 14, suit: 'clubs' },
        { rank: 3, suit: 'clubs' },
        { rank: 9, suit: 'hearts', isWild: true, becomesLabel: '2♣' },
      ],
      resultLabel: 'Pure Seq · A-2-3 ♣',
      explanation:
        'Your Wild 9♥ morphs into 2♣ to complete an A-2-3 Pure Sequence in Clubs!',
    },
  }),
  v({
    id: 'lone-color-wild',
    name: 'Odd Color Out',
    subtitle: 'A Lone Red or Black Card Is Wild!',
    category: 'wildcards',
    difficulty: 'Medium',
    icon: '🎭',
    accentColor: '#a855f7',
    personalWildMode: 'lone-color',
    tagline:
      'Clever color-contrast wildcard! If your hand has ONLY ONE Red card or ONLY ONE Black card, that lone card turns WILD!',
    howToPlay: [
      'Count how many Red cards (♥/♦) and Black cards (♠/♣) are in your hand.',
      'If you have 2 of one color and exactly 1 of the opposite color, that lone card becomes WILD!',
      'If all 3 cards share the same color (3 Red or 3 Black), you get NO wildcard.',
    ],
    winningRule:
      'Highest Flash hand wins after any lone-color card transforms optimally.',
    funTip:
      '75% of 3-card hands trigger Odd Color Out — making a Pair + opposite-color kicker an instant Trail!',
    example: {
      title: 'Two Black Kings + One Lone Red Card = Trail!',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 13, suit: 'clubs' },
        { rank: 4, suit: 'hearts', isWild: true, becomesLabel: 'K♦' },
      ],
      resultLabel: 'Trail · K-K-K',
      explanation:
        '4♥ is the only Red card next to two Black Kings — it turns wild into K♦ for a Trail of Kings!',
    },
  }),
  v({
    id: 'neighbor-kiss',
    name: 'Touch & Wild',
    subtitle: '4 Cards · Consecutive Pair = Wild!',
    category: 'wildcards',
    difficulty: 'Medium',
    icon: '🧲',
    accentColor: '#ec4899',
    defaultCardsPerPlayer: 4,
    personalWildMode: 'neighbor-kiss',
    tagline:
      'Like Kiss-Miss-Bliss for sequences! Hold any two consecutive ranks (like 7 & 8 or A & K) and ONE becomes Wild!',
    howToPlay: [
      'Each player is dealt 4 cards.',
      'If ANY two cards in your hand touch in rank (e.g. 8 & 9, A & 2, or A & K), one of them turns WILD!',
      'No touching ranks? Your hand plays cleanly with zero wildcards.',
    ],
    winningRule:
      'Highest 3-card Flash hand wins after your touching-rank wildcard transforms optimally.',
    funTip:
      'Unlike Pairs in Kiss-Miss-Bliss, even mismatched connectors like 5♣ & 6♦ unlock a full Wildcard!',
    example: {
      title: '9♠ & 8♦ Touch → 8♦ Turns Wild!',
      cards: [
        { rank: 10, suit: 'spades' },
        { rank: 9, suit: 'spades' },
        { rank: 8, suit: 'diamonds', isWild: true, becomesLabel: 'J♠' },
        { rank: 3, suit: 'clubs' },
      ],
      resultLabel: 'Pure Seq · J-10-9 ♠',
      explanation:
        'Because 9 and 8 are consecutive ranks, 8♦ unlocks as a Wildcard and turns into J♠ for a Spades Pure Sequence!',
    },
  }),
  v({
    id: 'hukam-suit-only',
    name: 'Pure Hukam Trump',
    subtitle: 'Center Card Sets Trump Suit Only',
    category: 'twist',
    difficulty: 'Medium',
    icon: '⚜️',
    accentColor: '#e11d48',
    hasOpenJokerCard: true,
    openJokerMode: 'hukam-only',
    tagline:
      'Skill-focused Hukam without wildcard chaos! The center card chooses the TRUMP SUIT for the round — zero wildcards.',
    howToPlay: [
      'One center card is flipped to name the Hukam trump suit (♠, ♥, ♦, or ♣) for this hand.',
      'NO cards turn wild — only the trump suit gains boosted power!',
      'A Hukam Color beats mixed Sequences, and a Hukam Pure Sequence beats all other Pure Sequences.',
    ],
    winningRule:
      'Trail > Hukam Pure Seq > Regular Pure Seq > Hukam Color > Sequence > Regular Color > Pair > High Card.',
    funTip:
      'Great bridge between Classic Flash and full Hukam — learn trump-suit rankings before adding wildcards!',
    example: {
      title: 'If Center Trump Is ♦ Diamonds',
      cards: [
        { rank: 9, suit: 'diamonds' },
        { rank: 5, suit: 'diamonds' },
        { rank: 3, suit: 'diamonds' },
      ],
      resultLabel: 'Hukam Color · 9-5-3 ♦',
      explanation:
        'Even without wildcards, three Diamonds in the Hukam trump suit beat any mixed-suit Sequence!',
    },
  }),
  v({
    id: 'up-ladder-joker',
    name: 'Up-Ladder Wild (0/+1)',
    subtitle: 'Center Rank & +1 Above Are Wild',
    category: 'wildcards',
    difficulty: 'Medium',
    icon: '📈',
    accentColor: '#10b981',
    hasOpenJokerCard: true,
    openJokerMode: 'plus-one-and-rank',
    tagline:
      'Double upward firepower! Both the center card’s rank AND the rank one step above it become Wildcards (8 wilds)!',
    howToPlay: [
      'Flip one center Open Joker card (for example, a 7).',
      'Both 7s AND 8s (the center rank and +1 above) become Wild Jokers!',
      'Aces wrap smoothly upward: if the center card is Ace, both Aces and 2s are Wild!',
    ],
    winningRule:
      'Highest Flash hand wins after both Up-Ladder wild ranks transform optimally.',
    funTip:
      'With 8 wilds in the deck, single-wild Pure Sequences and double-wild Trails show up constantly!',
    example: {
      title: 'If Center Card Is 7♣ (All 7s & 8s Wild!)',
      cards: [
        { rank: 14, suit: 'hearts' },
        { rank: 7, suit: 'spades', isWild: true, becomesLabel: 'A♠' },
        { rank: 8, suit: 'diamonds', isWild: true, becomesLabel: 'A♦' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        '7 matches the center card and 8 is +1 above it — both turn wild to forge a Trail of Aces!',
    },
  }),
  v({
    id: 'down-ladder-joker',
    name: 'Down-Ladder Wild (0/−1)',
    subtitle: 'Center Rank & −1 Below Are Wild',
    category: 'wildcards',
    difficulty: 'Medium',
    icon: '📉',
    accentColor: '#0ea5e9',
    hasOpenJokerCard: true,
    openJokerMode: 'minus-one-and-rank',
    tagline:
      'Double downward firepower! Both the center card’s rank AND the rank one step below it turn into Wildcards!',
    howToPlay: [
      'Flip one center Open Joker card (for example, a Queen).',
      'Both Queens AND Jacks (center rank and −1 below) become Wildcards!',
      'If the center card is a 2, the ladder wraps downward so both 2s and Aces are Wild!',
    ],
    winningRule:
      'Highest Flash hand wins after both Down-Ladder wild ranks transform optimally.',
    funTip:
      'Center 2 is the dream flip here — turning both 2s AND Aces into instant Wild Jokers!',
    example: {
      title: 'If Center Card Is Q♠ (All Qs & Js Wild!)',
      cards: [
        { rank: 13, suit: 'diamonds' },
        { rank: 12, suit: 'hearts', isWild: true, becomesLabel: 'K♥' },
        { rank: 11, suit: 'clubs', isWild: true, becomesLabel: 'K♠' },
      ],
      resultLabel: 'Trail · K-K-K',
      explanation:
        'Q♥ matches the center card and J♣ is −1 below it — both become Kings for a Trail of Kings!',
    },
  }),
  v({
    id: 'blackjack-21-4card',
    name: '4-Card 21 Choice',
    subtitle: '4 Cards Dealt · Best 3 Closest to 21',
    category: 'multi-card',
    difficulty: 'Medium',
    icon: '🃏',
    accentColor: '#059669',
    defaultCardsPerPlayer: 4,
    scoringMode: 'blackjack-21',
    tagline:
      'Strategic Blackjack Flash! Get 4 cards and drop the awkward card to craft the cleanest 3-card 21 without busting!',
    howToPlay: [
      'Every player is dealt 4 cards (2–10 = face, J/Q/K = 10, Ace = 1 or 11).',
      'Your engine checks all four 3-card combos and picks the total closest to 21 without busting.',
      'Only bust if EVERY single 3-card combo in your 4 cards exceeds 21!',
    ],
    winningRule:
      'Highest 3-card total ≤ 21 wins! Exact 21 is #1.',
    funTip:
      'Having a 4th card dramatically lowers bust risk — you can ditch a 10 to land right on 20 or 21!',
    example: {
      title: 'Drop Q♣ to Hit Exact 21!',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 6, suit: 'hearts' },
        { rank: 5, suit: 'diamonds' },
        { rank: 12, suit: 'clubs' },
      ],
      resultLabel: '21 BLACKJACK!',
      explanation:
        'Ditching Q♣ leaves K (10) + 6 + 5 = 21 on the dot!',
    },
  }),
  v({
    id: 'baccarat-9-wild',
    name: 'Baccarat 9 Wild',
    subtitle: 'Mod 10 + Open Joker = Any Digit 0–9',
    category: 'twist',
    difficulty: 'Medium',
    icon: '🥂',
    accentColor: '#eab308',
    scoringMode: 'baccarat-9',
    hasOpenJokerCard: true,
    openJokerMode: 'baccarat-wild',
    tagline:
      'High-roller Baccarat Flash! Any card matching the Open Joker rank transforms into the exact digit (0–9) needed for Natural 9!',
    howToPlay: [
      'Add your 3 cards (A=1, 2–9=face, 10/J/Q/K=0) and keep ONLY the last digit (mod 10).',
      'Any card matching the center Open Joker rank morphs into whatever digit (0–9) hits Natural 9!',
      'When two players tie on Natural 9, the player with the higher top card wins the tie-breaker!',
    ],
    winningRule:
      'Highest last digit (9 down to 0) wins — holding a Baccarat Wild guarantees a Natural 9!',
    funTip:
      'Because any Baccarat Wild guarantees a 9, high non-wild cards (like Aces and Kings) become critical tie-breakers!',
    example: {
      title: 'If Center Baccarat Wild Is 4 (All 4s = 0–9!)',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 5, suit: 'hearts' },
        { rank: 4, suit: 'clubs', isWild: true, becomesLabel: '+3' },
      ],
      resultLabel: 'NATURAL 9!',
      explanation:
        'A (1) + 5 = 6, so your Wild 4♣ morphs into +3 to land directly on Natural 9!',
    },
  }),
  v({
    id: 'lucky-777-wild',
    name: '777 Wild Blitz',
    subtitle: 'Lucky 777 + Wild 7s + 1 Swap',
    category: 'twist',
    difficulty: 'Medium',
    icon: '🎰',
    accentColor: '#10b981',
    scoringMode: '777',
    hasOpenJokerCard: true,
    openJokerMode: 'digit-7',
    supportsCardSwap: true,
    maxSwaps: 1,
    tagline:
      'Turbo slot-machine Flash! Open Joker cards turn into Wild 7s AND you get 1 interactive swap to lock in 777!',
    howToPlay: [
      'Digits: 2–9 keep face value, Ace = 1, 10/J/Q/K = 0 — arrange closest to 777.',
      'Every card matching the center Open Joker rank automatically transforms into a gleaming Wild 7!',
      'Click any ONE card in your hand to swap it for a fresh draw from the deck.',
    ],
    winningRule:
      'Closest 3-digit arrangement to 777 wins (exact 777 jackpot is unbeatable!).',
    funTip:
      'Hold onto any 7 or Open Joker — swap low digits (0, 1, 2) or 9s to tighten your distance to 777!',
    example: {
      title: 'If Center 777 Wild Is Jack (All Js = 7!)',
      cards: [
        { rank: 11, suit: 'spades', isWild: true, becomesLabel: '7' },
        { rank: 7, suit: 'hearts' },
        { rank: 8, suit: 'diamonds' },
      ],
      resultLabel: '778 (±1)',
      explanation:
        'Normally worth 0, J♠ becomes a Wild 7 — arranging 7-7-8 puts you just 1 away from 777!',
    },
  }),
  v({
    id: 'zero-hunt-swap',
    name: '000 Zero Swap',
    subtitle: 'Hunt 000 + 1 Tactical Swap',
    category: 'twist',
    difficulty: 'Medium',
    icon: '🕳️',
    accentColor: '#6366f1',
    scoringMode: '000',
    supportsCardSwap: true,
    maxSwaps: 1,
    tagline:
      'Precision zero-hunting! Dump your highest digit card for a fresh draw to chase the unbeatable 000 jackpot!',
    howToPlay: [
      '10, J, Q, K = 0, Ace = 1, and 2–9 = face value; arrange smallest digits first.',
      'Click any ONE card in your hand to swap it for a fresh card from the deck.',
      'There are 16 zero-value cards in every 52-card deck — odds of drawing a 0 are over 30%!',
    ],
    winningRule:
      'Lowest 3-digit number wins — 000 is the #1 unbeatable jackpot!',
    funTip:
      'Always keep 10/J/Q/K (0) and Ace (1) — swap your biggest number card (6, 7, 8, or 9)!',
    example: {
      title: 'Swap Out a 9 for a 10 → 001!',
      cards: [
        { rank: 13, suit: 'hearts' },
        { rank: 10, suit: 'spades' },
        { rank: 14, suit: 'clubs' },
      ],
      resultLabel: '001 → 000',
      explanation:
        'K (0), 10 (0), and A (1) arrange into 001 — just 1 point away from perfection!',
    },
  }),
  v({
    id: 'three-card-poker-4',
    name: '4-Card Casino Poker',
    subtitle: '4 Cards · Pure Sequence > Trail',
    category: 'multi-card',
    difficulty: 'Medium',
    icon: '🎲',
    accentColor: '#d97706',
    defaultCardsPerPlayer: 4,
    pureSeqBeatsTrail: true,
    tagline:
      '4-card Best-of-Four with Vegas Three Card Poker rankings — chase suited runs because Pure Sequence rules #1!',
    howToPlay: [
      'Every player receives 4 private cards and plays their strongest 3-card combination.',
      'Pure Sequence (Straight Flush) outranks Trail (Three of a Kind)!',
      'Four cards give you way more suited-connector chances to snipe a Pure Sequence.',
    ],
    winningRule:
      'Pure Sequence > Trail > Sequence > Color > Pair > High Card.',
    funTip:
      'With 4 cards, suited connectors like 7♥-8♥-9♥ beat pocket Trails — never underestimate a flush draw!',
    example: {
      title: 'Pick 3 Suited Connectors Over a Pair!',
      cards: [
        { rank: 12, suit: 'spades' },
        { rank: 11, suit: 'spades' },
        { rank: 10, suit: 'spades' },
        { rank: 12, suit: 'hearts' },
      ],
      resultLabel: 'Pure Seq · Q-J-10 ♠',
      explanation:
        'Drop Q♥ to lock in Q♠-J♠-10♠ — the #1 category in 4-Card Casino Poker!',
    },
  }),
  v({
    id: 'red-black-4card',
    name: '4-Card Red & Black',
    subtitle: '4 Cards · All-Red / All-Black = Color',
    category: 'multi-card',
    difficulty: 'Medium',
    icon: '♦️',
    accentColor: '#dc2626',
    defaultCardsPerPlayer: 4,
    sameColorCountsAsFlush: true,
    tagline:
      'Fast-action 4-card Flash where any 3 All-Red or All-Black cards score a full Color — Flushes happen almost every deal!',
    howToPlay: [
      'Every player is dealt 4 cards and automatically plays their best 3.',
      'Any 3 Red cards (♥/♦) or any 3 Black cards (♠/♣) count as a full Color (Flush)!',
      'Because Colors are super common, Sequences, Pure Sequences, and Trails become premium winners!',
    ],
    winningRule:
      'Highest 3-card Flash hand wins with All-Red / All-Black Flushes active.',
    funTip:
      'In 4 cards, nearly 70% of hands have 3 of the same color — you will rarely win with just a Pair!',
    example: {
      title: '3 Black Cards Form an Instant Color',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 12, suit: 'clubs' },
        { rank: 9, suit: 'spades' },
        { rank: 5, suit: 'hearts' },
      ],
      resultLabel: 'Black Color · A-Q-9',
      explanation:
        'Drop 5♥ and group A♠, Q♣, and 9♠ into an Ace-high Black Color!',
    },
  }),
  v({
    id: 'board-two-swap',
    name: 'Twin Board & Swap',
    subtitle: '2 Private + 2 Shared + 1 Swap',
    category: 'community',
    difficulty: 'Medium',
    icon: '🔄',
    accentColor: '#0284c7',
    defaultCardsPerPlayer: 2,
    communityCardCount: 2,
    supportsCardSwap: true,
    maxSwaps: 1,
    tagline:
      'Shared-board tactics! Combine 2 private cards with 2 center cards — plus swap 1 private card to hit the board!',
    howToPlay: [
      'Everyone gets 2 private cards and shares 2 face-up community cards in the center.',
      'Make your strongest 3-card Flash hand using any 3 of those 4 cards.',
      'Click either of your private cards to swap it once for a fresh draw from the deck!',
    ],
    winningRule:
      'Highest 3-card Flash hand from your 2 private + 2 board cards (after your optional swap) wins.',
    funTip:
      'Keep whichever private card pairs or matches the suit of the 2 board cards, and swap the odd one out!',
    example: {
      title: 'Swap Into a Board-Powered Trail!',
      cards: [
        { rank: 10, suit: 'spades' },
        { rank: 10, suit: 'hearts' },
        { rank: 10, suit: 'diamonds' },
      ],
      resultLabel: 'Trail · 10-10-10',
      explanation:
        'Swapping a brick into 10♠ combines with a paired 10♥-10♦ board for an explosive Trail of 10s!',
    },
  }),
  v({
    id: 'texas-lowball',
    name: 'Texas Muflis',
    subtitle: '2 Private + 3 Board · Lowest Wins!',
    category: 'community',
    difficulty: 'Medium',
    icon: '🌵',
    accentColor: '#0d9488',
    defaultCardsPerPlayer: 2,
    communityCardCount: 3,
    isLowball: true,
    tagline:
      'Shared-board Lowball! Everyone shares 3 center cards and tries to dodge pairs, sequences, and flushes for the LOWEST hand!',
    howToPlay: [
      'Each player gets 2 private cards plus 3 shared community cards (5 cards to pick from).',
      'Your engine picks the LOWEST possible 3-card Flash hand from all 5 available cards.',
      '5-3-2 mismatched High Card is #1; Trails and Pure Sequences are the worst!',
    ],
    winningRule:
      'Lowest standard 3-card Flash hand wins (Muflis reverse ranking).',
    funTip:
      'Watch out if the board is all one suit — you MUST use at least 1 off-suit private card to dodge a Color!',
    example: {
      title: 'Dodge the Board Kings With Low Private Cards',
      cards: [
        { rank: 5, suit: 'clubs' },
        { rank: 3, suit: 'hearts' },
        { rank: 2, suit: 'spades' },
      ],
      resultLabel: 'High Card · 5-3-2',
      explanation:
        'Combine your low private cards with a low board card to craft the unbeatable 5-3-2 Muflis jackpot!',
    },
  }),
  v({
    id: 'blind-open-joker',
    name: 'Blind Open Joker',
    subtitle: 'Visible Wild Card · Face-Down Hands',
    category: 'wildcards',
    difficulty: 'Medium',
    icon: '🕶️',
    accentColor: '#7c3aed',
    hasOpenJokerCard: true,
    openJokerMode: 'rank',
    startsBlind: true,
    tagline:
      'Maximum table suspense! Everyone sees the center Open Joker right away, but every player’s cards stay face-down until you peek!',
    howToPlay: [
      'The center Open Joker card is revealed immediately — every card matching its rank is WILD.',
      'All player hands start face-down for true Blind Teen Patti suspense.',
      'Click any seat to peel their cards one by one, or press Reveal for the instant showdown!',
    ],
    winningRule:
      'Highest Flash hand wins after all Open Joker wildcards transform optimally.',
    funTip:
      'Knowing the wild rank before peeling each seat makes every card flip ten times more dramatic!',
    example: {
      title: 'If Center Card Is 8♦ (All 8s Wild!)',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 14, suit: 'clubs' },
        { rank: 8, suit: 'hearts', isWild: true, becomesLabel: 'A♥' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        'Peeling an 8♥ next to two Aces flips the table — instant Trail of Aces!',
    },
  }),
  v({
    id: 'golden-joker-muflis',
    name: 'Golden Joker Muflis',
    subtitle: '2 Cards + Personal Joker in Lowball',
    category: 'twist',
    difficulty: 'Medium',
    icon: '✨',
    accentColor: '#14b8a6',
    defaultCardsPerPlayer: 2,
    addsPersonalJoker: true,
    isLowball: true,
    tagline:
      'Guaranteed personal wildcard in reverse! Your Golden Joker morphs into the lowest off-suit card to craft tiny Muflis hands!',
    howToPlay: [
      'Everyone receives 2 regular cards PLUS 1 personal Golden Joker (3 cards total).',
      'Muflis Lowball rules apply: the LOWEST Flash hand wins (5-3-2 High Card is #1!).',
      'Your Golden Joker automatically avoids pairs, flushes, and sequences to minimize your hand.',
    ],
    winningRule:
      'Lowest standard 3-card Flash hand wins after your Golden Joker morphs into its safest low card.',
    funTip:
      'Holding 2♠ and 3♥ + Golden Joker? Your Joker transforms into 5♦ (skipping 4!) to nail the #1 5-3-2 nut!',
    example: {
      title: 'Golden Joker Dodges the Sequence for 5-3-2!',
      cards: [
        { rank: 2, suit: 'spades' },
        { rank: 3, suit: 'hearts' },
        { rank: 0, suit: 'joker', isWild: true, becomesLabel: '5♦' },
      ],
      resultLabel: 'High Card · 5-3-2',
      explanation:
        'Instead of 4♦ (which would make a Sequence!), your Golden Joker becomes 5♦ for the #1 Muflis hand!',
    },
  }),
];

export const MORE_COMPLEX_VARIATIONS: VariationDefinition[] = [
  v({
    id: 'second-lowest-joker',
    name: '2nd-Lowest Wild',
    subtitle: '4 Cards · Only 2nd-Smallest Is Wild',
    category: 'wildcards',
    difficulty: 'Complex',
    icon: '🪜',
    accentColor: '#8b5cf6',
    defaultCardsPerPlayer: 4,
    personalWildMode: 'second-lowest',
    tagline:
      'Surgical personal wildcard! Sort your 4 cards low-to-high — strictly ONE copy of your 2nd-smallest card turns Wild!',
    howToPlay: [
      'Each player is dealt 4 cards; mentally sort them from lowest (2) to highest (Ace).',
      'Strictly ONE card — your 2nd-lowest card — transforms into a Wild Joker!',
      'Your lowest card stays normal, and the engine picks your strongest 3 of 4 cards.',
    ],
    winningRule:
      'Highest 3-card Flash hand wins after your single 2nd-lowest card transforms optimally.',
    funTip:
      'With 2♠-6♥-A♦-A♣, your 2nd-lowest card (6♥) turns wild and pairs with A♦-A♣ for a Trail of Aces!',
    example: {
      title: '2nd-Lowest Card Completes the Ace Trail',
      cards: [
        { rank: 2, suit: 'spades' },
        { rank: 6, suit: 'hearts', isWild: true, becomesLabel: 'A♠' },
        { rank: 14, suit: 'diamonds' },
        { rank: 14, suit: 'clubs' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        'Sorted low-to-high (2, 6, A, A), your 6♥ sits 2nd-lowest — morphing into A♠ for a Trail of Aces!',
    },
  }),
  v({
    id: 'lone-color-swap',
    name: 'Odd Color Swap',
    subtitle: 'Lone Red/Black Wild + 1 Swap',
    category: 'wildcards',
    difficulty: 'Complex',
    icon: '🎨',
    accentColor: '#c026d3',
    personalWildMode: 'lone-color',
    supportsCardSwap: true,
    maxSwaps: 1,
    tagline:
      'Master-class color engineering! Swap 1 card to manufacture a lone Red or Black card — turning it into an instant Wildcard!',
    howToPlay: [
      'Hold 2 cards of one color (Red or Black) + 1 card of the opposite color to turn that lone card WILD.',
      'Dealt 3 cards all of the same color? Click 1 card to swap — a 50% chance to unlock an instant Wildcard!',
      'Already holding a lone-color Wild? You can still swap a weak partner card to upgrade your hand!',
    ],
    winningRule:
      'Highest Flash hand wins after your optional swap and lone-color Wildcard transformation.',
    funTip:
      'With K♠-K♣-4♠ (no wild!), swapping 4♠ into ANY Red card immediately transforms it into a Wild King for a Trail!',
    example: {
      title: 'Swap Into a Red Card to Unlock Wild Trail!',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 13, suit: 'clubs' },
        { rank: 7, suit: 'diamonds', isWild: true, becomesLabel: 'K♥' },
      ],
      resultLabel: 'Trail · K-K-K',
      explanation:
        'Swapping a 3rd Black card into 7♦ makes 7♦ the lone Red card — unlocking a Wildcard for Trail of Kings!',
    },
  }),
  v({
    id: 'lone-color-muflis',
    name: 'Odd Color Muflis',
    subtitle: 'Lone Red/Black Wild in Lowball',
    category: 'twist',
    difficulty: 'Complex',
    icon: '☯️',
    accentColor: '#0f766e',
    personalWildMode: 'lone-color',
    isLowball: true,
    tagline:
      'Mind-bending Lowball twist! A lone Red or Black card transforms into whatever low card minimizes your Muflis hand!',
    howToPlay: [
      'Muflis Lowball rules apply: lowest Flash hand wins (5-3-2 High Card is #1).',
      'If your hand has strictly 1 Red card or strictly 1 Black card, that lone card turns WILD!',
      'The Wildcard automatically chooses the lowest non-pairing, non-straight, off-suit card possible.',
    ],
    winningRule:
      'Lowest standard Flash hand wins after any lone-color Wildcard minimizes your hand.',
    funTip:
      'Holding 3♠-2♣-A♥? Your lone Red Ace turns wild into 5♦ — transforming an Ace-high hand into the #1 5-3-2 jackpot!',
    example: {
      title: 'Lone Red Ace Morphs Into 5♦ for #1 Lowball!',
      cards: [
        { rank: 3, suit: 'spades' },
        { rank: 2, suit: 'clubs' },
        { rank: 14, suit: 'hearts', isWild: true, becomesLabel: '5♦' },
      ],
      resultLabel: 'High Card · 5-3-2',
      explanation:
        'A♥ is the only Red card, so it turns wild into 5♦ — building the #1 unbeatable Muflis hand!',
    },
  }),
  v({
    id: 'neighbor-kiss-6card',
    name: 'Mega Touch & Wild',
    subtitle: '6 Cards · Consecutive Pair = Wild!',
    category: 'multi-card',
    difficulty: 'Complex',
    icon: '⚡',
    accentColor: '#db2777',
    defaultCardsPerPlayer: 6,
    personalWildMode: 'neighbor-kiss',
    tagline:
      '6-card fireworks! With 20 three-card combinations AND a Wildcard whenever any two ranks touch, giant showdowns erupt!',
    howToPlay: [
      'Every player is dealt 6 private cards.',
      'If ANY two cards in your 6-card hand have consecutive ranks (like 10 & J or A & 2), one becomes WILD!',
      'Your engine tests every touching card as the Wild to lock in your ultimate 3-card combo.',
    ],
    winningRule:
      'Highest 3-card Flash hand wins — expect constant Trails and A-K-Q Pure Sequences!',
    funTip:
      'Because 6 cards almost always contain a consecutive pair, you need a high Trail (Queens, Kings, or Aces) to feel safe!',
    example: {
      title: 'Touching 5-6 Unlocks Wild for Trail of Aces!',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 14, suit: 'hearts' },
        { rank: 6, suit: 'clubs', isWild: true, becomesLabel: 'A♦' },
        { rank: 5, suit: 'diamonds' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        '5♦ and 6♣ touch in rank — turning 6♣ wild to join your pocket Aces for a Trail of Aces!',
    },
  }),
  v({
    id: 'suit-joker-muflis',
    name: 'Rang Muflis',
    subtitle: 'Wild Suit + Lowball Reverse!',
    category: 'twist',
    difficulty: 'Complex',
    icon: '🌀',
    accentColor: '#0891b2',
    hasOpenJokerCard: true,
    openJokerMode: 'suit',
    isLowball: true,
    tagline:
      'Reverse Suit Joker! Every card matching the center card’s suit becomes a Lowball Wildcard racing toward 5-3-2!',
    howToPlay: [
      'The center Open Joker selects the WILD SUIT — all cards of that suit become Wild Jokers.',
      'Muflis Lowball rules flip everything: lowest High Card (5-3-2) is #1, Trails are worst!',
      'Each Wildcard transforms into the lowest safe off-suit card to dodge pairs and runs.',
    ],
    winningRule:
      'Lowest standard Flash hand wins after all wild-suit cards minimize your hand.',
    funTip:
      'Holding 2+ cards of the wild suit practically guarantees a 5-3-2 or 6-3-2 Lowball monster!',
    example: {
      title: 'If Center Card Is K♣ (All Clubs Wild in Lowball!)',
      cards: [
        { rank: 2, suit: 'hearts' },
        { rank: 13, suit: 'clubs', isWild: true, becomesLabel: '3♠' },
        { rank: 10, suit: 'clubs', isWild: true, becomesLabel: '5♦' },
      ],
      resultLabel: 'High Card · 5-3-2',
      explanation:
        'Both Clubs are wild in Rang Muflis, transforming into 3♠ and 5♦ beside your 2♥ for #1 5-3-2!',
    },
  }),
  v({
    id: 'suit-joker-omaha',
    name: 'Rang Omaha (2+1)',
    subtitle: '4 Private + 3 Board + Wild Suit',
    category: 'community',
    difficulty: 'Complex',
    icon: '🌪️',
    accentColor: '#0284c7',
    defaultCardsPerPlayer: 4,
    communityCardCount: 3,
    boardConstraint: 'exact-2-private-1-board',
    hasOpenJokerCard: true,
    openJokerMode: 'suit',
    tagline:
      'High-octane Omaha! Strict 2 Private + 1 Board rule meets a full Wild Suit — even board cards of that suit turn Wild!',
    howToPlay: [
      'Each player gets 4 private cards; 3 community cards + 1 center Rang card sit on the felt.',
      'Strict Omaha rule: your final hand MUST use exactly 2 Private cards + 1 Board card.',
      'Every card (private OR board!) matching the center card’s suit becomes a Wild Joker!',
    ],
    winningRule:
      'Highest legal 2-private + 1-board Flash hand wins after all Wild Suit cards transform.',
    funTip:
      'If a Wild Suit card hits the community board, EVERYONE has a shared wildcard — you’ll need Aces or Kings Trail to win!',
    example: {
      title: 'Wild Suit Board Card Supercharges Pocket Kings',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 13, suit: 'diamonds' },
        { rank: 4, suit: 'hearts', isWild: true, becomesLabel: 'K♥' },
      ],
      resultLabel: 'Trail · K-K-K',
      explanation:
        'Combine your 2 pocket Kings with a Wild Hearts card on the board for a legal 2+1 Trail of Kings!',
    },
  }),
  v({
    id: 'skip-wrap-combo',
    name: 'Warp Speed Flash',
    subtitle: '360° K-A-2 Wrap + Gap-of-2 Runs!',
    category: 'twist',
    difficulty: 'Complex',
    icon: '🚀',
    accentColor: '#6366f1',
    allowWrapSequences: true,
    allowSkipSequences: true,
    tagline:
      'Sequence heaven! BOTH 360° K-A-2 wrap-around runs AND gap-of-2 Skip-Step runs (like Q-10-8 or A-3-5) count as Sequences!',
    howToPlay: [
      'Standard sequences (A-K-Q > A-2-3 > K-Q-J ... > 4-3-2) all play normally.',
      '360° Wrap unlocked: K-A-2 is a legal Sequence (ranked right between A-2-3 and K-Q-J)!',
      'Skip-Step unlocked: gap-of-2 steps like K-J-9, 10-8-6, and A-3-5 also count as Sequences (and Pure Sequences when suited)!',
    ],
    winningRule:
      'Highest Flash hand wins with both 360° Wrap and Skip-Step sequences active.',
    funTip:
      'Watch out for suited Skip-Step hands like K♦-J♦-9♦ — they jump straight past Color into Pure Sequence!',
    example: {
      title: 'Gap-of-2 Suited Hand = Pure Sequence!',
      cards: [
        { rank: 13, suit: 'diamonds' },
        { rank: 11, suit: 'diamonds' },
        { rank: 9, suit: 'diamonds' },
      ],
      resultLabel: 'Pure Seq · Skip K-J-9 ♦',
      explanation:
        'With Skip-Step active, K♦-J♦-9♦ forms a Pure Sequence — crushing regular Colors and Sequences!',
    },
  }),
  v({
    id: 'skip-sequence-joker',
    name: 'Chaukdi Wild',
    subtitle: 'Gap-of-2 Runs + Open Joker Wild',
    category: 'wildcards',
    difficulty: 'Complex',
    icon: '✴️',
    accentColor: '#d97706',
    allowSkipSequences: true,
    hasOpenJokerCard: true,
    openJokerMode: 'rank',
    tagline:
      'Traditional Chaukdi (Skip-Step) meets Open Joker! Even gapped suited cards turn into Pure Sequences with a Wildcard!',
    howToPlay: [
      'Every card matching the center Open Joker rank acts as a Wildcard.',
      'Gap-of-2 Skip-Step runs (like 10-8-6, Q-10-8, A-3-5) count as full Sequences & Pure Sequences!',
      'With a Wildcard, two suited cards 2 or 4 ranks apart (like 10♠ & 6♠) instantly make a Pure Sequence!',
    ],
    winningRule:
      'Highest Flash hand wins with Open Joker wilds and Skip-Step runs active.',
    funTip:
      'Normally 10♠ + 6♠ + Wild only makes a Color — in Chaukdi Wild, the Wild becomes 8♠ for a Skip Pure Sequence!',
    example: {
      title: 'Wild Bridges a 4-Rank Gap Into Skip Pure Seq!',
      cards: [
        { rank: 10, suit: 'spades' },
        { rank: 6, suit: 'spades' },
        { rank: 3, suit: 'hearts', isWild: true, becomesLabel: '8♠' },
      ],
      resultLabel: 'Pure Seq · Skip 10-8-6 ♠',
      explanation:
        'If 3 is the Open Joker, 3♥ turns into 8♠ to forge a Skip-Step Pure Sequence 10-8-6 ♠!',
    },
  }),
  v({
    id: 'skip-sequence-muflis',
    name: 'Chaukdi Muflis',
    subtitle: 'Lowball Where Gap-of-2 = Sequence!',
    category: 'twist',
    difficulty: 'Complex',
    icon: '💣',
    accentColor: '#dc2626',
    allowSkipSequences: true,
    isLowball: true,
    tagline:
      'The ultimate Lowball trap! Because gap-of-2 hands now count as Sequences, classic low hands like 6-4-2 and 5-3-A become traps!',
    howToPlay: [
      'Muflis Lowball rules apply: lowest High Card wins, while Pairs, Colors, and Sequences are bad!',
      'Skip-Step Twist: gap-of-2 combos like 6-4-2, 7-5-3, and A-3-5 now count as SEQUENCES!',
      'True #1 nut is still 5-3-2 (mixed suits), because its gaps are 2 and 1 — NOT even steps!',
    ],
    winningRule:
      'Lowest Flash hand wins under Skip-Step rules (watch out for 6-4-2 and 7-5-3 sequence traps!).',
    funTip:
      '6-4-2 looks tiny in normal Muflis, but here it’s a Skip Sequence and loses to even A-K-9 High Card!',
    example: {
      title: '5-3-2 Dodges the Gap-of-2 Trap!',
      cards: [
        { rank: 5, suit: 'spades' },
        { rank: 3, suit: 'hearts' },
        { rank: 2, suit: 'clubs' },
      ],
      resultLabel: 'High Card · 5-3-2',
      explanation:
        'Unlike 6-4-2 (which turns into a Skip Sequence!), 5-3-2 stays a safe High Card and rules #1!',
    },
  }),
  v({
    id: 'poker-supremacy-swap',
    name: 'Royal Poker Draw',
    subtitle: 'Pure Seq > Trail + Wild + 2 Swaps',
    category: 'twist',
    difficulty: 'Complex',
    icon: '👑',
    accentColor: '#f59e0b',
    pureSeqBeatsTrail: true,
    hasOpenJokerCard: true,
    openJokerMode: 'rank',
    supportsCardSwap: true,
    maxSwaps: 2,
    tagline:
      'High-stakes Vegas Teen Patti! Pure Sequence beats Trail, an Open Joker is live, AND you get 2 swaps to chase A-K-Q suited!',
    howToPlay: [
      'Pure Sequence (Straight Flush) is the #1 category — outranking every Trail!',
      'Every card matching the center Open Joker rank acts as a Wildcard.',
      'Click up to TWO cards in your hand (one draw at a time) to sculpt an unstoppable Pure Sequence!',
    ],
    winningRule:
      'Pure Sequence > Trail > Sequence > Color > Pair > High Card after Wilds & up to 2 swaps.',
    funTip:
      'Holding 2 Wilds + K♠? Our solver automatically builds A-K-Q ♠ Pure Sequence instead of a Trail of Kings!',
    example: {
      title: 'Two Wilds Build A-K-Q Pure Seq Over Trail!',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 5, suit: 'hearts', isWild: true, becomesLabel: 'A♠' },
        { rank: 5, suit: 'clubs', isWild: true, becomesLabel: 'Q♠' },
      ],
      resultLabel: 'Pure Seq · A-K-Q ♠',
      explanation:
        'Because Pure Sequence beats Trail here, two Wild 5s morph into A♠ & Q♠ for the #1 unbeatable hand!',
    },
  }),
  v({
    id: 'red-black-high-low',
    name: 'Red & Black Split',
    subtitle: '4 Cards · Half-Color + High/Low Pot',
    category: 'twist',
    difficulty: 'Complex',
    icon: '⚖️',
    accentColor: '#ec4899',
    defaultCardsPerPlayer: 4,
    sameColorCountsAsFlush: true,
    isHighLowSplit: true,
    tagline:
      'Double-winner color chaos! With 4 cards and All-Red/All-Black Flushes active, BOTH the strongest and weakest hands split the pot!',
    howToPlay: [
      'Each player gets 4 cards and plays their best 3 under Red & Black Flash rules.',
      'Any 3 All-Red (♥/♦) or All-Black (♠/♣) cards score a full Color (Flush).',
      'At showdown, the #1 HIGHEST hand wins HIGH and the #1 WEAKEST hand wins LOW!',
    ],
    winningRule:
      'Split Pot: highest hand wins HIGH, weakest hand wins LOW!',
    funTip:
      'With 4 cards, dodging a Red/Black Color requires an exact 2-Red + 2-Black split — making weak Low winners super exciting!',
    example: {
      title: '2 Red + 2 Black Dodges Flush for LOW!',
      cards: [
        { rank: 8, suit: 'hearts' },
        { rank: 6, suit: 'diamonds' },
        { rank: 3, suit: 'spades' },
        { rank: 2, suit: 'clubs' },
      ],
      resultLabel: 'High Card · 8-6-3',
      explanation:
        'An exact 2-Red / 2-Black mix avoids making a Color — giving you a sneaky shot at the LOW half of the pot!',
    },
  }),
  v({
    id: 'spade-trump-omaha',
    name: 'Spade Trump Omaha',
    subtitle: 'Strict 2+1 Board + Spades Trump',
    category: 'community',
    difficulty: 'Complex',
    icon: '🗡️',
    accentColor: '#0ea5e9',
    defaultCardsPerPlayer: 4,
    communityCardCount: 3,
    boardConstraint: 'exact-2-private-1-board',
    fixedTrumpSuit: 'spades',
    tagline:
      'Tactical Omaha meets permanent Spades Hukam! Use strictly 2 private + 1 board card, where Spades Flushes crush Sequences!',
    howToPlay: [
      'Each player gets 4 private cards; 3 community cards sit face-up in the center.',
      'Strict Omaha rule: your final hand MUST use exactly 2 Private cards + 1 Board card.',
      'Spades (♠) are permanently the Hukam trump suit: Spades Color > Sequence, Spades Pure > all Pure Sequences!',
    ],
    winningRule:
      'Highest legal 2+1 hand wins under permanent Spades Hukam trump rankings.',
    funTip:
      'If even ONE Spade hits the community board, any player holding two private Spades locks in a Hukam Color!',
    example: {
      title: '2 Pocket Spades + 1 Board Spade = Hukam Color!',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 7, suit: 'spades' },
        { rank: 3, suit: 'spades' },
      ],
      resultLabel: 'Hukam Color · A-7-3 ♠',
      explanation:
        'Combining 2 private Spades with 1 board Spade unlocks a Hukam Color that crushes mixed Sequences!',
    },
  }),
  v({
    id: 'twenty-seven-swap',
    name: '27 Blitz & Swap',
    subtitle: '4 Cards · Sattais 27 + 2 Swaps!',
    category: 'twist',
    difficulty: 'Complex',
    icon: '🔥',
    accentColor: '#ea580c',
    defaultCardsPerPlayer: 4,
    scoringMode: '27-flash',
    supportsCardSwap: true,
    maxSwaps: 2,
    tagline:
      'High-precision Sattais! Start with 4 cards, play your best 3 closest to 27, AND swap up to 2 cards to nail exact 27!',
    howToPlay: [
      'Values: 2–10 = face, J/Q/K = 10, Ace = 1 or 11; pick your best 3 cards ≤ 27.',
      'Click any card in your hand to swap it for a fresh draw — up to TWO swaps allowed!',
      'Totals over 27 bust and lose to every hand at 27 or under.',
    ],
    winningRule:
      'Highest 3-card total ≤ 27 after up to 2 swaps wins (exact 27 is unbeatable!).',
    funTip:
      'Hold two 10-value cards (20) and use your swaps to hunt for a 7 (or 6 for 26)!',
    example: {
      title: 'Swap Into a 6 to Hit A(11) + K(10) + 6 = 27!',
      cards: [
        { rank: 14, suit: 'hearts' },
        { rank: 13, suit: 'spades' },
        { rank: 6, suit: 'clubs' },
        { rank: 2, suit: 'diamonds' },
      ],
      resultLabel: '27 SATTAIS!',
      explanation:
        'Drop 2♦ and combine A(11) + K(10) + 6 = 27 exact Sattais!',
    },
  }),
  v({
    id: 'twenty-seven-board',
    name: '27 Board Flash',
    subtitle: '2 Private + 3 Board (≥1 Private) · 27',
    category: 'community',
    difficulty: 'Complex',
    icon: '🏛️',
    accentColor: '#d97706',
    defaultCardsPerPlayer: 2,
    communityCardCount: 3,
    boardConstraint: 'at-least-1-private',
    scoringMode: '27-flash',
    tagline:
      'Shared-board Sattais! Mix your 2 private cards with the 3-card board (must use ≥1 private card) to land right on 27!',
    howToPlay: [
      'Everyone gets 2 private cards and shares a 3-card community board.',
      'Your best 3-card hand MUST include at least 1 private card (no playing the bare board!).',
      'Aim closest to 27 without busting (A = 1 or 11, 10/J/Q/K = 10, 2–9 = face).',
    ],
    winningRule:
      'Highest legal total ≤ 27 using at least 1 private card wins!',
    funTip:
      'If two 10-value cards appear on the board, holding a 7 in your hand instantly locks in exact 27!',
    example: {
      title: 'Your Private 7 + Two Board Royals = 27!',
      cards: [
        { rank: 7, suit: 'spades' },
        { rank: 13, suit: 'hearts' },
        { rank: 11, suit: 'diamonds' },
      ],
      resultLabel: '27 SATTAIS!',
      explanation:
        'Using your private 7♠ with K♥ and J♦ from the board nails an exact 27!',
    },
  }),
  v({
    id: 'golf-low-swap',
    name: 'Golf Draw & Swap',
    subtitle: 'Golf Low Sum + 2 Tactical Swaps',
    category: 'twist',
    difficulty: 'Complex',
    icon: '🏌️',
    accentColor: '#16a34a',
    scoringMode: 'point-sum',
    pointSumAceValue: 1,
    isLowball: true,
    supportsCardSwap: true,
    maxSwaps: 2,
    tagline:
      'Authentic parlor Golf! Start with 3 cards and use up to 2 swaps to dump heavy 10-point face cards for Aces and 2s!',
    howToPlay: [
      'Scoring: Ace = 1, 2–10 = face value, J / Q / K = 10 points — LOWEST total wins!',
      'Click any card in your hand to discard it and draw fresh — up to TWO swaps per hand!',
      'Can you drop below 10 total points? Three Aces = 3 pts is the ultimate Hole-in-One!',
    ],
    winningRule:
      'Lowest 3-card Golf point total after up to 2 swaps wins the pot!',
    funTip:
      'Always dump 8, 9, 10, J, Q, K first — keep any Ace (1), 2, 3, or 4!',
    example: {
      title: 'Two Swaps Turn 22 Points Into 6 Points!',
      cards: [
        { rank: 14, suit: 'diamonds' },
        { rank: 2, suit: 'spades' },
        { rank: 3, suit: 'hearts' },
      ],
      resultLabel: '6 pts',
      explanation:
        'A (1) + 2 + 3 = 6 points — an elite sub-par Golf score!',
    },
  }),
  v({
    id: 'high-points-split',
    name: 'High-Low Points',
    subtitle: 'Highest Sum & Lowest Sum Split!',
    category: 'twist',
    difficulty: 'Complex',
    icon: '⚡',
    accentColor: '#eab308',
    scoringMode: 'point-sum',
    pointSumAceValue: 14,
    isHighLowSplit: true,
    tagline:
      'Pure arithmetic split-pot! Every 3-card hand chases EITHER the highest point total OR the lowest point total — both win!',
    howToPlay: [
      'Values: 2–10 = face value, Jack = 11, Queen = 12, King = 13, Ace = 14.',
      'Add your 3 cards together (range from 6 pts with 2-2-2 up to 42 pts with A-A-A!).',
      'At showdown, the HIGHEST total wins HIGH and the LOWEST total wins LOW!',
    ],
    winningRule:
      'Split Pot: biggest 3-card point total wins HIGH, smallest 3-card point total wins LOW!',
    funTip:
      'Middle totals (around 22–26 pts) are the danger zone — extremes win! Tiny 2-3-4 (9 pts) is just as deadly as A-K-Q (39 pts)!',
    example: {
      title: '9 Points Wins LOW Against 38-Point Giants!',
      cards: [
        { rank: 2, suit: 'spades' },
        { rank: 3, suit: 'diamonds' },
        { rank: 4, suit: 'clubs' },
      ],
      resultLabel: '9 pts',
      explanation:
        '2 + 3 + 4 = 9 points — virtually guaranteed to scoop the LOW half of the split pot!',
    },
  }),
  v({
    id: 'reverse-omaha-joker',
    name: 'Reverse Omaha Wild',
    subtitle: 'Strict 1 Private + 2 Board + Open Joker',
    category: 'community',
    difficulty: 'Complex',
    icon: '🔀',
    accentColor: '#9333ea',
    defaultCardsPerPlayer: 3,
    communityCardCount: 3,
    boardConstraint: 'exact-1-private-2-board',
    hasOpenJokerCard: true,
    openJokerMode: 'rank',
    tagline:
      'Board-centric wild poker! You MUST use exactly 1 Private card + 2 Board cards, with a live Open Joker supercharging both!',
    howToPlay: [
      'Each player holds 3 private cards; 3 community cards + 1 Open Joker sit on the felt.',
      'Strict Reverse Omaha rule: pick exactly ONE private card + TWO board cards.',
      'Any card (private or board!) matching the Open Joker rank transforms into a Wildcard!',
    ],
    winningRule:
      'Highest legal 1-private + 2-board Flash hand wins after all Open Joker wilds transform.',
    funTip:
      'Even if you hold a pocket Trail of Aces, you can only bring ONE Ace — holding a Wildcard in hand is huge!',
    example: {
      title: '1 Private Wild + 2 Suited Board Cards = Pure Seq!',
      cards: [
        { rank: 9, suit: 'clubs', isWild: true, becomesLabel: 'A♥' },
        { rank: 13, suit: 'hearts' },
        { rank: 12, suit: 'hearts' },
      ],
      resultLabel: 'Pure Seq · A-K-Q ♥',
      explanation:
        'Bring your single Wild 9♣ to combine with K♥-Q♥ on the board for a legal 1+2 Pure Sequence!',
    },
  }),
  v({
    id: 'five-board-muflis',
    name: 'Full Hold’em Muflis',
    subtitle: '2 Private + 5 Board (≥1 Private) · Low',
    category: 'community',
    difficulty: 'Complex',
    icon: '🏜️',
    accentColor: '#0284c7',
    defaultCardsPerPlayer: 2,
    communityCardCount: 5,
    boardConstraint: 'at-least-1-private',
    isLowball: true,
    tagline:
      'Full 5-card Texas Hold’em board in reverse! You MUST use at least 1 private card to assemble the LOWEST 3-card Muflis hand!',
    howToPlay: [
      'Each player gets 2 private cards; 5 shared community cards spread across the center.',
      'Your final 3-card hand MUST use at least 1 of your private cards (you cannot play 3 board cards!).',
      'Muflis Lowball ranking: lowest non-paired, non-run, mixed-suit High Card wins (5-3-2 is #1)!',
    ],
    winningRule:
      'Lowest legal 3-card Flash hand using ≥1 private card takes the pot.',
    funTip:
      'A single low private card (2, 3, or 5) in an off-suit can pair with the two lowest board cards for a clean nut low!',
    example: {
      title: '1 Low Private Card + 2 Low Board Cards = 5-3-2!',
      cards: [
        { rank: 2, suit: 'diamonds' },
        { rank: 3, suit: 'spades' },
        { rank: 5, suit: 'hearts' },
      ],
      resultLabel: 'High Card · 5-3-2',
      explanation:
        'Using your private 2♦ with 3♠ and 5♥ from the 5-card board nails the unbeatable 5-3-2 Lowball!',
    },
  }),
  v({
    id: 'triple-draw-lowball',
    name: 'Triple Draw Muflis',
    subtitle: 'Lowball + 3 Full Swaps!',
    category: 'twist',
    difficulty: 'Complex',
    icon: '♻️',
    accentColor: '#059669',
    isLowball: true,
    supportsCardSwap: true,
    maxSwaps: 3,
    tagline:
      'Inspired by 2-7 Triple Draw Poker! You get THREE interactive swaps to shed high cards, pairs, and flushes to sculpt 5-3-2!',
    howToPlay: [
      'Muflis Lowball rules: lowest High Card wins (5-3-2 mixed suits is #1; Trails are worst!).',
      'Click any card in your hand to swap it for a fresh draw — up to THREE swaps allowed!',
      'Peel away Aces, face cards, and matching suits one draw at a time.',
    ],
    winningRule:
      'Lowest standard 3-card Flash hand after up to 3 swaps wins the pot!',
    funTip:
      'Never break a 2, 3, or 5 of different suits — use all 3 swaps to hunt the final mismatched low card!',
    example: {
      title: 'Sculpt Away Royals Into the 5-3-2 Nut!',
      cards: [
        { rank: 5, suit: 'clubs' },
        { rank: 3, suit: 'diamonds' },
        { rank: 2, suit: 'spades' },
      ],
      resultLabel: 'High Card · 5-3-2',
      explanation:
        'With 3 swaps to refine your hand, landing mixed-suit 5-3-2 locks in the #1 Muflis jackpot!',
    },
  }),
  v({
    id: 'ultimate-chaos-7',
    name: '7-Card Royal Chaos',
    subtitle: '7 Cards + Hukam ±1 + Wrap + Swap!',
    category: 'multi-card',
    difficulty: 'Complex',
    icon: '👑',
    accentColor: '#f43f5e',
    defaultCardsPerPlayer: 7,
    hasOpenJokerCard: true,
    openJokerMode: 'hukam-neighbors',
    allowWrapSequences: true,
    supportsCardSwap: true,
    maxSwaps: 1,
    tagline:
      'The ultimate boss-level Teen Patti! 7 cards, ±1 Neighbor Wilds, Hukam Trump Suit, 360° K-A-2 Wrap, AND 1 Swap!',
    howToPlay: [
      'Every player is dealt 7 cards (35 combinations!) and gets 1 optional swap.',
      'The center Hukam card sets the Trump Suit AND turns its ±1 neighboring ranks into Wildcards!',
      '360° K-A-2 wrap-around sequences are also legal — only monster Trails and Hukam Pure Sequences survive!',
    ],
    winningRule:
      'Highest 3-card Hukam hand wins — Trail of Aces is the king of Royal Chaos!',
    funTip:
      'With 7 cards and 8 Neighbor Wilds, swap any dead non-trump card to fish for a third Ace or a Neighbor Wild!',
    example: {
      title: 'If Center Is 9♠ (8s & 10s Wild + ♠ Trump!)',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 10, suit: 'hearts', isWild: true, becomesLabel: 'A♥' },
        { rank: 8, suit: 'clubs', isWild: true, becomesLabel: 'A♦' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        '8♣ and 10♥ are ±1 neighbors of 9♠ — transforming into Aces to crush the 7-card table with A-A-A!',
    },
  }),
];
