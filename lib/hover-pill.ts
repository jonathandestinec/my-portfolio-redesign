import type { PointerEvent } from "react";

type Move = { host: HTMLElement; x: number; y: number };

const pending = new Map<HTMLElement, Move>();
let frame = 0;

/** Once a frame: read each host's box, then move its pill. Reads first, writes after. */
function flush() {
  frame = 0;
  const moves = Array.from(pending, ([pill, m]) => {
    const r = m.host.getBoundingClientRect();
    // The pill rests in the middle of its host; move it from there.
    return [pill, m.x - r.left - r.width / 2, m.y - r.top - r.height / 2] as const;
  });
  pending.clear();
  for (const [pill, x, y] of moves) pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
}

/**
 * Moves an element's `.hover-pill` to the mouse. Mouse only: touch and pen
 * never see the pill, so the page stays the same on phones.
 *
 * However fast the mouse sends events, the pill moves at most once a frame,
 * and only by transform, so the browser never re-lays out or repaints the
 * picture under it.
 */
export function followMouse(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const host = e.currentTarget;
  const pill = host.querySelector<HTMLElement>(":scope > .hover-pill");
  if (!pill) return;
  pending.set(pill, { host, x: e.clientX, y: e.clientY });
  if (!frame) frame = requestAnimationFrame(flush);
}
