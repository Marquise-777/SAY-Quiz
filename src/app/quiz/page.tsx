"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { subscribeQuestions, type Question } from "@/lib/data";
import { firebaseConfigured } from "@/lib/firebase";
import SetupNotice from "@/components/SetupNotice";
import { isTyping } from "@/lib/keys";

const LETTERS = ["A", "B", "C", "D"];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function QuizPage() {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [order, setOrder] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!firebaseConfigured) return;
    return subscribeQuestions(
      (q) => {
        setQuestions(q);
        setOrder((prev) => (prev.length ? prev : q));
      },
      (e) => setError(e.message)
    );
  }, []);

  const current = order[index];
  const total = order.length;

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(Math.max(i + delta, 0), Math.max(total - 1, 0)));
      setSelected(null);
      setRevealed(false);
    },
    [total]
  );

  const restart = (shuffled: boolean) => {
    if (!questions) return;
    setOrder(shuffled ? shuffle(questions) : questions);
    setIndex(0);
    setSelected(null);
    setRevealed(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e)) return;
      const k = e.key.toLowerCase();
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setRevealed(true);
      } else if (!revealed) {
        const i = ["a", "b", "c", "d"].indexOf(k);
        const n = ["1", "2", "3", "4"].indexOf(k);
        if (i >= 0) setSelected(i);
        else if (n >= 0) setSelected(n);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, revealed]);

  if (!firebaseConfigured) return <SetupNotice />;
  if (error) return <div className="card error">Could not load questions: {error}</div>;
  if (!questions) return <p className="muted">Loading questions…</p>;
  if (!total)
    return (
      <div className="card">
        <h3>No questions yet</h3>
        <p className="muted">
          Add some in the <Link href="/admin">Admin panel</Link>.
        </p>
      </div>
    );

  // If a question was deleted while playing, fall back to the live version or the end.
  const live = current ? questions.find((q) => q.id === current.id) ?? current : order[total - 1];

  return (
    <div className="quiz-wrap">
      <div className="quiz-top">
        <span className="quiz-counter">
          Question {index + 1} / {total}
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

      <div className="question-box" key={live.id}>
        {live.question}
      </div>

      <div className="options">
        {live.options.map((opt, i) => {
          let cls = "option";
          if (revealed) {
            if (i === live.answer) cls += " correct";
            else if (i === selected) cls += " wrong";
            else cls += " dim";
          } else if (i === selected) cls += " selected";
          return (
            <button key={i} className={cls} onClick={() => !revealed && setSelected(i)}>
              <span className="letter">{LETTERS[i]}</span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      <div className="quiz-controls">
        <button className="btn ghost" onClick={() => go(-1)} disabled={index === 0}>
          ← Previous
        </button>
        <button className="btn gold big" onClick={() => setRevealed(true)} disabled={revealed}>
          {revealed ? `Answer: ${LETTERS[live.answer]}` : "Reveal Answer"}
        </button>
        <button className="btn green" onClick={() => go(1)} disabled={index >= total - 1}>
          Next →
        </button>
      </div>

      <div className="hint">
        Keys: <span className="kbd">A</span>–<span className="kbd">D</span> select · <span className="kbd">Space</span>{" "}
        reveal · <span className="kbd">←</span> <span className="kbd">→</span> navigate
      </div>
    </div>
  );
}
