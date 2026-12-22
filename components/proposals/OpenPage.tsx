/**
 * Opens a client's page as me, so the visit isn't counted even when the desk is open on another
 * address. A form, not a link: there is no marked address to copy and send to them by mistake.
 * `action` and `ticket` come from openAsMe() on the server.
 */
export function OpenPage({ action, ticket, label }: { action: string; ticket: string; label: string }) {
  return (
    <form action={action} method="post" target="_blank">
      <input type="hidden" name="ticket" value={ticket} />
      <button type="submit" className="text-link desk-plain">
        {label}
      </button>
    </form>
  );
}
