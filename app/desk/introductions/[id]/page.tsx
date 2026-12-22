import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { CopyButton } from "@/components/proposals/CopyButton";
import { DeskHeader, NotSetUp, SignInFirst } from "@/components/proposals/DeskChrome";
import { IntroMark } from "@/components/proposals/IntroMark";
import { OpenPage } from "@/components/proposals/OpenPage";
import { ago } from "@/lib/proposals/ago";
import { proposalsConfigured } from "@/lib/proposals/db";
import { fillCity, foundLabel, INTRO_STATUS_LABEL, introductionGaps, introStatus, PAGE_LINK, webUrl } from "@/lib/proposals/introduction-types";
import { getIntroduction, introductionUrl } from "@/lib/proposals/introductions";
import { currentOwner } from "@/lib/proposals/owner";
import { formatDate } from "@/lib/proposals/snapshot";
import { openAsMe } from "@/lib/proposals/visits";
import { introductionSentAction, proposalFromIntroductionAction } from "../../actions";

export const instant = false;

function Head({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="section__head">
      <h2 className="section__title">{title}</h2>
      {sub ? <p className="section__sub">{sub}</p> : null}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="card__body intro-step">
      <h2 className="section__title">
        <span className="muted">{n}</span> {title}
      </h2>
      {children}
    </div>
  );
}

async function Introduction({ params }: PageProps<"/desk/introductions/[id]">) {
  await connection();
  if (!proposalsConfigured()) return <NotSetUp />;
  if (!(await currentOwner())) return <SignInFirst />;
  const { id } = await params;
  const r = await getIntroduction(id);
  if (!r) notFound();
  const c = fillCity(r.content);
  const status = introStatus(r, r.views);
  const gaps = introductionGaps(r.business, c);
  const url = introductionUrl(r);
  const message = c.message.replaceAll(PAGE_LINK, url);
  const found = foundLabel(c);
  const foundUrl = webUrl(c.foundUrl);
  const noticed = c.noticed.filter((n) => n.title.trim());
  const facts: [string, ReactNode][] = [
    ["Speak to", c.contactName],
    ["Where", c.where],
    [
      "Found on",
      foundUrl ? (
        <a href={foundUrl} className="text-link intro-found-on" target="_blank" rel="noreferrer">
          {found}
        </a>
      ) : c.foundUrl ? (
        found
      ) : (
        ""
      ),
    ],
    ["WhatsApp", c.whatsapp],
    ["Checked", c.checkedOn],
  ];

  return (
    <div className="desk-wrap desk-wrap--wide">
      <DeskHeader crumbs={[{ href: "/desk/introductions", label: "Introductions" }, { label: r.business || "Unnamed business" }]} />
      <div className="desk-grid">
        <div className="desk-main">
          <section className="card">
            <div className="card__body">
              <div className="intro-who">
                <IntroMark row={r} />
                <div className="intro-who__text">
                  <Head title={r.business || "Unnamed business"} sub={c.offers || undefined} />
                </div>
                <span className={`desk-status${status === "opened" ? " desk-status--viewed" : ""}`}>{INTRO_STATUS_LABEL[status]}</span>
              </div>
              <dl className="facts">
                {facts
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="facts__row">
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          </section>

          <section className="card">
            <div className="card__body">
              <Head title="What we found" sub="Each problem, where it was seen, and what we’d do about it." />
            </div>
            {noticed.length ? (
              <ol className="intro-found">
                {noticed.map((n) => (
                  <li key={n.title}>
                    <div className="flex flex-col gap-1">
                      <h3 className="section__title">{n.title}</h3>
                      {n.seenIn ? <p className="m-0 muted text-[14px]">{n.seenIn}</p> : null}
                    </div>
                    {n.answer ? (
                      <p className="m-0 text-pretty">
                        <span className="muted">Our answer:</span> {n.answer}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : null}
          </section>

          <section className="card">
            <div className="card__body">
              <Head title="The page they see" sub="Private. Only people with the link can open it." />
              <div className="actions">
                <CopyButton text={url} label="Copy link" />
                <OpenPage {...openAsMe(url)} label="Open the page" />
                <Link href={`/desk/introductions/${id}/edit`} className="text-link">
                  Edit the words
                </Link>
              </div>
              {gaps.length ? (
                <div>
                  <p className="m-0 field__hint">Still to add before you send it:</p>
                  <ul className="desk-problems">
                    {gaps.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </section>

          <section className="card">
            <div className="card__body">
              <Head
                title="When they reply"
                sub={r.proposalId ? "A proposal was started from this." : "Carries the business, the problems and the contact into a proposal."}
              />
              {r.proposalId ? (
                <div className="actions">
                  <Link href={`/desk/${r.proposalId}`} className="button button--pale">
                    Open proposal
                  </Link>
                </div>
              ) : (
                <form action={proposalFromIntroductionAction.bind(null, id)}>
                  <button type="submit" className="button button--pale">
                    Start a proposal
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>

        <aside className="desk-side">
          <section className="card">
            {c.cardKey ? (
              // eslint-disable-next-line @next/next/no-img-element -- private file, served through the desk
              <img src={`/api/desk/introductions/${id}/file?kind=card&v=${c.cardKey.slice(-16)}`} alt={`Photo card for ${r.business}`} className="intro-card" />
            ) : null}
            <Step n={1} title="Send the photo card">
              {c.cardKey ? (
                <div>
                  <a href={`/api/desk/introductions/${id}/file?kind=card&download=1`} className="button button--pale" download>
                    Download card
                  </a>
                </div>
              ) : (
                <p className="m-0 muted">
                  No card yet.{" "}
                  <Link href={`/desk/introductions/${id}/edit`} className="text-link">
                    Add it
                  </Link>
                </p>
              )}
            </Step>
            <Step n={2} title="Send the message under it">
              <p className="m-0 muted intro-message">{c.message}</p>
              <div>
                <CopyButton text={message} label="Copy message" />
              </div>
            </Step>
            <Step n={3} title="Note that it went">
              {r.sentAt ? (
                <>
                  <p className="m-0">Sent {formatDate(r.sentAt)}</p>
                  <p className="m-0 muted" role="status">
                    {r.views ? `Opened ${r.views} time${r.views === 1 ? "" : "s"}, last ${ago(r.lastViewedAt!)}.` : "Not opened yet."}
                  </p>
                  <p className="m-0 field__hint">Your own visits aren’t counted on any phone or computer where you’ve opened the desk.</p>
                  <form action={introductionSentAction.bind(null, id, false)}>
                    <button type="submit" className="text-link desk-plain">
                      It hasn’t gone yet
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <form action={introductionSentAction.bind(null, id, true)}>
                    <button type="submit" className="button">
                      Mark as sent
                    </button>
                  </form>
                  <p className="m-0 field__hint">After that, this shows when they open the page.</p>
                </>
              )}
            </Step>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default function Page(props: PageProps<"/desk/introductions/[id]">) {
  return (
    <Suspense fallback={null}>
      <Introduction {...props} />
    </Suspense>
  );
}
