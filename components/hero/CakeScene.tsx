"use client";

import { CAKE_H, CAKE_LABEL, CAKE_LAYERS, CAKE_STILL, CAKE_W } from "@/lib/pixel/cake";
import { useOnScreen } from "./PixelScene";

/** A cake on an island. The still picture scales up crisply; clouds and ripples drift over it, and rest while off screen. */
export function CakeScene() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} className="pixel pixel--cake" data-paused={onScreen ? undefined : ""}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 3 KB of pixels, meant to be scaled up without smoothing */}
      <img src={CAKE_STILL} alt={CAKE_LABEL} width={CAKE_W} height={CAKE_H} className="pixel__still" />
      <svg className="pixel__moving" viewBox={`0 0 ${CAKE_W} ${CAKE_H}`} shapeRendering="crispEdges" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {CAKE_LAYERS.map((layer) => (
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
