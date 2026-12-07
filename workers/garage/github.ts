/**
 * The garage reaches GitHub as ops, Solomon's scheduled-jobs GitHub app, or not at all
 * (solomon-os SQU-208, ADR 0004). Every fetch, push and `gh` call goes through solomon-os's own
 * helper, scripts/ops/github_app.py, which mints a one-hour token from ops's key on this Mac each
 * time it is asked and hands it only to the git or gh process that asked. The token is never
 * stored, printed, or put in this process's environment.
 *
 * The founder's sign-in is never a fallback. For git, the credential helpers are reset so the ops
 * helper is the only one (the Mac's saved password and `gh auth setup-git`'s helper are dropped),
 * and askpass and the terminal prompt are off, so a helper that fails hands out nothing. `gh` runs
 * inside the helper with an empty config folder, so gh's own sign-in and GH_TOKEN go unseen. With
 * no helper on this Mac there is no GitHub: the call is refused by name.
 */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

export type Ops = { python: string; helper: string };
type Env = Record<string, string | undefined>;

/** ops's helper on this Mac: SOLOMON_REPO's (default ~/Projects/solomon-os), run by SOLOMON_OPS_PYTHON (default python3). */
export function opsFrom(env: Env): Ops {
  const repo = env.SOLOMON_REPO || join(env.HOME ?? "", "Projects", "solomon-os");
  const helper = join(repo, "scripts", "ops", "github_app.py");
  if (!existsSync(helper)) {
    throw new Error(
      `github: ops: refused: no GitHub helper at ${helper} (SOLOMON_REPO names the solomon-os checkout). ` +
        "Nothing is fetched, pushed or opened, and the founder's sign-in is not tried (ADR 0004).",
    );
  }
  return { python: env.SOLOMON_OPS_PYTHON || "python3", helper };
}

/** git's arguments for a call that reaches GitHub: ops's helper and no other. Run with OPS_GIT_ENV. */
export function opsGit(ops: Ops, args: string[]): string[] {
  return ["-c", "credential.helper=", "-c", `credential.helper=!'${ops.python}' -I '${ops.helper}' git-credential ops`, ...args];
}

/** No askpass program and no terminal prompt: when the helper hands out nothing, git asks no one else. */
export const OPS_GIT_ENV: Record<string, string> = { GIT_ASKPASS: "", GIT_TERMINAL_PROMPT: "0" };

/** The argument list that runs `gh <args>` as ops; the binary is ops.python. */
export function opsGh(ops: Ops, args: string[]): string[] {
  return ["-I", ops.helper, "gh", "ops", ...args];
}

/** For `garage doctor`: the bot GitHub will see, or why there is none. Names only, never a value. */
export function opsDoctorLine(env: Env): Promise<string> {
  let ops: Ops;
  try {
    ops = opsFrom(env);
  } catch (e) {
    return Promise.resolve(`refused: ${e instanceof Error ? e.message : String(e)}`);
  }
  return new Promise((res) =>
    execFile(ops.python, ["-I", ops.helper, "identity", "ops"], { cwd: dirname(ops.helper) }, (err, stdout, stderr) =>
      res(err ? `refused: ${String(stderr).trim().split("\n")[0] || err.message}` : `ops · ${String(stdout).trim().split("\n")[0]} · via ${ops.helper}`),
    ),
  );
}
