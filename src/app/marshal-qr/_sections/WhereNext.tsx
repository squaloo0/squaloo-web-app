import Link from "next/link";
import { WRAP, H2, Eyebrow } from "@/components/house/ui";

const NEXT = [
  { href: "/marshal", title: "Writing and work", line: "What I write, and the projects that led here." },
  { href: "/founder", title: "How I think", line: "The models I work from as a founder." },
  { href: "/marshal-qr/archive", title: "Marshal-QR v1.0", line: "The first version of this page, kept as it was." },
] as const;

/** MQ-5's last beat: where to go from here. */
export default function WhereNext() {
  return (
    <section id="next" className={`${WRAP} flex flex-col gap-6 py-16`}>
      <Eyebrow>Where to go next</Eyebrow>
      <h2 className={H2}>Keep reading.</h2>
      <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
        {NEXT.map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              className="flex h-full min-h-11 flex-col gap-2 rounded-2xl border border-sq-rule bg-sq-card p-6 text-sq-ink hover:border-sq-ink"
            >
              <span className="font-display text-2xl font-medium">{n.title} →</span>
              <span className="text-base leading-[1.5] text-sq-ink-muted">{n.line}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
