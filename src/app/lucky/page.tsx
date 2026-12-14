"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { subscribeMembers, type Member } from "@/lib/data";
import { firebaseConfigured } from "@/lib/firebase";
import { SlotReel, useSlot } from "@/components/SlotReel";
import Confetti from "@/components/Confetti";
import SetupNotice from "@/components/SetupNotice";
import { isTyping } from "@/lib/keys";

const WINNERS_KEY = "say-lucky-winners";

export default function LuckyPage() {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [error, setError] = useState("");
  const [winners, setWinners] = useState<Member[]>([]);
  const [excludeWinners, setExcludeWinners] = useState(true);
  const [burst, setBurst] = useState(0);
  // Row height scales with the screen (3 rows ≈ 60% of the window height).
  const [itemHeight, setItemHeight] = useState(160);
  useEffect(() => {
    setItemHeight(Math.round(Math.min(240, Math.max(120, window.innerHeight * 0.2))));
  }, []);
  const slot = useSlot<Member>(itemHeight, 5000);
  const { init, spin, spinning, result } = slot;

  useEffect(() => {
    if (!firebaseConfigured) return;
    return subscribeMembers(setMembers, (e) => setError(e.message));
  }, []);

  // Winners survive a page refresh during the event.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(WINNERS_KEY);
      if (saved) setWinners(JSON.parse(saved));
    } catch {}
  }, []);
  useEffect(() => {
    localStorage.setItem(WINNERS_KEY, JSON.stringify(winners));
  }, [winners]);

  const pool = useMemo(() => {
    if (!members) return [];
    if (!excludeWinners) return members;
    const won = new Set(winners.map((w) => w.id));
    return members.filter((m) => !won.has(m.id));
  }, [members, winners, excludeWinners]);

  useEffect(() => {
    if (members?.length) init(members);
  }, [members, init]);

  const go = useCallback(() => {
    if (!pool.length || !members) return;
    const winner = pool[Math.floor(Math.random() * pool.length)];
    // Reel shows all members flying by, but the winner comes from the pool.
    spin(members, winner);
  }, [pool, members, spin]);

  useEffect(() => {
    if (!result) return;
    setBurst((b) => b + 1);
    setWinners((w) => [result, ...w]);
  }, [result]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.repeat) return;
      if (e.key.toLowerCase() === "s" || e.key === " ") {
        e.preventDefault();
        go();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (!firebaseConfigured) return <SetupNotice />;
  if (error) return <div className="card error">Could not load members: {error}</div>;
  if (!members) return <p className="muted">Loading members…</p>;
  if (!members.length)
    return (
      <div className="card">
        <h3>No members yet</h3>
        <p className="muted">
          Add your member list in the <Link href="/admin">Admin panel</Link> → Members.
        </p>
      </div>
    );

  return (
    <div>
      <h1 className="page-title">Lucky Member</h1>
      <p className="page-sub">
        Press <span className="kbd">S</span> or <span className="kbd">Space</span> to pick a lucky member ·{" "}
        {pool.length} of {members.length} in the draw
      </p>

      <div className="lucky-layout">
        <div className="slot-stage">
          <div className={`machine wide ${spinning ? "spinning" : ""}`}>
            <div className="lights">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
            <div className="machine-title">🎁 LUCKY MEMBER 🎁</div>
            <SlotReel slot={slot} render={(m) => <span className="member-name">{m.name}</span>} />
          </div>

          <div className="result-banner" key={burst}>
            {result ? `🎉 ${result.name} 🎉` : spinning ? "Who will it be…" : ""}
          </div>

          <div className="row">
            <button className="btn gold big" onClick={go} disabled={spinning || !pool.length}>
              🎰 PICK (S)
            </button>
          </div>
          {!pool.length && <p className="error">Everyone has won! Clear the winners list to draw again.</p>}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Winners ({winners.length})</h3>
          <label className="row" style={{ fontWeight: 500 }}>
            <input type="checkbox" checked={excludeWinners} onChange={(e) => setExcludeWinners(e.target.checked)} />
            Don&apos;t pick the same person twice
          </label>
          <ol className="winners">
            {winners.map((w, i) => (
              <li key={`${w.id}-${i}`}>
                <b>{winners.length - i}.</b> {w.name}
              </li>
            ))}
          </ol>
          {winners.length > 0 && (
            <button
              className="btn ghost small"
              style={{ marginTop: 12 }}
              onClick={() => confirm("Clear the winners list?") && setWinners([])}
            >
              Clear winners
            </button>
          )}
        </div>
      </div>

      <Confetti burst={burst} />
    </div>
  );
}
