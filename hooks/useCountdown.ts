"use client";

import { useEffect, useState } from "react";

/**
 * Ticks once per second while mounted. `remainingMs`/`isExpired` are derived
 * from `deadline` on every render (not just on tick), so a deadline already
 * in the past resolves to isExpired=true immediately — no separate
 * "already expired" special case needed for reload-after-time's-up.
 */
export function useCountdown(deadline: number | null) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (deadline === null) return { remainingMs: 0, isExpired: false };

  const remainingMs = Math.max(0, deadline - now);
  return { remainingMs, isExpired: remainingMs <= 0 };
}
