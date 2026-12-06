/**
 * /marshal-qr's pure rules (SQU-427, revised for the founder story page). No I/O here, so every
 * guard is tested without a database or a server: `npm run meridian:test`.
 *
 * Counting: this page adds no tracker. The site's existing server-side
 * instrument (src/middleware.ts -> garage_hits) records one row per request
 * with the normalised PATH and never the query string. So a scan source the
 * counts can tell apart has to be a path: the flyer prints /qr, the deck's
 * slide /qr/stage, the ask card /qr/card, a link in an email /qr/email. Those routes redirect here with
 * ?src=, which only the newsletter row keeps.
 */

import { checkSignupWith, normalizeSource, type Source, type SignupCheck as SharedSignupCheck, type SignupInput } from "../../../lib/newsletter.ts";

/**
 * The redirect for /qr and /qr/<segment>. Only an allowlisted source is ever
 * written into the Location, so nothing a visitor types can steer the
 * redirect off this site or into the query string.
 */
export function qrRedirectPath(segment: string | undefined | null, fallback: Source = "flyer"): string {
  const src = segment == null || segment === "" ? fallback : normalizeSource(segment);
  return src === "board" ? "/marshal-qr" : `/marshal-qr?src=${src}`;
}

/**
 * The feedback mail's subject, by where the visitor came from, so a reply
 * already says how we met. Read from ?src= on the client; an unknown source
 * reads as the board.
 */
const FEEDBACK_SUBJECTS: Record<Source, string> = {
  board: "I scanned the go board",
  stage: "I saw your talk",
  flyer: "I scanned your flyer",
  card: "I got your card",
  linkedin: "I found you on LinkedIn",
  email: "Replying to your note",
};

export function feedbackSubject(raw: string | string[] | undefined | null): string {
  return FEEDBACK_SUBJECTS[normalizeSource(raw)];
}

/**
 * The feedback mail's opening, already written, so the ask is small and
 * specific: three questions about the last time it happened, not opinions
 * about Solomon (the Mom Test: ask about their life and the past, not your
 * idea). The visitor can delete it; it is only a starting point.
 */
export const FEEDBACK_BODY = [
  "Hi Marshal,",
  "",
  "The last time an answer was hard to find on the floor:",
  "",
  "1. What happened?",
  "2. Who did I ask, or what did I check?",
  "3. How long did it take to settle?",
  "",
].join("\n");

/** The feedback mailto: subject by source, body as above, both encoded. */
export function feedbackMailto(raw: string | string[] | undefined | null, to = "marshal@squaloo.com"): string {
  return `mailto:${to}?subject=${encodeURIComponent(feedbackSubject(raw))}&body=${encodeURIComponent(FEEDBACK_BODY)}`;
}

export { mailto } from "../../../lib/mail.ts";
export { makeRateLimiter, type SignupInput } from "../../../lib/newsletter.ts";
export { SOURCES, normalizeSource, type Source } from "../../../lib/newsletter.ts";

export type SignupCheck = SharedSignupCheck<Source>;

export function checkSignup(input: SignupInput): SignupCheck {
  return checkSignupWith(input, normalizeSource);
}

export { humanSize } from "../../../lib/size.ts";
