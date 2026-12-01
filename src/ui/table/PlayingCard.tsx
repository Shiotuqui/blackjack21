import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { type Card, cardName } from '../../engine/cards';
import { DUR, EASE_OUT } from '../../styles/motion';
import { cardImage } from '../shared/cardImage';

const SUIT_GLYPH = { S: '♠', H: '♥', D: '♦', C: '♣' } as const;

/** Offline / fallback face: simple CSS card (no network). */
function CssFace({ card }: { card: Card }) {
  const red = card.suit === 'H' || card.suit === 'D';
  const color = red ? 'text-[#c0262d]' : 'text-[#111827]';
  return (
    <div className={`relative h-full w-full rounded-[8px] bg-white ${color} select-none`}>
      <span className="absolute left-1 top-0.5 text-[calc(var(--card-w)*0.22)] font-bold leading-none">{card.rank}</span>
      <span className="absolute left-1 top-[calc(var(--card-w)*0.24)] text-[calc(var(--card-w)*0.18)] leading-none">{SUIT_GLYPH[card.suit]}</span>
      <span className="absolute inset-0 grid place-items-center text-[calc(var(--card-w)*0.5)] leading-none">{SUIT_GLYPH[card.suit]}</span>
      <span className="absolute bottom-0.5 right-1 text-[calc(var(--card-w)*0.22)] font-bold leading-none">{card.rank}</span>
    </div>
  );
}

function Back() {
  return <div className="card-back h-full w-full rounded-[8px] border border-white/30 ring-1 ring-inset ring-accent/40" />;
}

/** MI-03 card deal + flip. Slides in from the shoe (top right); hole card flips with rotateY on reveal. */
export function PlayingCard({ card, faceUp = true, delay = 0, overlap = false, dim = false }: {
  card: Card; faceUp?: boolean; delay?: number; overlap?: boolean; dim?: boolean;
}) {
  const reduce = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);
  const src = cardImage(card);
  const label = faceUp ? cardName(card) : 'Face-down card';
  return (
    <motion.div
      data-mi="MI-03"
      role="img"
      aria-label={label}
      className={`card-3d relative h-[var(--card-h)] w-[var(--card-w)] shrink-0 ${overlap ? '-ml-[calc(var(--card-w)*0.55)] lg:-ml-[calc(var(--card-w)*0.4)]' : ''}`}
      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 120, y: -80 }}
      animate={{ opacity: dim ? 0.6 : 1, x: 0, y: 0 }}
      transition={reduce ? { duration: DUR.rmFade, delay } : { duration: DUR.base, ease: EASE_OUT, delay }}
    >
      <motion.div
        className="relative h-full w-full [transform-style:preserve-3d]"
        initial={false}
        animate={{ rotateY: faceUp ? 0 : 180 }}
        transition={{ duration: reduce ? 0 : DUR.fast, ease: EASE_OUT }}
      >
        <div className="card-face absolute inset-0 rounded-[8px] shadow-card">
          {src && !imgFailed ? (
            <img src={src} alt="" draggable={false} onError={() => setImgFailed(true)} className="h-full w-full rounded-[8px] bg-white object-contain" />
          ) : (
            <CssFace card={card} />
          )}
        </div>
        <div className="card-face absolute inset-0 rounded-[8px] shadow-card [transform:rotateY(180deg)]">
          <Back />
        </div>
      </motion.div>
    </motion.div>
  );
}

export function CardSlot() {
  return <div className="shimmer h-[var(--card-h)] w-[var(--card-w)] rounded-[8px] border border-white/15" aria-hidden />;
}
