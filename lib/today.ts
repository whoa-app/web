import { useSyncExternalStore } from "react";

/** A calendar date, as "2027-01-01". It has no time zone: each day opens at the visitor's own midnight. */
type Dated = { date: string };

const write = (d: Date) => `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;

/** For reviewing a day before it opens. `?preview=1` opens it, `?preview=2027-01-01` acts as if it were that date. */
const preview = () => new URLSearchParams(location.search).get("preview");
export const unlocked = () => preview() === "1";

/** The visitor's own date. Only for the browser. */
export const localDate = () => preview()?.match(/^\d{4}-\d{2}-\d{2}$/)?.[0] ?? write(new Date());

function watch(changed: () => void) {
  let timer = 0;
  // timers stop while a phone sleeps, so it also looks whenever the page is seen again
  const look = () => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    clearTimeout(timer);
    timer = window.setTimeout(look, midnight.getTime() - now.getTime() + 50);
    changed();
  };
  look();
  document.addEventListener("visibilitychange", look);
  addEventListener("focus", look);
  addEventListener("pageshow", look);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", look);
    removeEventListener("focus", look);
    removeEventListener("pageshow", look);
  };
}

/** The visitor's date, kept up to date. Null until it's known: the pages are built once, for every time zone. */
export const useDate = () => useSyncExternalStore(watch, localDate, () => null);

/** The newest day that has opened, and whether it's really today's. */
export function current<T extends Dated>(days: T[], date: string): { day: T; today: boolean } {
  const newest = [...days].sort((a, b) => b.date.localeCompare(a.date));
  const day = newest.find((d) => d.date <= date) ?? newest[newest.length - 1];
  return { day, today: day.date === date };
}

const time = (date: string) => Date.parse(`${date}T00:00:00Z`);

/** "31 December", with the year when it isn't the same as `from`. */
export const longDate = (date: string, from = date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: from.slice(0, 4) === date.slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  }).format(time(date));

/** "Tomorrow", "Today" or "Yesterday", or nothing for any other date. */
export const nearDate = (date: string, from: string) => ["Yesterday", "Today", "Tomorrow"][Math.round((time(date) - time(from)) / 864e5) + 1];
