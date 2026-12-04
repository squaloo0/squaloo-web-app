# The Garage — hand-off log

Append-only. Newest entry last.

## 2026-10-13 · Air · the charter

**What landed.** The charter for wrasse, `src/garage/CHARTER.md` v0.1, drafted after the
discussion of how a headless agent's charter differs from Solomon's seated pod: the gate is
mechanical, the objective is a number so the instrument comes first, every thought bills tokens
and the agent never moves money, the surface is public, and the ledger is the only memory.
Guidelines and budget ($2 per run, $10 per day) founder-ratified in that discussion. Section 6
designs the study flywheel: library, register, ledger, lessons, and calibration as the
proficiency metric. Working notes in `src/garage/CLAUDE.md`. A root `CLAUDE.md` now points at
both corners.

**Decisions taken.** The Claude Agent SDK is the harness (founder's call). The agent is named
wrasse. Linear and Notion through the same hosted MCP servers the pod uses.

**What is next.** Phase 1, "the harness and the gate": install the SDK, `workers/garage/` runs
one headless session that reads the repo and writes a report row, and the eight guards in
charter section 3 land with their firing tests. No proposals until the ledger exists.

**Machine-local facts.** Nothing yet. No token minted, no Neon tables, no SDK installed.

## 2026-10-13 · Air · Phase 1, the harness and the gate

**What landed.** The one dependency, `@anthropic-ai/claude-agent-sdk` 0.3.296. The guards as
pure code in `src/garage/core/`, twenty tests. The ledger in Neon: `garage_runs`,
`garage_events`, `garage_approvals`, migration 0001 applied to the production database at
06:37 UTC. The harness `workers/garage/run.ts`: every side effect comes in through `Deps`, so
the tests hand it a notebook ledger and a scripted model that calls the hooks where the SDK
would; eleven tests prove the HALT file, the day budget, the run cap, the charter hash, the
env allowlist, a refused write, a refused secret read, a key shape in tool output, a key
shape in the agent's own words, and a result that dies without a message all land in the row
the charter says they land in. The CLI `npm run garage -- doctor | migrate | run | runs |
show | halt | hash | approve`. Thirty-one tests green, types clean, lint clean.

**What the first run found.** Run `204b2ef7` on the Air, hat report, rung 0: the SDK's
subprocess could not authenticate because this Mac's Claude Code CLI is signed out
(`claude auth status` → loggedIn false; the desktop app's login is its own). The harness
recorded that result as `done` because the SDK sent it with subtype `success` and
`is_error` true; fixed in the same sitting (a flagged result is a failed row, budget and turn
halts stay halts), test added, and the row corrected to `failed` with a note event saying why.
Zero dollars spent.

**What is next.** The founder mints wrasse's token and stores it in the Keychain under service
`squaloo-garage`, account `wrasse`; `doctor` then reports `keychain: squaloo-garage/wrasse`
with a length, and `run report` produces the first real report row. Then Phase 2, the
dashboard at `/garage`: runs, spend, the approval queue, a command box.

**Machine-local facts.** Air: `.env.local` carries `NEON_DATABASE_URL`, which the ledger uses
and the agent's subprocess never sees. No `GARAGE_MODEL` set, so the default is
`claude-sonnet-5-5`. Hostname resolves to `mac`; set `GARAGE_MACHINE_NAME` for a nicer name.
Mantis is not yet a Garage host; nothing to install there this phase.

## 2026-10-13 · Air · the first report

**What landed.** Run `c793e6ea`: hat report, rung 0, `claude-sonnet-5-5`, auth
`keychain: squaloo-garage/wrasse`. 27 s, 16 turns, 15 tool calls, 0 refused, $0.17. The
report is in the row; `npm run garage -- show c793e6ea` prints it. In short: Remora is the only
thing that takes money; the tape and Stripe are the only instruments; nothing measures visits,
referrers or `/shop`; three hypotheses (free-coin to sleeve conversion, a first-party `/remora`
hit counter as the first proposal, `/shop`'s "coming soon" cart as a credibility cost); and the
one question, whether production Stripe is live or test and whether `/shop` is meant to sell.
It declared its coverage gap unprompted: 7 of 30 pages read.

**What it caught.** The preamble gave the run's date as a bare `2026-10-13` while the agent's
own clock read the 12th (Pacific evening, UTC morning). Wrasse reported the mismatch instead
of picking one. Fixed: the preamble now says `Launched 2026-10-13 06:50 UTC` and tells the
agent that is the ledger's clock. Rule 16, in its first hour.

**What is next.** The founder answers the one question. Then Phase 2, the dashboard at
`/garage`: runs, spend, the approval queue, and a command box, keyed like Remora's admin.

**Machine-local facts.** Air: wrasse's token in the Keychain, service `squaloo-garage`,
account `wrasse`, length 108. Nothing else changed.

## 2026-10-13 · Air · Phase 2, the dashboard

**What landed.** `/garage`, keyed with `GARAGE_ADMIN_TOKEN` or, failing that, Remora's
service key: spend today against the caps, the gate with approve and deny (writes the
approval row the gate guard reads, plus a note event), a command box, the queue, the last
twenty runs, and `/garage/runs/<id>` with every event and the report as written. Commands
wait in `garage_commands`; a host running `npm run garage -- work` claims one with a single
`SKIP LOCKED` statement and runs it; `work --once` drains one; `queue` and `command` from the
CLI. Migration 0002 applied (commands; `branch`, `diff_hash`, `verdict`, `command_id` on runs).
Every prompt now opens with the ledger block, the last ten run lines and the newest report in
full, so the agent's memory is the ledger and nothing else; the preamble names its three
memories (that block, `REGISTER.md`, `LESSONS.md`). The register carries the founder's
answers from this sitting: Stripe is in test mode; `/shop` is meant to sell; most visitors
are agents (needs review, instrument unnamed); agents with budgets as customers is a
founder-seeded hypothesis. 33 tests, types and lint clean, `next build` green.

**Verified.** Dashboard end to end on a local dev server with a session-only test key: the
key form, the counters, a command queued from the box and cancelled from the queue, and the
run page. Command #1 queued from the CLI, picked up by `work --once`, became run `7a2a55a1`:
hat report, ticket GARAGE-2, $0.21, 30 s, 18 turns, 17 tools, 0 refused. Its report is the
first answer to the founder's question about agents as customers: what the machine already
offers over JSON, the four things that stop an agent paying (browser-only checkout,
cookie-only card code, no recovery, a 402 with no pointer), three hypotheses each naming its
instrument, and one question back: which surface "most visitors are agents" was read from.
Two register rows proposed from it, awaiting the founder.

**What is next.** Phase 3, the instrument: a first-party, server-side, privacy-respecting
count that can see the top of the funnel (and can tell an agent from a browser, which is the
founder's open question), so a baseline exists before any proposal. Then rung 1.

**Machine-local facts.** Air: `work` is run by hand this phase; no launchd yet. The dev
config `squaloo-garage` in `~/Projects/.claude/launch.json` sets a local-only test key.
Day's spend so far: $0.38.

## 2026-10-13 · Air · Phase 3, the instrument

**What landed.** `garage_hits`: one row per countable request, written from the edge by
`src/middleware.ts` after the response is on its way, holding a UTC time, a path with its ids
folded, a visitor kind (browser, agent, ai-crawler, crawler, monitor, tool, unknown), a family
(chrome, claude-user, gptbot, curl, ...), a referrer host, and a method. No address, no raw
user agent, no query string, no cookie, by construction: the classifier is pure and tested
(`core/hits.ts`, 9 tests), the shim does nothing else, and `/garage` and static files are not
counted. Migration 0003 applied. The dashboard shows the last seven days by day and kind, the
top paths, families and referrers; `npm run garage -- hits [days]` prints the same lines; and
the same lines open every run's prompt, so wrasse's baseline is the instrument and not a
guess. Charter 0.2: the shim joins the touch list, the `[recall]` tag joins section 6.
`LIBRARY.md` is the library's disk mirror, opened with the founder's two sources and their
boundaries (Cloudflare Radar: bot 65%, human 35%, worldwide, HTML responses, week to
2026-10-12; Semrush: 57% in June 2026, same network). 42 tests, types, lint and `next build`
green; middleware bundle 77.6 kB.

**Verified.** Local dev server: six Chrome page loads, one Claude-User fetch of `/llms.txt`,
one GPTBot fetch of `/remora`, one curl of the peek API with a referrer, one curl of `/garage`
and one of a static svg. The instrument recorded 11 rows: browser 8, agent 1, ai-crawler 1,
tool 1, referrer news.ycombinator.com 1; `/garage` and the svg were not counted. The dashboard
rendered the same table.

**What wrasse said.** Run `894a1588` (hat report, ticket GARAGE-3, $0.25, 59 s, 0 refused),
the deeper read on a browserless pay rail, is in the ledger. Its recommendation: instrument
first, then the bearer-plus-pointer design only if 402s show up, with the stablecoin and
delegated-token designs waiting on live Stripe and on verification of two `[recall]` claims.
Its one question was for a counter table; this phase is the answer, with one gap named in the
register: the instrument cannot see a response status, so 402s stay uncounted until a one-line
seam in Remora's jobs route, which is the founder's call.

**What is next.** Let the instrument run a week on production, then a rung-0 run that reads
its first real week. Rung 1 after that, with the first proposal behind the gate: most likely
the machine-readable 402 and `llms.txt`, which wrasse called the first cheap change. Founder
calls open: the 402 seam in the jobs route; whether publishing the sleeve list in an API
response is guideline-3 territory; the Notion library.

**Machine-local facts.** Air: hits in the local table came from the dev server and are mixed
with production's once Vercel deploys; both write the same Neon table, so the first
production week should be read from the deploy's own timestamp on. Day's spend: $0.62.

## 2026-10-13 · Air · Phase 4, the gate end to end

**What landed.** Rung 1 in the harness, without a rung-1 run. A `propose` hat works on
`wrasse/<kind>/<slug>` in its own worktree beside the repo (`../squaloo-web-app-wrasse/`),
never in a person's checkout; commits are authored `wrasse <wrasse-agent@squaloo.com>`; the
harness commits any stragglers at the gate and leaves the branch and the sha256 of
`git diff origin/main...HEAD` on the run row. The dashboard's gate shows the branch, the diff
and a link to the gate comment; **Approve** writes the approval row and queues a `publish`
command; the next host running `work` re-hashes the branch, compares with the row and the
approval (`publishVerdict`, pure, six tests: no row, a different diff, a denial, no diff each
refuse), pushes, opens the PR with the run's own report as the body, and writes the URL on
the row. No model is involved in publishing. `garage publish <run>` does the same by hand.
Migration 0004 (`pr_url`). The git edge has its own firing test against a scratch repo with
a bare origin: worktree beside the repo, commit as wrasse, hash follows the diff, push lands
on origin, nothing lands in the primary checkout. 48 tests, types, lint and `next build`
green.

**What did not happen, on purpose.** No run at rung 1. The charter's ladder says rung 1 is
earned by five checked rung-0 runs and a founder ruling dated in the changelog; there are
three done runs. The machinery is proven with fakes and a scratch repo, not with a real
proposal, and the first real proposal waits on the founder's word.

**What is next.** The founder rules on rung 1, or asks for two more rung-0 runs first. The
first proposal on the table, from run `894a1588`: make `/llms.txt` tell an agent what Remora
offers over JSON. Then the production week of the instrument, read by a rung-0 run.

**Machine-local facts.** Air: worktrees for wrasse will appear at
`~/Projects/squaloo-web-app-wrasse/<branch with __ for />` with `node_modules` symlinked from
the repo. `gh` on the host does the PR; it is the founder's login. Day's spend unchanged.

## 2026-10-13 · Air · rung 1, and the first proposal

**What landed.** Charter 0.3: rung 1 by founder ruling after five rung-0 runs; the `llms.txt`
sources join the proposal paths. Two rung-0 runs through the queue with the founder watching
from the dashboard: `eea55df9` (GARAGE-4, the instrument's first hours, $0.10) and
`4f6151a9` (GARAGE-5, the red-team of the pay-rail report, $0.14), after `bad1c71b` stopped
itself ($0.09) because the memory block did not carry the report it was told to attack.
Three fixes from those runs: the search indexers move from agent to ai-crawler (the
classifier's own comment said agents fetch for a person right now); the eleven local dev rows
are removed so the instrument carries production only; a command that names a run now gets
that run's report in the block. Two register rows re-ruled by the red-team: "anyone can pay
into any card" drops to needs review (the checkout route sets the card from the caller's own
cookie), and "an agent cannot pay today" becomes qualified (a client that keeps its cookie can
already reach checkout; nothing tells it so).

**The first proposal.** Run `21c07027` (hat propose, ticket GARAGE-6, $0.31, 63 s, 23
turns, 21 tools, 1 refused: a `cd` at rung 1). Branch
`wrasse/feat/garage-6-make-llms-txt-tell-an-agent-wha`, one commit authored by wrasse, one
file, 27 lines added: a `## Remora` section in `llmsIndex`, generated, quality list from
`QUALITIES`, no prices, eight bullets with method, path and what comes back, each fact cited
to its route in the gate comment. Tests and types run in the worktree. Banked prediction:
agent plus ai-crawler hits on `/api/remora/*` in the 14 days after shipping exceed the 14
before, baseline 0 over about one day of counting, which it called thin. Its one question:
whether to advertise "take a card" to crawlers at all, given the promo coin's only guard is the
per-address limit. **At the gate**, diff `f3123ad7d12c`, waiting for the founder on the
dashboard; the work loop on the Air publishes on approval.

**A seam to know about.** The run reads its charter from its own worktree, which is
origin/main, so its row says charter 0.2 while the guard code it ran under is this branch's
(0.3, with the llms paths). Consistent once #65 merges; recorded here so the row's hash
reads right later.

**Machine-local facts.** Air: `garage work --every 10` is running in this session's
background; the worktree is at `~/Projects/squaloo-web-app-wrasse/`. Day's spend: $1.26 across
nine runs.

## 2026-10-13 · Air · wrasse's first PR

**What happened, in order, from the ledger.** 07:47:42 run `21c07027` reached the gate with
diff `f3123ad7d12c`. 07:53:45 the founder approved on the dashboard, which wrote the approval
row and queued command #8. 07:54:01 the work loop on the Air re-hashed the branch, matched the
row and the approval, pushed, and opened PR #66 with the run's gate comment as the body.
07:55:08 the founder merged #66. Vercel deployed; `www.squaloo.com/llms.txt` carries the
`## Remora` section with its seven route bullets, checked live after the merge. Charter 0.3
(#65) merged the same minute, so the next run's row will say 0.3.

**What it proves.** Guard 1 end to end on a real diff: nothing moved until the row existed,
and the harness, not the model, did the moving. First use of the autonomy ladder's rung 1
and of the banked-prediction flywheel: the prediction's window closes 2026-10-27 UTC, and a
rung-0 run reads the instrument then, blind to this run's reasoning (charter section 6, step
3).

**Open from the gate comment.** The founder approved with the card bullet in; the question
of whether to advertise "take a card" to crawlers stays open, with the per-address limit as
the only guard. Watch `POST /api/remora/card` by kind in the instrument.

**Machine-local facts.** Air: the merged worktree and local branch are removed; the work
loop keeps running in the session's background until the session ends; restart it with
`npm run garage -- work` from the repo root. Day's spend: $1.26 across nine runs.

## 2026-10-13 · Air · the mini, and the edges

**What landed.** The work loop under launchd: `npm run garage:install | status | uninstall`
in Remora's shape (`workers/garage/launchd/`), a plist rendered with the Mac's absolute
paths, KeepAlive, log at `~/Library/Logs/garage/work.log`. `status` probes what a host
needs by existence only: `.env.local`, wrasse's token in the Keychain, `gh` signed in. On
the Air all three read present. The HALT file still stops every run.

**The edges.** Text was running past its frame on phones. Found with the browser pane at
375 px and fixed on four pages: `/remora` (the panel's grid columns could not shrink, so the
sleeve rows and the put-card-back button bled right; the clip row, flap header and drop rows
now wrap), `/remora/tape` (the fourteen-day sparkline and the recent-drops header; the bytes
column hides below sm), `/garage` (section hints stack under their titles; the instrument
table scrolls inside its card; gate forms and the command row wrap; branch and diff text
breaks) and `/garage/runs/<id>` (event rows and the report wrap). The right-hand nav label on
every page hid below sm, where it ran under the wordmark. Checked again at 375 px and at the
pane's width after the fixes: no horizontal scroll on any of the four.

**To do on the mini, by the founder.** Pull main, `npm install`, mint or copy wrasse's token
into the mini's Keychain (`claude setup-token`, then the `security add-generic-password`
line in `garage-launchd.sh`), make sure `gh auth status` passes, then `npm run
garage:install`. `npm run garage:status` should show state running and the token present.
From then on a command queued from the dashboard runs on the mini within fifteen seconds and
an approval publishes from there.

**Instrument note.** `/wp-login.php` and friends appear in the top paths as `browser`: a
scanner wearing a Chrome user agent. The classifier cannot tell a probe from a person by
user agent alone; a path-based `probe` kind is a candidate for the next charter-health pass.

**Machine-local facts.** Air: the work loop from the previous sitting is still running in
this session's background; `garage:install` was not run on the Air, by design, so the mini is
the only launchd host once the founder installs it. Day's spend unchanged at $1.26.

## 2026-10-13 · Air · Phase 5, the study

**What landed.** Standing orders (a report-only hat re-queued every N hours from the
dashboard; one-statement tick so two hosts never fire the same order twice; charter 0.4 allows
them from rung 1 for `report` and `study`, proposals on a schedule stay rung 2; migration
0005). The library's home in Notion: `garage library pull` regenerates `LIBRARY.md` from the
Garage Research Library database with a token that stays on the host (`GARAGE_NOTION_TOKEN`,
`GARAGE_LIBRARY_DB`, `GARAGE_REPORT_PAGE`; `doctor` reports presence only), `garage library
file <run>` files a study report as a page; parsers tested against a fixture, the live calls
wait on the founder's integration. `~/.garage/library/` is the one read root outside the
repo, never writable, guard-tested. The `study` hat. 56 tests, types, lint, build green.

**The first study.** Run `3ab57ff5` (study, GARAGE-7, S1 Cloudflare Radar, $0.088, 25 s, 3
tools, 0 refused). Tagged every S1 figure `[note-estimate]` because no primary is mirrored;
named five scrub flags, the sharpest being that a request share is not a visitor share nor a
buyer share; proposed a qualifier for register row 14 (added, awaiting the founder) and a
not-yet-true row for the site's own declared-bot share; designed the week's experiment with no
new code: daily share of declared non-browser kinds, 2026-10-14 to 2026-10-20 UTC, baseline
15% of 67 hits over 53 minutes, prediction that it stays well under S1's 65% because the
instrument only counts bots that declare themselves. Its question: can the founder's and the
orchestrator's own visits be excluded from `garage_hits`, since the first week's browser share
otherwise mostly measures us. It also left a calibration note instead of calling an earlier
count an error.

**The orchestrator's own slip, rule 15.** The phase's commit was made on local `main` instead
of the branch, caught when the PR refused for having no commits. Origin's main was never
pushed; the commit was moved to the branch and local main reset to origin. Candidate mechanism:
the `pkill -f` that stopped the Air's work loop matched the shell running the same compound
command. Observation is fact; mechanism is a candidate.

**What is next, by the founder.** Create the Garage Research Library database in Notion with
these properties: Name (title), URL (url), Status (select: unread, read, reviewed), Kind
(select), Scrub (multi-select), Summary (text), Added (date), Added by (text); a report page
beside it; an internal integration shared with both; the three env values on the mini (and
the Air); then `garage library pull`. Stand a daily `study` order on the dashboard and let
the instrument run. On the open question: a marked header is a cookie-free way to exclude our
own visits; a `self` kind in the classifier would keep the rule in code. Candidate for the
next charter-health pass with the `probe` kind.

**Machine-local facts.** Air: no work loop running; the mini is the host. Day's spend:
$1.35 across eleven runs.

## 2026-10-13 · Air · the library's first seed, and charter 0.5

**What landed.** The Garage Research Library in Notion (database, reports page, research
brief, predictions page), created through the connector; ten rows seeded by the
orchestrator with verification notes; 29 rows from CoWork's deep-research batch imported on
the mini with `library import` (#73), each carrying Lane, Verification, and its scrub flags
as comma-free options with the prose kept in the page body. Verified from Notion's side:
39 rows, every imported row with its lane. The mini ran `library pull`; the regenerated
`LIBRARY.md` lives in the mini's checkout and is the founder's to commit. Charter 0.5: a
banked prediction carries its stopping rule and is scored on direction before size; revenue
never stands alone. Six register rows from the batch, all needs review until a person reads
the primary. `library fetch` now fetches an arXiv abstract page as its PDF; the four arXiv
rows mirrored as abstract pages should be re-fetched (clear the mirror tag on the row, run
fetch again).

**What the batch said.** CoWork banked seven predictions before searching and scored them
after: five held, one half, one two-thirds. The surprises are in the register and the
charter: a live-mode scoped-token path at Stripe with a $0.50 floor; money and alignment
pulling apart in the best-measured agent shops; no verified consumer of llms.txt; mild
deceptive patterns lifting acceptance without backlash; 1.5% breakage at scale.

**What is next.** On the mini: commit the regenerated LIBRARY.md; `library fetch` for the 29
new rows; the hand hunt (ACM, APA, PNAS paywalls, the x402 spec file, Shirky via the Wayback
Machine); `library sums`; `library pull`. Then the first standing order: hat study, every 24
hours, prompt "lane 1 in order: Gelman and Carlin, Deng, Fabijan, Johari; then lane 2".

**Machine-local facts.** Air: no Notion values, so `library pull|fetch|import` run on the
mini only. The mirrored primaries live under the mini's `~/.garage/library/`.

## 2026-10-18 · Air · the first standing order, and charter 0.5 binds

**What landed.** The founder created standing order #1 on the mini (`study`, GARAGE-8, every
24 h, "lane 1 in order: Gelman and Carlin, Deng, Fabijan, Johari; then lane 2") at 18:24Z and
it fired at once; the Air's session, not seeing it yet, added a duplicate #2 and removed it a
minute later. Both runs from the order (`bc9babb8`, `23115ef1`) **failed before the first
tool call**: `Failed to authenticate: OAuth session expired and could not be refreshed`.
Wrasse's token in the mini's Keychain has lapsed; the Air's (length 108) has not been
exercised since the 13th and may have too. Nothing was spent. The order stays on and will
try again at 18:24Z tomorrow; until the token is renewed every tick fails the same way.

**The model stays `claude-sonnet-5-5`.** The founder ruled for opus at about 18:30Z and back
to sonnet before 19:00Z, before any run had used it; the first cut of this branch carried the
opus default and was reverted here. (`GARAGE_MODEL` overrides either way. For the record:
opus bills about five times sonnet per token, and a 23-turn propose run at $0.31 on sonnet
would land near the $2 cap.)

**Charter 0.5 binds.** The founder read it end to end on 2026-10-18 and said so; the header
and the 0.5 changelog entry now say it, and the hash moves off `b189c015` (every run row from
here carries the new one). Binding is a text edit under rule 17: `doctor` reads the file, and
nothing in the harness refuses a draft, so the label is the founder's word, not a lock. A
later draft is a draft again until it is read.

**From the Langfuse read, founder-approved as notes, not yet work.** The ledger already holds
what a trace store would: the run row (cost, turns, tools, refusals, charter hash, model,
report), one event row per step, the charter hash as prompt version, the reports page as the
reading copy. What it lacks, and what the Garage should grow in its own style rather than
import a five-service stack for: (1) `ended_at` and token counts on `garage_events`, so a run
can say where its minutes and dollars went; (2) a `garage_scores` table (run, name, value,
by, note), the honest home for a banked prediction's result on 2026-10-27 and for the
founder's rulings on proposals; (3) a fixed set of study prompts re-run after each charter
change, reports diffed, as `garage bench`, so a charter change is known to change behaviour
rather than believed to; (4) the full input and output of wrasse's tool calls, which the SDK
already streams and the harness drops, kept for the red-team sitting. Revisit the real thing
when a second cell needs the same instrument and a dashboard over it.

**Library.** 33 of 39 Notion rows now carry a mirrored file and hash (the founder's fetch on
the mini); the six refused primaries are marked partial. The regenerated 39-row `LIBRARY.md`
reached main in #78 from the mini.

**Next, on the mini, by the founder.** Renew wrasse's token (`claude setup-token` as wrasse,
then `security add-generic-password -U -s squaloo-garage -a wrasse -w "$(pbpaste)"`, the
`-U` replacing the old item), `npm run garage:status`, then pull this branch once merged so the
loop runs under the binding charter. The order's next tick should produce the first lane-1
study under 0.5.

## 2026-11-03 · mini · the harvest: two predictions scored, seven rows read, the loop re-pointed

**What was found.** Standing order #1 ran 14 times from 2026-10-18 (two failures on the lapsed
token, then 12 reports at $0.25–0.45 each, all filed under the Notion "Garage Reports" page).
It read lane 1 twice (Gelman & Carlin, Deng, Fabijan, Johari: 10-18 → 10-21 and again 10-25 →
10-28) and lane 2 twice (Astra vs Fable, Andon Café, Project Vend 2: 10-22 → 10-24 and again
11-01 → 11-03). The cause was structural, and wrasse named it itself in run `acad796a`: the
mirror was the 10-18 pull with every row Unclaimed, no report ever folded back into
`REGISTER.md` or the Notion row, and a run can only see its last ten siblings. About $2 of
the $4 spent bought the same reading twice. The duplicate reads agreed on every number.

**What landed.**
- **Two banked predictions scored** from `garage_hits`, recorded on a new Notion page
  ("Predictions · wrasse's banked predictions · scored 2026-11-03") and as supported rows in
  the register. Run `3ab57ff5`'s week (2026-10-14 → 10-20): the banked metric (ai-crawler +
  tool) came in at 12%, so the letter held; but the classifier grew from three kinds to eight
  on 10-13 before the window opened, and the declared non-browser share under the instrument
  as it stood was 68% of 4,178 hits (52% to 72% by day), above Cloudflare's worldwide 65%.
  Held on the metric, failed on the claim: S1's figure transferred. PR #66's llms.txt
  prediction (window closed 10-27): falsified, flat at zero; `/llms.txt` was fetched 14 times
  in the window by browsers, curl and one crawler, and by no ai-crawler or agent at all.
- **Seven library rows marked read in Notion** (wrasse ✓, Status In review, the run ids in
  Verification) and the mirror pulled: 39 rows, 33 verified, 6 not yet mirrored. The pull now
  prints `wrasse ✓ (studied, report filed)` on a studied row's status line, and the header
  tells the agent that a mirrored file's prefix is the number its row had when fetched and to
  match on the ID line, title, DOI or hash (`core/notion.ts`, with tests). The
  `garage/fix/stable-s-numbers` ordering had already merged; the prefixes on disk are the
  only drift left and they are now documented rather than renamed.
- **Ten proposed register rows** under "The study harvest, 2026-11-03", one per source plus
  the two scored predictions and a proposed replacement for row 15 (a bot majority, not an
  agent majority: agent kind is 2%). All needs review until the founder ratifies. Two candidate
  lessons and five converging founder questions are listed under the table.
- **Order #1 is off.** Order #3 (`study`, GARAGE-8, every 24 h) is created: lane 3 in order,
  then 4 to 8, one row per run, skipping any row whose status line carries wrasse ✓. The
  worker ticked the moment it was added and ran `5f2416f4` ($0.40, 13 turns) before this
  sitting could turn it off: it read the regenerated mirror from this checkout, saw lanes 1
  and 2 marked, and took lane 3's first row (S20, the ACP repository). The fix works. That row
  is now marked in Notion too; its proposed register row waits for the next harvest. Order #3
  is **off** until this branch is on main and pulled on the mini. (An `orders off 2` in this
  sitting was a no-op: #2 was the Air's removed duplicate from 10-18; ids are not reused.)
- **Four Deep Blue chores filed in Linear** (SQU-416, SQU-417, SQU-418, SQU-419), from the
  Phase 2 plan's 2026-10-25 drift read, each with its rule-11 proof, priority low, not before
  Nov 14.

**Not done, by design.** `LESSONS.md` is untouched; the two candidate lessons wait for the
founder. Charter §6's "fewest refunds" sentence is a founder reword at the next charter pass.
The Johari v3 PDF and the vending-bench-2 page are not mirrored. No tape or Stripe figure was
read; lane 2's "coins returned" question is open.

**Next, on the mini, by the founder.** Merge this PR, `git pull` on main, then
`npm run garage -- orders on 3`. Ratify or strike the harvest rows in `REGISTER.md` (and tick
`founder ✓` on the seven Notion rows as each is folded). Answer the five questions under the
table when convenient; none blocks the loop.

## 2026-12-03 · mini · a second way to pay: an API key in the Keychain

**What landed.** `workers/garage/auth.ts` now looks for a Keychain item `squaloo-garage` /
`api-key` before the wrasse token. When it is there, the run is given `ANTHROPIC_API_KEY`
and is billed to the API account; when it is not, nothing changes. The order is: OAuth token
in the environment, API key in the environment, Keychain API key, Keychain wrasse token, host
login. `workers/garage/auth.test.ts` holds the order with a stub Keychain (seven tests; no
`security` call). Written from the orchestrator session, by the V6 plan's action 2: headless
and batch runs go to the API account.

**Not done, by design.** The charter is untouched. Section 7's Identity line still names only
the wrasse token, and the kill-switch line says "the Keychain item" in the singular; both are
a founder reword at the next charter pass. Until then the rule is: `npm run garage -- doctor`
names the source in use, and that is the item to delete. No Keychain item was created, read
or changed in this sitting. No run was made. The budget lines are unchanged; under an API
key the per-run and per-day figures are money actually billed.

**Next, on the mini, by the founder.** Merge this PR and `git pull` on main. To use it, store
the key yourself (`security add-generic-password -s squaloo-garage -a api-key -w`, which asks
for the value and keeps it off the command line), then run `npm run garage -- doctor` and
read the `auth` line. To go back, delete that item.
