# Obligation Radar

A Confluence app that reads a contract page, extracts the obligations that actually
matter, and turns the ones coming due into Jira issues.

Built for **Codegeist 2026** (Atlassian, on Devpost). Category: **Apps for Business
Teams**. Bonus entries: **Best app with Atlassian MCP** and **Best Agents (Rovo)**.

## The problem

Contract pages sit in Confluence and nobody reads them until a renewal is already late.
The useful date is not the renewal date; it is the date you must act, which is the
renewal date minus the notice period. A contract that renews on 1 March with 60 days'
notice has to be cancelled by 31 December, and that fact is buried in clause 9.2.

Generic summarisers make this worse. Ask one for a notice period that the contract does
not state and it will produce a plausible 30 or 60 days. In a legal workflow a confident
invention is worse than a blank.

## What it does

1. **Extract.** From a Confluence page, pull obligations into a fixed schema: type,
   summary, due date, notice period, counterparty, amount, and a verbatim source quote.
2. **Refuse to guess.** Any field the contract does not state is `null` and renders as
   "not stated". The prompt forbids inferring dates, and a validation layer drops items
   with no supporting quote.
3. **Compute the real deadline.** `actionDate = dueDate - noticeDays`. The dashboard
   sorts by that, not by the renewal date.
4. **Create work.** One Jira issue per obligation, with the due date set and the source
   quote in the description.
5. **Answer questions.** The same functions are exposed as MCP tools and as a Rovo agent,
   so "what renews in the next 90 days?" works from Rovo chat or an external MCP client.

## Architecture

```text
Confluence page
      │  REST v1, body.storage
      ▼
  htmlToText  ──►  Forge LLM (Claude)  ──►  parseJsonLoose
                                                │
                                                ▼
                                        normalizeExtraction
                                    (drops items with no quote,
                                     bad dates, duplicates)
                                                │
                          ┌─────────────────────┼─────────────────────┐
                          ▼                     ▼                     ▼
                    Forge KVS             UI Kit dashboard      Rovo actions
                  (per-page record)      (list, reminders)     (MCP + agent)
                                                                      │
                                                                      ▼
                                                              Jira issues
```

Everything runs inside Forge. No external endpoint, no API keys, no data egress, so the
app can qualify for the Runs on Atlassian badge and judges can install it without
provisioning anything.

## Modules used

| Module | Purpose |
|---|---|
| `confluence:contentAction` | "Extract obligations" in the page menu |
| `confluence:globalPage` | Dashboard of all tracked obligations |
| `action` ×3 | `list-obligations`, `upcoming-renewals`, `create-reminders` |
| `rovo:mcp` | Exposes those actions as MCP tools |
| `rovo:agent` | Rovo agent that answers deadline questions |
| `llm` | Atlassian-hosted Claude |

## Quickstart

Requires **Node 22.x LTS or 24.x** (Forge does not support Node 23).

```bash
npm install
forge register          # writes app.id into manifest.yml
forge deploy
forge install --demo-site
```

Then open a Confluence page, use **⋯ → Extract obligations**, and check the app's
**Obligation Radar** page under Apps for the dashboard.

Full steps, including the MCP client wiring, are in [`docs/SETUP.md`](docs/SETUP.md).

## Tests

```bash
npm test
```

19 tests over the parsing, validation and date logic. They run on plain Node with no
Forge runtime, because that layer is where the "don't invent a date" guarantee lives.

## Limitations

- Extraction quality depends on the page containing the contract text. A page that links
  to a PDF will not work until the PDF is attached or pasted in.
- `noticeDays` is only as good as the clause. "30 days before the end of the then-current
  term" is parsed; "reasonable notice" becomes `null`.
- The model can still miss an obligation. The source quote is there so a reviewer can
  check quickly, not so they can skip checking.
- Not legal advice.

## License

MIT. See [`LICENSE`](LICENSE).
