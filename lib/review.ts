/** Pure helpers for the Review screen. No network or model call. */

export interface ActiveTag {
  name: string;
  /** Notes in the window that carry it. */
  count: number;
  lastDate: string;
}

/** YYYY-MM-DD for `days` before the given date key. */
export function daysBefore(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d - days));
  return date.toISOString().slice(0, 10);
}

/** Tags used in the last `days` days up to `today`, most used first, then most recent. */
export function activeTags(
  entryTags: Record<string, { tags: { name: string }[] }>,
  today: string,
  days = 14,
  limit = 8,
): ActiveTag[] {
  const from = daysBefore(today, days);
  const byName = new Map<string, ActiveTag>();
  for (const [date, item] of Object.entries(entryTags)) {
    if (date < from || date > today) continue;
    for (const { name } of item.tags) {
      const current = byName.get(name);
      if (!current) byName.set(name, { name, count: 1, lastDate: date });
      else {
        current.count += 1;
        if (date > current.lastDate) current.lastDate = date;
      }
    }
  }
  return [...byName.values()]
    .sort((a, b) => b.count - a.count || (a.lastDate < b.lastDate ? 1 : a.lastDate > b.lastDate ? -1 : 0) || (a.name < b.name ? -1 : 1))
    .slice(0, limit);
}

/** "Dec 3" for a YYYY-MM-DD key, without time-zone drift. */
export function shortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}
