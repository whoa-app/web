import { Heart } from "lucide-react";
import Link from "next/link";
import { Experience } from "@/components/experience";
import { Lit } from "@/components/lit";
import { BigButton } from "@/components/play/big-button";
import { Deep } from "@/components/play/deep";
import { Listen } from "@/components/play/listen";
import { Moon } from "@/components/play/moon";
import { Yours } from "@/components/play/yours";
import { SiteHeader } from "@/components/site-header";
import { TryDay } from "@/components/try-day";
import { WaitlistForm, WaitlistProvider } from "@/components/waitlist";

const SHOW_WITHOUT_JS = ".hero *{opacity:1!important;visibility:visible!important}.skip{display:none!important}";

/** For anyone who needs a comparison. Delete this and <Comparison /> below to drop it. */
function Comparison() {
  return (
    <p className="body mt-5">
      <span>Remember StumbleUpon?</span> <span>That thrill of never knowing what&rsquo;s next.</span> <span>Five finds a day, then one of your own.</span>
    </p>
  );
}

export default function Home() {
  return (
    <WaitlistProvider>
      <noscript>
        <style>{SHOW_WITHOUT_JS}</style>
      </noscript>
      <SiteHeader />
      <main>
        <Experience />

        <BigButton>
          <h2 className="display-lg">Press it.</h2>
          <Comparison />
        </BigButton>

        <Lit
          className="wrap display-lg line"
          parts={[
            ["You didn’t search for", 300],
            ["any of that.", 600],
          ]}
        />

        <TryDay>
          <h2 className="display-lg">
            <span className="font-light">Here&rsquo;s a day.</span> Go on, try it.
          </h2>
          <p className="body mt-6">One theme, five things, the same for everyone. Today it&rsquo;s skylines.</p>
          <p className="mt-6 text-sm text-muted-foreground">This is a preview. whoa isn&rsquo;t out yet.</p>
        </TryDay>

        <Moon>
          <h2 className="display-lg">
            <span className="font-light">Another day,</span> space.
          </h2>
        </Moon>

        <Listen>
          <h2 className="display-lg">
            <span className="font-light">Another day,</span> sound.
          </h2>
          <p className="body mt-5">Close your eyes.</p>
        </Listen>

        <Deep>
          <h2 className="display-lg">
            <span className="font-light">Another day,</span> the deep.
          </h2>
          <p className="body mt-5">Keep scrolling. It&rsquo;s further than you think.</p>
        </Deep>

        <Lit
          className="wrap display-lg line"
          parts={[
            ["One theme a day. Five things.", 300],
            ["Then you’re done.", 600],
          ]}
        />

        <Yours>
          <h2 className="display-lg">
            <span className="font-light">Then it&rsquo;s your turn.</span> What last made you go whoa?
          </h2>
          <p className="body mt-6">Every day ends with you adding something. A photo, a video, a sentence.</p>
        </Yours>

        <section id="join" className="join">
          <div id="join-copy" className="join-copy">
            <h2 className="display-lg text-balance">
              <span className="font-light">Be here for</span> day one.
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
        <Link href="/credits">Credits</Link>
      </footer>
    </WaitlistProvider>
  );
}
