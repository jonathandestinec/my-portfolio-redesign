import type { PointerEvent } from "react";

/**
 * Moves an element's `.hover-pill` to the mouse. Mouse only: touch and pen
 * never see the pill, so the page stays the same on phones.
 */
export function followMouse(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--hint-x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--hint-y", `${e.clientY - r.top}px`);
}
