import type { Metadata } from "next";
import Link from "next/link";
import { previews } from "@/components/demo/days";
import { Timeline } from "@/components/timeline";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const title = "Explore every day | whoa";
const description = "Every day, a new theme full of whoas, the same for everyone. Pick a day and try it.";
const images = [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "What makes you go whoa?" }];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/explore" },
  openGraph: { title, description, url: "/explore", siteName: "whoa", type: "website", images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function Page() {
  return (
    <main className="wrap explore">
      <noscript>
        <style>{"[data-wait]{opacity:1!important}"}</style>
      </noscript>
      <header className="explore-top">
        <Link href="/" className="-m-3 p-3 text-xl leading-none font-semibold">
          whoa
        </Link>
        <Link href="/#join" className={cn(buttonVariants({ variant: "cream", size: "xl", className: "h-11" }))}>
          Join the waitlist
        </Link>
      </header>
      <h1 className="display-lg">
        <span className="font-light">Every day,</span> new whoas.
      </h1>
      <Timeline days={previews} />
    </main>
  );
}
