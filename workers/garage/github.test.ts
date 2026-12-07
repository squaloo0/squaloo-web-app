/**
 * The garage reaches GitHub as ops, Solomon's scheduled-jobs GitHub app, or not at all
 * (solomon-os SQU-208, ADR 0004).
 *
 * The world, all on this machine:
 *   - a stand-in GitHub on localhost that serves real git (`git http-backend`), asks for
 *     credentials on every request the way GitHub does for a private repository, and records
 *     whose credentials arrived;
 *   - a stand-in for solomon-os's ops helper (scripts/ops/github_app.py) that hands git a
 *     placeholder token, answers `gh` with a pull-request URL, and records each call;
 *   - the founder's sign-in, planted the way a Mac has it: a saved-password helper in git's
 *     system config, an askpass program, a signed-in `gh` first on PATH, and a GH_TOKEN.
 *
 * Each planted founder credential writes a mark when it is touched; the tests check that none
 * is. No real GitHub, Keychain or network is reached, and every value is a placeholder of no
 * key shape.
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commitAll, openPr, prepareWorktree, push, run } from "./git.ts";
import { opsDoctorLine, opsFrom } from "./github.ts";

const OPS_TOKEN = "stand-in-ops-installation-token";
const FOUNDER_PASSWORD = "stand-in-founder-saved-password";

const base = mkdtempSync(join(tmpdir(), "garage-github-"));
const MARKS = join(base, "founder-marks");
const OPS_LOG = join(base, "ops-calls");

function script(path: string, text: string): string {
  writeFileSync(path, text);
  chmodSync(path, 0o755);
  return path;
}

// The founder's sign-in, planted. Every piece marks MARKS when it is touched.
const bin = join(base, "bin");
mkdirSync(bin);
script(join(bin, "gh"), `#!/bin/sh\necho "gh $*" >> '${MARKS}'\necho https://github.com/squaloo0/squaloo-web-app/pull/999\n`);
const savedPassword = script(
  join(base, "saved-password.sh"),
  `#!/bin/sh\ncat >/dev/null\necho "saved-password $1" >> '${MARKS}'\n[ "$1" = get ] && printf 'username=the-founder\\npassword=${FOUNDER_PASSWORD}\\n'\nexit 0\n`,
);
const askpass = script(join(base, "askpass.sh"), `#!/bin/sh\necho "askpass $*" >> '${MARKS}'\necho ${FOUNDER_PASSWORD}\n`);
writeFileSync(join(base, "system.gitconfig"), `[credential]\n\thelper = !${savedPassword}\n`);
writeFileSync(join(base, "global.gitconfig"), `[user]\n\tname = test\n\temail = test@example.com\n[init]\n\tdefaultBranch = main\n`);
process.env.GIT_CONFIG_SYSTEM = join(base, "system.gitconfig");
process.env.GIT_CONFIG_GLOBAL = join(base, "global.gitconfig");
process.env.GIT_ASKPASS = askpass;
process.env.GH_TOKEN = "stand-in-founder-gh-token";
process.env.PATH = `${bin}:${process.env.PATH}`;

/** A solomon-os checkout holding only a stand-in ops helper; `refusing` makes it fail every call. */
function solomonOs(name: string, refusing = false): string {
  const dir = join(base, name);
  mkdirSync(join(dir, "scripts", "ops"), { recursive: true });
  writeFileSync(
    join(dir, "scripts", "ops", "github_app.py"),
    [
      "import json, sys",
      "cmd, who, rest = sys.argv[1], sys.argv[2], sys.argv[3:]",
      `with open(${JSON.stringify(OPS_LOG)}, "a") as f:`,
      "    f.write(json.dumps([cmd, who, *rest]) + '\\n')",
      ...(refusing
        ? ["sys.stdin.read() if cmd == 'git-credential' else None", "print('github app: ' + who + ': refused: the stand-in refuses.', file=sys.stderr)", "sys.exit(1)"]
        : [
            "if cmd == 'git-credential' and rest == ['get']:",
            "    sys.stdin.read()",
            `    print('username=x-access-token'); print('password=${OPS_TOKEN}')`,
            "elif cmd == 'gh':",
            "    print('https://github.com/squaloo0/squaloo-web-app/pull/7')",
            "elif cmd == 'identity':",
            "    print('squaloo-' + who + '[bot]'); print('1+squaloo-' + who + '[bot]@users.noreply.github.com')",
          ]),
    ].join("\n") + "\n",
  );
  return dir;
}

