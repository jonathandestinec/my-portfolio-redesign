"use client";

import type { ReactNode } from "react";

/** Form pieces shared by the desk editors. */

export function move<T>(list: T[], i: number, by: number): T[] {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint ? <span className="field__hint">{hint}</span> : null}
    </label>
  );
}

export function Panel({ title, sub, children, id }: { title: string; sub?: string; children: ReactNode; id?: string }) {
  return (
    <section className="card" id={id}>
      <div className="card__body">
        <div className="section__head">
          <h2 className="section__title">{title}</h2>
          {sub ? <p className="section__sub">{sub}</p> : null}
        </div>
        {children}
      </div>
    </section>
  );
}

export function RowTools({ onUp, onDown, onRemove }: { onUp: () => void; onDown: () => void; onRemove: () => void }) {
  return (
    <span className="desk-tools">
      <button type="button" className="text-link" onClick={onUp} aria-label="Move up">
        ↑
      </button>
      <button type="button" className="text-link" onClick={onDown} aria-label="Move down">
        ↓
      </button>
      <button type="button" className="text-link" onClick={onRemove}>
        Remove
      </button>
    </span>
  );
}

/** An editable list of short lines (objectives, out of scope, acceptance criteria). */
export function TextList({ items, onChange, placeholder, add }: { items: string[]; onChange: (v: string[]) => void; placeholder: string; add: string }) {
  return (
    <>
      {items.length ? (
        <ul className="desk-lines">
          {items.map((it, i) => (
            <li key={i} className="desk-row-head">
              <input className="field__input" placeholder={placeholder} value={it} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
              <RowTools onUp={() => onChange(move(items, i, -1))} onDown={() => onChange(move(items, i, 1))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
            </li>
          ))}
        </ul>
      ) : null}
      <div className="actions">
        <button type="button" className="button button--pale" onClick={() => onChange([...items, ""])}>
          {add}
        </button>
      </div>
    </>
  );
}
