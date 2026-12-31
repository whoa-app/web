import type { Metadata } from "next";
import Link from "next/link";
import { DayStage } from "@/components/day-stage";
import { days, previews } from "@/components/demo/days";
import { DayTitle } from "@/components/today-link";
import { WaitlistForm, WaitlistProvider } from "@/components/waitlist";

/** What a day's own page tells search engines and shared links. */
export function dayMetadata(day: string): Metadata {
  const { id, theme, share } = days[day];
  const title = `${theme} | A day of whoa`;
  const images = [{ url: share.image, width: 1200, height: 630, alt: share.alt }];
  return {
    title,
    description: share.description,
    alternates: { canonical: `/${id}` },
    openGraph: { title, description: share.description, url: `/${id}`, siteName: "whoa", type: "website", images },
    twitter: { card: "summary_large_image", title, description: share.description, images },
  };
}

/** One day at its own address. Each has a small file in app/. */
export function DayPage({ day }: { day: string }) {
  const { id, date, theme, cover } = days[day];
  return (
    <WaitlistProvider>
      <noscript>
        <style>{".day-words{all:revert!important;opacity:1!important}.day-full{display:none!important}"}</style>
      </noscript>
      <DayStage day={{ id, date, theme, cover }} days={previews}>
        <Link href="/" className="-m-3 inline-block p-3 text-xl leading-none font-semibold">
          whoa
        </Link>
        <h1 className="display-lg mt-10">
          <DayTitle id={id} days={previews} /> {theme.toLowerCase()}.
        </h1>
        <p className="body mt-6 text-balance">One theme, five things, the same for everyone. Go on, try it.</p>
        <WaitlistForm className="mt-9" />
        <p className="mt-6 text-sm text-muted-foreground">
          This is a preview. whoa isn&rsquo;t out yet.{" "}
          <Link href="/credits" className="underline decoration-foreground/40 underline-offset-[0.2em]">
            Credits
          </Link>
        </p>
      </DayStage>
    </WaitlistProvider>
  );
}
