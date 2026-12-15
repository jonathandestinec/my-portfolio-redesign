"use client";

import { useEffect, useRef } from "react";

const PRESSABLE = "a, button, summary, label, select, [role='button'], [role='tab'], [role='link']";
const TYPEABLE = "input, textarea, select, [contenteditable=''], [contenteditable='true']";
const PROJECT = ".slide__link, [data-cursor='project']";

/**
 * A small blue dot in place of the arrow, on computers with a mouse only.
 * It opens into a ring over things you can press and becomes a "View project"
 * pill over work slides. Text fields keep the normal cursor; with reduce
 * motion on, it follows instantly with no squeeze.
 */
export function DotCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!el || !fine.matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    root.classList.add("dot-cursor");

    const pos = { x: -100, y: -100, tx: -100, ty: -100 };
    let frame = 0;
    const tick = () => {
      const k = still.matches ? 1 : 0.35;
      pos.x += (pos.tx - pos.x) * k;
      pos.y += (pos.ty - pos.y) * k;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      frame = Math.abs(pos.tx - pos.x) + Math.abs(pos.ty - pos.y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (el.dataset.shown !== "true") {
        pos.x = pos.tx;
        pos.y = pos.ty;
        el.dataset.shown = "true";
      }
      const t = e.target instanceof Element ? e.target : null;
      const project = t?.closest(PROJECT);
      if (project && labelRef.current) {
        labelRef.current.textContent = project.getAttribute("data-cursor-label") ?? "View project ↗";
      }
      el.dataset.state = !t
        ? "dot"
        : t.closest(TYPEABLE)
          ? "hidden"
          : project
            ? "project"
            : t.closest(PRESSABLE)
              ? "ring"
              : "dot";
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => {
      el.dataset.shown = "false";
    };
    // Something new covered the page (the full-screen scene): drop any label.
    const reset = () => {
      el.dataset.state = "dot";
    };
    const down = () => {
      if (!still.matches) el.dataset.down = "true";
    };
    const up = () => {
      el.dataset.down = "false";
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("dotcursor:reset", reset);
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove("dot-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("dotcursor:reset", reset);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" data-state="dot" data-shown="false" aria-hidden="true">
      <span className="cursor__shape">
        <span ref={labelRef} className="cursor__label">
          View project ↗
        </span>
      </span>
    </div>
  );
}
