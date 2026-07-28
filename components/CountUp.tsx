"use client";

import { useEffect, useState } from "react";
import { animate } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export function CountUp({
  value,
  duration = 1,
  suffix = "",
}: {
  value: number;
  duration?: number;
  suffix?: string;
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(() => (prefersReducedMotion ? value : 0));

  useEffect(() => {
    if (prefersReducedMotion) return;

    const controls = animate(0, value, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [value, duration, prefersReducedMotion]);

  const shown = prefersReducedMotion ? value : display;

  return (
    <span className="tabular-nums">
      {shown.toFixed(1)}
      {suffix}
    </span>
  );
}
