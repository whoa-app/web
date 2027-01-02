import type { Metadata } from "next";
import Link from "next/link";
import { CREDITS, SOURCES, type Licence } from "@/lib/credits";

export const metadata: Metadata = { title: "Credits | whoa" };

const LICENCES: Record<Licence, string> = {
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "Public domain": "https://creativecommons.org/publicdomain/mark/1.0/",
  "Pexels licence": "https://www.pexels.com/license/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 2.5": "https://creativecommons.org/licenses/by/2.5/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

export default function CreditsPage() {
  return (
    <main className="wrap credits">
      <Link href="/" className="-m-3 inline-block p-3 text-xl leading-none font-semibold no-underline!">
        whoa
      </Link>
      <h1 className="display-md mt-20">Credits</h1>
      <p className="body mt-5">
        The pictures on this site, including the small ones that make up the eye, were cropped, resized and colour graded. Other changes are listed
        with each one. Some videos have sound that was added later, and each one says so. The notes on the illusions wheel and the music on the ocean
        video are our own. Nobody here endorses whoa.
      </p>
      <p className="body mt-4">
        The page links to <a href="https://earth.nullschool.net/">earth.nullschool.net</a> by Cameron Beccario, the skyline day to{" "}
        <a href="https://1940s.nyc/">1940s.nyc</a> by Julian Boilen, the space day to{" "}
        <a href="https://www.joshworth.com/dev/pixelspace/pixelspace_solarsystem.html">If the Moon Were Only 1 Pixel</a> by Josh Worth, and the illusions day to{" "}
        <a href="https://illusionoftheyear.com/2016/06/ambiguous-cylinder-illusion/">Ambiguous Cylinder Illusion</a> by Kokichi Sugihara. The tube on that card is our own drawing, made with his method. The music day links to{" "}
        <a href="https://musiclab.chromeexperiments.com/Song-Maker/">Song Maker</a> by Google Creative Lab, Yotam Mann and Use All Five. None has any connection to whoa.
      </p>
      <section className="mt-14">
        <h2 className="mb-4 text-lg font-medium">Where the facts come from</h2>
        <ul>
          {SOURCES.map((s) => (
            <li key={s.claim}>
              {s.claim}
              <span className="block text-sm leading-normal text-muted-foreground">
                {s.from.map((f, i) => (
                  <span key={f.url}>
                    {i > 0 && ", "}
                    <a href={f.url}>{f.name}</a>
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </section>
      {Object.entries(LICENCES).map(([name, url]) => (
        <section key={name} className="mt-14">
          <h2 className="mb-4 text-lg font-medium">
            <a href={url}>{name}</a>
          </h2>
          <ul>
            {CREDITS.filter((c) => c.licence === name).map((c) => (
              <li key={c.url}>
                <a href={c.url}>{c.title}</a>
                {c.by && ` by ${c.by}`}
                {c.note && <span className="block text-sm leading-normal text-muted-foreground">Changes: {c.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
