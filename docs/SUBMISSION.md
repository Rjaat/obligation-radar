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
by 31 December, and that fact is buried in clause 9.2.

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
- **It creates work.** One Jira issue per obligation, due date set, source quote in the
  description.
- **It answers questions.** The same three functions are exposed as MCP tools and as a
  Rovo agent, so "what renews in the next 90 days?" works from Rovo chat or from Claude
  Desktop.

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

- Repository: https://github.com/Rjaat/obligation-radar
- Installation link: [add after `forge install`]
- Demo video: [add YouTube URL]
