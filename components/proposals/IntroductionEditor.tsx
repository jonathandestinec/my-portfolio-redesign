"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { deleteIntroductionAction, saveIntroductionAction } from "@/app/desk/actions";
import { CITIES, type City, fileKey, introductionGaps, MY_CITY, PAGE_LINK, SCENES, type IntroductionContent, type IntroFile, type IntroScene } from "@/lib/proposals/introduction-types";
import { Field, move, Panel, RowTools, TextList } from "./fields";

type Work = { key: string; name: string; summary: string };

const FILES: { kind: IntroFile; label: string; hint: string }[] = [
  { kind: "logo", label: "Their logo", hint: "Shown on their page, on white." },
  { kind: "mark", label: "Small logo", hint: "Optional. A simpler version for your list." },
  { kind: "card", label: "Photo card", hint: "The picture you send on WhatsApp. The link shows it too." },
];

/** Rows of titled text: what you noticed, and the steps you'd propose. */
function Rows<T extends object>({
  items,
  fields,
  blank,
  add,
  onChange,
}: {
  items: T[];
  fields: { key: keyof T & string; placeholder: string; long?: boolean }[];
  blank: T;
  add: string;
  onChange: (v: T[]) => void;
}) {
  return (
    <>
      {items.map((it, i) => (
        <div key={i} className="desk-subrow">
          <div className="desk-row-head">
            <span className="field__label">{i + 1}</span>
            <RowTools onUp={() => onChange(move(items, i, -1))} onDown={() => onChange(move(items, i, 1))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
          </div>
          {fields.map((f) => {
            const props = {
              className: `field__input${f.long ? " field__area" : ""}`,
              placeholder: f.placeholder,
              "aria-label": `${f.placeholder}, ${i + 1}`,
              value: String(it[f.key]),
              onChange: (e: { target: { value: string } }) => onChange(items.map((x, j) => (j === i ? { ...x, [f.key]: e.target.value } : x))),
            };
            return f.long ? <textarea key={f.key} rows={2} {...props} /> : <input key={f.key} {...props} />;
          })}
        </div>
      ))}
      <div className="actions">
        <button type="button" className="button button--pale" onClick={() => onChange([...items, { ...blank }])}>
          {add}
        </button>
      </div>
    </>
  );
}

/** Everything on one introduction: the research, their page, and what you send. */
export function IntroductionEditor({ id, initialBusiness, initial, catalog }: { id: string; initialBusiness: string; initial: IntroductionContent; catalog: Work[] }) {
  const [business, setBusiness] = useState(initialBusiness);
  const [c, setC] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify([initialBusiness, initial]));
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify([business, c]) !== saved;
  const set = <K extends keyof IntroductionContent>(k: K, v: IntroductionContent[K]) => setC((p) => ({ ...p, [k]: v }));
  const gaps = introductionGaps(business, c);
  const names = new Map(catalog.map((w) => [w.key, w]));

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () =>
    start(async () => {
      const r = await saveIntroductionAction(id, business, c);
      if (r.ok) {
        setSaved(JSON.stringify([business, c]));
        setMsg("Saved.");
      } else setMsg(r.error);
    });

  async function upload(kind: IntroFile, file: File) {
    const body = new FormData();
    body.append("file", file);
    setMsg("Uploading…");
    const res = await fetch(`/api/desk/introductions/${id}/file?kind=${kind}`, { method: "POST", body }).catch(() => null);
    const data = (await res?.json().catch(() => ({}))) as { key?: string; error?: string } | undefined;
    if (!res?.ok || !data?.key) return setMsg(data?.error ?? "Upload failed.");
    set(fileKey(kind), data.key);
    setMsg("Uploaded. Save to keep it.");
  }

  const text = (k: "shortName" | "contactName" | "offers" | "where" | "foundOn" | "foundUrl" | "whatsapp" | "checkedOn" | "idea" | "proposal" | "change" | "replyTo", label: string, hint?: string) => (
    <Field label={label} hint={hint}>
      <input className="field__input" value={c[k]} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );
  const area = (k: "opening" | "about" | "closing" | "message", label: string, rows: number, hint?: string) => (
    <Field label={label} hint={hint}>
      <textarea className="field__input field__area" rows={rows} value={c[k]} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );

  return (
    <div className="desk-grid">
      <div className="desk-main">
        <Panel title="The business">
          <div className="pp-fields">
            <Field label="Business name">
              <input className="field__input" value={business} onChange={(e) => setBusiness(e.target.value)} />
            </Field>
            {text("shortName", "Short name", "As you’d say it in a sentence.")}
            {text("contactName", "Speak to", "The page opens with “Hi” and this name.")}
            {text("offers", "What they sell")}
            {text("where", "Where they are")}
            {text("whatsapp", "Their WhatsApp")}
            {text("foundOn", "Found on", "e.g. Instagram")}
            {text("foundUrl", "Address of that page", "Starts with https://")}
            {text("checkedOn", "Last checked", "e.g. 22 Dec 2026")}
            <Field
              label="You’re based in"
              hint={JSON.stringify(c).includes(MY_CITY) ? `${MY_CITY} in your words becomes this.` : `Your words don’t use ${MY_CITY}, so this changes nothing.`}
            >
              <select className="field__input" value={c.basedIn} onChange={(e) => set("basedIn", e.target.value as City)}>
                {CITIES.map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </select>
            </Field>
          </div>
        </Panel>

        <Panel title="Pictures" sub="PNG, JPEG or WebP, up to 2 MB each.">
          {FILES.map((f) => (
            <div key={f.kind} className="desk-row-head">
              <span className="flex flex-col">
                <span className="medium">{f.label}</span>
                <span className="field__hint">{f.hint}</span>
              </span>
              <span className="desk-tools">
                {c[fileKey(f.kind)] ? (
                  <button type="button" className="text-link" onClick={() => set(fileKey(f.kind), null)}>
                    Remove
                  </button>
                ) : null}
                <label className="button button--pale">
                  {c[fileKey(f.kind)] ? "Replace" : "Upload"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    aria-label={f.label}
                    onChange={(e) => e.target.files?.[0] && upload(f.kind, e.target.files[0])}
                  />
                </label>
              </span>
            </div>
          ))}
          <Field label="Pixel scene">
            <select className="field__input" value={c.scene} onChange={(e) => set("scene", e.target.value as IntroScene)}>
              {SCENES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
        </Panel>

        <Panel title="Opening">
          {text("idea", "The idea", "One sentence, in large type under the greeting.")}
          {area("opening", "Hello", 4, `Who you are and why you’re writing. ${MY_CITY} becomes the city you picked. Blank lines start new paragraphs.`)}
        </Panel>

        <Panel title="What you noticed" sub="Kind and true: things you saw, not guesses. They see the title and the text; the rest is for you.">
          <Rows
            items={c.noticed}
            blank={{ title: "", text: "", seenIn: "", answer: "" }}
            fields={[
              { key: "title", placeholder: "What you noticed" },
              { key: "text", placeholder: "What it means for a customer", long: true },
              { key: "seenIn", placeholder: "Where you saw it" },
              { key: "answer", placeholder: "Your answer to it" },
            ]}
            add="Add something"
            onChange={(v) => set("noticed", v)}
          />
        </Panel>

        <Panel title="What you’d propose">
          {text("proposal", "In one line")}
          <Rows
            items={c.steps}
            blank={{ title: "", text: "" }}
            fields={[
              { key: "title", placeholder: "Step" },
              { key: "text", placeholder: "How it works", long: true },
            ]}
            add="Add step"
            onChange={(v) => set("steps", v)}
          />
        </Panel>

        <Panel title="What changes for them">
          {text("change", "In one line")}
          <TextList items={c.gains} onChange={(v) => set("gains", v)} placeholder="Something they gain" add="Add gain" />
        </Panel>

        <Panel title="Similar work" sub="Up to four. Say honestly what each one was.">
          {c.work.map((w, i) => (
            <div key={w.key} className="desk-subrow">
              <div className="desk-row-head">
                <span className="medium">{names.get(w.key)?.name ?? `${w.key} (removed from the site)`}</span>
                <RowTools onUp={() => set("work", move(c.work, i, -1))} onDown={() => set("work", move(c.work, i, 1))} onRemove={() => set("work", c.work.filter((_, j) => j !== i))} />
              </div>
              {(["note", "kind"] as const).map((k) => {
                const label = k === "note" ? "Why it’s close to what they need" : "What it was, e.g. Client project";
                return (
                  <input
                    key={k}
                    className="field__input"
                    placeholder={label}
                    aria-label={`${label}, ${i + 1}`}
                    value={w[k]}
                    onChange={(e) => set("work", c.work.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))}
                  />
                );
              })}
            </div>
          ))}
          {c.work.length < 4 ? (
            <div className="chips">
              {catalog
                .filter((w) => !c.work.some((x) => x.key === w.key))
                .map((w) => (
                  <button key={w.key} type="button" className="chip desk-chip" onClick={() => set("work", [...c.work, { key: w.key, note: "", kind: "" }])}>
                    + {w.name}
                  </button>
                ))}
            </div>
          ) : null}
        </Panel>

        <Panel title="Ending">
          {area("about", "Who they’d work with", 3)}
          {area("closing", "Last words", 3)}
          {text("replyTo", "Your WhatsApp number", "Where the button on their page goes. Not theirs.")}
        </Panel>

        <Panel title="The message">
          {area("message", "Sent under the card", 8, `${PAGE_LINK} becomes the real link when you copy it, and ${MY_CITY} the city you picked.`)}
        </Panel>
      </div>

      <aside className="desk-side">
        <div className="desk-sticky">
          <section className="card">
            <div className="card__body">
              <div className="actions">
                <button type="button" className="button" disabled={!dirty || pending} onClick={save}>
                  {pending ? "Saving…" : dirty ? "Save" : "Saved"}
                </button>
                <Link href={`/desk/introductions/${id}`} className="text-link">
                  Done
                </Link>
              </div>
              {msg ? (
                <span className="muted" role="status">
                  {msg}
                </span>
              ) : null}
              <p className="m-0 field__hint">Their page changes as soon as you save.</p>
              {gaps.length ? (
                <ul className="desk-problems" aria-label="Still to add">
                  {gaps.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              ) : null}
              <form
                action={deleteIntroductionAction.bind(null, id)}
                onSubmit={(e) => {
                  if (!confirm("Delete this introduction? Their link will stop working.")) e.preventDefault();
                }}
              >
                <button type="submit" className="text-link desk-plain">
                  Delete introduction
                </button>
              </form>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
