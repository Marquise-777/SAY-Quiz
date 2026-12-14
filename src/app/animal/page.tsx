"use client";

import { useCallback, useEffect, useState } from "react";
import { ANIMALS, type Animal } from "@/lib/animals";
import { SlotReel, useSlot } from "@/components/SlotReel";
import Confetti from "@/components/Confetti";
import { isTyping } from "@/lib/keys";

export default function AnimalPage() {
  const slot = useSlot<Animal>(150, 3800);
  const [burst, setBurst] = useState(0);
  const { init, spin, spinning, result } = slot;

  useEffect(() => init(ANIMALS), [init]);

  const go = useCallback(() => {
    spin(ANIMALS, ANIMALS[Math.floor(Math.random() * ANIMALS.length)]);
  }, [spin]);

  useEffect(() => {
    if (result) setBurst((b) => b + 1);
  }, [result]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.repeat) return;
      if (e.key.toLowerCase() === "s") go();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  return (
    <div>
      <h1 className="page-title">Animal Slot</h1>
      <p className="page-sub">
        Press <span className="kbd">S</span> to spin!
      </p>

      <div className="slot-stage">
        <div className={`machine ${spinning ? "spinning" : ""}`}>
          <div className="lights">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <div className="machine-title">🎄 ANIMAL SLOT 🎄</div>
          <SlotReel
            slot={slot}
            render={(a) => (
              <>
                <span className="animal-emoji">{a.emoji}</span>
                <span className="animal-name">{a.name}</span>
              </>
            )}
          />
        </div>

        <div className="result-banner" key={burst}>
          {result ? `${result.emoji} ${result.name}!` : spinning ? "Spinning…" : ""}
        </div>

        <button className="btn gold big" onClick={go} disabled={spinning}>
          🎰 SPIN (S)
        </button>
      </div>

      <Confetti burst={burst} />
    </div>
  );
}
