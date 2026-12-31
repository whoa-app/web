"use client";

import { motion } from "motion/react";
import type { Swipe } from "@/components/demo/day";

/** One small bar for each card. Every whoa grows one, so the day draws its own little skyline. */
export function Progress({ count, swipes, shown }: { count: number; swipes: Swipe[]; shown: boolean }) {
  const at = swipes.length;
  return (
    <motion.div
      className="progress"
      role="img"
      aria-label={at + 1 < count ? `Item ${at + 1}` : "The last one"}
      initial={false}
      animate={{ opacity: shown ? 1 : 0 }}
      transition={{ duration: 0.3 }}
    >
      {Array.from({ length: count }, (_, i) => (
        <motion.i
          key={i}
          initial={false}
          animate={{
            scaleY: swipes[i] === "whoa" ? [1, 0.8, 0.95, 0.72, 0.9][i % 5] : 0.28,
            opacity: i < at ? 1 : i === at ? 1 : 0.35,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 17 }}
        />
      ))}
    </motion.div>
  );
}