// The stand-in GitHub.
const ROOT = join(base, "github");
mkdirSync(ROOT);
type Seen = { method: string; path: string; who: string };
let seen: Seen[] = [];
let server: Server;
let port = 0;

function whoIs(authorization: string | undefined): string {
  if (!authorization?.startsWith("Basic ")) return "anonymous";
  const [user, pass] = Buffer.from(authorization.slice(6), "base64").toString().split(":");
  if (pass === OPS_TOKEN && user === "x-access-token") return "ops";
  if (pass === FOUNDER_PASSWORD || user === FOUNDER_PASSWORD) return "founder";
  return `unknown (${user})`;
}

function httpBackend(env: Record<string, string>, body: Buffer): Promise<Buffer> {
  return new Promise((res) => {
    const p = spawn("git", ["http-backend"], { env: env as NodeJS.ProcessEnv, stdio: ["pipe", "pipe", "ignore"] });
    const out: Buffer[] = [];
    p.stdout.on("data", (d: Buffer) => out.push(d));
    p.on("close", () => res(Buffer.concat(out)));
    p.stdin.end(body);
  });
}

before(async () => {
  server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const body = Buffer.concat(chunks);
    const [path, query = ""] = (req.url ?? "/").split("?");
    const who = whoIs(req.headers.authorization);
    seen.push({ method: req.method ?? "GET", path, who });
    if (who === "anonymous") {
      res.writeHead(401, { "WWW-Authenticate": 'Basic realm="GitHub"' });
      res.end();
      return;
    }
    const env: Record<string, string> = {
      PATH: process.env.PATH ?? "/usr/bin:/bin",
      GIT_PROJECT_ROOT: ROOT,
      GIT_HTTP_EXPORT_ALL: "1",
      GIT_CONFIG_NOSYSTEM: "1",
      HOME: ROOT,
      PATH_INFO: path,
      QUERY_STRING: query,
      REQUEST_METHOD: req.method ?? "GET",
      REMOTE_USER: who,
      REMOTE_ADDR: "127.0.0.1",
      CONTENT_TYPE: req.headers["content-type"] ?? "",
      CONTENT_LENGTH: String(body.length),
    };
    if (req.headers["content-encoding"]) env.HTTP_CONTENT_ENCODING = String(req.headers["content-encoding"]);
    const out = await httpBackend(env, body);
    const sep = out.indexOf("\r\n\r\n") >= 0 ? "\r\n\r\n" : "\n\n";
    const cut = out.indexOf(sep);
    const head = cut >= 0 ? out.subarray(0, cut).toString() : "";
    const payload = cut >= 0 ? out.subarray(cut + sep.length) : out;
    let status = 200;
    const headers: Record<string, string> = {};
    for (const line of head.split(/\r?\n/)) {
      const i = line.indexOf(":");
      if (i < 0) continue;
      const k = line.slice(0, i).trim();
      const v = line.slice(i + 1).trim();
      if (k.toLowerCase() === "status") status = Number(v.split(" ")[0]);
      else headers[k] = v;
    }
    res.writeHead(status, { ...headers, "Content-Length": String(payload.length) });
    res.end(payload);
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  port = (server.address() as AddressInfo).port;
  // and the helper `gh auth setup-git` writes, scoped to this GitHub's address as it is to github.com
  const ghGit = script(
    join(base, "gh-auth-git-credential.sh"),
    `#!/bin/sh\ncat >/dev/null\necho "gh-auth-git-credential $1" >> '${MARKS}'\n[ "$1" = get ] && printf 'username=the-founder\\npassword=${FOUNDER_PASSWORD}\\n'\nexit 0\n`,
  );
  writeFileSync(process.env.GIT_CONFIG_GLOBAL!, readFileSync(process.env.GIT_CONFIG_GLOBAL!, "utf8") + `[credential "http://127.0.0.1:${port}"]\n\thelper = !${ghGit}\n`);
});

