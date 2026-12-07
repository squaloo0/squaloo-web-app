/**
 * SQU-470's guards, each shown to fire: the honeypot, every SB-7 field, the
 * personal-email flag, the row and email bodies (SB-6), the outcome rule that
 * keeps a half-connected preview honest, and the rate limiter.
 * Run: npm run baseline:test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  BASELINE,
  KEY_NAMES,
  LIMITS,
  MESSAGES,
  checkRequest,
  isPersonalEmail,
  makeRateLimiter,
  missingKeys,
  notificationEmail,
  notionPageBody,
  outcome,
  receivedOn,
  rowNotes,
  type BaselineRequest,
} from "./baseline.ts";

const GOOD = {
  name: "Dana Ortiz",
  email: "Dana@Peggs.example",
  role: "Maintenance manager",
  site: "Peggs, Line 2",
  city: "Ontario",
  machines: "10-30",
  callTime: "Weekday mornings",
  website: "",
};

function ok(input = GOOD): BaselineRequest {
  const r = checkRequest(input);
  assert.ok(r.ok, JSON.stringify(r));
  return r.request;
}

test("a complete request passes, email folded to lower case", () => {
  const r = ok();
  assert.equal(r.email, "dana@peggs.example");
  assert.equal(r.machines, "10-30");
  assert.equal(r.personalEmail, false);
});

test("the honeypot refuses before anything else is read", () => {
  assert.deepEqual(checkRequest({ ...GOOD, website: "http://spam", email: "nope" }), { ok: false, reason: "honeypot" });
  // Whitespace alone is not a fill: some browsers autofill a space.
  assert.ok(checkRequest({ ...GOOD, website: "  " }).ok);
});

test("every field is required, and each missing one is named", () => {
  for (const f of ["name", "email", "role", "site", "city", "machines", "callTime"] as const) {
    const r = checkRequest({ ...GOOD, [f]: "" });
    assert.equal(r.ok, false, f);
    assert.ok(!r.ok && r.reason === "fields" && r.errors[f] === MESSAGES[f], f);
  }
});

test("all errors come back at once, not one per try", () => {
  const r = checkRequest({ ...GOOD, name: "", city: " ", machines: "50" });
  assert.ok(!r.ok && r.reason === "fields");
  assert.deepEqual(Object.keys(r.errors).sort(), ["city", "machines", "name"]);
});

test("the machine count is a range from the list, never a number (SB-7)", () => {
  for (const v of ["under-10", "10-30", "over-30"]) assert.ok(checkRequest({ ...GOOD, machines: v }).ok, v);
  for (const v of ["12", "Under 10", "under-10 ", undefined, ["10-30"]]) {
    assert.equal(checkRequest({ ...GOOD, machines: v }).ok, false, String(v));
  }
});

test("an incomplete email is refused; no whitespace can reach a mail header", () => {
  for (const bad of ["nope", "a@b", "a b@c.co", "a@b.co\nBcc: x@y.co", 42]) {
    const r = checkRequest({ ...GOOD, email: bad });
    assert.ok(!r.ok && r.reason === "fields" && r.errors.email, String(bad));
  }
});

test("caps: at the limit kept, one over refused", () => {
  assert.ok(checkRequest({ ...GOOD, site: "s".repeat(LIMITS.site) }).ok);
  const r = checkRequest({ ...GOOD, site: "s".repeat(LIMITS.site + 1) });
  assert.ok(!r.ok && r.reason === "fields" && r.errors.site?.includes(String(LIMITS.site)));
});

test("line breaks and runs of spaces fold to one line", () => {
  const r = ok({ ...GOOD, callTime: "Tuesday\n\n  after 2pm" });
  assert.equal(r.callTime, "Tuesday after 2pm");
});

test("personal email is accepted and flagged (SB-7)", () => {
  const r = ok({ ...GOOD, email: "dana@gmail.com" });
  assert.equal(r.personalEmail, true);
  assert.equal(isPersonalEmail("x@GMAIL.com"), true);
  assert.equal(isPersonalEmail("x@peggs.example"), false);
  assert.match(rowNotes(r, "December 7, 2026"), /Flag: personal email address/);
  assert.doesNotMatch(rowNotes(ok(), "December 7, 2026"), /Flag/);
});

test("the row goes to Owners & Sites with only columns that exist", () => {
  const body = notionPageBody(ok(), "December 7, 2026");
  assert.equal(body.parent.database_id, BASELINE.notionDatabaseId);
  assert.deepEqual(Object.keys(body.properties).sort(), ["Company", "Contact", "Next step", "Notes", "Role"]);
  assert.equal(body.properties.Company.title[0].text.content, "Peggs, Line 2");
  assert.equal(body.properties.Contact.rich_text[0].text.content, "Dana Ortiz · dana@peggs.example");
  const notes = body.properties.Notes.rich_text[0].text.content;
  for (const s of ["City: Ontario", "Machines: 10 to 30", "Best time for a call: Weekday mornings", "December 7, 2026"]) {
    assert.ok(notes.includes(s), s);
  }
  // Every text object stays under Notion's 2,000-character limit, even at every cap.
  const max = ok({
    ...GOOD,
    name: "n".repeat(LIMITS.name),
    role: "r".repeat(LIMITS.role),
    site: "s".repeat(LIMITS.site),
    city: "c".repeat(LIMITS.city),
    callTime: "t".repeat(LIMITS.callTime),
  });
  for (const v of Object.values(notionPageBody(max, "December 7, 2026").properties)) {
    const parts = "title" in v ? v.title : v.rich_text;
    for (const p of parts) assert.ok(p.text.content.length <= 2000);
  }
});

test("the email goes to Marshal, from the notify domain, reply-to the requester", () => {
  const m = notificationEmail(ok({ ...GOOD, email: "dana@gmail.com" }), "December 7, 2026");
  assert.deepEqual(m.to, [BASELINE.mailTo]);
  assert.equal(m.from, BASELINE.mailFrom);
  assert.equal(m.reply_to, "dana@gmail.com");
  assert.equal(m.subject, "Site Baseline request: Peggs, Line 2, Ontario");
  assert.match(m.text, /\(personal address\)/);
});

test("outcome: received when either place got it; plain about the rest", () => {
  assert.equal(outcome("sent", "sent"), "ok");
  assert.equal(outcome("sent", "failed"), "ok");
  assert.equal(outcome("skipped", "sent"), "ok");
  assert.equal(outcome("skipped", "skipped"), "not-connected");
  assert.equal(outcome("failed", "skipped"), "failed");
  assert.equal(outcome("failed", "failed"), "failed");
});

test("missingKeys names exactly the two env vars Marshal adds, and treats blank as missing", () => {
  assert.deepEqual([...KEY_NAMES], ["NOTION_BASELINE_TOKEN", "RESEND_API_KEY"]);
  assert.deepEqual(missingKeys({}), ["NOTION_BASELINE_TOKEN", "RESEND_API_KEY"]);
  assert.deepEqual(missingKeys({ NOTION_BASELINE_TOKEN: "x", RESEND_API_KEY: " " }), ["RESEND_API_KEY"]);
  assert.deepEqual(missingKeys({ NOTION_BASELINE_TOKEN: "x", RESEND_API_KEY: "y" }), []);
});

test("the rate limiter refuses past its limit and resets after the window", () => {
  const allow = makeRateLimiter(3, 1000);
  assert.ok(allow("a", 0) && allow("a", 1) && allow("a", 2));
  assert.equal(allow("a", 3), false);
  assert.ok(allow("b", 3), "another caller is not affected");
  assert.ok(allow("a", 1000), "the window resets");
});

test("receivedOn is a Pacific calendar day", () => {
  assert.equal(receivedOn(new Date("2026-12-07T06:30:00Z")), "December 6, 2026");
  assert.equal(receivedOn(new Date("2026-12-07T09:00:00Z")), "December 7, 2026");
});

const PAGE = fileURLToPath(new URL("../app/solomon/baseline/page.tsx", import.meta.url));
const FORM = fileURLToPath(new URL("../app/solomon/baseline/RequestForm.tsx", import.meta.url));

test("SB-9, SB-5 and SB-2: no dollar figure, no percentage, no retired word", () => {
  const src = readFileSync(PAGE, "utf8") + readFileSync(FORM, "utf8");
  assert.doesNotMatch(src, /\$\s?\d/, "no dollar figure");
  assert.doesNotMatch(src, /\d+\s?%/, "no percentage");
  for (const w of [/\bpilot\b/i, /\btrial\b/i, /\bassessment\b/i]) assert.doesNotMatch(src, w, String(w));
});

test("SB-7: the form asks for no phone number", () => {
  assert.doesNotMatch(readFileSync(FORM, "utf8"), /type="tel"|name="phone"/);
});
