/* eslint-disable @next/next/no-img-element -- the kit's linework is static SVG; there is nothing to optimise */
/**
 * /solomon/baseline: the Site Baseline request page (SQU-470, rulings SB-1 to
 * SB-12). One reader, the maintenance or plant leader at one site; one job, a
 * request that books a call. No checkout, no fee figure (SB-5), no industry
 * stats or dollar figures until sourced (SB-9). Sections in SB-8's order:
 * headline, how it works, what the report shows, the credit, the form.
 * The copy is the red-teamed text Marshal approved on Dec 4; change it there first.
 */
import Link from "next/link";
import AppFooter from "@/components/AppFooter";
import { brand, HOUSE_URL } from "@/lib/brand";
import { missingKeys } from "@/lib/baseline";
import RequestForm from "./RequestForm";

export const metadata = {
  title: "Site Baseline · Solomon by Squaloo",
  description:
    "See where your technicians’ time goes, before you commit to a box. The Solomon Site Baseline: 30 days, one site, up to 20 machines.",
};

const WRAP = "mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-12";
const EYEBROW = "font-mono text-[11px] uppercase tracking-[0.2em]";

function Marker({ children }: { children: React.ReactNode }) {
  return (
    <div className={`flex items-center gap-2.5 ${EYEBROW} text-sq-label-paper`}>
      <img src={brand.tilePaper} alt="" className="h-3 w-3" />
      <span>{children}</span>
    </div>
  );
}

const steps = [
  "We tag up to 20 of your machines with QR codes.",
  "When a technician has to look something up, like a manual, a part number or a past fix, or call outside service, they scan the machine’s tag first. It takes a few seconds with a phone camera. No app.",
  "After 30 days you get a report on where lookup time and outside service calls go, machine by machine.",
];

const report = [
  "Which machines take the most lookup time.",
  "How often you call outside service, and for what.",
  "Where faster answers would save the most time.",
];

/**
 * Off production, say which keys are missing, so a preview can be reviewed
 * before they exist. Names only; the values never reach the page.
 */
function NotConnected() {
  if (process.env.VERCEL_ENV === "production") return null;
  const missing = missingKeys(process.env);
  if (missing.length === 0) return null;
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-dashed border-sq-label px-4 py-3 font-mono text-xs text-sq-label">
      <span className="uppercase tracking-[0.16em]">Preview · not connected</span>
      <span>
        Missing {missing.join(" and ")}.{" "}
        {missing.length === 2
          ? "A request here reaches neither Notion nor email, and the form says so."
          : "A request here still lands, in the one place that is connected."}
      </span>
    </div>
  );
}

