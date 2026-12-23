/* eslint-disable @next/next/no-img-element -- the kit's linework is static SVG; there is nothing to optimise */
/**
 * squaloo.com, the house: the vision page (SQU-482). The "Do you." lines, then
 * the doors: one per page that exists. Paper and ink; the blue only where it
 * means Solomon (the nav link and the doorway).
 *
 * Doors today: Solomon (the blue arch: the blue means Solomon) and Studio (ink).
 * Measured returns to the root when the committed ruler export has rows
 * (SQU-376). Add a door only when its page exists.
 */
import Link from "next/link";
import AppFooter from "@/components/AppFooter";
import { brand } from "@/lib/brand";

export const metadata = {
  title: "Squaloo — Intelligence you own, and can verify.",
  description:
    "Squaloo builds sovereign, verifiable AI for the people who keep the world running, and the people building what comes next. Model-agnostic by rule. Your data in your custody, by design.",
};

const WRAP = "mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-12";
const LINE = "m-0 max-w-[820px] font-display text-[22px] leading-[1.4] sm:text-[26px] lg:text-[30px]";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-sq-ground font-sans text-sq-ink">
      {/* ── nav ── */}
      <header className="border-b border-sq-rule">
        <nav className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
          <a href="#top" className="flex items-center gap-3 text-sq-ink">
            <img src={brand.spiralInk} alt="" className="h-9 w-9" />
            <span className="font-display text-[30px] font-semibold tracking-[-0.02em]">Squaloo</span>
          </a>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 font-mono text-[13px] uppercase tracking-[0.14em]">
            <Link href="/solomon" className="text-solomon-blue hover:underline">
              Solomon
            </Link>
            <a
              href="#contact"
              className="rounded-full bg-sq-ink px-[18px] py-3 tracking-[0.1em] text-sq-ground hover:bg-solomon-blue"
            >
              Write to us
            </a>
          </div>
        </nav>
      </header>

      {/* jali band under the nav, in ink, low opacity (geometry.md placement table) */}
      <div className="h-[72px] overflow-hidden border-b border-sq-rule opacity-[0.18]" aria-hidden="true">
        <img src={brand.jaliBandInk} alt="" className="block h-[72px] w-[1440px] max-w-none object-cover" />
      </div>

      <main>
        {/* ── the vision, in the founder's lines (SQU-482; final copy, do not rewrite) ── */}
        <section id="top" className={`${WRAP} flex flex-col gap-6 pb-16 pt-16 md:pt-24`}>
          <h1 className="m-0 font-display text-[56px] font-semibold leading-[1.04] sm:text-[72px] lg:text-[88px]">
            Do you.
          </h1>
          <p className={LINE}>AI is about to do the work: answer, act, build, move.</p>
          <p className={LINE}>We make sure it does it your way, and can show that it did.</p>
          <p className={LINE}>
            Starting where it’s hardest, the plant floor. Then robots, bigger machines, the tools in your pocket,
            and the shop down the street.
          </p>
          <p className={LINE}>Any model. Any body. Your custody.</p>
          <p className={LINE}>For the people who keep the world running, and the people building what comes next.</p>
          <p className={LINE}>
            Squaloo means “<span className="font-semibold">do you</span>.”
          </p>
        </section>

        {/* ── the doors: one per page that exists ── */}
        <section id="doors" className={`${WRAP} flex flex-wrap gap-6 pb-24 pt-4`}>
          {/* The doorway: the one arch on the page, where the house opens onto the product. */}
          <Link
            href="/solomon"
            className="relative flex min-h-[420px] w-full max-w-[480px] flex-col justify-end overflow-hidden rounded-[999px_999px_24px_24px] bg-solomon-blue p-7 text-on-solomon-blue sm:p-10"
          >
            <img
              src={brand.octsqPanelPaper}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative flex items-center gap-3 font-mono text-[24px] leading-[1.2] sm:text-[28px]">
              <img src={brand.spiralPaper} alt="" className="h-6 w-6 shrink-0" />
              <span>Solomon: for the plant floor. →</span>
            </div>
          </Link>

          {/* Studio's door is ink: the blue is Solomon's, and the arch is Solomon's doorway. */}
          <Link
            href="/studio"
            className="flex min-h-[420px] w-full max-w-[480px] flex-col justify-end rounded-[24px] bg-sq-ink p-7 text-sq-ground sm:p-10"
          >
            <div className="flex items-center gap-3 font-mono text-[24px] leading-[1.2] sm:text-[28px]">
              <img src={brand.spiralPaper} alt="" className="h-6 w-6 shrink-0" />
              <span>Studio: for your business. →</span>
            </div>
          </Link>
        </section>
      </main>

      {/* ── contact ── */}
      <footer id="contact" className={`${WRAP} flex flex-wrap items-end justify-between gap-6 border-t border-sq-rule pb-12 pt-16`}>
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <img src={brand.spiralInk} alt="" className="h-7 w-7" />
            <span className="font-display text-2xl font-semibold">Squaloo</span>
          </div>
          <p className="m-0 text-[15px] text-sq-ink-muted">Intelligence you own, and can verify.</p>
        </div>
        <div className="flex flex-wrap gap-6 font-mono text-[13px] tracking-[0.1em]">
          <a href="mailto:marshal@squaloo.com" className="text-sq-ink hover:text-solomon-blue">marshal@squaloo.com</a>
          <a href="https://github.com/squaloo0" target="_blank" rel="noopener noreferrer" className="text-sq-ink hover:text-solomon-blue">
            github.com/squaloo0
          </a>
          <Link href="/solomon" className="text-solomon-blue hover:underline">/solomon</Link>
        </div>
      </footer>
      <AppFooter register="squaloo" />
    </div>
  );
}
