"use client";

import { useMemo, useSyncExternalStore } from "react";
import { LocalTime } from "@/components/cta/LocalTime";
import { buildScene, H, W, type SceneKey } from "@/lib/pixel/scene";
import { DEFAULT_SCENE, sceneFor, sceneFromQuery } from "@/lib/pixel/when";

/** Re-check the scene once a minute, so night falls while the page is open. */
function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
}

function currentKey(): string {
  let key: SceneKey = DEFAULT_SCENE;
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos";
    key = sceneFor(new Date(), zone);
  } catch {
    // Very old browsers: keep the night scene.
  }
  const forced = sceneFromQuery(new URLSearchParams(window.location.search).get("scene"));
  if (forced) key = { ...key, ...forced };
  return `${key.time}|${key.season}|${key.holiday}`;
}

/**
 * The pixel scene at the top of the home page. It is drawn in the browser only,
 * from the visitor's own clock and time zone, so the cached page never shows
 * daytime to someone whose night it is. Until then a plain tile holds its place.
 */
export function PixelHeader({ status }: { status: string[] }) {
  const key = useSyncExternalStore<string | null>(subscribe, currentKey, () => null);
  const scene = useMemo(() => {
    if (!key) return null;
    const [time, season, holiday] = key.split("|") as [SceneKey["time"], SceneKey["season"], SceneKey["holiday"]];
    return buildScene({ time, season, holiday });
  }, [key]);

  const [open, place, remote] = status;
  return (
    <div className="pixel-head">
      <div className="pixel" data-scene={key ?? undefined}>
        {scene ? (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            shapeRendering="crispEdges"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label={scene.label}
          >
            {scene.base.map(([x, y, w, c]) => (
              <rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={c} />
            ))}
            {scene.layers.map((layer) => (
              <g key={layer.cls} className={layer.cls}>
                {layer.runs.map(([x, y, w, c]) => (
                  <rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={c} />
                ))}
              </g>
            ))}
          </svg>
        ) : null}
      </div>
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
