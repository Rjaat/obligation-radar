# Devpost submission

## Project name

**Obligation Radar**

## Tagline

Contract obligations in Confluence, with the deadline that actually matters — and
"not stated" instead of a guess.

## Category

Apps for Business Teams

## Bonus prizes

- Best app with Atlassian MCP
- Best Agents — Rovo / Assignable agents

## Inspiration

Contract pages live in Confluence and nobody reads them until a renewal has already
passed. The date that matters is not the renewal date; it is the renewal date minus the
notice period. A contract that renews on 1 March with 60 days' notice has to be cancelled
by 31 December, and that fact is buried in the renewal clause (Section 3).

We also kept hitting a second problem. General assistants answer every question, including
the ones the contract does not answer. Ask for a liability cap that isn't there and you
get a confident, plausible number. In a legal workflow that is worse than a blank.

## What it does

Obligation Radar reads a Confluence page and extracts obligations into a fixed schema:
type, summary, due date, notice period, counterparty, amount, and a verbatim source quote.

- **It refuses to guess.** Any field the contract does not state is `null` and renders as
  "not stated". The prompt forbids inferring dates, and a validation layer drops any item
  without a supporting quote.
- **It computes the real deadline.** `actionDate = dueDate - noticeDays`. The dashboard
  sorts by that, not by the renewal date.
- **It creates work.** One Jira issue per in-window obligation that has an action date,
  due to the action date (not the renewal date), with the source quote in the description.
- **It answers questions.** The same three functions are exposed as MCP tools and as a
  Rovo agent, so "what renews in the next 90 days?" works from Rovo chat or from Claude
  Desktop.

## Verified in our demo

- Extraction on `examples/sample-contract.md` returns 4 obligations. The renewal is
  **2027-03-01**, 60 days' notice, **act by 2026-12-31** (16 days out). The payment row
  has **not stated** for due and notice (the 30 days is a payment term, not notice).
  The deliverable's due date is **not stated** by design: the page says "90 days of the
  Effective Date" but never states an actual date, and the app does not infer one.
  The assignment row is kept with a verbatim quote.
- Every row shows the source page title.
- The dashboard lists the obligations, can list Jira projects, and was pointed at **LEO
  (Legal Team)**. **Create reminders** created a real Jira issue for the renewal, due
  **2026-12-31**. (Issue key/URL: add after the test run.)
- The 401 scope bug and the resolver bundle crash were fixed during the build; the
  current build is the one the demo uses.

## How judges can install and test

1. Install from the Forge installation link below (Jira and/or Confluence). The installer
   must be a workspace admin. Test on a fresh site/workspace, not the demo site.
2. Open Confluence, create a page, and paste the contents of
   [`examples/sample-contract.md`](https://github.com/Rjaat/obligation-radar/blob/main/examples/sample-contract.md).
3. Page menu **⋯ → Extract obligations**. Expected: 4 obligations, renewal act-by
   2026-12-31, payment due/notice "not stated", page titles present.
4. Open **Apps → Obligation Radar**, use a Jira project from the picker (LEO is the
   tested one), and click **Create reminders**. Expected: 1 issue created for the renewal,
   due 2026-12-31.

## How we built it

Forge, all the way through:

- `confluence:contentAction` for "Extract obligations" in the page menu
- `confluence:globalPage` for the dashboard
- `llm` module with Atlassian-hosted Claude for extraction
- Forge KVS for per-page records
- `action` modules shared by `rovo:mcp` and `rovo:agent`
- Jira REST v3 for issue creation

The extraction layer is deliberately boring: read the page, call the model, parse JSON
defensively, validate every field, drop anything that fails. The interesting decision is
that `null` is a first-class answer.

## Challenges

The model wants to be helpful. On the sample contract it will happily produce a 30-day
notice period that the contract never states, because 30 days is a common default. The
fix was not a better prompt alone; it was a validation rule that drops any obligation
without a verbatim quote, plus a UI that shows "not stated" as a real state rather than an
empty cell.

The second challenge was keeping everything inside Forge. Calling an external model
endpoint would have been easier, but then the app depends on infrastructure the judge
cannot see. Atlassian-hosted Claude means one-click install, no keys, no egress.

## What we learned

Abstention is a product feature, not a model quirk. Once the UI has a way to say "the
contract does not state this", the model stops being a liability and starts being a
review aid.

## What's next

- Attachment support, so a PDF contract works without pasting text.
- Notice-period parsing for relative language ("before the end of the then-current term").
- A confidence column driven by whether the quote contains a date at all.

## Built with

forge, atlassian-connect, react, ui-kit, rovo, mcp, claude, jira-rest, confluence-rest

## Links

- Repository: https://github.com/Rjaat/obligation-radar (public)
- Demo site: https://one-atlas-nhqn.atlassian.net
- Dashboard: https://one-atlas-nhqn.atlassian.net/wiki/apps/f92c3a2c-61e5-4d1d-aeea-94a84c057fe2/a68f2a76-fcdf-4b20-88d5-eb0a87706b2a/obligation-radar
- Installation link: [generate via Forge → Distribution → Sharing, then paste here]
- Demo video: [paste public YouTube URL]

To create the installation link: deploy/share the app from the Forge developer console
→ Distribution → Distribution controls → Edit → **Sharing** (not "sharing within
organization") → select Jira and/or Confluence → save → copy the link. Test it on a
fresh workspace with an admin who is not the app owner. A `licensing` entry or a
Marketplace submission disables this link; this manifest has neither.
