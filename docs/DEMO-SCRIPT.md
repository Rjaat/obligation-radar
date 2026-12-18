# Demo script — 4 minutes

Record at 1080p, browser at 100% zoom, no notifications. One take is fine; small stumbles
read as real.

## 0:00–0:25 — The problem

Show a Confluence page with a real-looking contract.

> "This is a master services agreement. Section 3 says it renews automatically for twelve
> months, and either party can cancel with sixty days' notice. Nobody reads Section 3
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

Point at the payment row. It says payment is due within thirty days of the invoice
date, but the contract has no invoice date — so the due date is "not stated". The app
does not invent one.

Then point at the absence of a liability row: this contract has no liability clause,
and the extraction does not manufacture a cap to fill the schema.

Point at the action date:

> "The renewal date is 1 March 2027. With sixty days' notice, the date you actually have to act
> is 31 December 2026. That is the number the dashboard sorts by."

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
| 1 | Contract page, Section 3 highlighted | Zoom to 125% on the section |
| 2 | Generic chat inventing a notice period | Blur the product name |
| 3 | Page menu → Extract obligations | Show the loading state |
| 4 | Result rows, `not stated` visible on the payment due date | Hold 3 seconds |
| 5 | Action date vs renewal date | Circle both |
| 6 | Dashboard, urgency badges | |
| 7 | Create reminders → Jira issue | Show the real issue key |
| 8 | MCP client tool call | Show the tool name on screen |
| 9 | Rovo chat answer | |
| 10 | Closing card: repo + install link | |

## Pre-flight (before you hit record)

- App is frozen at 3.3.0. Do not redeploy mid-recording.
- Hard-refresh the Confluence page and the dashboard; confirm 4 obligations and the LEO issue.
- Have the sample page open, the dashboard open in a tab, Jira LEO open, and the MCP/Rovo
  client ready if those segments are in.
- Decide the MCP/Rovo segments now based on the test. If they fail, cut 2:20–3:35 and end
  after the Jira issue; update the submission text accordingly.
- If you re-run Create reminders, it creates a second LEO issue. That's fine for the video;
  delete the test issue(s) afterward if you want a clean board.
- Check mic/audio, close notifications, browser at 100% (or 125% for the clause), 1080p.
- Rehearse the install link on a fresh site before recording, even though the video shows
  the demo site. The submission link must work for a judge who is not the app owner.

## Rules

- Under 5 minutes. 4:00 is the target.
- Public on YouTube, not unlisted.
- Show the bonus features explicitly; judges score what they can see.
- Do not claim legal advice. Say "review aid".
