"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const FILLER_COUNT = 45;

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Slot-machine logic. The reel shows 3 rows; the middle row is the "pay line".
 * A spin builds a long strip ending in the winner and slides it into place.
 */
export function useSlot<T>(itemHeight: number, durationMs = 4200) {
  const [strip, setStrip] = useState<T[]>([]);
  const [offset, setOffset] = useState(0);
  const [animate, setAnimate] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<T | null>(null);
  const spinningRef = useRef(false);
  const winnerRef = useRef<T | null>(null);
  const stripRef = useRef<T[]>([]);

  /** Fill the reel with something to look at before the first spin. */
  const init = useCallback((pool: T[]) => {
    if (!pool.length || spinningRef.current) return;
    const s = [pick(pool), pick(pool), pick(pool)];
    stripRef.current = s;
    setAnimate(false);
    setOffset(0);
    setStrip(s);
  }, []);

  const spin = useCallback(
    (pool: T[], winner: T) => {
      if (spinningRef.current || pool.length === 0) return;
      spinningRef.current = true;
      winnerRef.current = winner;

      // Keep the 3 items currently visible at the top so there is no jump.
      const prev = stripRef.current;
      const visible = prev.length >= 3 ? prev.slice(prev.length - 3) : [pick(pool), pick(pool), pick(pool)];
      const filler = Array.from({ length: FILLER_COUNT }, () => pick(pool));
      const s = [...visible, ...filler, winner, pick(pool)];
      stripRef.current = s;

      setResult(null);
      setSpinning(true);
      setAnimate(false);
      setOffset(0);
      setStrip(s);
      // Two frames: let the browser paint the reset position before animating.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimate(true);
          setOffset((s.length - 3) * itemHeight);
        })
      );
    },
    [itemHeight]
  );

  const onEnd = useCallback(() => {
    if (!spinningRef.current) return;
    spinningRef.current = false;
    setSpinning(false);
    setResult(winnerRef.current);
  }, []);

  return { strip, offset, animate, spinning, result, spin, init, onEnd, itemHeight, durationMs };
}

type ReelProps<T> = {
  slot: ReturnType<typeof useSlot<T>>;
  render: (item: T) => ReactNode;
  className?: string;
};

export function SlotReel<T>({ slot, render, className = "" }: ReelProps<T>) {
  const { strip, offset, animate, itemHeight, durationMs, onEnd, spinning } = slot;

  // Safety net in case transitionend doesn't fire (e.g. tab hidden).
  useEffect(() => {
    if (!spinning) return;
    const t = setTimeout(onEnd, durationMs + 300);
    return () => clearTimeout(t);
  }, [spinning, durationMs, onEnd]);

  return (
    <div className={`reel-window ${className}`} style={{ height: itemHeight * 3 }}>
      <div
        className="reel-strip"
        onTransitionEnd={onEnd}
        style={{
          transform: `translateY(-${offset}px)`,
          transition: animate ? `transform ${durationMs}ms cubic-bezier(0.12, 0.7, 0.12, 1)` : "none",
        }}
      >
        {strip.map((item, i) => (
          <div className="reel-item" key={i} style={{ height: itemHeight }}>
            {render(item)}
          </div>
        ))}
      </div>
      <div className="reel-payline" style={{ top: itemHeight, height: itemHeight }} />
      <div className="reel-fade top" />
      <div className="reel-fade bottom" />
    </div>
  );
}
