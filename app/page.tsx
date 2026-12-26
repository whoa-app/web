import { Heart } from "lucide-react";
import Link from "next/link";
import { Experience } from "@/components/experience";
import { Lit } from "@/components/lit";
import { Film } from "@/components/film";
import { LiveEye } from "@/components/live-eye";
import { Prompt } from "@/components/prompt";
import { Roll } from "@/components/roll";
import { SiteHeader } from "@/components/site-header";
import { SwipeDeck } from "@/components/swipe-deck";
import { WaitlistForm, WaitlistProvider } from "@/components/waitlist";

const SHOW_WITHOUT_JS = ".hero *{opacity:1!important;visibility:visible!important}.skip{display:none!important}";

export default function Home() {
  return (
    <WaitlistProvider>
      <noscript>
        <style>{SHOW_WITHOUT_JS}</style>
      </noscript>
      <SiteHeader />
      <main>
        <Experience />

        <section id="how" className="worlds">
          <Lit
            className="wrap display-lg"
            parts={[
              ["Eight billion people.", 300],
              ["One world.", 600],
              ["What if you could see it through", 300],
              ["everyone’s eyes?", 600],
            ]}
          />
          <div className="eyes">
            {[4, 0, 8, 2, 5, 7, 1, 6, 3].map((n) => (
              <LiveEye key={n} src={`/eye/world-${n}.webp`} />
            ))}
          </div>
          <p className="wrap display-md text-center text-balance">
            <span className="font-light">Every eye holds</span> another world.
          </p>
        </section>

        <Prompt />

        <section className="wrap swipe">
          <div className="min-w-0">
            <h2 className="display-lg">
              <span className="font-light">When one stops you,</span> swipe right.
            </h2>
            <p className="body mt-6">That&rsquo;s a whoa. It&rsquo;s how the best photo of the day gets found.</p>
          </div>
          <SwipeDeck />
        </section>

        <Roll />

        <Film />

        <section className="reason">
          <Lit
            className="wrap display-lg"
            parts={[
              ["It gives you a reason to", 300],
              ["look closer,", 600],
              ["every single day.", 300],
            ]}
          />
        </section>

        <section id="join" className="join">
          <div id="join-copy" className="join-copy">
            <h2 className="display-lg text-balance">
              <span className="font-light">Your ordinary day,</span> worth a second look.
            </h2>
            <WaitlistForm />
          </div>
        </section>
      </main>
      <footer className="foot">
        <span>whoa.social</span>
        <span className="foot-by">
          Crafted with <Heart role="img" aria-label="love" aria-hidden={false} fill="currentColor" strokeWidth={0} /> by Indrajit
        </span>
        <Link href="/credits">Photo credits</Link>
      </footer>
    </WaitlistProvider>
  );
}
