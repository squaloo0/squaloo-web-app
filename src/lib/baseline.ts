/**
 * The Site Baseline request's pure rules (SQU-470, rulings SB-1 to SB-12). No
 * I/O here, so every guard is tested without Notion, Resend or a server:
 * `npm run baseline:test`. Relative imports with .ts extensions on purpose:
 * the tests run under node's type stripping, which cannot resolve `@/`.
 *
 * Where a request lands (SB-6): a new row in Notion's Owners & Sites plus an
 * email to Marshal. When the CRM is integrated, `notionPageBody` is the one
 * place to repoint; the form and the checks stay as they are.
 */
export { makeRateLimiter } from "./newsletter.ts";

/** Not secrets: where rows and mail go. The two keys live in Vercel's env vars only. */
export const BASELINE = {
  /** Squaloo HQ / Owners & Sites. The form's own token is shared with this database and nothing else (SB-6, SB-7). */
  notionDatabaseId: "41f33631-c459-811d-8bbd-daa92e2f3c71",
  notionVersion: "2022-06-28",
  /** A verified Resend sending domain, kept apart from squaloo.com's own mail. */
  mailFrom: "Solomon Site Baseline <baseline@notify.squaloo.com>",
  mailTo: "marshal@squaloo.com",
} as const;

/** The env var names, as Marshal adds them in Vercel. */
export const KEY_NAMES = ["NOTION_BASELINE_TOKEN", "RESEND_API_KEY"] as const;
export type KeyName = (typeof KEY_NAMES)[number];

export function missingKeys(env: Record<string, string | undefined>): KeyName[] {
  return KEY_NAMES.filter((k) => !env[k] || env[k]!.trim() === "");
}

/** SB-7: machine count as a range, never a number. */
export const MACHINE_RANGES = [
  { value: "under-10", label: "Under 10" },
  { value: "10-30", label: "10 to 30" },
  { value: "over-30", label: "Over 30" },
] as const;
export type MachineRange = (typeof MACHINE_RANGES)[number]["value"];
const RANGE_LABEL: ReadonlyMap<string, string> = new Map(MACHINE_RANGES.map((r) => [r.value, r.label]));

export type RequestInput = {
  name: unknown;
  email: unknown;
  role: unknown;
  site: unknown;
  city: unknown;
  machines: unknown;
  callTime: unknown;
  /** The honeypot. A person never sees it; a form-filling script fills it. */
  website: unknown;
};

export type Field = "name" | "email" | "role" | "site" | "city" | "machines" | "callTime";

export type BaselineRequest = {
  name: string;
  email: string;
  role: string;
  site: string;
  city: string;
  machines: MachineRange;
  callTime: string;
  /** SB-7: accepted, and flagged on the row. */
  personalEmail: boolean;
};

export type RequestCheck =
  | { ok: true; request: BaselineRequest }
  | { ok: false; reason: "honeypot" }
  | { ok: false; reason: "fields"; errors: Partial<Record<Field, string>> };

/** Each text field's cap. Well under Notion's 2,000 characters per text object. */
export const LIMITS: Record<Exclude<Field, "machines">, number> = {
  name: 120,
  email: 254,
  role: 120,
  site: 160,
  city: 120,
  callTime: 200,
};

export const MESSAGES: Record<Field, string> = {
  name: "Add your name.",
  email: "That email doesn’t look complete. Check it and try again.",
  role: "Add your role, like maintenance manager or plant manager.",
  site: "Add the site’s name.",
  city: "Add the city the site is in.",
  machines: "Pick how many machines the site has.",
  callTime: "Add a good time for a call.",
};

// Deliberately plain, as in the newsletter: one @, a dot in the domain, no spaces.
// No whitespace also means no line break can reach a mail header.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Collapse runs of whitespace (newlines included) so a field is one tidy line on the row. */
function line(v: unknown): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
}

/** Free and personal mailbox providers. Not a wall: a hint for Marshal on the row. */
const PERSONAL_DOMAINS: ReadonlySet<string> = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "ymail.com", "rocketmail.com", "hotmail.com", "outlook.com",
  "live.com", "msn.com", "icloud.com", "me.com", "mac.com", "aol.com", "proton.me", "protonmail.com",
  "pm.me", "gmx.com", "gmx.net", "mail.com", "zoho.com", "yandex.com", "hey.com", "fastmail.com",
  "comcast.net", "att.net", "sbcglobal.net", "verizon.net", "cox.net", "charter.net", "earthlink.net",
]);

