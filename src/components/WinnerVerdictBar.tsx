import { useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, Crown, Eye, Sparkles, Trophy } from 'lucide-react';
import {
  formatRank,
  formatSuitSymbol,
  getBoardDynamicHukamSuit,
  getBoardDynamicWildRanks,
  getPoisonRank,
} from '../engine';
import type { DealResult, WildSubstitution } from '../engine';
import { PlayingCard } from './PlayingCard';

interface WinnerVerdictBarProps {
  deal: DealResult;
  allRevealed: boolean;
  onRevealAll: () => void;
}

export function WinnerVerdictBar({
  deal,
  allRevealed,
  onRevealAll,
}: WinnerVerdictBarProps) {
  const [showCompare, setShowCompare] = useState(false);

  // Rank players cleanly: winners first, then by score descending
  const rankedPlayers = [...deal.players].sort((a, b) => {
    if (a.isWinner !== b.isWinner) return a.isWinner ? -1 : 1;
    return b.evaluation.score - a.evaluation.score;
  });

  const poisonRank = getPoisonRank(deal.openJokerCard, deal.variation);
  const dynamicWildRanks = getBoardDynamicWildRanks(deal.communityCards, deal.variation);
  const dynamicHukamSuit = getBoardDynamicHukamSuit(deal.communityCards, deal.variation);

  return (
    <section
      aria-label="Winner Verdict and Hand Comparison"
      className="rounded-2xl border border-amber-400/25 bg-gradient-to-r from-[#11271e]/95 via-[#0d2019]/95 to-[#15241b]/95 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.42)] overflow-hidden"
    >
      {/* Main Verdict Strip */}
      <div className="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {allRevealed ? (
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300/25 to-amber-500/10 border border-amber-300/45 flex items-center justify-center text-amber-300 shadow-[0_0_16px_rgba(245,208,122,0.2)]">
              <Trophy className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-300">
                  Showdown
                </span>
                {deal.variation.isLowball && (
                  <span className="rounded-full bg-emerald-400/15 border border-emerald-300/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Lowest Hand Wins
                  </span>
                )}
                {deal.variation.isHighLowSplit && (
                  <span className="rounded-full bg-amber-400/15 border border-amber-300/35 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                    High + Low Split Pot
                  </span>
                )}
                {(deal.variation.omahaConstraint ||
                  deal.variation.boardConstraint === 'exact-2-private-1-board') && (
                  <span className="rounded-full bg-purple-400/15 border border-purple-300/35 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                    Strict 2 Private + 1 Board
                  </span>
                )}
                {deal.variation.boardConstraint === 'exact-1-private-2-board' && (
                  <span className="rounded-full bg-purple-400/15 border border-purple-300/35 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                    Strict 1 Private + 2 Board
                  </span>
                )}
                {deal.variation.boardConstraint === 'at-least-1-private' && (
                  <span className="rounded-full bg-sky-400/15 border border-sky-300/35 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                    Must Use ≥1 Private Card
                  </span>
                )}
                {deal.variation.boardConstraint === 'at-least-1-each' && (
                  <span className="rounded-full bg-fuchsia-400/15 border border-fuchsia-300/40 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-200">
                    Must Use ≥1 Private + ≥1 Board
                  </span>
                )}
                {poisonRank !== null && (
                  <span className="rounded-full bg-rose-500/20 border border-rose-400/45 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                    Zeher Poison: {formatRank(poisonRank)}s Dead
                  </span>
                )}
                {dynamicWildRanks.length > 0 && (
                  <span className="rounded-full bg-fuchsia-500/20 border border-fuchsia-400/45 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-100">
                    Board Wild: {dynamicWildRanks.map((r) => `${formatRank(r)}s`).join(' & ')}
                  </span>
                )}
                {dynamicHukamSuit && (
                  <span className="rounded-full bg-rose-400/15 border border-rose-300/35 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                    Board Trump: {formatSuitSymbol(dynamicHukamSuit)}
                  </span>
                )}
                {(deal.variation.openJokerMode === 'hukam' ||
                  deal.variation.openJokerMode === 'hukam-only' ||
                  deal.variation.openJokerMode === 'hukam-neighbors') &&
                  deal.openJokerCard && (
                    <span className="rounded-full bg-rose-400/15 border border-rose-300/35 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                      Hukam Trump: {formatSuitSymbol(deal.openJokerCard.suit)}
                    </span>
                  )}
                {deal.variation.fixedTrumpSuit && (
                  <span className="rounded-full bg-rose-400/15 border border-rose-300/35 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                    Permanent Trump: {formatSuitSymbol(deal.variation.fixedTrumpSuit)}
                  </span>
                )}
                {deal.variation.pureSeqBeatsTrail && (
                  <span className="rounded-full bg-amber-400/15 border border-amber-300/35 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                    Pure Seq &gt; Trail
                  </span>
                )}
                {deal.variation.sameColorCountsAsFlush && (
                  <span className="rounded-full bg-pink-400/15 border border-pink-300/35 px-2 py-0.5 text-[10px] font-semibold text-pink-200">
                    Red/Black = Color
                  </span>
                )}
                {deal.variation.openJokerMode === 'suit' && deal.openJokerCard && (
                  <span className="rounded-full bg-yellow-400/15 border border-yellow-300/35 px-2 py-0.5 text-[10px] font-semibold text-yellow-200">
                    Wild Suit: {formatSuitSymbol(deal.openJokerCard.suit)}
                  </span>
                )}
                {deal.variation.wildSuits && deal.variation.wildSuits.length > 0 && (
                  <span className="rounded-full bg-yellow-400/15 border border-yellow-300/35 px-2 py-0.5 text-[10px] font-semibold text-yellow-200">
                    Wild Suit: {deal.variation.wildSuits.map((s) => formatSuitSymbol(s)).join(' ')}
                  </span>
                )}
                {deal.variation.allowSkipSequences && (
                  <span className="rounded-full bg-amber-400/15 border border-amber-300/35 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                    Skip-Step Runs Active
                  </span>
                )}
                {deal.variation.allowWrapSequences && (
                  <span className="rounded-full bg-violet-400/15 border border-violet-300/35 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                    K-A-2 Wrap Legal
                  </span>
                )}
                {deal.variation.aceLowOnly && (
                  <span className="rounded-full bg-orange-400/15 border border-orange-300/35 px-2 py-0.5 text-[10px] font-semibold text-orange-200">
                    Ace = 1 (Kings #1)
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-[15px] font-medium text-amber-50/95 leading-snug mt-0.5">
                {deal.winnerExplanation}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="shrink-0 w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/35 flex items-center justify-center text-amber-300">
              <Eye className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-300">
                Cards Face Down
              </div>
              <p className="text-xs sm:text-sm text-emerald-100/85 mt-0.5">
                Tap any seat to peek, or reveal all for showdown.
              </p>
            </div>
          </div>
        )}

        {/* Right Action Button */}
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          {!allRevealed ? (
            <button
              type="button"
              onClick={onRevealAll}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#fae09b] to-[#d49e3d] hover:from-[#fff0bf] hover:to-[#e5b85c] active:scale-[0.98] px-3.5 py-2 text-xs font-extrabold text-[#1c1002] shadow-md transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Reveal All</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              aria-expanded={showCompare}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 bg-black/30 hover:bg-amber-400/15 hover:border-amber-300/50 active:scale-[0.98] px-3.5 py-2 text-xs font-semibold text-amber-200 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-300" />
              <span>All Hands</span>
              {showCompare ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Expandable Ranked All-Hands Breakdown */}
      {allRevealed && showCompare && (
        <div className="border-t border-amber-400/15 bg-black/25 px-4 py-3.5 sm:px-5">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-200/80">
              Table Standings ({deal.players.length} Players)
            </h3>
            {deal.communityCards.length > 0 && (
              <span className="text-[11px] text-amber-200/75">
                Gold border = best 3 cards
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {rankedPlayers.map((player, index) => {
              const bestSet = new Set(player.evaluation.bestCardIds);
              const poisonSet = new Set(player.evaluation.poisonedCardIds ?? []);
              const totalPool = player.cards.length + deal.communityCards.length;
              const highlightBest =
                totalPool > 3 &&
                player.evaluation.bestCardIds.length > 0 &&
                player.evaluation.bestCardIds.length < totalPool;
              const wildMap = new Map<string, WildSubstitution>();
              for (const ws of player.evaluation.wildSubstitutions) {
                wildMap.set(ws.originalCardId, ws);
              }

              return (
                <div
                  key={player.id}
                  className={`flex flex-col gap-2 rounded-xl border p-3 transition-colors ${
                    player.isWinner
                      ? 'bg-gradient-to-r from-amber-500/12 to-emerald-950/60 border-amber-300/45'
                      : 'bg-emerald-950/40 border-emerald-400/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${
                          player.isWinner
                            ? 'bg-amber-300 text-[#1c1002]'
                            : 'bg-white/10 text-emerald-100/70'
                        }`}
                      >
                        #{index + 1}
                      </span>
                      <span className="text-base leading-none">{player.avatar}</span>
                      <span className="text-sm font-bold text-slate-100 truncate">
                        {player.name}
                      </span>
                      {player.isHuman && player.name.trim().toLowerCase() !== 'you' && (
                        <span className="rounded bg-amber-400/20 border border-amber-300/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                          You
                        </span>
                      )}
                    </div>

                    {player.isWinner && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/20 border border-amber-300/50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-200 shrink-0">
                        <Crown className="w-3 h-3" />
                        {player.winBadge ?? (deal.winnerIds.length > 1 ? 'TIE' : 'WINNER')}
                      </span>
                    )}
                  </div>

                  {/* Mini Cards + Plain English */}
                  <div className="flex items-center gap-3.5 flex-wrap">
                    <div
                      className={`flex items-center ${
                        player.evaluation.wildSubstitutions.length > 0
                          ? 'pt-4 gap-3 flex-wrap'
                          : 'pt-2'
                      }`}
                    >
                      {player.cards.map((card, cIdx) => {
                        const wildSub = wildMap.get(card.id);
                        return (
                          <div
                            key={card.id}
                            className={
                              player.evaluation.wildSubstitutions.length > 0
                                ? wildSub
                                  ? 'relative z-20'
                                  : 'relative z-10'
                                : cIdx === 0
                                  ? ''
                                  : '-ml-2.5'
                            }
                          >
                            <PlayingCard
                              card={card}
                              faceUp
                              size="xs"
                              wildSubstitution={wildSub}
                              isPoisoned={poisonSet.has(card.id)}
                              highlightState={
                                highlightBest
                                  ? bestSet.has(card.id)
                                    ? 'best'
                                    : 'dimmed'
                                  : 'normal'
                              }
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex-1 min-w-[150px]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-extrabold text-amber-200 uppercase tracking-wide">
                          {player.evaluation.shortLabel || player.evaluation.categoryLabel}
                        </span>
                        {player.evaluation.chosenBoardLineLabel && (
                          <span className="rounded bg-fuchsia-500/22 border border-fuchsia-400/40 px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-fuchsia-200">
                            {player.evaluation.chosenBoardLineLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-emerald-100/80 leading-relaxed mt-0.5">
                        {player.evaluation.plainEnglish}
                      </p>

                      {player.evaluation.wildSubstitutions.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {player.evaluation.wildSubstitutions.map((ws) => (
                            <span
                              key={ws.originalCardId}
                              className="inline-flex items-center gap-1 rounded-md bg-amber-400/15 border border-amber-300/35 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200"
                            >
                              <Sparkles className="w-2.5 h-2.5" />
                              Wild →{' '}
                              {ws.displayLabel ??
                                `${formatRank(ws.becomesRank)}${formatSuitSymbol(ws.becomesSuit)}`}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
