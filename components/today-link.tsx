"use client";

import Link from "next/link";
import type { Preview } from "@/components/demo/days";
import { current, useDate } from "@/lib/today";

/** Straight into the visitor's own day. */
export function TodayLink({ days, className }: { days: Preview[]; className?: string }) {
  const date = useDate();
  if (!date) {
    return (
      <Link href="/explore" className={className}>
        Try the latest whoas
      </Link>
    );
  }
  const { day, today } = current(days, date);
  return (
    <Link href={`/${day.id}`} className={className}>
      Try {today ? "today’s" : "the latest"} whoas: {day.theme.toLowerCase()}
    </Link>
  );
}

/** "Today it’s space." */
export function TodayIs({ days }: { days: Preview[] }) {
  const date = useDate();
  if (!date) return null;
  const { day, today } = current(days, date);
  return (
    <span className="inline-block">
      {today ? "Today it’s" : "The latest is"} {day.theme.toLowerCase()}.
    </span>
  );
}

/** The start of a day's title: whose day it is. */
export function DayTitle({ id, days }: { id: string; days: Preview[] }) {
  const date = useDate();
  const now = date && current(days, date);
  return <span className="font-light">{!now || now.day.id !== id ? "A day full of whoas:" : now.today ? "Today’s whoas:" : "The latest whoas:"}</span>;
}
