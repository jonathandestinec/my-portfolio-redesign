import { formatDate } from "./snapshot";

/** "5 min ago", "3 h ago", then the date. For the desk's lists. */
export function ago(d: Date): string {
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours} h ago`;
  return formatDate(d);
}
