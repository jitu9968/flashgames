import type { CSSProperties } from 'react';
import { Crown, RefreshCw, Skull, Sparkles } from 'lucide-react';
import { formatRank, formatSuitSymbol } from '../engine';
import type { Card, ExampleCardSpec, Rank, Suit, WildSubstitution } from '../engine';

export type CardSize = 'xxs' | 'xs' | 'sm' | 'md' | 'lg';
export type CardHighlightState = 'normal' | 'best' | 'dimmed';

interface PlayingCardProps {
  card: Card | ExampleCardSpec;
  faceUp?: boolean;
  size?: CardSize;
  wildSubstitution?: WildSubstitution;
  /** Optional override for guide examples (e.g. "A♠") */
  exampleWildLabel?: string;
  isExampleWild?: boolean;
  /** Optional compact wild pill text override (e.g. "WILD" or "HUB ★") */
  customWildBadgeText?: string;
  /** Marks card as poisoned/dead under Zeher (Poison Rank) rules */
  isPoisoned?: boolean;
  highlightState?: CardHighlightState;
  canSwap?: boolean;
  dealDelayMs?: number;
  animateDeal?: boolean;
  onClick?: () => void;
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const SIZE_CLASSES: Record<
  CardSize,
  {
    outer: string;
    cornerRank: string;
    cornerSuit: string;
    centerPip: string;
    royalIcon: string;
    jokerStar: string;
    wildBadge: string;
    padding: string;
    radius: string;
  }
> = {
  xxs: {
    outer: 'w-9 h-[50px]',
    cornerRank: 'text-[9px] leading-none font-extrabold',
    cornerSuit: 'text-[8px] leading-none',
    centerPip: 'text-base leading-none',
    royalIcon: 'w-2.5 h-2.5',
    jokerStar: 'text-sm leading-none',
    wildBadge: 'text-[7px] leading-none px-1.5 py-[2px] top-0 -translate-y-[82%]',
    padding: 'p-0.5',
    radius: 'rounded-[5px]',
  },
  xs: {
    outer: 'w-11 h-[62px]',
    cornerRank: 'text-[10px] leading-none font-extrabold',
    cornerSuit: 'text-[9px] leading-none',
    centerPip: 'text-xl leading-none',
    royalIcon: 'w-3 h-3',
    jokerStar: 'text-lg leading-none',
    wildBadge: 'text-[8px] leading-none px-1.5 py-[2.5px] top-0 -translate-y-[82%]',
    padding: 'p-1',
    radius: 'rounded-md',
  },
  sm: {
    outer: 'w-[52px] h-[74px]',
    cornerRank: 'text-[11px] leading-none font-extrabold',
    cornerSuit: 'text-[10px] leading-none',
    centerPip: 'text-2xl leading-none',
    royalIcon: 'w-3.5 h-3.5',
    jokerStar: 'text-xl leading-none',
    wildBadge: 'text-[8.5px] leading-none px-1.5 py-[3px] top-0 -translate-y-[82%]',
    padding: 'p-1',
    radius: 'rounded-lg',
  },
  md: {
    outer: 'w-[62px] h-[88px]',
    cornerRank: 'text-xs leading-none font-extrabold',
    cornerSuit: 'text-[11px] leading-none',
    centerPip: 'text-[28px] leading-none',
    royalIcon: 'w-4 h-4',
    jokerStar: 'text-2xl leading-none',
    wildBadge: 'text-[9px] leading-none px-1.5 py-[3px] top-0 -translate-y-[82%]',
    padding: 'p-1.5',
    radius: 'rounded-lg',
  },
  lg: {
    outer: 'w-[74px] h-[106px]',
    cornerRank: 'text-sm leading-none font-extrabold',
    cornerSuit: 'text-xs leading-none',
    centerPip: 'text-[34px] leading-none',
    royalIcon: 'w-4.5 h-4.5',
    jokerStar: 'text-3xl leading-none',
    wildBadge: 'text-[10px] leading-none px-2 py-[3px] top-0 -translate-y-[82%]',
    padding: 'p-1.5',
    radius: 'rounded-xl',
  },
};

function isRedSuit(suit: Suit | 'joker'): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

function isRoyalRank(rank: Rank | 0): boolean {
  return rank === 11 || rank === 12 || rank === 13;
}

export function PlayingCard({
  card,
  faceUp = true,
  size = 'md',
  wildSubstitution,
  exampleWildLabel,
  isExampleWild = false,
  customWildBadgeText,
  isPoisoned = false,
  highlightState = 'normal',
  canSwap = false,
  dealDelayMs = 0,
  animateDeal = false,
  onClick,
  title,
  className = '',
  style,
}: PlayingCardProps) {
  const cfg = SIZE_CLASSES[size];
  const isPrintedJoker = card.rank === 0 || card.suit === 'joker';
  const rankLabel = formatRank(card.rank);
  const suitSymbol = formatSuitSymbol(card.suit);
  const red = isRedSuit(card.suit);
  const royal = isRoyalRank(card.rank);
  const isAce = card.rank === 14;

  const isWild = faceUp && !isPoisoned && (Boolean(wildSubstitution) || isExampleWild);
  const showPoisoned = faceUp && isPoisoned;
  const wildTargetText = wildSubstitution
    ? (wildSubstitution.displayLabel ??
      `${formatRank(wildSubstitution.becomesRank)}${formatSuitSymbol(wildSubstitution.becomesSuit)}`)
    : exampleWildLabel;

  const colorClass = isPrintedJoker
    ? 'text-amber-700'
    : red
      ? 'text-[#dc2626]'
      : 'text-[#111827]';

  const highlightClasses =
    highlightState === 'best'
      ? '-translate-y-1.5 ring-2 ring-amber-300/95 shadow-[0_10px_22px_rgba(245,208,122,0.34)] z-10'
      : highlightState === 'dimmed'
        ? 'opacity-45 saturate-50 translate-y-1'
        : 'shadow-[0_6px_16px_rgba(0,0,0,0.48)]';

  const interactiveClasses = onClick
    ? 'cursor-pointer transition-transform duration-200 hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300'
    : 'transition-transform duration-200';

  const outerStyle: CSSProperties = {
    ...style,
    ...(animateDeal ? { animationDelay: `${dealDelayMs}ms` } : {}),
  };

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      title={
        title ??
        (wildSubstitution
          ? `Wildcard: becomes ${wildTargetText} (${wildSubstitution.reason})`
          : canSwap
            ? 'Click to discard and draw a new card'
            : undefined)
      }
      style={outerStyle}
      className={`group relative select-none shrink-0 card-scene ${cfg.outer} ${
        animateDeal ? 'animate-deal-in' : ''
      } ${interactiveClasses} ${className}`}
    >
      {/* Floating Wildcard Substitution Pill */}
      {isWild && (
        <div
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-[#1c1003] font-extrabold tracking-tight shadow-[0_2px_10px_rgba(251,191,36,0.75)] border border-amber-100/80 flex items-center gap-0.5 ${cfg.wildBadge}`}
        >
          <Sparkles className="w-2.5 h-2.5 shrink-0" />
          <span>
            {customWildBadgeText
              ? customWildBadgeText
              : wildTargetText
                ? `WILD → ${wildTargetText}`
                : 'WILD'}
          </span>
        </div>
      )}

      {/* Floating Poison / Dead Card Pill */}
      {showPoisoned && (
        <div
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 whitespace-nowrap rounded-full bg-gradient-to-r from-rose-700 via-red-600 to-rose-700 text-white font-extrabold tracking-tight shadow-[0_2px_10px_rgba(220,38,38,0.75)] border border-rose-200/70 flex items-center gap-0.5 ${cfg.wildBadge}`}
        >
          <Skull className="w-2.5 h-2.5 shrink-0" />
          <span>DEAD</span>
        </div>
      )}

      {/* 3D Flip Container */}
      <div
        className={`card-flipper ${cfg.radius} ${!faceUp ? 'is-facedown' : ''} ${
          showPoisoned
            ? 'ring-2 ring-red-500/85 opacity-60 saturate-50'
            : isWild
              ? 'card-wild-glow'
              : highlightClasses
        }`}
      >
        {/* CARD FRONT */}
        <div
          className={`card-face ${cfg.radius} ${cfg.padding} flex flex-col justify-between overflow-hidden border ${
            showPoisoned
              ? 'bg-gradient-to-br from-[#fee2e2] via-[#fecaca] to-[#fca5a5] border-red-500'
              : isPrintedJoker
                ? 'bg-gradient-to-br from-[#fff9e6] via-[#fef0c3] to-[#f8db8b] border-amber-400'
                : isWild
                  ? 'bg-gradient-to-br from-[#fffdf5] via-[#fffbeb] to-[#fef3c7] border-amber-400'
                  : 'bg-[#fffdf7] border-[#e7dfd1]'
          }`}
        >
          {/* Subtle inner paper sheen */}
          <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br from-white/70 via-transparent to-amber-900/[0.04]" />

          {/* Top-left corner index */}
          <div className={`relative z-10 flex flex-col items-center self-start ${colorClass}`}>
            <span className={cfg.cornerRank}>{rankLabel}</span>
            <span className={cfg.cornerSuit}>{suitSymbol}</span>
          </div>

          {/* Center Art */}
          <div className={`relative z-10 flex flex-col items-center justify-center ${colorClass}`}>
            {isPrintedJoker ? (
              <div className="flex flex-col items-center justify-center">
                <span className={`${cfg.jokerStar} text-amber-500 drop-shadow-sm`}>★</span>
                {size !== 'xs' && size !== 'xxs' && (
                  <span className="text-[7px] font-black tracking-[0.18em] text-amber-800 uppercase mt-0.5">
                    JOKER
                  </span>
                )}
              </div>
            ) : royal ? (
              <div className="flex flex-col items-center justify-center">
                <Crown
                  className={`${cfg.royalIcon} ${
                    red ? 'text-amber-500 fill-amber-400/35' : 'text-amber-600 fill-amber-400/30'
                  } -mb-0.5`}
                />
                <span className={`${cfg.centerPip} drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]`}>
                  {suitSymbol}
                </span>
              </div>
            ) : isAce ? (
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 scale-125 rounded-full bg-amber-300/15 blur-[2px]" />
                <span className={`${cfg.centerPip} relative drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]`}>
                  {suitSymbol}
                </span>
              </div>
            ) : (
              <span className={`${cfg.centerPip} drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]`}>
                {suitSymbol}
              </span>
            )}
          </div>

          {/* Bottom-right inverted corner index (hidden on xs/xxs for breathing room) */}
          {size !== 'xs' && size !== 'xxs' ? (
            <div
              className={`relative z-10 flex flex-col items-center self-end rotate-180 ${colorClass}`}
            >
              <span className={cfg.cornerRank}>{rankLabel}</span>
              <span className={cfg.cornerSuit}>{suitSymbol}</span>
            </div>
          ) : (
            <div className="h-1" />
          )}

          {/* Swap Hover Cue for Discard & Draw */}
          {canSwap && faceUp && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-emerald-950/75 opacity-0 group-hover:opacity-100 transition-opacity duration-150 rounded-[inherit]">
              <div className="flex flex-col items-center gap-0.5 text-amber-300">
                <RefreshCw className="w-4 h-4" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Swap</span>
              </div>
            </div>
          )}
        </div>

        {/* CARD BACK (Ornate Navy & Gold Lattice) */}
        <div
          className={`card-face card-face-back ${cfg.radius} p-1 bg-[#fffdf7] border border-amber-300/60 shadow-inner`}
        >
          <div className="w-full h-full rounded-[5px] card-back-pattern border border-amber-400/55 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-1 rounded-[3px] border border-amber-300/30 pointer-events-none" />
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#091328]/90 border border-amber-400/70 flex items-center justify-center shadow-[0_0_8px_rgba(229,184,92,0.35)]">
              <span className="text-amber-300 text-[10px] sm:text-xs leading-none">♠</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
