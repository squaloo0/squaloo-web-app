/* eslint-disable @next/next/no-img-element -- the kit's marks are static SVG; there is nothing to optimise */
/**
 * squaloo.com/studio: how Squaloo works with a business, and where (SQU-483).
 * The door for a business owner; the root is the vision. House register, built
 * from the shared house pieces.
 *
 * Copy rules: present tense; nothing claimed that is not true today (no client,
 * site or pilot); no pricing; no outside program, partner or AI vendor named.
 * The proof section points only at what the site already shows (/solomon,
 * /build, /measured). Writing to us uses the site's existing contact path, a
 * mailto with a subject.
 */
import type { Metadata } from "next";
import Link from "next/link";
import AppFooter from "@/components/AppFooter";
import SiteHeader from "@/components/house/SiteHeader";
import { ACTION, Eyebrow, H2, WRAP } from "@/components/house/ui";
import { brand } from "@/lib/brand";
import { mailto } from "@/lib/mail";

const TITLE = "Squaloo Studio: for your business.";
const DESCRIPTION =
  "How Squaloo works with a business: one job that matters, the tool that fits, every answer checked against your own records, and a team that runs it without us. On site across Los Angeles, Orange, Riverside, San Bernardino and Ventura counties.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  metadataBase: new URL("https://squaloo.com"),
  alternates: { canonical: "/studio" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/studio", siteName: "Squaloo", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true },
};

const SUBJECT = "Studio: a job for us";
const MONO_LABEL = "font-mono text-[11px] uppercase tracking-[0.2em]";

/** The engagement, read as a record: what a Studio engagement is, line by line. */
const record = [
  ["job", "one, chosen with you"],
  ["tool", "the one that fits, named and explained"],
  ["check", "against your own records"],
  ["custody", "your data stays with you"],
  ["done when", "your team runs it without us"],
] as const;

const steps = [
  {
    n: "01",
    t: "Pick one job that matters.",
    d: "We sit with the people who do the work and choose one job where a right answer, with its reasons, saves the most.",
    edge: "border-t-sq-sun",
  },
  {
    n: "02",
    t: "Use the tool that fits.",
    d: "We work across the major AI platforms and tell you which one fits which job, and why. No single vendor is load-bearing.",
    edge: "border-t-sq-sky",
  },
  {
    n: "03",
    t: "Check it against something real.",
    d: "Every answer is tested against your own records: the manual, the log, the person who knows. What it gets wrong is written down, not hidden.",
    edge: "border-t-sq-green",
  },
  {
    n: "04",
    t: "Hand it over.",
    d: "We leave when your team runs it without us: the setup written down, the checks still running, nothing locked to us.",
    edge: "border-t-sq-ink",
  },
];

const asks = [
  { k: "One job, named", t: "The task, who does it today, and what a good result looks like." },
  { k: "One person on your side", t: "Someone who knows the work and can say when an answer is wrong." },
  { k: "Your records, in your custody", t: "The documents and logs the job depends on. They stay with you; we work where they live." },
  { k: "Two success criteria", t: "Agreed in writing before we start, so we both know when it is done." },
];

