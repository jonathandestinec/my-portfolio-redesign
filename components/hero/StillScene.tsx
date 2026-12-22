"use client";

import { STILL_H, STILL_W, type Still } from "@/lib/pixel/still";
import { useOnScreen } from "./PixelScene";

/** A scene made for an introduction. The still picture scales up crisply; clouds and ripples drift over it, and rest while off screen. */
export function StillScene({ scene }: { scene: Still }) {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} className="pixel pixel--still" data-paused={onScreen ? undefined : ""}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 3 KB of pixels, meant to be scaled up without smoothing */}
      <img src={scene.src} alt={scene.label} width={STILL_W} height={STILL_H} className="pixel__still" />
      <svg className="pixel__moving" viewBox={`0 0 ${STILL_W} ${STILL_H}`} shapeRendering="crispEdges" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {scene.layers.map((layer) => (
          <g key={layer.cls} className={layer.cls}>
            {layer.runs.map(([x, y, w, c]) => (
              <rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={c} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
