"use client";
/**
 * The Site Baseline request form (SB-7): name, work email, role, site name,
 * city, machine count as a range, best time for a call. No phone, no CAPTCHA,
 * no booking widget (SB-10). Answers stay in the form on any error.
 */
import { useActionState } from "react";
import { requestBaseline, type BaselineState } from "./actions";
import { MACHINE_RANGES, LIMITS, type Field } from "@/lib/baseline";

const INITIAL: BaselineState = { status: "idle" };
const LABEL = "font-mono text-[12px] uppercase tracking-[0.18em] text-sq-label";
const FIELD =
  "min-h-11 w-full rounded-xl border border-sq-rule bg-sq-ground px-4 py-3 text-base text-sq-ink placeholder:text-sq-label focus-visible:outline focus-visible:outline-2 focus-visible:outline-solomon-blue aria-[invalid=true]:border-sq-ink";
const BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-solomon-blue px-5 py-3.5 text-[15px] font-semibold text-on-solomon-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solomon-blue disabled:opacity-70";

const EMPTY: Record<Field, string> = { name: "", email: "", role: "", site: "", city: "", machines: "", callTime: "" };

function Problem({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  // The kit's "warn" state: a triangle in ink, word first. Never a safety color.
  return (
    <span id={id} className="flex items-center gap-2 text-sm font-semibold text-sq-ink">
      <span aria-hidden="true">▲</span>
      {text}
    </span>
  );
}

type TextField = Exclude<Field, "machines">;

export default function RequestForm() {
  const [state, action, pending] = useActionState(requestBaseline, INITIAL);

  if (state.status === "ok") {
    return (
      <p role="status" className="m-0 text-lg leading-[1.5] text-sq-ink">
        Thanks. Marshal will reply within one business day to set up a call.
      </p>
    );
  }

  const values = state.status === "error" ? state.values : EMPTY;
  const errors = state.status === "error" ? state.errors : {};

  const text = (field: TextField, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="flex flex-col gap-1.5">
      <span className={LABEL}>{label}</span>
      <input
        className={FIELD}
        name={field}
        required
        maxLength={LIMITS[field]}
        defaultValue={values[field]}
        aria-invalid={errors[field] ? true : undefined}
        aria-describedby={errors[field] ? `${field}-problem` : undefined}
        {...props}
      />
      <Problem id={`${field}-problem`} text={errors[field]} />
    </label>
  );

  return (
    // key: a fresh mount after each answer, so the kept values become the inputs' defaults again.
    <form key={JSON.stringify(values)} action={action} className="flex flex-col gap-5" noValidate>
      {/* The honeypot: hidden from people and from screen readers; a form-filling script fills it. */}
      <div aria-hidden="true" className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {text("name", "Name", { autoComplete: "name" })}
        {text("email", "Work email", { type: "email", autoComplete: "email", inputMode: "email" })}
        {text("role", "Role", { autoComplete: "organization-title", placeholder: "Maintenance manager" })}
        {text("site", "Site name", { autoComplete: "organization" })}
        {text("city", "City", { autoComplete: "address-level2" })}
        {text("callTime", "Best time for a call", { placeholder: "Weekday mornings" })}
      </div>

      <fieldset
        className="m-0 flex flex-col gap-2 border-0 p-0"
        aria-invalid={errors.machines ? true : undefined}
        aria-describedby={errors.machines ? "machines-problem" : undefined}
      >
        <legend className={`${LABEL} mb-1.5 p-0`}>Machines at the site</legend>
        <div className="flex flex-wrap gap-2.5">
          {MACHINE_RANGES.map((r) => (
            <label
              key={r.value}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-sq-rule px-4 py-2.5 text-base text-sq-ink has-[:checked]:border-solomon-blue has-[:checked]:font-semibold"
            >
              <input
                type="radio"
                name="machines"
                value={r.value}
                required
                defaultChecked={values.machines === r.value}
                className="h-4 w-4 accent-[#0a369d]"
              />
              {r.label}
            </label>
          ))}
        </div>
        <Problem id="machines-problem" text={errors.machines} />
      </fieldset>

      {state.status === "error" ? (
        <p role="alert" className="m-0 rounded-lg border border-dashed border-sq-ink px-4 py-3 font-semibold text-sq-ink">
          {state.message}
        </p>
      ) : null}

      <div>
        <button type="submit" className={BUTTON} disabled={pending}>
          {pending ? "Sending…" : "Request a baseline"}
        </button>
      </div>
    </form>
  );
}
