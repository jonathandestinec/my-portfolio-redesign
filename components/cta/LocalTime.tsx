"use client";

import { useSyncExternalStore } from "react";

const TIME_ZONE = "Africa/Lagos";

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}

function nowInNigeria() {
  return new Date()
    .toLocaleTimeString("en-US", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" })
    .toLowerCase();
}

/**
 * ", 5:25 pm there now" (or just ", 5:25 pm" when short): my local time, shown
 * only in the browser so the server-rendered (and cached) page never carries a
 * stale time.
 */
export function LocalTime({ short = false }: { short?: boolean }) {
  const time = useSyncExternalStore<string | null>(subscribe, nowInNigeria, () => null);
  if (!time) return null;
  return (
    <>
      , <time>{time}</time>
      {short ? null : " there now"}
    </>
  );
}
