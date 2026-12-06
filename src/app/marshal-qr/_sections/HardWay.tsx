import Link from "next/link";
import { WRAP, H2, Eyebrow } from "@/components/house/ui";
import BoardVisualizer from "../_components/BoardVisualizer";

/** Beat 1 (MQ-5, MQ-6): the board, built the hard way, with the 2024 visualizer live. */
export default function HardWay() {
  return (
    <section id="board" className={`${WRAP} flex flex-col gap-6 py-16`}>
      <Eyebrow>1 · The hard way</Eyebrow>
      <h2 className={H2}>I built it by hand.</h2>
      <div className="flex max-w-[760px] flex-col gap-4 text-lg leading-[1.6] text-sq-ink-muted">
        <p className="m-0">
          In 2024, applying to the USC Iovine and Young Academy, I made a working QR code out of a go board: a 25 by
          25 grid, with the stones as the bits.
        </p>
        <p className="m-0">
          I didn’t use a QR library. I worked out the Reed-Solomon error correction in Python, then built a visualizer
          to place each stone, because doing it from printed strings would have taken days. The visualizer caught a
          mistake I would have missed: my first address was too long for the code I had picked.
        </p>
        <p className="m-0">Step through it below. It’s the same board, one layer at a time.</p>
      </div>
      <BoardVisualizer />
      <div>
        <Link
          href="/marshal-qr/blog/go-board-to-grad-school"
          className="inline-flex min-h-11 items-center font-semibold text-sq-ink underline underline-offset-4 hover:text-solomon-blue"
        >
          The whole story, from 2024 →
        </Link>
      </div>
    </section>
  );
}