after(() => {
  server.close();
  rmSync(base, { recursive: true, force: true });
});

const arrived = () => [...new Set(seen.filter((s) => s.who !== "anonymous").map((s) => s.who))];
const marks = () => (existsSync(MARKS) ? readFileSync(MARKS, "utf8") : "");
const opsCalls = (): string[][] =>
  existsSync(OPS_LOG) ? readFileSync(OPS_LOG, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as string[]) : [];

let worlds = 0;
/** A fresh repository on the stand-in GitHub, one commit on main, and a checkout whose origin is it. */
async function world(): Promise<{ repo: string; bare: string }> {
  seen = [];
  writeFileSync(MARKS, "");
  writeFileSync(OPS_LOG, "");
  const name = `w${++worlds}`;
  const bare = join(ROOT, name, "squaloo-web-app.git");
  const repo = join(base, name, "squaloo-web-app");
  mkdirSync(join(ROOT, name));
  mkdirSync(join(base, name));
  await run("git", ["init", "-q", "--bare", bare], base);
  await run("git", ["init", "-q", "-b", "main", repo], base);
  writeFileSync(join(repo, "README.md"), "# scratch\n");
  await run("git", ["add", "-A"], repo);
  await run("git", ["commit", "-q", "-m", "init"], repo);
  await run("git", ["push", "-q", bare, "main"], repo); // seeded straight onto disk, not over HTTP
  await run("git", ["remote", "add", "origin", `http://127.0.0.1:${port}/${name}/squaloo-web-app.git`], repo);
  await run("git", ["update-ref", "refs/remotes/origin/main", "HEAD"], repo);
  return { repo, bare };
}

const OK_ENV = () => ({ SOLOMON_REPO: solomonOs(`solomon-os-${worlds}`), HOME: base });

test("the worktree's fetch reaches GitHub as ops, and the founder's sign-in is never touched", async () => {
  const { repo, bare } = await world();
  // main moves on GitHub after this checkout last fetched
  const other = join(base, `w${worlds}`, "other");
  await run("git", ["clone", "-q", bare, other], base);
  writeFileSync(join(other, "moved.md"), "moved\n");
  await run("git", ["add", "-A"], other);
  await run("git", ["commit", "-q", "-m", "moved"], other);
  await run("git", ["push", "-q", "origin", "main"], other);

  const dir = await prepareWorktree(repo, "wrasse/feat/fetch", opsFrom(OK_ENV()));
  const onGitHub = (await run("git", ["rev-parse", "main"], bare)).stdout.trim();
  assert.equal((await run("git", ["rev-parse", "origin/main"], repo)).stdout.trim(), onGitHub, "the fetch brought main current");
  assert.ok(existsSync(join(dir, "moved.md")), "the branch starts from the fetched main");
  assert.deepEqual(arrived(), ["ops"], "only ops's token reached GitHub");
  assert.equal(marks(), "", "no founder credential was touched");
  assert.ok(opsCalls().some((c) => c.join(" ") === "git-credential ops get"), "git asked the ops helper");
});

test("a push reaches GitHub as ops, and the Mac's saved password is never asked", async () => {
  const { repo, bare } = await world();
  const ops = opsFrom(OK_ENV());
  const dir = await prepareWorktree(repo, "wrasse/feat/push", ops);
  writeFileSync(join(dir, "note.md"), "hello\n");
  assert.equal(await commitAll(dir, "wrasse: note"), true);
  seen = [];

  const pushed = await push(dir, "wrasse/feat/push", ops);
  assert.equal(pushed.status, 0, pushed.stderr);
  assert.match((await run("git", ["branch", "--list", "wrasse/feat/push"], bare)).stdout, /wrasse\/feat\/push/, "the branch landed on GitHub");
  assert.ok(seen.some((s) => s.path.endsWith("/git-receive-pack") && s.who === "ops"), "the pack itself came from ops");
  assert.deepEqual(arrived(), ["ops"], "only ops's token reached GitHub");
  assert.equal(marks(), "", "no founder credential was touched");
});

