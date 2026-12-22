"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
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
 * The pixel scene: palms and a house by a river, drawn for the visitor's own
 * time of day, season and holidays. It is drawn in the browser only, from their
 * clock and time zone, so the cached page never shows daytime to someone whose
 * night it is. Until then a plain tile holds its place.
 *
 * `decorative` hides it from screen readers where it repeats (the footer).
 */
/** "time|season|holiday" for this visitor, or null until the browser has it. */
export function useSceneKey(): string | null {
  return useSyncExternalStore<string | null>(subscribe, currentKey, () => null);
}

export function parseKey(key: string): SceneKey {
  const [time, season, holiday] = key.split("|") as [SceneKey["time"], SceneKey["season"], SceneKey["holiday"]];
  return { time, season, holiday };
}

/**
 * Pauses the scene's moving parts while it is off screen or the tab is hidden,
 * so a scene the visitor can't see never costs them a frame.
 */
export function useOnScreen<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    let seen = true;
    const sync = () => setOn(seen && document.visibilityState === "visible");
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return [ref, on];
}

export function PixelScene({ className, decorative = false }: { className?: string; decorative?: boolean }) {
  const key = useSceneKey();
  const scene = useMemo(() => (key ? buildScene(parseKey(key)) : null), [key]);
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();

  // Two stacked drawings of the same size: the still picture (about a
  // thousand cells, painted once) and, over it, only the cells that move. The
  // browser then repaints just the small moving drawing, never the whole scene.
  return (
    <div
      ref={ref}
      className={className ? `pixel ${className}` : "pixel"}
      data-scene={key ?? undefined}
      data-paused={onScreen ? undefined : ""}
      aria-hidden={decorative || undefined}
    >
      {scene ? (
        <>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            shapeRendering="crispEdges"
            preserveAspectRatio="xMidYMid slice"
            role={decorative ? undefined : "img"}
            aria-label={decorative ? undefined : scene.label}
          >
            {scene.base.map(([x, y, w, c]) => (
              <rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={c} />
            ))}
          </svg>
          <svg
            className="pixel__moving"
            viewBox={`0 0 ${W} ${H}`}
            shapeRendering="crispEdges"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {scene.layers.map((layer) => (
              <g key={layer.cls} className={layer.cls}>
                {layer.runs.map(([x, y, w, c]) => (
                  <rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={c} />
                ))}
              </g>
            ))}
          </svg>
        </>
      ) : null}
    </div>
  );
}
