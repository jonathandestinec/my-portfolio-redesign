import { gateEnv, openTicket } from "@/lib/admin-gate";

/**
 * Opens a business's page as me, so the visit isn't counted even when the desk is open on another
 * address. A form, not a link: there is no marked address to copy and send to them by mistake.
 */
export function OpenPage({ url }: { url: string }) {
  const { origin, pathname } = new URL(url);
  return (
    <form action={`${origin}/api${pathname}/mine`} method="post" target="_blank">
      <input type="hidden" name="ticket" value={openTicket(pathname.split("/").at(-1)!, gateEnv()) ?? ""} />
      <button type="submit" className="text-link desk-plain">
        Open the page
      </button>
    </form>
  );
}