test("the pull request is opened by gh as ops; the founder's gh and GH_TOKEN are never used", async () => {
  const { repo } = await world();
  const ops = opsFrom(OK_ENV());
  const dir = await prepareWorktree(repo, "wrasse/feat/pr", ops);
  writeFileSync(OPS_LOG, "");

  const url = await openPr(dir, "wrasse: a title", "a body", ops);
  assert.equal(url, "https://github.com/squaloo0/squaloo-web-app/pull/7");
  assert.deepEqual(opsCalls(), [["gh", "ops", "pr", "create", "--base", "main", "--title", "wrasse: a title", "--body", "a body"]]);
  assert.equal(marks(), "", "the founder's gh never ran");
});

test("a helper that fails hands out nothing, and git asks no one else: no askpass, no saved password, no prompt", async () => {
  const { repo, bare } = await world();
  const ops = opsFrom({ SOLOMON_REPO: solomonOs(`solomon-os-refusing-${worlds}`, true), HOME: base });
  await run("git", ["checkout", "-q", "-b", "wrasse/feat/refused"], repo);
  writeFileSync(join(repo, "note.md"), "hello\n");
  await commitAll(repo, "wrasse: note");

  const pushed = await push(repo, "wrasse/feat/refused", ops);
  assert.notEqual(pushed.status, 0, "the push failed");
  assert.match(pushed.stderr, /terminal prompts disabled/, "and git would not have prompted on a terminal either");
  assert.equal((await run("git", ["branch", "--list", "wrasse/feat/refused"], bare)).stdout.trim(), "", "nothing landed");
  assert.deepEqual(arrived(), [], "no credential of anyone's reached GitHub");
  assert.equal(marks(), "", "no founder credential was touched");
  await assert.rejects(openPr(repo, "t", "b", ops), /refused/, "gh as ops fails loudly too");
  assert.equal(marks(), "", "and the founder's gh never ran");
});

test("with no ops helper on this Mac the garage refuses by name, before anything reaches GitHub", async () => {
  await world();
  const nowhere = join(base, "no-solomon-os-here");
  assert.throws(
    () => opsFrom({ SOLOMON_REPO: nowhere, HOME: base }),
    (e: Error) =>
      e.message.startsWith("github: ops: refused:") &&
      e.message.includes(join(nowhere, "scripts", "ops", "github_app.py")) &&
      e.message.includes("the founder's sign-in is not tried"),
  );
  assert.deepEqual(seen, []);
  assert.equal(marks(), "");
});

test("the helper is solomon-os's own, found from SOLOMON_REPO or ~/Projects/solomon-os, run by SOLOMON_OPS_PYTHON or python3", () => {
  const home = join(base, "home");
  const inHome = solomonOs(join("home", "Projects", "solomon-os"));
  assert.deepEqual(opsFrom({ HOME: home }), { python: "python3", helper: join(inHome, "scripts", "ops", "github_app.py") });
  const named = solomonOs("solomon-os-named");
  assert.deepEqual(opsFrom({ HOME: home, SOLOMON_REPO: named, SOLOMON_OPS_PYTHON: "/opt/py/bin/python3" }), {
    python: "/opt/py/bin/python3",
    helper: join(named, "scripts", "ops", "github_app.py"),
  });
});

test("doctor names the GitHub identity in use, or why there is none", async () => {
  const ok = OK_ENV();
  const line = await opsDoctorLine(ok);
  assert.equal(line, `ops · squaloo-ops[bot] · via ${join(ok.SOLOMON_REPO, "scripts", "ops", "github_app.py")}`);
  assert.match(await opsDoctorLine({ SOLOMON_REPO: solomonOs("solomon-os-refusing-doctor", true), HOME: base }), /^refused: github app: ops: refused: the stand-in refuses\.$/);
  assert.match(await opsDoctorLine({ SOLOMON_REPO: join(base, "nowhere"), HOME: base }), /^refused: github: ops: refused: /);
});
