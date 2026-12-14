"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { subscribeEmojiPuzzles, type EmojiPuzzle } from "@/lib/data";
import { firebaseConfigured } from "@/lib/firebase";
import SetupNotice from "@/components/SetupNotice";
import Confetti from "@/components/Confetti";
import { isTyping } from "@/lib/keys";

const TIMER_SECONDS = 30;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function EmojiPage() {
  const [puzzles, setPuzzles] = useState<EmojiPuzzle[] | null>(null);
  const [order, setOrder] = useState<EmojiPuzzle[]>([]);
  const [index, setIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!firebaseConfigured) return;
    return subscribeEmojiPuzzles(
      (p) => {
        setPuzzles(p);
        setOrder((prev) => (prev.length ? prev : p));
      },
      (e) => setError(e.message)
    );
  }, []);

  const total = order.length;

  const resetRound = () => {
    setShowHint(false);
    setRevealed(false);
    setTimeLeft(null);
  };

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(Math.max(i + delta, 0), Math.max(total - 1, 0)));
      resetRound();
    },
    [total]
  );

  const reveal = useCallback(() => {
    if (revealed) return;
    setRevealed(true);
    setBurst((b) => b + 1);
    setTimeLeft(null);
  }, [revealed]);

  const startTimer = useCallback(() => setTimeLeft(TIMER_SECONDS), []);

  // Countdown
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft((s) => (s === null ? null : s - 1)), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  const restart = (shuffled: boolean) => {
    if (!puzzles) return;
    setOrder(shuffled ? shuffle(puzzles) : puzzles);
    setIndex(0);
    resetRound();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.repeat) return;
      const k = e.key.toLowerCase();
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        reveal();
      } else if (k === "h") setShowHint(true);
      else if (k === "t") startTimer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, reveal, startTimer]);

  if (!firebaseConfigured) return <SetupNotice />;
  if (error) return <div className="card error">Could not load puzzles: {error}</div>;
  if (!puzzles) return <p className="muted">Loading puzzles…</p>;
  if (!total)
    return (
      <div className="card">
        <h3>No emoji puzzles yet</h3>
        <p className="muted">
          Add some (or load the samples) in the <Link href="/admin">Admin panel</Link> → Emoji Puzzles.
        </p>
      </div>
    );

  const current = order[Math.min(index, total - 1)];
  const live = puzzles.find((p) => p.id === current.id) ?? current;
  const timeUp = timeLeft === 0 && !revealed;

  return (
    <div className="quiz-wrap">
      <div className="quiz-top">
        <span className="quiz-counter">
          Puzzle {index + 1} / {total}
        </span>
        <div className="row">
          <button className="btn ghost small" onClick={() => restart(false)}>
            ↺ Restart
          </button>
          <button className="btn ghost small" onClick={() => restart(true)}>
            🔀 Shuffle
          </button>
        </div>
      </div>

      <div className="emoji-board" key={live.id}>
        <div className="emoji-big">{live.emojis}</div>
        {timeLeft !== null && !revealed && (
          <div className={`emoji-timer ${timeLeft <= 5 ? "low" : ""}`}>{timeUp ? "⏰ Time's up!" : timeLeft}</div>
        )}
      </div>

      <div className="emoji-hint">
        {showHint && live.hint ? (
          <span>💡 Hint: {live.hint}</span>
        ) : live.hint ? (
          <button className="btn ghost small" onClick={() => setShowHint(true)}>
            💡 Show hint (H)
          </button>
        ) : null}
      </div>

      <div className="emoji-answer" key={`${live.id}-${revealed}`}>
        {revealed ? live.answer : "?"}
      </div>

      <div className="quiz-controls">
        <button className="btn ghost" onClick={() => go(-1)} disabled={index === 0}>
          ← Previous
        </button>
        <div className="row">
          <button className="btn green" onClick={startTimer} disabled={revealed}>
            ⏱ {TIMER_SECONDS}s Timer (T)
          </button>
          <button className="btn gold big" onClick={reveal} disabled={revealed}>
            Reveal Answer
          </button>
        </div>
        <button className="btn green" onClick={() => go(1)} disabled={index >= total - 1}>
          Next →
        </button>
      </div>

      <div className="hint">
        Keys: <span className="kbd">H</span> hint · <span className="kbd">T</span> timer · <span className="kbd">Space</span>{" "}
        reveal · <span className="kbd">←</span> <span className="kbd">→</span> navigate
      </div>

      <Confetti burst={burst} />
    </div>
  );
}
