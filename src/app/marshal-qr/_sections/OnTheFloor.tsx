import Link from "next/link";
import { WRAP, H2, Eyebrow } from "@/components/house/ui";

/**
 * Beat 3 (MQ-5, MQ-8): the 6:40 AM autoclave scene from the deck's speaker
 * notes, then the doorway to /solomon. The label avoids "shows its work"
 * (retired, brand/README.md rule 6); "shows what it checked" is the kit's
 * own definition of verifiable. People are described, never labelled.
 */
export default function OnTheFloor() {
  return (
    <section id="floor" className={`${WRAP} flex flex-col gap-6 py-16`}>
      <Eyebrow>3 · It shows what it checked</Eyebrow>
      <h2 className={H2}>6:40 in the morning.</h2>
      <div className="flex max-w-[760px] flex-col gap-4 text-lg leading-[1.6] text-sq-ink-muted">
        <p className="m-0">
          A technician is at an autoclave mid-cycle and a probe reads wrong. The manual says abort the load. The person
          who has kept that line running the longest says it’s a clogged breather, not a leak, and they’ve seen it
          before.
        </p>
        <p className="m-0">
          The answer is split between someone’s memory, this morning’s log and a page in the manual. Solomon puts
          them together at the machine, offline, and shows what it checked. When the record doesn’t settle it, it says
          so and points to the person who knows.
        </p>
        <p className="m-0">
          That’s the full circle for me. You scanned a go board to get here. On the floor, a technician scans the QR
          code on a machine and gets an answer they can verify.
        </p>
      </div>
      <p className="m-0 font-display text-2xl leading-[1.35] text-sq-ink sm:text-3xl">
        Intelligence you own, and can verify.
      </p>
      <div>
        <Link
          href="/solomon"
          className="inline-flex min-h-11 items-center rounded-full bg-solomon-blue px-6 text-sm font-semibold text-on-solomon-blue"
        >
          What Solomon is →
        </Link>
      </div>
    </section>
  );
}
