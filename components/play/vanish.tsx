"use client";

import { useEffect, useState } from "react";
import { Say } from "./say";
import { Sketch, type Make } from "./sketch";

/** Motion-induced blindness: still dots drop out of sight against a turning field. */
const field: Make = () => ({
  draw(ctx, w, h, t) {
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * 0.46;
    const n = 7;
    const gap = (R * 2) / n;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.save();
    ctx.rotate(t * 0.9);
    ctx.strokeStyle = "#3f6fc4";
    ctx.lineWidth = Math.max(2, gap * 0.05);
    ctx.beginPath();
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const x = (i - (n - 1) / 2) * gap;
        const y = (j - (n - 1) / 2) * gap;
        if (!x && !y) continue;
        const a = gap * 0.24;
        ctx.moveTo(x - a, y);
        ctx.lineTo(x + a, y);
        ctx.moveTo(x, y - a);
        ctx.lineTo(x, y + a);
      }
    ctx.stroke();
    ctx.restore();
    const dot = Math.max(4.5, R * 0.032);
    ctx.fillStyle = "#ffdf2b";
    for (const a of [-90, 30, 150]) {
      ctx.beginPath();
      ctx.arc(Math.cos((a * Math.PI) / 180) * R * 0.56, Math.sin((a * Math.PI) / 180) * R * 0.56, dot, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = t % 0.9 < 0.45 ? "#f6f1ea" : "#c9462c";
    ctx.beginPath();
    ctx.arc(0, 0, dot * 0.8, 0, 7);
    ctx.fill();
    ctx.restore();
  },
});

export function Vanish() {
  const [told, setTold] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setTold(true), 11000);
    return () => clearTimeout(id);
  }, []);
  return (
    <>
      <div className="surprise-stage">
        <Sketch make={field} />
      </div>
      <Say title="Stare at the middle. The yellow dots disappear." sub={told ? "They never left. Your brain stopped showing you." : "Give it ten seconds. Don’t look away."} />
    </>
  );
}
