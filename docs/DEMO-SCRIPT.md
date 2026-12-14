# Demo script — 4 minutes

Record at 1080p, browser at 100% zoom, no notifications. One take is fine; small stumbles
read as real.

## 0:00–0:25 — The problem

Show a Confluence page with a real-looking contract.

> "This is a master services agreement. Clause 9.2 says it renews automatically for twelve
> months, and either party can cancel with sixty days' notice. Nobody reads clause 9.2
> until the renewal has already happened."

## 0:25–0:50 — The wrong tool

Cut to a generic chat window. Ask: "What's the notice period in this contract?"

> "A general assistant will answer this. The problem is what it does when the contract
> *doesn't* say. Ask about a clause that isn't there and you get a confident, plausible
> invention. In a legal workflow that is worse than a blank."

## 0:50–1:40 — Extract

Back to Confluence. **⋯ → Extract obligations**.

> "Obligation Radar reads the page and returns a fixed schema. Type, summary, due date,
> notice period, counterparty, amount, and the sentence it came from."

Point at the rows. Then point at a `not stated`:

> "This contract has no liability cap. The field is null, and the UI says 'not stated'.
> It does not guess. That is the whole design."

Point at the action date:

> "The renewal date is 1 March. With sixty days' notice, the date you actually have to act
> is 31 December. That is the number the dashboard sorts by."

## 1:40–2:20 — Create work

Open **Apps → Obligation Radar**. Set project key. Click **Create reminders**.

> "One Jira issue per obligation, due date set, source quote in the description."

Cut to Jira. Open one issue.

> "The reviewer sees the clause, the counterparty, and the date. If the extraction is
> wrong, the quote makes that obvious in two seconds."

## 2:20–3:00 — MCP

Cut to Claude Desktop (or Cursor) with the MCP server connected.

> "The same three functions are exposed as MCP tools, so any MCP client can ask the same
> questions."

Ask: "Which contracts have a notice period I might miss in the next 90 days?"

Show the tool call and the answer.

## 3:00–3:35 — Rovo agent

Cut to Rovo chat.

> "And inside Atlassian, the same actions back a Rovo agent."

Ask: "What renews this quarter?" Then: "Create reminders for those."

## 3:35–4:00 — Close

> "Everything runs inside Forge: Atlassian-hosted Claude, Forge storage, no external
> endpoint and no API keys. That means it installs in one click and data never leaves the
> platform.
>
> Obligation Radar. It tells you what you committed to, when you have to act, and it says
> 'not stated' when the contract doesn't say."

## Shot list

| # | Shot | Notes |
|---|---|---|
| 1 | Contract page, clause 9.2 highlighted | Zoom to 125% on the clause |
| 2 | Generic chat inventing a notice period | Blur the product name |
| 3 | Page menu → Extract obligations | Show the loading state |
| 4 | Result rows, `not stated` visible | Hold 3 seconds |
| 5 | Action date vs renewal date | Circle both |
| 6 | Dashboard, urgency badges | |
| 7 | Create reminders → Jira issue | Show the real issue key |
| 8 | MCP client tool call | Show the tool name on screen |
| 9 | Rovo chat answer | |
| 10 | Closing card: repo + install link | |

## Rules

- Under 5 minutes. 4:00 is the target.
- Public on YouTube, not unlisted.
- Show the bonus features explicitly; judges score what they can see.
- Do not claim legal advice. Say "review aid".
