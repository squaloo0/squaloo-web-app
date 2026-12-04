/**
 * The order the agent's identity is resolved in. The Keychain is a stub here: no `security`
 * call, no real item, and the values are placeholders that match no key shape.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveAuth } from "./auth.ts";

const items = (found: Record<string, string>) => (account: string) => found[account] ?? null;
const BOTH = items({ "api-key": "placeholder-api", wrasse: "placeholder-token" });

test("an OAuth token in the environment wins, and nothing is patched", () => {
  const auth = resolveAuth({ CLAUDE_CODE_OAUTH_TOKEN: "from-env", ANTHROPIC_API_KEY: "also-env" }, BOTH);
  assert.deepEqual(auth, { source: "env: CLAUDE_CODE_OAUTH_TOKEN", length: 8, patch: {} });
});

test("an API key in the environment comes next", () => {
  const auth = resolveAuth({ ANTHROPIC_API_KEY: "also-env" }, BOTH);
  assert.deepEqual(auth, { source: "env: ANTHROPIC_API_KEY", length: 8, patch: {} });
});

test("a Keychain API key is used before the wrasse token, as an API key", () => {
  const auth = resolveAuth({}, BOTH);
  assert.equal(auth.source, "keychain: squaloo-garage/api-key");
  assert.deepEqual(auth.patch, { ANTHROPIC_API_KEY: "placeholder-api" });
  assert.equal(auth.length, "placeholder-api".length);
});

test("with no API key item the wrasse token is used, as before", () => {
  const auth = resolveAuth({}, items({ wrasse: "placeholder-token" }));
  assert.equal(auth.source, "keychain: squaloo-garage/wrasse");
  assert.deepEqual(auth.patch, { CLAUDE_CODE_OAUTH_TOKEN: "placeholder-token" });
});

test("with nothing anywhere it falls to the host login and patches nothing", () => {
  const auth = resolveAuth({}, items({}));
  assert.equal(auth.length, 0);
  assert.deepEqual(auth.patch, {});
  assert.match(auth.source, /^host login/);
});

test("the Keychain is asked for the API key first, and for nothing once the environment answers", () => {
  const asked: string[] = [];
  const spy = (account: string) => (asked.push(account), null);
  resolveAuth({}, spy);
  assert.deepEqual(asked, ["api-key", "wrasse"]);
  asked.length = 0;
  resolveAuth({ ANTHROPIC_API_KEY: "also-env" }, spy);
  assert.deepEqual(asked, []);
});

test("the source line never carries the value", () => {
  for (const auth of [resolveAuth({}, BOTH), resolveAuth({ ANTHROPIC_API_KEY: "also-env" }, BOTH)]) {
    assert.ok(!auth.source.includes("placeholder") && !auth.source.includes("also-env"));
  }
});
