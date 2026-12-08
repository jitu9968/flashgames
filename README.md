# Pattebaaz | पत्तेबाज़

Live at **https://patta.web.app**

An interactive **Teen Patti & Flash Card Game** studio featuring **134 distinct playable variations** across Beginner (20), Medium (54), and Complex (60) tiers — complete with a live casino table, visual card examples, wildcard solvers, interactive swaps, community boards, and instant showdown explanations.

## Highlights

- **134 Game Variations** organized by difficulty (`Beginners`, `Medium`, `Complex`) and style (`Classic`, `Wilds`, `Twists`, `Multi`, `Board`) with live search and a Random Game picker.
- **Full Table Flexibility:** Adjust **2–8 players** and **2–7 cards per player** on every variation (automatically switching to a 104-card double deck whenever needed).
- **Rich Rule Engine:**
  - **Classic & Ranking Twists:** Authentic Flash sequence order (`A-K-Q > A-2-3 > K-Q-J`), Muflis Lowball, High-Low Split Pot, Color War (`Color > Sequence`), Three Card Poker (`Pure Sequence > Trail`), Red & Black Half-Color Flush, 360° `K-A-2` Wrap, Skip-Step (`Chaukdi`), Ace-Low, and Hukam Trump Suits.
  - **Wildcard Modes:** AK47, 1942, Deuces/Aces/Kings/Jacks Wild, Open Joker, Rang (Suit Joker), Fixed Wild Suits, Neighbors (`±1`), Up/Down Ladders, Maang Patta (live dealer wild rank picker), Lowest/Highest/Middle/2nd-High/2nd-Low Wild, Kiss-Miss-Bliss, Double Kiss, Odd Color Out, Touch & Wild, and Personal Golden Joker.
  - **Special Scoring Modes:** `999`, `777`, `555 Bulls-Eye`, `000 Zero Hunt`, `21 Flash`, `27 Flash (Sattais)`, `Baccarat 9`, `High Points`, and `Golf Flash`.
  - **Interactive Mechanics:** Blind face-down dealing with per-seat peeking, 1–3 interactive card swaps, and shared community boards (Hold’em, Omaha 2+1, Reverse Omaha 1+2, and 5-card boards).

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173/ in your browser.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm test` | Run the Vitest suite (including all `134 × 2..8 players × 2..7 cards` deals) |
| `npm run lint` | Lint the codebase with Oxlint |
| `npm run build` | Type-check with TypeScript and build for production |
| `npm run preview` | Preview the production build locally |
