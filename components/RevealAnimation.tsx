"use client";

import { motion } from "framer-motion";

/**
 * Presentational reveal-in-progress screen. The results page holds it on
 * screen for a minimum duration (Promise.all with a timer, alongside the
 * actual fetch) so a fast response doesn't feel jarringly instant.
 */
export function RevealAnimation() {
  return (
    <div className="flex flex-col items-center gap-6 py-24 text-center">
      <div className="flex gap-2" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="size-3 rounded-full bg-brand"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -6, 0] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <p role="status" className="text-base text-foreground/70">
        Calculating your best-fit track…
      </p>
    </div>
  );
}
