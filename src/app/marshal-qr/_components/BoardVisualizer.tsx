"use client";
/**
 * The go board, built up one layer at a time (MQ-6). Drawn the way a go board
 * is: ink lines on paper, stones on the points. Stones placed in this step
 * are ink; stones from earlier steps sit back in the label tone, so on stage
 * the room can see what each step added. The last step is all ink, with a
 * four-point margin of paper so a phone can scan the screen.
 *
 * Next and Previous are 44px targets, and the arrow keys (what a presentation
 * clicker sends) step the board when no field has focus.
 */
import { useCallback, useEffect, useState } from "react";
import { BOARD_SIZE, BOARD_STEPS } from "../_data/board";
import { ACTION } from "@/components/house/ui";

const CELL = 10;
const MARGIN = 4 * CELL;
const SPAN = (BOARD_SIZE - 1) * CELL;
const VIEW = SPAN + 2 * MARGIN;

const SECONDARY =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-sq-ink px-5 py-3 text-sm font-semibold text-sq-ink hover:bg-sq-card disabled:cursor-not-allowed disabled:border-sq-rule disabled:text-sq-label focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solomon-blue";

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export default function BoardVisualizer() {
  const last = BOARD_STEPS.length - 1;
  const [step, setStep] = useState(0);
  const next = useCallback(() => setStep((s) => Math.min(s + 1, last)), [last]);
  const prev = useCallback(() => setStep((s) => Math.max(s - 1, 0)), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const current = BOARD_STEPS[step];
  const before = step > 0 ? BOARD_STEPS[step - 1].rows : null;
  const final = step === last;

  const stones: React.ReactNode[] = [];
  current.rows.forEach((row, r) => {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (row[c] !== "1") continue;
      const isNew = final || !before || before[r][c] !== "1";
      stones.push(
        <circle
          key={`${r}-${c}`}
          cx={MARGIN + c * CELL}
          cy={MARGIN + r * CELL}
          r={CELL * 0.46}
          className={isNew ? "fill-sq-ink" : "fill-sq-label/45"}
        />,
      );
    }
  });

  const lines: React.ReactNode[] = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    const at = MARGIN + i * CELL;
    lines.push(<line key={`h${i}`} x1={MARGIN} y1={at} x2={MARGIN + SPAN} y2={at} />);
    lines.push(<line key={`v${i}`} x1={at} y1={MARGIN} x2={at} y2={MARGIN + SPAN} />);
  }

  return (
    <figure className="m-0 grid grid-cols-1 items-center gap-8 rounded-2xl border border-sq-rule bg-sq-card p-5 sm:p-8 md:grid-cols-[minmax(0,420px)_1fr]">
      <svg
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        role="img"
        aria-label={`The go board at step ${step + 1} of ${BOARD_STEPS.length}: ${current.name}.`}
        className="h-auto w-full max-w-[420px] justify-self-center rounded-xl bg-sq-ground"
      >
        <g className="stroke-sq-rule" strokeWidth={0.6}>
          {lines}
        </g>
        <g>{stones}</g>
      </svg>

      <figcaption className="flex flex-col gap-5">
        <div className="font-mono text-[12px] uppercase tracking-[0.18em] text-sq-label" aria-live="polite">
          Step {step + 1} of {BOARD_STEPS.length} · {current.name}
        </div>
        <p className="m-0 min-h-[5.5em] text-lg leading-[1.55] text-sq-ink-muted">{current.note}</p>
        <div className="flex h-1 gap-1" aria-hidden="true">
          {BOARD_STEPS.map((s, i) => (
            <span key={s.name} className={`h-full flex-1 rounded-full ${i <= step ? "bg-sq-ink" : "bg-sq-rule"}`} />
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={prev} disabled={step === 0} className={SECONDARY}>
            Previous
          </button>
          {final ? (
            <button type="button" onClick={() => setStep(0)} className={ACTION}>
              Start over
            </button>
          ) : (
            <button type="button" onClick={next} className={ACTION}>
              Next step
            </button>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
