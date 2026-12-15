"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { buildScene, H, W } from "@/lib/pixel/scene";
import { parseKey } from "./PixelScene";

type Box = { top: number; left: number; width: number; height: number; radius: number };
type Phase = "opening" | "open" | "closing";

const EASE_MS = 550;

function fullBox(): Box {
  return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight, radius: 0 };
}

function boxFrom(rect: DOMRect | null): Box {
  if (!rect) return fullBox();
  return { top: rect.top, left: rect.left, width: rect.width, height: rect.height, radius: 14 };
}

/**
 * The part of the scene to show on a screen of w × h: the whole river on a wide
 * screen, the house end on a tall one, with the sky carried on above it.
 */
function viewFor(w: number, h: number) {
  const across = w >= h ? W : 64;
  const tall = (across * h) / w;
  return { x: W - across, y: Math.min(0, H - tall), w: across, h: Math.max(H, tall) };
}

/** Night stars for the stretched sky, the same every time. */
const SKY_STARS = (() => {
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 220 }, (_, i) => ({
    x: Math.floor(rand() * W),
    y: -Math.ceil(rand() * 260),
    cls: `px-tw px-tw${(i % 3) + 1}`,
  }));
})();

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  return `#${[n >> 16, (n >> 8) & 255, n & 255]
    .map((v) => Math.round(v * k).toString(16).padStart(2, "0"))
    .join("")}`;
}

function timeIn(zone?: string) {
  try {
    return new Date()
      .toLocaleTimeString("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" })
      .toLowerCase();
  } catch {
    return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();
  }
}

function tickEvery30s(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}

/** The visitor's time and mine; one clock when they are the same. */
function Clocks({ place, timeZone }: { place: string; timeZone: string }) {
  const snapshot = useCallback(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return `${timeIn()}|${timeIn(timeZone)}|${zone}`;
  }, [timeZone]);
  const value = useSyncExternalStore(tickEvery30s, snapshot, () => "||");
  const [yours, mine, zone] = value.split("|");
  const city = zone.split("/").pop()?.replace(/_/g, " ") || "Here";
  if (!yours) return null;

  if (yours === mine) {
    return (
      <div className="saver__clocks">
        <p className="saver__clock">
          <span className="saver__label">Same time as me</span>
          <time className="saver__time">{mine}</time>
          <span className="saver__label">{place}</span>
        </p>
      </div>
    );
  }
  return (
    <div className="saver__clocks">
      <p className="saver__clock">
        <span className="saver__label">Your time</span>
        <time className="saver__time">{yours}</time>
        <span className="saver__label">{city}</span>
      </p>
      <p className="saver__clock">
        <span className="saver__label">My time</span>
        <time className="saver__time">{mine}</time>
        <span className="saver__label">{place}</span>
      </p>
    </div>
  );
}

/**
 * The pixel scene, full screen, like a screen saver. It grows out of the tile
 * it was opened from and shrinks back into it; with reduce motion on it fades.
 * Closes with the button, Esc, or a swipe down.
 */
export function SceneSaver({
  sceneKey,
  origin,
  place,
  timeZone,
  spotifyShow,
  onClosed,
}: {
  sceneKey: string;
  origin: () => DOMRect | null;
  place: string;
  timeZone: string;
  spotifyShow: string;
  onClosed: () => void;
}) {
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const [box, setBox] = useState<Box>(() => (still ? fullBox() : boxFrom(origin())));
  const [phase, setPhase] = useState<Phase>("opening");
  const [view, setView] = useState(() => viewFor(window.innerWidth, window.innerHeight));
  const [player, setPlayer] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchY = useRef<number | null>(null);
  const done = useRef(false);

  const key = parseKey(sceneKey);
  const scene = useMemo(() => buildScene(parseKey(sceneKey)), [sceneKey]);
  const sky = scene.base.find((r) => r[1] === 0)?.[3] ?? "#0b1024";
  const night = key.time === "night";

  // Open: grow from the tile to the whole screen.
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    window.dispatchEvent(new Event("dotcursor:reset"));
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => setBox(fullBox()));
    });
    const settle = setTimeout(() => {
      setPhase("open");
      setPlayer(true);
    }, still ? 200 : EASE_MS);
    closeRef.current?.focus({ preventScroll: true });
    const resize = () => {
      setView(viewFor(window.innerWidth, window.innerHeight));
      setBox((b) => (b.radius === 0 ? fullBox() : b));
    };
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      window.removeEventListener("resize", resize);
      root.style.overflow = before;
    };
  }, [still]);

  const close = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setPhase("closing");
    if (!still) setBox(boxFrom(origin()));
    setTimeout(onClosed, still ? 200 : EASE_MS);
  }, [onClosed, origin, still]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const stars = night ? SKY_STARS.filter((s) => s.y >= view.y) : [];

  return createPortal(
    <div
      className="saver"
      role="dialog"
      aria-modal="true"
      aria-label="The pixel scene, full screen"
      data-phase={phase}
      data-still={still || undefined}
      data-light={key.time === "day" || undefined}
      style={{
        top: box.top,
        left: box.left,
        width: box.width,
        height: box.height,
        borderRadius: box.radius,
        background: night ? shade(sky, 0.7) : sky,
      }}
      onTouchStart={(e) => {
        touchY.current = e.touches[0]?.clientY ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchY.current;
        const end = e.changedTouches[0]?.clientY;
        if (start != null && end != null && end - start > 80) close();
        touchY.current = null;
      }}
    >
      <svg
        className="saver__scene"
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        shapeRendering="crispEdges"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="saver-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? shade(sky, 0.7) : shade(sky, 0.94)} />
            <stop offset="1" stopColor={sky} />
          </linearGradient>
        </defs>
        {view.y < 0 ? <rect x={view.x} y={view.y} width={view.w} height={-view.y} fill="url(#saver-sky)" /> : null}
        {stars.map((s) => (
          <rect key={`${s.x}-${s.y}`} className={s.cls} x={s.x} y={s.y} width={1} height={1} fill="#ebe8d6" />
        ))}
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

      <div className="saver__ui">
        <Clocks place={place} timeZone={timeZone} />
        <div className="saver__player">
          {player && spotifyShow ? (
            <iframe
              title="Podcast player on Spotify"
              src={`https://open.spotify.com/embed/show/${encodeURIComponent(spotifyShow)}?utm_source=generator&theme=0`}
              width="100%"
              height="152"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            />
          ) : null}
        </div>
      </div>

      <button ref={closeRef} type="button" className="saver__close" onClick={close} aria-label="Close">
        <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
          <path d="M2 2l10 10M12 2L2 12" />
        </svg>
      </button>
    </div>,
    document.body,
  );
}