export default function BaselinePage() {
  return (
    <div
      data-theme="solomon"
      className="relative flex min-h-screen flex-col overflow-x-clip bg-sq-ground-ink font-sans text-sq-ink-paper"
    >
      <header className="flex justify-center px-4 py-4 sm:px-6">
        <nav className="flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-3 rounded-[28px] border border-sq-rule-ink bg-sq-card-ink py-2.5 pl-[18px] pr-2.5 sm:rounded-full">
          <div className="flex flex-wrap items-center gap-x-[22px] gap-y-2">
            <Link href="/solomon" className="flex items-center gap-2.5 text-sq-ink-paper">
              <img src={brand.spiralPaper} alt="" className="h-[22px] w-[22px]" />
              <span className="font-mono text-[17px] font-semibold">Solomon</span>
            </Link>
            <a href={HOUSE_URL} className="font-mono text-[11px] tracking-[0.16em] text-sq-label-paper hover:text-sq-ink-paper">
              BY SQUALOO ↗
            </a>
          </div>
          <a href="#request" className="rounded-full bg-solomon-blue px-4 py-2.5 text-[13px] font-semibold text-on-solomon-blue">
            Request a baseline
          </a>
        </nav>
      </header>

      <main>
        {/* ── headline ── */}
        <section className={`${WRAP} flex flex-col gap-[22px] pb-[64px] pt-16 md:pt-24`}>
          <Marker>Site Baseline · for maintenance and plant leaders</Marker>
          <h1 className="m-0 max-w-[900px] font-mono text-[34px] font-medium leading-[1.15] sm:text-[46px] lg:text-[54px]">
            See where your technicians’ <span className="rounded-lg bg-solomon-blue px-3 text-on-solomon-blue">time goes</span>,
            before you commit to a box.
          </h1>
          <p className="m-0 max-w-[620px] text-[19px] leading-[1.55] text-sq-ink-muted-paper">
            The Solomon Site Baseline: 30 days, one site, up to 20 machines.
          </p>
          <div>
            <a
              href="#request"
              className="inline-flex rounded-lg bg-solomon-blue px-5 py-3.5 text-[15px] font-semibold text-on-solomon-blue"
            >
              Request a baseline
            </a>
          </div>
        </section>

        {/* ── how it works ── */}
        <section id="how" className={`${WRAP} flex flex-col gap-6 pb-[64px]`}>
          <Marker>How it works</Marker>
          <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={i} className="flex flex-col gap-3 rounded-lg border border-sq-rule-ink bg-sq-card-ink p-6">
                <span className="font-mono text-sm text-sq-label-paper">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[17px] leading-[1.55]">{s}</span>
              </li>
            ))}
          </ol>
          <p className="m-0 flex items-center gap-2.5 font-mono text-[13px] text-sq-ink-paper">
            <span className="inline-block h-2 w-2 rounded-full bg-sq-ink-paper" aria-hidden="true" />
            Scans record the machine and the question, not who asked.
          </p>
        </section>

        {/* ── what the report shows ── */}
        <section id="report" className={`${WRAP} flex flex-col gap-6 pb-[64px]`}>
          <Marker>What the report shows</Marker>
          <ul className="m-0 flex list-none flex-col gap-0 p-0">
            {report.map((r) => (
              <li key={r} className="border-t border-sq-rule-ink py-4 text-[19px] leading-[1.5] last:border-b">
                {r}
              </li>
            ))}
          </ul>
        </section>

        {/* ── the credit ── */}
        <section id="credit" className="bg-solomon-blue text-on-solomon-blue">
          <div className={`${WRAP} flex flex-col gap-4 py-[56px]`}>
            <div className={`${EYEBROW} flex items-center gap-2.5`}>
              <img src={brand.tilePaper} alt="" className="h-3 w-3" />
              <span>The credit</span>
            </div>
            <p className="m-0 max-w-[820px] font-mono text-[22px] leading-[1.4] sm:text-[28px]">
              The full baseline fee is credited toward a Solomon site box if you go ahead. If you don’t, the report is
              yours.
            </p>
          </div>
        </section>

        {/* ── the form ── */}
        <section id="request" className={`${WRAP} flex scroll-mt-6 flex-col gap-6 py-[72px]`}>
          <Marker>Request a baseline</Marker>
          <div className="flex max-w-[820px] flex-col gap-5 rounded-lg bg-sq-ground p-6 text-sq-ink sm:p-8">
            <NotConnected />
            <RequestForm />
          </div>
        </section>
      </main>

      <footer
        className={`${WRAP} flex flex-wrap items-center justify-between gap-4 py-10 font-mono text-xs text-sq-label-paper`}
      >
        <Link href="/solomon" className="flex items-center gap-2.5 text-sq-label-paper hover:text-sq-ink-paper">
          <img src={brand.spiralPaper} alt="" className="h-5 w-5 shrink-0" />
          <span>Solomon by Squaloo · the Site Baseline</span>
        </Link>
        <a href="mailto:marshal@squaloo.com" className="hover:text-sq-ink-paper">
          marshal@squaloo.com
        </a>
      </footer>
      <AppFooter register="solomon" />
    </div>
  );
}