export function isPersonalEmail(email: string): boolean {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return PERSONAL_DOMAINS.has(domain);
}

export function checkRequest(input: RequestInput): RequestCheck {
  if (typeof input.website === "string" && input.website.trim() !== "") return { ok: false, reason: "honeypot" };

  const errors: Partial<Record<Field, string>> = {};
  const text = (field: Exclude<Field, "machines" | "email">): string => {
    const v = line(input[field]);
    if (v === "" || v.length > LIMITS[field]) errors[field] = v === "" ? MESSAGES[field] : `Keep that under ${LIMITS[field]} characters.`;
    return v;
  };

  const name = text("name");
  const email = line(input.email).toLowerCase();
  if (email.length < 3 || email.length > LIMITS.email || !EMAIL.test(email)) errors.email = MESSAGES.email;
  const role = text("role");
  const site = text("site");
  const city = text("city");
  const machines = typeof input.machines === "string" ? input.machines : "";
  if (!RANGE_LABEL.has(machines)) errors.machines = MESSAGES.machines;
  const callTime = text("callTime");

  if (Object.keys(errors).length > 0) return { ok: false, reason: "fields", errors };
  return {
    ok: true,
    request: { name, email, role, site, city, machines: machines as MachineRange, callTime, personalEmail: isPersonalEmail(email) },
  };
}

export function machineLabel(m: MachineRange): string {
  return RANGE_LABEL.get(m) ?? m;
}

const rich = (content: string) => ({ rich_text: [{ type: "text", text: { content } }] });

/** The row's notes: everything that has no column of its own, plus the personal-email flag. */
export function rowNotes(r: BaselineRequest, receivedOn: string): string {
  return [
    `Site Baseline request from /solomon/baseline on ${receivedOn}.`,
    `City: ${r.city}`,
    `Machines: ${machineLabel(r.machines)}`,
    `Best time for a call: ${r.callTime}`,
    ...(r.personalEmail ? ["Flag: personal email address"] : []),
  ].join("\n");
}

/**
 * The POST /v1/pages body for a new Owners & Sites row. Only columns that
 * exist today; Stage is left to the database's default (Target), and no new
 * select option is ever created from a visitor's words.
 */
export function notionPageBody(r: BaselineRequest, receivedOn: string) {
  return {
    parent: { database_id: BASELINE.notionDatabaseId },
    properties: {
      Company: { title: [{ type: "text", text: { content: r.site } }] },
      Contact: rich(`${r.name} · ${r.email}`),
      Role: rich(r.role),
      "Next step": rich("Reply within one business day to set up a call"),
      Notes: rich(rowNotes(r, receivedOn)),
    },
  };
}

/** The POST /emails body for Resend. Reply goes straight to the requester. */
export function notificationEmail(r: BaselineRequest, receivedOn: string) {
  return {
    from: BASELINE.mailFrom,
    to: [BASELINE.mailTo],
    reply_to: r.email,
    subject: `Site Baseline request: ${r.site}, ${r.city}`,
    text: [
      `${r.name} asked for a Site Baseline on ${receivedOn}.`,
      "",
      `Name: ${r.name}`,
      `Email: ${r.email}${r.personalEmail ? " (personal address)" : ""}`,
      `Role: ${r.role}`,
      `Site: ${r.site}`,
      `City: ${r.city}`,
      `Machines: ${machineLabel(r.machines)}`,
      `Best time for a call: ${r.callTime}`,
      "",
      "The page promised a reply within one business day. Reply to this email to reach them.",
    ].join("\n"),
  };
}

/**
 * What the visitor sees once delivery has been tried. A request counts as
 * received when it landed in at least one place Marshal reads: the row or the
 * email. With nothing configured, or both failing, the visitor is told plainly
 * and given the address, and their answers stay in the form.
 */
export type Delivery = "sent" | "skipped" | "failed";
export type Outcome = "ok" | "not-connected" | "failed";

export function outcome(row: Delivery, mail: Delivery): Outcome {
  if (row === "sent" || mail === "sent") return "ok";
  if (row === "skipped" && mail === "skipped") return "not-connected";
  return "failed";
}

/** A day in Pacific time, as the row and the email show it. */
export function receivedOn(now: Date): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", dateStyle: "long" }).format(now);
}
