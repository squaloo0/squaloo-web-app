import { WRAP } from "@/components/house/ui";
import { EVENT } from "../_data/event";

/** The one place an event shows (MQ-2). Renders nothing while EVENT is null. */
export default function EventStrip() {
  if (!EVENT) return null;
  return (
    <section aria-label="Event" className="border-y border-sq-rule bg-sq-card">
      <div className={`${WRAP} flex flex-wrap items-baseline gap-x-6 gap-y-2 py-5`}>
        <span className="font-mono text-[12px] uppercase tracking-[0.18em] text-sq-label">
          {EVENT.name} · {EVENT.date}
        </span>
        <span className="text-lg text-sq-ink">{EVENT.line}</span>
      </div>
    </section>
  );
}
