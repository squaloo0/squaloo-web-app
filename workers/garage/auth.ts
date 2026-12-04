/**
 * Who the agent runs as. In order: an OAuth token already in the environment, an API key
 * already in the environment, an API key in the macOS Keychain (service `squaloo-garage`,
 * account `api-key`), the wrasse token in the Keychain (same service, account `wrasse`,
 * stored the way Solomon's seats store theirs), or the host's own Claude Code login.
 *
 * The API key comes before the wrasse token on purpose: a headless run is batch work, and
 * batch work is billed to the API account, not counted against a seat's subscription. A Mac
 * with no `api-key` item behaves exactly as before. Deleting that item returns the next run
 * to the wrasse token; `doctor` names the source in use, so check it before trusting either
 * Keychain item as the kill switch.
 *
 * The value is never printed; `doctor` reports source and length only (charter guard 5).
 *
 * I/O edge: one spawn per Keychain item, no shell string.
 */
import { spawnSync } from "node:child_process";

export type Auth = { source: string; length: number; patch: Record<string, string> };
export type ReadKeychain = (account: string) => string | null;

const SERVICE = "squaloo-garage";

export function resolveAuth(env: Record<string, string | undefined>, readKeychain: ReadKeychain = keychainItem): Auth {
  const oauth = env.CLAUDE_CODE_OAUTH_TOKEN;
  if (oauth) return { source: "env: CLAUDE_CODE_OAUTH_TOKEN", length: oauth.length, patch: {} };
  const key = env.ANTHROPIC_API_KEY;
  if (key) return { source: "env: ANTHROPIC_API_KEY", length: key.length, patch: {} };
  const apiKey = readKeychain("api-key");
  if (apiKey) return { source: `keychain: ${SERVICE}/api-key`, length: apiKey.length, patch: { ANTHROPIC_API_KEY: apiKey } };
  const token = readKeychain("wrasse");
  if (token) return { source: `keychain: ${SERVICE}/wrasse`, length: token.length, patch: { CLAUDE_CODE_OAUTH_TOKEN: token } };
  return { source: "host login (whoever this Mac's Claude Code is signed in as)", length: 0, patch: {} };
}

function keychainItem(account: string): string | null {
  if (process.platform !== "darwin") return null;
  const r = spawnSync("security", ["find-generic-password", "-s", SERVICE, "-a", account, "-w"], { encoding: "utf8" });
  if (r.status !== 0) return null;
  const v = r.stdout.trim();
  return v.length > 0 ? v : null;
}
