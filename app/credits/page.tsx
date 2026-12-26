import type { Metadata } from "next";
import Link from "next/link";
import { CREDITS } from "@/lib/credits";

export const metadata: Metadata = { title: "Photo credits | whoa" };

const LICENCES = [
  { cc0: false, name: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
  { cc0: true, name: "CC0", url: "https://creativecommons.org/publicdomain/zero/1.0/" },
];

export default function CreditsPage() {
  return (
    <main className="wrap credits">
      <Link href="/" className="-m-3 inline-block p-3 text-xl leading-none font-semibold no-underline!">
        whoa
      </Link>
      <h1 className="display-md mt-20">Photo credits</h1>
      <p className="body mt-5">
        Every photo on this site, including the small ones that make up the eye, was cropped, resized and colour graded. Other changes are listed with
        each one. The photographers don&rsquo;t endorse whoa.
      </p>
      {LICENCES.map((l) => (
        <section key={l.name} className="mt-14">
          <h2 className="mb-4 text-lg font-medium">
            <a href={l.url}>{l.name}</a>
          </h2>
          <ul>
            {CREDITS.filter((c) => c.cc0 === l.cc0).map((c) => (
              <li key={c.url}>
                <a href={c.url}>{c.title}</a> by {c.by}
                {c.note && <span className="block text-sm leading-normal text-muted-foreground">Changes: {c.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
