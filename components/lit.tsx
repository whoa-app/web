"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

function Word({ text, weight, at, progress }: { text: string; weight: number; at: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, at, [0.28, 1]);
  return (
    <motion.span style={{ opacity, fontWeight: weight }}>{text}</motion.span>
  );
}

/** A statement whose words light up as it scrolls through the screen. */
export function Lit({ parts, className }: { parts: [string, number][]; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 1", "end 0.7"] });
  const words = parts.flatMap(([line, weight]) => line.split(" ").map((text) => ({ text, weight })));
  return (
    <h2 ref={ref} className={cn("lit", className)}>
      {words.map((w, i) => {
        const from = (i / words.length) * 0.82;
        return (
          <span key={i}>
            <Word {...w} at={[from, from + 0.18]} progress={scrollYProgress} />{" "}
          </span>
        );
      })}
    </h2>
  );
}
