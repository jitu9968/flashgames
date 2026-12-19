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

export const SUPER_COMPLEX_VARIATIONS: VariationDefinition[] = [
  v({
    id: 'crucifix-cross',
    name: 'Crucifix Cross (+)',
    subtitle: '5 Open Cross · Pick Horizontal OR Vertical',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '➕',
    accentColor: '#c026d3',
    defaultCardsPerPlayer: 3,
    communityCardCount: 5,
    boardLayout: 'cross',
    boardConstraint: 'at-least-1-each',
    tagline:
      'High-stakes parlor classic! Dealer lays 5 open cards in a + Cross — commit to EITHER the Horizontal row OR Vertical column and mix with your hand!',
    howToPlay: [
      'Dealer places 5 open cards in a + Cross sharing one Center Pivot card (Horizontal = Left–Center–Right, Vertical = Top–Center–Bottom).',
      'Commit strictly to ONE axis (Horizontal OR Vertical) — you CANNOT mix a top/bottom card with a left/right card!',
      'Must use ≥1 Private card AND ≥1 Board card from your chosen axis (either 2 Private + 1 Board or 1 Private + 2 Board).',
    ],
    winningRule:
      'Highest legal 3-card Flash hand built from your private cards + ONE single Cross axis wins.',
    funTip:
      'The Center Pivot belongs to BOTH axes — check which arm turns your private cards into a Pure Sequence or Trail!',
    example: {
      title: 'Lock Onto the Vertical Axis Only',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 13, suit: 'spades' },
        { rank: 12, suit: 'spades' },
      ],
      resultLabel: 'Pure Seq · A-K-Q ♠',
      explanation:
        'Pair your private A♠ with K♠ (Top) and Q♠ (Center Pivot) on the Vertical axis — ignoring Left and Right completely!',
    },
  }),
  v({
    id: 'crucifix-pivot-wild',
    name: 'Pivot Wild Cross (+)',
    subtitle: '5 Open Cross · Center Card = Wild + 2+1',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '✨',
    accentColor: '#a855f7',
    defaultCardsPerPlayer: 3,
    communityCardCount: 5,
    boardLayout: 'cross',
    boardConstraint: 'exact-2-private-1-board',
    boardWildMode: 'center-pivot-rank',
    tagline:
      'Seasoned Cross with a nuclear center! The dead-center Pivot card turns ALL matching ranks Wild across the table — strict 2 Private + 1 Board on one axis!',
    howToPlay: [
      'Dealer deals 5 open cards in a + Cross; the Center Pivot card turns EVERY card of its rank (hands & board) into a Wildcard!',
      'Strict Omaha Axis Rule: combine EXACTLY 2 Private cards with EXACTLY 1 open card from ONE chosen axis.',
      'Even borrowing the Center Pivot itself counts as your 1 wild board card — turning any pocket pair into an instant Trail!',
    ],
    winningRule:
      'Highest legal 2-private + 1-board Flash hand (with Center-Pivot rank acting Wild) takes the pot.',
    funTip:
      'Holding a natural pocket pair? Borrow the wild Center Pivot card directly for an automatic Trail — or hold a matching rank in hand for a 2-wild monster!',
    example: {
      title: 'Borrow the Wild Center Pivot!',
      cards: [
        { rank: 13, suit: 'hearts' },
        { rank: 13, suit: 'clubs' },
        { rank: 7, suit: 'spades', isWild: true, becomesLabel: 'K♦' },
      ],
      resultLabel: 'Trail · K-K-K',
      explanation:
        'Your 2 private Kings combine with the Center Pivot 7♠ (automatically wild!) to forge a Trail of Kings!',
    },
  }),
  v({
    id: 'crossroads-x-hukam',
    name: 'Crossroads Hukam (X)',
    subtitle: '5 Open X · Center = Wild + Trump + 1+2',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '✖️',
    accentColor: '#e11d48',
    defaultCardsPerPlayer: 3,
    communityCardCount: 5,
    boardLayout: 'x-cross',
    boardConstraint: 'exact-1-private-2-board',
    boardWildMode: 'center-pivot-hukam',
    tagline:
      'Brutal 4-layer veteran puzzle! Dealer lays an X-Cross — Center Hub sets BOTH Wild Rank AND Hukam Trump Suit, and you must play 1 Private + 2 on ONE diagonal!',
    howToPlay: [
      'Dealer places 5 open cards in an X formation with two crossing diagonals (↘ and ↙) meeting at the Center Hub.',
      'The Center Hub card turns all matching ranks WILD AND crowns its suit as the supreme Hukam Trump Suit!',
      'Strict 1+2 Diagonal Rule: bring EXACTLY 1 Private card + 2 cards from ONE diagonal (never mix diagonals!).',
    ],
    winningRule:
      'Trail > Hukam Pure Seq > Pure Seq > Hukam Color > Sequence > Color > Pair > High Card (strict 1 Private + 2 Diagonal).',
    funTip:
      'Because the Center Hub is WILD and shared by both diagonals, pairing ANY suited card on a wing with your private trump-suit card builds lethal Hukam Pure Sequences!',
    example: {
      title: 'Hub Wild + Wing Card + Private Trump!',
      cards: [
        { rank: 14, suit: 'hearts' },
        { rank: 13, suit: 'hearts' },
        { rank: 5, suit: 'hearts', isWild: true, becomesLabel: 'Q♥' },
      ],
      resultLabel: 'Hukam Pure · A-K-Q ♥',
      explanation:
        'Center Hub 5♥ is Wild AND sets ♥ as Hukam Trump — combining with K♥ on the ↘ diagonal and private A♥ for the ultimate Hukam Pure Seq!',
    },
  }),
  v({
    id: 'twin-tracks-omaha',
    name: 'Twin Tracks Omaha',
    subtitle: '2 Parallel 3-Card Boards · Strict 2+1',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🛤️',
    accentColor: '#7c3aed',
    defaultCardsPerPlayer: 4,
    communityCardCount: 6,
    boardLayout: 'dual-row',
    boardConstraint: 'exact-2-private-1-board',
    tagline:
      'Double-board casino tension! Dealer lays TWO parallel 3-card open tracks (Track A & Track B) — lock into ONE track with 2 of your 4 private cards!',
    howToPlay: [
      'Every player gets 4 private cards while the dealer opens TWO separate 3-card boards: Track A (top) and Track B (bottom).',
      'You must commit to EITHER Track A OR Track B — never mixing open cards across tracks.',
      'Strict Omaha 2+1 Rule: combine EXACTLY 2 Private cards with EXACTLY 1 card from your chosen track!',
    ],
    winningRule:
      'Highest legal 2-private + 1-track Flash hand wins (the table highlights whether Track A or Track B won!).',
    funTip:
      'With 4 private cards and 6 open targets across two tracks, a simple Pair almost never survives — hunt suited connectors and set-mining pocket pairs!',
    example: {
      title: 'Pick Track B to Complete the Set',
      cards: [
        { rank: 12, suit: 'spades' },
        { rank: 12, suit: 'hearts' },
        { rank: 12, suit: 'diamonds' },
      ],
      resultLabel: 'Trail · Q-Q-Q',
      explanation:
        'Ignore Track A and pair your pocket Queens (Q♠-Q♥) with Q♦ on Track B for a crushing Trail of Queens!',
    },
  }),
  v({
    id: 'twin-tracks-hilo',
    name: 'Twin Tracks Hi-Lo',
    subtitle: '2 Open Tracks · High & Low Split Pot!',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '⚖️',
    accentColor: '#0d9488',
    defaultCardsPerPlayer: 3,
    communityCardCount: 6,
    boardLayout: 'dual-row',
    boardConstraint: 'at-least-1-each',
    isHighLowSplit: true,
    tagline:
      'Two parallel open tracks, two winners! Commit to Track A or Track B (≥1 Private + ≥1 Track) — BOTH the highest hand AND lowest hand split the pot!',
    howToPlay: [
      'Dealer opens two separate 3-card boards (Track A & Track B); players hold 3 private cards.',
      'Build your hand on ONE track only using ≥1 Private card AND ≥1 Track card (no bare boards, no bare hands).',
      'Split Pot Showdown: the strongest Flash hand takes HIGH and the weakest Flash hand takes LOW!',
    ],
    winningRule:
      'HIGH WINNER takes half with the strongest hand; LOW WINNER takes half with the weakest hand across Track A or Track B.',
    funTip:
      'Read both tracks immediately: if Track A is loaded with paint cards (A-K-Q) and Track B is ragged low cards (2-5-8), players will battle on opposite tracks!',
    example: {
      title: 'Track B Sets Up the 5-3-2 Low Scoop',
      cards: [
        { rank: 5, suit: 'clubs' },
        { rank: 3, suit: 'hearts' },
        { rank: 2, suit: 'spades' },
      ],
      resultLabel: 'LOW · 5-3-2',
      explanation:
        'Commit to Track B (3♥-2♠) with your private 5♣ to lock down the unbeatable LOW half of the split pot!',
    },
  }),
  v({
    id: 'pyramid-climb',
    name: 'Pyramid Path (1-2-3)',
    subtitle: '6 Open Pyramid · Climb 1 Connected Path',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🔺',
    accentColor: '#d97706',
    defaultCardsPerPlayer: 3,
    communityCardCount: 6,
    boardLayout: 'pyramid',
    boardConstraint: 'exact-1-private-2-board',
    tagline:
      'Legendary card-club Pyramid! Dealer deals 6 open cards in a 1-2-3 triangle — trace ONE connected downward path and combine 1 Private + 2 Path cards!',
    howToPlay: [
      'Dealer builds a 3-tier open Pyramid: 1 Peak card, 2 Mid cards, and 3 Base cards (4 legal connected 3-card paths down the mountain).',
      'Choose ONE connected path (Peak → Left/Right Mid → adjacent Base card) — jumping across disconnected cards is illegal!',
      'Strict 1+2 Rule: pair EXACTLY 1 Private card with EXACTLY 2 open cards from your chosen Pyramid path!',
    ],
    winningRule:
      'Highest legal 1-private + 2-path Flash hand wins — the winning Pyramid route is revealed at showdown.',
    funTip:
      'The Peak card sits on all 4 paths and the Middle-Base card sits on 2 paths — always scout combos anchored to the Peak first!',
    example: {
      title: 'Peak + Mid + Private = Royal Pure Run',
      cards: [
        { rank: 14, suit: 'diamonds' },
        { rank: 13, suit: 'diamonds' },
        { rank: 12, suit: 'diamonds' },
      ],
      resultLabel: 'Pure Seq · A-K-Q ♦',
      explanation:
        'Combine your private Q♦ with Peak A♦ and Left-Mid K♦ along the Left Edge path for A-K-Q Pure Sequence!',
    },
  }),
  v({
    id: 'pyramid-summit-hukam',
    name: 'Summit Wild Pyramid',
    subtitle: '6 Pyramid · Peak = Wild + Trump + Swap',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🏔️',
    accentColor: '#f59e0b',
    defaultCardsPerPlayer: 3,
    communityCardCount: 6,
    boardLayout: 'pyramid',
    boardConstraint: 'exact-2-private-1-board',
    boardWildMode: 'peak-card-wild',
    supportsCardSwap: true,
    maxSwaps: 1,
    tagline:
      'Apex mountain strategy! The Pyramid Peak sets BOTH Wild Rank & Hukam Trump Suit — play 2 Private + 1 Pyramid card AND get 1 surgical swap!',
    howToPlay: [
      'Dealer opens a 1-2-3 Pyramid; the Peak card crowns its rank as WILD everywhere AND its suit as the Hukam Trump Suit!',
      'Strict 2+1 Rule: combine EXACTLY 2 Private cards with 1 open card along any connected Pyramid path.',
      'Click any 1 private card to swap it — fish for a matching Peak rank, a pocket pair, or a Hukam trump flush!',
    ],
    winningRule:
      'Highest 2-private + 1-pyramid Hukam hand after your optional swap wins the pot.',
    funTip:
      'Since the Peak sits on every path and is automatically Wild, ANY pocket pair in your hand becomes an instant Trail — use your swap to pair your highest private card!',
    example: {
      title: 'Swap Into a Pair + Wild Summit Peak!',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 14, suit: 'clubs' },
        { rank: 8, suit: 'hearts', isWild: true, becomesLabel: 'A♥' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        'Swapping into a second Ace lets you pair both Aces with the wild Summit Peak 8♥ for an unbeatable Trail of Aces!',
    },
  }),
  v({
    id: 'matrix-3x3-lines',
    name: '3×3 Matrix Flash',
    subtitle: '9 Open Grid · Pick 1 Row, Col, or Diag',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🧮',
    accentColor: '#2563eb',
    defaultCardsPerPlayer: 2,
    communityCardCount: 9,
    boardLayout: 'grid-3x3',
    boardConstraint: 'exact-1-private-2-board',
    tagline:
      'Veteran Tic-Tac-Toe Flash! Dealer opens a massive 3×3 Matrix of 9 cards — lock onto ONE straight line (Row, Col, or Diag) with 1 Private + 2 Line cards!',
    howToPlay: [
      'Dealer lays 9 open cards in a 3×3 Matrix creating 8 legal 3-card lines (3 Rows, 3 Columns, and 2 Diagonals).',
      'Pick ONE straight line and combine EXACTLY 1 of your 2 Private cards with EXACTLY 2 cards from that single line.',
      'Even with 9 open cards on the felt, you can NEVER grab cards from two different lines!',
    ],
    winningRule:
      'Highest legal 1-private + 2-line Flash hand wins (the winning Row, Col, or Diag is announced at showdown!).',
    funTip:
      'The center square intersects 4 lines (Row 2, Col 2, and both Diagonals) — scan pairs and suited connectors passing through the center first!',
    example: {
      title: 'Snipe a Hidden Diagonal Pure Sequence',
      cards: [
        { rank: 11, suit: 'clubs' },
        { rank: 10, suit: 'clubs' },
        { rank: 9, suit: 'clubs' },
      ],
      resultLabel: 'Pure Seq · J-10-9 ♣',
      explanation:
        'Your private J♣ links with 10♣ and 9♣ sitting on Diag ↘ to forge a hidden J-10-9 Pure Sequence!',
    },
  }),
  v({
    id: 'matrix-pivot-chaos',
    name: '3×3 Center-Wild Matrix',
    subtitle: '9 Grid · Center = Wild + K-A-2 Wrap + 2+1',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🌀',
    accentColor: '#9333ea',
    defaultCardsPerPlayer: 3,
    communityCardCount: 9,
    boardLayout: 'grid-3x3',
    boardConstraint: 'exact-2-private-1-board',
    boardWildMode: 'center-pivot-rank',
    allowWrapSequences: true,
    tagline:
      '3×3 Matrix turned up to 11! The Center Square turns its rank Wild across all 9 cards & hands, 360° K-A-2 wrap runs are legal, and strict 2+1 applies!',
    howToPlay: [
      'Dealer opens a 3×3 Matrix (9 cards); the Center Square turns ALL matching ranks on the felt and in hands WILD!',
      'Strict 2+1 Line Rule: use EXACTLY 2 Private cards + 1 open card from any of the 8 straight Matrix lines.',
      '360° Wheel Sequences (K-A-2) are also legal — expect blazing Trails and Pure Sequences!',
    ],
    winningRule:
      'Highest 2-private + 1-matrix-card Flash hand (with Center-Square wilds and K-A-2 wraps) wins.',
    funTip:
      'Watch double-wild combos: if you hold a card matching the Center Square rank, pairing it with the Center Square itself gives you TWO wildcards on 1 line!',
    example: {
      title: 'Center Square Wild Powers K-A-2 Pure Run',
      cards: [
        { rank: 13, suit: 'spades' },
        { rank: 2, suit: 'spades' },
        { rank: 6, suit: 'hearts', isWild: true, becomesLabel: 'A♠' },
      ],
      resultLabel: 'Pure Seq · K-A-2 ♠',
      explanation:
        'Center Square 6♥ turns wild and morphs into A♠ to join your private K♠ and 2♠ for a 360° K-A-2 Pure Sequence!',
    },
  }),
  v({
    id: 'poison-board-omaha',
    name: 'Zeher (Poison) Board',
    subtitle: '4 Open Board + 1 Banished Poison Card!',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '☠️',
    accentColor: '#dc2626',
    defaultCardsPerPlayer: 3,
    communityCardCount: 4,
    hasOpenJokerCard: true,
    openJokerMode: 'poison-rank',
    boardConstraint: 'at-least-1-each',
    tagline:
      'Deadly seasoned Indian twist! Dealer flips 1 Zeher (Poison) card alongside a 4-card open board — EVERY card of that rank is DEAD and banned from play!',
    howToPlay: [
      'Dealer opens 4 Community Cards PLUS 1 marked Zeher (Poison) card in the spotlight.',
      'Every card matching the Poison rank — whether in your private hand OR on the open board — is DEAD and cannot be played!',
      'Navigate around poisoned cards to form your best 3-card hand using ≥1 Private card AND ≥1 Board card.',
    ],
    winningRule:
      'Highest clean 3-card Flash hand (avoiding all Poison-rank cards, ≥1 Private + ≥1 Board) wins!',
    funTip:
      'A pocket pair of Aces looks unbeatable until an Ace flips as the Poison card — suddenly both Aces are dead weight and your 3rd card must rescue you!',
    example: {
      title: 'Dodge the Poisoned King on the Felt',
      cards: [
        { rank: 10, suit: 'hearts' },
        { rank: 9, suit: 'hearts' },
        { rank: 8, suit: 'hearts' },
      ],
      resultLabel: 'Pure Seq · 10-9-8 ♥',
      explanation:
        'Even if Kings are Poisoned/Dead, sidestepping them to pair your private 10♥ with board 9♥-8♥ wins cleanly!',
    },
  }),
  v({
    id: 'felt-kiss-board',
    name: 'Felt Kiss Cross (+)',
    subtitle: '5 Cross · Board Pair = Wild + Swap!',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '💋',
    accentColor: '#ec4899',
    defaultCardsPerPlayer: 3,
    communityCardCount: 5,
    boardLayout: 'cross',
    boardConstraint: 'at-least-1-each',
    boardWildMode: 'board-pair-wild',
    supportsCardSwap: true,
    maxSwaps: 1,
    tagline:
      'Dynamic board-reading mastery! If the dealer’s 5-card + Cross contains ANY pair, that rank explodes into a Table Wild — otherwise pure natural skill + 1 swap!',
    howToPlay: [
      'Dealer places 5 open cards in a + Cross; pick ONE axis (Horizontal OR Vertical) with ≥1 Private + ≥1 Board card.',
      'Felt Kiss Rule: if ANY rank appears twice on the open Cross, that paired rank becomes WILD for everyone! No pair on board = ZERO wilds!',
      'Use your 1 interactive swap wisely — either hunt the active Felt Kiss wild rank or sharpen your natural combo!',
    ],
    winningRule:
      'Highest legal Cross-axis Flash hand wins (with paired board ranks acting Wild whenever a Felt Kiss occurs).',
    funTip:
      'Always scan the 5 open cards BEFORE swapping! When the board pairs, swapping a dead card to fish for a third copy of the Felt Kiss wild rank is electric!',
    example: {
      title: 'Paired 9s on the Cross Turn Every 9 Wild!',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 9, suit: 'hearts', isWild: true, becomesLabel: 'A♥' },
        { rank: 9, suit: 'clubs', isWild: true, becomesLabel: 'A♦' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        'Two 9s on the open Cross trigger Felt Kiss — turning both 9s Wild to pair with your Ace for a Trail of Aces!',
    },
  }),
  v({
    id: 'maang-patta-cross',
    name: 'Maang Patta Cross (+)',
    subtitle: '5 Cross + Live Dealer-Called Wild Rank!',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🪄',
    accentColor: '#8b5cf6',
    defaultCardsPerPlayer: 3,
    communityCardCount: 5,
    boardLayout: 'cross',
    boardConstraint: 'exact-2-private-1-board',
    hasDealerWildRank: true,
    tagline:
      'The ultimate Dealer’s Choice arena! Dealer lays a 5-card + Cross AND calls a live Wild Rank — switch the called rank to watch every axis recalculate live!',
    howToPlay: [
      'Dealer opens a 5-card + Cross and uses the live Wild Rank Picker in the center to declare any rank (2 through A) WILD!',
      'Every matching card in hands AND on the Cross turns Wild instantly.',
      'Strict 2+1 Axis Rule: combine EXACTLY 2 Private cards with 1 open card from either Horizontal or Vertical.',
    ],
    winningRule:
      'Highest legal 2-private + 1-axis Flash hand under the live dealer-called Wild Rank wins.',
    funTip:
      'Try clicking different ranks on the center Wild Rank bar — calling a rank that sits on the Center Pivot supercharges both axes at once!',
    example: {
      title: 'Dealer Calls 4s Wild Across the Cross',
      cards: [
        { rank: 14, suit: 'diamonds' },
        { rank: 12, suit: 'diamonds' },
        { rank: 4, suit: 'spades', isWild: true, becomesLabel: 'K♦' },
      ],
      resultLabel: 'Pure Seq · A-K-Q ♦',
      explanation:
        'With 4s called Wild, borrowing 4♠ from the Cross completes A-K-Q of Diamonds with your private A♦-Q♦!',
    },
  }),
  v({
    id: 'blind-shark-board',
    name: 'Dark Shark Tracks',
    subtitle: 'Blind Hands + 2 Tracks · Lowest Board Wild!',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🦈',
    accentColor: '#0284c7',
    defaultCardsPerPlayer: 3,
    communityCardCount: 6,
    boardLayout: 'dual-row',
    boardConstraint: 'exact-1-private-2-board',
    boardWildMode: 'lowest-board-rank',
    pureSeqBeatsTrail: true,
    startsBlind: true,
    tagline:
      'Read the felt in the dark! All hands start BLIND while two 3-card tracks sit open — the LOWEST open board rank is Wild AND Pure Sequence beats Trail!',
    howToPlay: [
      'Everyone’s 3 private cards start face-down while Track A & Track B sit wide open for table reading.',
      'The LOWEST rank showing across all 6 open cards automatically turns WILD everywhere — AND Pure Sequence outranks Trail!',
      'Strict 1+2 Track Rule: peek when ready, then match 1 Private card with 2 cards from either Track A or Track B.',
    ],
    winningRule:
      'Pure Sequence > Trail > Sequence > Color > Pair > High Card (strict 1 Private + 2 from one Track, lowest board rank Wild).',
    funTip:
      'Before peeking at your cards, spot the lowest board card! If a track already has that wild + a suited Ace/King, any single matching suit card in your hand makes a Trail-crushing Pure Sequence!',
    example: {
      title: 'Lowest Board Card Morphs Into #1 Pure Seq',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 13, suit: 'spades' },
        { rank: 2, suit: 'clubs', isWild: true, becomesLabel: 'Q♠' },
      ],
      resultLabel: 'Pure Seq · A-K-Q ♠',
      explanation:
        '2♣ is the lowest rank on the board so it turns Wild — completing A-K-Q ♠ Pure Sequence, which beats even A-A-A Trail here!',
    },
  }),
  v({
    id: 'lowball-cross-poison',
    name: 'Muflis Poison X',
    subtitle: '5 Open X · Lowball + Poison Dead Rank!',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🧪',
    accentColor: '#10b981',
    defaultCardsPerPlayer: 3,
    communityCardCount: 5,
    boardLayout: 'x-cross',
    boardConstraint: 'exact-1-private-2-board',
    isLowball: true,
    hasOpenJokerCard: true,
    openJokerMode: 'poison-rank',
    tagline:
      'Reverse-logic torture test! Sculpt the LOWEST Muflis hand using 1 Private + 2 cards on ONE X-diagonal — while dodging the dealer’s Poisoned Rank!',
    howToPlay: [
      'Dealer opens a 5-card X-Cross PLUS 1 Zeher (Poison) card — every card of that rank is DEAD and banned!',
      'Strict 1+2 Diagonal Rule: combine EXACTLY 1 Private card + 2 non-poisoned cards from ONE diagonal (↘ or ↙).',
      'Muflis Lowball scoring: lowest mismatched High Card wins (5-3-2 is #1; accidentally making a Pair, Color, or Run hurts you!).',
    ],
    winningRule:
      'Lowest clean 1-private + 2-diagonal Flash hand (dodging all Poison cards) takes the pot!',
    funTip:
      'If a 2 or 3 gets Poisoned, the nut Lowball shifts immediately (e.g. 6-4-2 or 6-5-3) — recalculate the lowest clean diagonal on the fly!',
    example: {
      title: 'Clean Off-Suit Low Diagonal Dodges Poison',
      cards: [
        { rank: 6, suit: 'diamonds' },
        { rank: 4, suit: 'clubs' },
        { rank: 2, suit: 'hearts' },
      ],
      resultLabel: 'High Card · 6-4-2',
      explanation:
        'With 3s Poisoned, combining private 6♦ with clean diagonal cards 4♣ and 2♥ locks in an elite Lowball hand!',
    },
  }),
  v({
    id: 'high-low-pyramid-wild',
    name: 'Pyramid Hi-Lo Wild',
    subtitle: '6 Pyramid · Lowest Board Wild + Hi-Lo Split',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '🏛️',
    accentColor: '#14b8a6',
    defaultCardsPerPlayer: 3,
    communityCardCount: 6,
    boardLayout: 'pyramid',
    boardConstraint: 'at-least-1-each',
    boardWildMode: 'lowest-board-rank',
    isHighLowSplit: true,
    tagline:
      'Two-way Pyramid warfare! The lowest rank on the 6-card Pyramid turns Wild — climb ONE connected path (≥1 Private + ≥1 Board) to win HIGH or sneak LOW!',
    howToPlay: [
      'Dealer opens a 1-2-3 Pyramid; whichever rank is LOWEST among the 6 open cards becomes Wild everywhere!',
      'Choose ONE connected Pyramid path (Peak → Mid → Base) using ≥1 Private card AND ≥1 Pyramid card.',
      'Split Pot Showdown: the strongest Flash hand takes HIGH and the weakest Flash hand takes LOW!',
    ],
    winningRule:
      'HIGH WINNER takes half with the strongest Pyramid hand; LOW WINNER takes half with the weakest hand!',
    funTip:
      'Warning for Low hunters: every player’s wildcards optimize for HIGH automatically — to win LOW, pick a private hand that avoids the Pyramid’s lowest wild rank!',
    example: {
      title: 'Two Paths, Two Completely Different Goals',
      cards: [
        { rank: 14, suit: 'hearts' },
        { rank: 14, suit: 'spades' },
        { rank: 3, suit: 'diamonds', isWild: true, becomesLabel: 'A♦' },
      ],
      resultLabel: 'HIGH · A-A-A',
      explanation:
        '3♦ is the Pyramid’s lowest rank (Wild!), letting your Aces lock in HIGH while an un-wilded off-suit player steals LOW!',
    },
  }),
  v({
    id: 'grandmaster-gauntlet',
    name: 'Grandmaster’s Gauntlet',
    subtitle: '4c + 3×3 Grid · Hub Wild/Trump + Wrap/Skip + 2 Swaps',
    category: 'community',
    difficulty: 'Super Complex',
    icon: '👑',
    accentColor: '#f43f5e',
    defaultCardsPerPlayer: 4,
    communityCardCount: 9,
    boardLayout: 'grid-3x3',
    boardConstraint: 'exact-2-private-1-board',
    boardWildMode: 'center-pivot-hukam',
    allowWrapSequences: true,
    allowSkipSequences: true,
    supportsCardSwap: true,
    maxSwaps: 2,
    tagline:
      'The final boss for seasoned legends! 4 Private + 3×3 Matrix (2+1 per line), Center Hub = Wild & Hukam Trump, K-A-2 Wrap + Skip-Step Runs, AND 2 Swaps!',
    howToPlay: [
      '4 private cards meet a 9-card 3×3 Matrix (8 lines); strict 2 Private + 1 Board card from any ONE line.',
      'Center Square sets BOTH the table Wild Rank AND Hukam Trump Suit; BOTH 360° K-A-2 Wraps and Skip-Step Runs (e.g. 9-7-5) are legal!',
      'You get UP TO 2 TACTICAL SWAPS — click any private card to discard and draw fresh before showdown!',
    ],
    winningRule:
      'Highest legal 2-private + 1-line Hukam hand wins — expect Trail of Aces vs. Hukam Pure Sequences!',
    funTip:
      'Because the Center Square is Wild + Hukam Trump, use your 2 swaps to assemble a high pocket pair (for Trail with Center Hub) or two matching Hukam-suit cards!',
    example: {
      title: 'Center Hub Hukam Wild + 2 Private Aces!',
      cards: [
        { rank: 14, suit: 'spades' },
        { rank: 14, suit: 'hearts' },
        { rank: 7, suit: 'spades', isWild: true, becomesLabel: 'A♦' },
      ],
      resultLabel: 'Trail · A-A-A',
      explanation:
        'Swap into two private Aces and tap the Wild Center Square 7♠ along Row 2, Col 2, or a Diagonal for an unbeatable Trail of Aces!',
    },
  }),
];
