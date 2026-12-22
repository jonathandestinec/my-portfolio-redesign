import type { IntroductionRow } from "@/lib/proposals/schema";

/** The business's small logo in the desk, or its initials. */
export function IntroMark({ row }: { row: Pick<IntroductionRow, "id" | "business" | "content"> }) {
  const { markKey, logoKey } = row.content;
  const kind = markKey ? "mark" : logoKey ? "logo" : null;
  return kind ? (
    // eslint-disable-next-line @next/next/no-img-element -- private file, served through the desk
    <img src={`/api/desk/introductions/${row.id}/file?kind=${kind}&v=${(markKey ?? logoKey)!.slice(-16)}`} alt="" className="pp-logo intro-mark" />
  ) : (
    <span className="pp-logo pp-logo--initials" aria-hidden="true">
      {row.business.slice(0, 2).toUpperCase() || "?"}
    </span>
  );
}
