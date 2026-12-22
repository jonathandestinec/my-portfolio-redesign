import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DeskHeader, NotSetUp, SignInFirst } from "@/components/proposals/DeskChrome";
import { IntroductionEditor } from "@/components/proposals/IntroductionEditor";
import { workCatalog } from "@/lib/proposals/content";
import { proposalsConfigured } from "@/lib/proposals/db";
import { getIntroduction } from "@/lib/proposals/introductions";
import { currentOwner } from "@/lib/proposals/owner";

export const instant = false;

async function EditIntroduction({ params }: PageProps<"/desk/introductions/[id]/edit">) {
  await connection();
  if (!proposalsConfigured()) return <NotSetUp />;
  if (!(await currentOwner())) return <SignInFirst />;
  const { id } = await params;
  const r = await getIntroduction(id);
  if (!r) notFound();
  return (
    <div className="desk-wrap desk-wrap--wide">
      <DeskHeader
        crumbs={[
          { href: "/desk/introductions", label: "Introductions" },
          { href: `/desk/introductions/${id}`, label: r.business || "Unnamed business" },
          { label: "Edit" },
        ]}
      />
      <IntroductionEditor
        id={id}
        initialBusiness={r.business}
        initial={r.content}
        catalog={workCatalog().map((w) => ({ key: w.key, name: w.name, summary: w.summary }))}
      />
    </div>
  );
}

export default function Page(props: PageProps<"/desk/introductions/[id]/edit">) {
  return (
    <Suspense fallback={null}>
      <EditIntroduction {...props} />
    </Suspense>
  );
}
