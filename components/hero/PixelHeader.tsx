"use client";

import { LocalTime } from "@/components/cta/LocalTime";
import { PixelScene } from "./PixelScene";

/** The pixel scene at the top of the home page, with a one-line status under it. */
export function PixelHeader({ status }: { status: string[] }) {
  const [open, place, remote] = status;
  return (
    <div className="pixel-head">
      <PixelScene />
      <p className="pixel-head__status">
        {open ? (
          <span className="pixel-head__item">
            <span className="cta__live" aria-hidden="true" />
            {open}
          </span>
        ) : null}
        {place ? (
          <span className="pixel-head__item">
            <svg className="pixel-head__icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 14.5s4.5-4.2 4.5-7.8a4.5 4.5 0 0 0-9 0c0 3.6 4.5 7.8 4.5 7.8Z" />
              <circle cx="8" cy="6.7" r="1.6" />
            </svg>
            {place}
            <LocalTime short />
          </span>
        ) : null}
        {remote ? (
          <span className="pixel-head__item">
            <svg className="pixel-head__icon" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="6.2" />
              <path d="M1.8 8h12.4M8 1.8c1.8 1.7 2.7 3.8 2.7 6.2S9.8 12.5 8 14.2M8 1.8C6.2 3.5 5.3 5.6 5.3 8s.9 4.5 2.7 6.2" />
            </svg>
            {remote}
          </span>
        ) : null}
      </p>
    </div>
  );
}