export default function StudioPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-sq-ground font-sans text-sq-ink">
      <SiteHeader writeSubject={SUBJECT} />
      <main>
        {/* ── hero: the offer, and the engagement as a record ── */}
        <section className={`${WRAP} flex flex-wrap items-center gap-12 pb-20 pt-16 md:pt-24`}>
          <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-7">
            <Eyebrow>Squaloo · Studio</Eyebrow>
            <h1 className="m-0 font-display text-[44px] font-medium leading-[1.04] sm:text-[60px] lg:text-[68px]">
              AI on the work, <span className="font-semibold">your way</span>.
            </h1>
            <p className="m-0 max-w-[620px] font-display text-xl leading-[1.45] text-sq-ink-muted sm:text-2xl">
              Studio is how Squaloo works with a business. We put AI on one job that matters, check every answer
              against your own records, and leave your team running it.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a href={mailto(SUBJECT)} className={ACTION}>
                Tell us the job
              </a>
              <a
                href="#how"
                className="inline-flex min-h-11 items-center rounded-full border border-sq-rule px-5 py-3 text-sm font-semibold text-sq-ink hover:border-sq-ink"
              >
                How it works ↓
              </a>
            </div>
          </div>

          <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4 rounded-2xl bg-sq-ground-ink p-7 font-mono text-sq-ink-paper sm:p-8">
            <div className="flex items-center justify-between gap-4 text-xs tracking-[0.2em] text-sq-label-paper">
              <span>A STUDIO ENGAGEMENT</span>
              <img src={brand.spiralPaper} alt="" className="h-5 w-5" />
            </div>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm leading-[1.5]">
              {record.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-sq-label-paper">{k}</dt>
                  <dd className="m-0">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── how we work ── */}
        <section id="how" className="scroll-mt-20 border-y border-sq-rule bg-sq-card">
          <div className={`${WRAP} flex flex-col gap-8 py-20`}>
            <div className="flex flex-col gap-3">
              <Eyebrow>How we work</Eyebrow>
              <h2 className={`${H2} max-w-[820px]`}>Four steps, and then you run it.</h2>
            </div>
            <ol className="m-0 grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((s) => (
                <li key={s.n} className={`flex flex-col gap-3 rounded-2xl border-t-[12px] bg-sq-ground p-6 ${s.edge}`}>
                  <span className={`${MONO_LABEL} text-sq-label`}>{s.n}</span>
                  <h3 className="m-0 text-[20px] font-extrabold leading-[1.25]">{s.t}</h3>
                  <p className="m-0 text-base leading-[1.55] text-sq-ink-muted">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── the ask: what we need from a business ── */}
        <section className={`${WRAP} flex flex-col gap-8 py-20`}>
          <div className="flex flex-col gap-3">
            <Eyebrow>What we ask of you</Eyebrow>
            <h2 className={`${H2} max-w-[820px]`}>Four things, before we start.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {asks.map((a, i) => (
              <div key={a.k} className="flex flex-col gap-2 rounded-lg border border-sq-rule bg-sq-card p-[22px]">
                <span className={`${MONO_LABEL} text-sq-label`}>0{i + 1}</span>
                <div className="text-base font-extrabold leading-[1.3]">{a.k}</div>
                <p className="m-0 text-base leading-[1.5] text-sq-ink-muted">{a.t}</p>
              </div>
            ))}
          </div>
          <p className="m-0 max-w-[820px] font-display text-[22px] leading-[1.4] sm:text-[26px]">
            Any model. Any body. <span className="font-semibold">Your custody.</span>
          </p>
        </section>

        {/* ── proof: what we build, and how; only what the site already shows ── */}
        <section className="bg-sq-ground-ink text-sq-ink-paper">
          <div className={`${WRAP} flex flex-col gap-8 py-20`}>
            <div className="flex flex-col gap-3">
              <div className={`flex items-center gap-2.5 ${MONO_LABEL} text-sq-label-paper`}>
                <img src={brand.tilePaper} alt="" className="h-3.5 w-3.5" />
                <span>When no tool fits</span>
              </div>
              <h2 className="m-0 max-w-[820px] font-display text-[32px] font-medium leading-[1.1] sm:text-[40px]">
                We build one, and we show how.
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Link href="/solomon" className="flex flex-col gap-3 rounded-xl bg-solomon-blue p-[26px] text-on-solomon-blue">
                <span className={MONO_LABEL}>Solomon · what we build</span>
                <span className="text-xl font-extrabold leading-[1.25]">Answers at the machine, offline.</span>
                <span className="text-sm leading-normal">
                  On hardware the plant owns. Every answer shows who said it and which page agrees. →
                </span>
              </Link>
              <Link href="/build" className="flex flex-col gap-3 rounded-xl border-2 border-sq-rule-ink p-[26px]">
                <span className={`${MONO_LABEL} text-sq-label-paper`}>The build · how we build</span>
                <span className="text-xl font-extrabold leading-[1.25]">A human gate on every change.</span>
                <span className="text-sm leading-normal text-sq-ink-muted-paper">
                  AI engineering agents do the labor under a written charter; a person reviews every change. →
                </span>
              </Link>
              <Link href="/measured" className="flex flex-col gap-3 rounded-xl border-2 border-sq-rule-ink p-[26px]">
                <span className={`${MONO_LABEL} text-sq-label-paper`}>Measured · how we check</span>
                <span className="text-xl font-extrabold leading-[1.25]">The ruler, with the misses.</span>
                <span className="text-sm leading-normal text-sq-ink-muted-paper">
                  What we measure, how to re-run it, and where we were wrong, as dated records. →
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── where ── */}
        <section className={`${WRAP} flex flex-wrap items-baseline justify-between gap-6 border-b border-sq-rule py-14`}>
          <Eyebrow>Where</Eyebrow>
          <p className="m-0 max-w-[820px] flex-[1_1_480px] font-display text-[22px] leading-[1.4] sm:text-[26px]">
            On site across Los Angeles, Orange, Riverside, San Bernardino and Ventura counties.
          </p>
        </section>

        {/* ── write to us: the site's existing contact path ── */}
        <section id="contact" className={`${WRAP} py-16`}>
          <div className="flex flex-col gap-5 rounded-[20px] border border-sq-rule bg-sq-card p-8 sm:p-12">
            <Eyebrow>Write to us</Eyebrow>
            <h2 className={H2}>Have a job in mind?</h2>
            <p className="m-0 max-w-[760px] text-lg leading-[1.55] text-sq-ink-muted sm:text-xl">
              Tell us what it is, who does it today, and where your business is.
            </p>
            <div>
              <a href={mailto(SUBJECT)} className={ACTION}>
                Write to Marshal
              </a>
            </div>
          </div>
        </section>
      </main>
      <AppFooter register="squaloo" />
    </div>
  );
}
