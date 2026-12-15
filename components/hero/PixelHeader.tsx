"use client";

import { useCallback, useRef, useState } from "react";
import { LocalTime } from "@/components/cta/LocalTime";
import type { Site } from "@/content/types";
import { PixelScene, useSceneKey } from "./PixelScene";
import { SceneSaver } from "./SceneSaver";

/** The pixel scene at the top of the home page, with a one-line status under it. */
export function PixelHeader({ status, saver }: { status: string[]; saver: Site["saver"] }) {
  const [place, remote] = status;
  const key = useSceneKey();
  const [open, setOpen] = useState(false);
  const tile = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const origin = useCallback(() => tile.current?.querySelector(".pixel")?.getBoundingClientRect() ?? null, []);
  const closed = useCallback(() => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="pixel-head">
      <div ref={tile} className="pixel-tile" data-open={open || undefined}>
        <PixelScene />
        {key ? (
          <button
            ref={trigger}
            type="button"
            className="pixel-tile__open"
            aria-label="Open the pixel scene full screen"
            onClick={() => setOpen(true)}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--hint-x", `${e.clientX - r.left}px`);
              e.currentTarget.style.setProperty("--hint-y", `${e.clientY - r.top}px`);
            }}
          >
            {/* Follows the mouse over the scene, so people know it opens. */}
            <span className="pixel-tile__hint" aria-hidden="true">
              Step inside
            </span>
          </button>
        ) : null}
      </div>
      {open && key ? (
        <SceneSaver
          sceneKey={key}
          origin={origin}
          place={saver.place}
          timeZone={saver.timeZone}
          spotifyShow={saver.spotifyShow}
          onClosed={closed}
        />
      ) : null}
      <p className="pixel-head__status">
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
