import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DeskHeader, DeskTabs, NotSetUp, SignInFirst } from "@/components/proposals/DeskChrome";
import { IntroMark } from "@/components/proposals/IntroMark";
import { ago } from "@/lib/proposals/ago";
import { proposalsConfigured } from "@/lib/proposals/db";
import { INTRO_STATUS_LABEL, introStatus } from "@/lib/proposals/introduction-types";
import { listIntroductions } from "@/lib/proposals/introductions";
import { currentOwner } from "@/lib/proposals/owner";
import { createIntroductionAction } from "../actions";

export const instant = false;

async function IntroductionList() {
  await connection();
  if (!proposalsConfigured()) return <NotSetUp />;
  if (!(await currentOwner())) return <SignInFirst />;
  const items = await listIntroductions();
  return (
    <div className="desk-wrap">
      <DeskHeader
        crumbs={[{ label: "Introductions" }]}
        actions={
          <form action={createIntroductionAction}>
            <button type="submit" className="button">
              New introduction
            </button>
          </form>
        }
      />
      <DeskTabs current="/desk/introductions" />
      {items.length ? (
        <ul className="list">
          {items.map((r) => {
            const status = introStatus(r, r.views);
            const n = r.content.noticed.length;
            return (
              <li key={r.id}>
                <Link href={`/desk/introductions/${r.id}`} className="list__row-link intro-row">
                  <IntroMark row={r} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="medium truncate">{r.business || "Unnamed business"}</span>
                    <span className="muted text-[14px] truncate">
                      {[r.content.where, n ? `${n} thing${n === 1 ? "" : "s"} noticed` : "", r.lastViewedAt ? `opened ${ago(r.lastViewedAt)}` : ""]
                        .filter(Boolean)
                        .join(" · ") || "Nothing written yet"}
                    </span>
                  </span>
                  <span className={`desk-status${status === "opened" ? " desk-status--viewed" : ""}`}>{INTRO_STATUS_LABEL[status]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="card">
          <div className="card__body">
            <p className="m-0 medium">No introductions yet</p>
            <p className="m-0 muted">For a business you haven’t spoken to. Write what you noticed and what you’d do, then send them a card and their own page.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <IntroductionList />
    </Suspense>
  );
}
