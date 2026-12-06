import { Suspense } from "react";
import Link from "next/link";
import { mailto } from "@/lib/mail";
import { WRAP, H2, ACTION, Eyebrow } from "@/components/house/ui";
import FeedbackLink from "../_components/FeedbackLink";
import { BASELINE_LIVE } from "../_data/event";
import { feedbackSubject } from "../_lib/meridian";

/** MQ-4: feedback first. The newsletter follows on the page; the Site Baseline link waits for BASELINE_LIVE. */
export default function Feedback() {
  return (
    <section id="feedback" className={`${WRAP} flex flex-col gap-6 py-16`}>
      <Eyebrow>Your feedback</Eyebrow>
      <h2 className={H2}>I’d value your feedback.</h2>
      <p className="m-0 max-w-[760px] text-lg leading-[1.6] text-sq-ink-muted">
        Solomon is still being built, and the people who keep machines running should shape how it works. If you run
        a line, fix equipment or manage a plant, tell me where this would break for you, and what would make it worth
        trusting.
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {/* Suspense: the subject reads ?src= on the client; the fallback is the same link with the board's subject. */}
        <Suspense
          fallback={
            <a href={mailto(feedbackSubject(null))} className={ACTION}>
              Write to Marshal
            </a>
          }
        >
          <FeedbackLink className={ACTION}>Write to Marshal</FeedbackLink>
        </Suspense>
        <a
          href="https://www.linkedin.com/in/marshalaldoph/"
          className="inline-flex min-h-11 items-center font-mono text-[13px] uppercase tracking-[0.14em] text-sq-ink hover:text-solomon-blue"
        >
          LinkedIn
        </a>
        {BASELINE_LIVE ? (
          <Link
            href="/solomon/baseline"
            className="inline-flex min-h-11 items-center font-semibold text-sq-ink underline underline-offset-4 hover:text-solomon-blue"
          >
            See the Site Baseline →
          </Link>
        ) : null}
      </div>
    </section>
  );
}
