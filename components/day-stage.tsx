"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useState } from "react";
import type { Preview } from "@/components/demo/days";
import { TodayLink } from "@/components/today-link";
import { Demo, useRoomy } from "@/components/try-day";
import { buttonVariants } from "@/components/ui/button";
import { longDate, nearDate, unlocked, useDate } from "@/lib/today";
import { cn } from "cn";

type Props = { day: Preview; days: Preview[]; children: React.ReactNode };

/** One day by itself: straight into it on a phone, beside a few words where there's room. Before it opens, a page that says when. */
export function DayStage({ day, days, children }: Props) {
  const router = useRouter();
  const roomy = useRoomy();
  // until the visitor's date is known, there's no telling which of these to show
  const date = useDate();
  const [open, setOpen] = useState(false);
  if (date && !open && (date >= day.date || unlocked())) setOpen(true);
  const close = useCallback(() => router.push("/"), [router]);

  // the page behind a day holds still, only while the day is on screen
  useLayoutEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.dataset.day = "";
    return () => {
      delete html.dataset.day;
    };
  }, [open]);

  if (date && !open) return <Soon day={day} days={days} date={date} />;
  return (
    <main className="day">
      <div className="wrap try">
        <div className="try-words day-words" data-wait={!date || undefined}>
          {children}
        </div>
        <div className="phone">
          <div className="phone-screen">{open && roomy && <Demo day={day.id} active />}</div>
        </div>
      </div>
      <div className="day-full">{open && !roomy && <Demo day={day.id} active onClose={close} />}</div>
    </main>
  );
}

function Soon({ day, days, date }: { day: Preview; days: Preview[]; date: string }) {
  const near = nearDate(day.date, date);
  return (
    <main className="soon">
      <Image src={day.cover} alt="" fill priority sizes="100vw" />
      <Link href="/" className="soon-mark text-xl leading-none font-semibold">
        whoa
      </Link>
      <div className="soon-words">
        <p className="text-[0.9375rem] font-medium">Opens {near ? near.toLowerCase() : longDate(day.date, date)}</p>
        <h1 className="display-lg mt-3">{day.theme}.</h1>
        <p className="body mt-5">{near ? "Come back at midnight." : "Not long now."} There&rsquo;s plenty to see until then.</p>
        <TodayLink days={days} className={cn(buttonVariants({ variant: "cream", size: "xl", className: "mt-8" }))} />
        <Link href="/explore" className="soon-all">
          Explore every day
        </Link>
      </div>
    </main>
  );
}
