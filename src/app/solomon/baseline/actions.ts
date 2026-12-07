"use server";
/**
 * The Site Baseline request (SQU-470): a server action that writes one row to
 * Notion's Owners & Sites and emails Marshal (SB-6). The rules live in
 * src/lib/baseline.ts and are tested there; this file only does the I/O.
 *
 * Abuse (SB-7): a hidden honeypot, and two in-memory limits, one per caller
 * address and one per email address. On Vercel they are per-instance and
 * best-effort, as the newsletter's are. The caller's address keys the limiter
 * and is never written anywhere. A script that fills the honeypot gets the
 * same thank-you a person gets, and nothing is sent.
 *
 * Keys: NOTION_BASELINE_TOKEN and RESEND_API_KEY, from Vercel's env vars only.
 * Either one missing is skipped, not fatal; with neither, the visitor is told
 * requests aren't connected yet and given Marshal's address.
 */
import { headers } from "next/headers";
import {
  BASELINE,
  checkRequest,
  makeRateLimiter,
  notificationEmail,
  notionPageBody,
  outcome,
  receivedOn,
  type BaselineRequest,
  type Delivery,
  type Field,
} from "@/lib/baseline";

export type Values = Record<Field, string>;

export type BaselineState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; message: string; errors: Partial<Record<Field, string>>; values: Values };

const perCaller = makeRateLimiter(5, 10 * 60 * 1000);
const perEmail = makeRateLimiter(3, 24 * 60 * 60 * 1000);

const WRITE = "write to marshal@squaloo.com";

async function saveRow(token: string | undefined, r: BaselineRequest, day: string): Promise<Delivery> {
  if (!token) return "skipped";
  try {
    const res = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": BASELINE.notionVersion,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(notionPageBody(r, day)),
      cache: "no-store",
    });
    if (res.ok) return "sent";
    // The status only: the body can echo the request, and the logs are not the place for it.
    console.error(`baseline: Notion refused the row (${res.status})`);
    return "failed";
  } catch {
    console.error("baseline: Notion could not be reached");
    return "failed";
  }
}

async function sendMail(key: string | undefined, r: BaselineRequest, day: string): Promise<Delivery> {
  if (!key) return "skipped";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(notificationEmail(r, day)),
      cache: "no-store",
    });
    if (res.ok) return "sent";
    console.error(`baseline: Resend refused the email (${res.status})`);
    return "failed";
  } catch {
    console.error("baseline: Resend could not be reached");
    return "failed";
  }
}

export async function requestBaseline(_prev: BaselineState, form: FormData): Promise<BaselineState> {
  const values: Values = {
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? ""),
    role: String(form.get("role") ?? ""),
    site: String(form.get("site") ?? ""),
    city: String(form.get("city") ?? ""),
    machines: String(form.get("machines") ?? ""),
    callTime: String(form.get("callTime") ?? ""),
  };
  const check = checkRequest({ ...values, website: form.get("website") });
  if (!check.ok) {
    if (check.reason === "honeypot") return { status: "ok" };
    return { status: "error", message: "A few answers need a look before this can go.", errors: check.errors, values };
  }

  const h = await headers();
  const caller = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  if (!perCaller(caller) || !perEmail(check.request.email)) {
    return { status: "error", message: `Too many requests from here. Wait a few minutes, or ${WRITE}.`, errors: {}, values };
  }

  const day = receivedOn(new Date());
  const [row, mail] = await Promise.all([
    saveRow(process.env.NOTION_BASELINE_TOKEN?.trim(), check.request, day),
    sendMail(process.env.RESEND_API_KEY?.trim(), check.request, day),
  ]);

  switch (outcome(row, mail)) {
    case "ok":
      return { status: "ok" };
    case "not-connected":
      return {
        status: "error",
        message: `Requests aren’t connected yet. Your answers are still in the form: ${WRITE} and I’ll set up the call by hand.`,
        errors: {},
        values,
      };
    default:
      return {
        status: "error",
        message: `That didn’t go through just now. Your answers are still in the form: try again, or ${WRITE}.`,
        errors: {},
        values,
      };
  }
}
