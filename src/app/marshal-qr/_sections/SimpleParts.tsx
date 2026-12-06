import { WRAP, H2, Eyebrow } from "@/components/house/ui";

/** Beat 2 (MQ-5): what the board taught, in his words: dumb model theory, and why it lives at the edge. */
export default function SimpleParts() {
  return (
    <section id="simple-parts" className="border-y border-sq-rule bg-sq-card">
      <div className={`${WRAP} flex flex-col gap-6 py-16`}>
        <Eyebrow>2 · Simple parts</Eyebrow>
        <h2 className={H2}>Simple parts, put together well.</h2>
        <div className="flex max-w-[760px] flex-col gap-4 text-lg leading-[1.6] text-sq-ink-muted">
          <p className="m-0">
            Building the board taught me something I didn’t expect. A QR code is a stack of simple rules: squares in
            the corners, a count, some arithmetic for repair. None of it is clever on its own.
          </p>
          <p className="m-0">
            I call this “dumb model theory.” Small, plain models, each one easy to verify, can do real work when they
            are put together well. They also fit on a small box at the edge, next to the machine, with no connection to
            anywhere.
          </p>
          <p className="m-0">By taking the hard way, we found our product direction.</p>
        </div>
      </div>
    </section>
  );
}
