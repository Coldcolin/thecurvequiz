"use client";

import { motion } from "framer-motion";
import { CountUp } from "@/components/CountUp";
import { TRACKS, TRACK_ORDER } from "@/lib/constants";
import type { Weights } from "@/types";

export function ResultChart({ scores }: { scores: Weights }) {
  return (
    <div className="flex flex-col gap-5">
      {TRACK_ORDER.map((track) => {
        const meta = TRACKS[track];
        const pct = scores[track];
        return (
          <div key={track} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-foreground">{meta.label}</span>
              <span className="text-foreground/70">
                <CountUp value={pct} suffix="%" />
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-surface-muted">
              <motion.div
                className={`h-full rounded-full ${meta.bgClass}`}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
