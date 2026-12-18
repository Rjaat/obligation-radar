# MCP and Rovo test checklist

Both modules are in `manifest.yml` (`rovo:mcp`, `rovo:agent`) and deployed in 3.3.0,
but neither has been exercised end to end. Test before recording. If one fails, fix it
or cut that demo segment — don't claim it in the submission. The core app does not
depend on these modules.

## MCP (Atlassian MCP server)

1. Enable external exposure:
   - `https://admin.atlassian.com` → **Apps → Sites → one-atlas-nhqn.atlassian.net → Connected apps**
   - Select **Obligation Radar** → **Tools** → enable `list-obligations`,
     `upcoming-renewals`, `create-reminders`.
2. Endpoint:
   `https://mcp.atlassian.com/forge/f92c3a2c-61e5-4d1d-aeea-94a84c057fe2`
   (the UUID part of `app.id`, not the `ari:` prefix).
3. Add it as a remote MCP server in Claude Desktop, Cursor, or Codex. Approve the OAuth
   consent for the site.
4. Test calls, in order:
   - `list-obligations` → expect the stored obligations with page titles and action dates.
   - `upcoming-renewals` with `withinDays: 90` → expect the renewal (act by 2026-12-31).
   - `create-reminders` with `projectKey: LEO` and `withinDays: 90` → only if you want a
     second Jira issue. Skip it on the first pass; it creates a real issue.
5. Expected: tool calls return JSON; no 401/403/404.

Failure modes:

- "External MCP exposure is off" → step 1 not done.
- OAuth consent loop → pick the right site/workspace; sign in as a user with access.
- Tool not found → the tool wasn't enabled, or the client points at a different app URL.
- 403/401 → the app isn't installed on that site, or a scope/install problem.

## Rovo agent

1. In Confluence or Jira, open the Rovo chat panel.
2. Find **Obligation Radar** in the agent list. If it isn't there, the `rovo:agent`
   module may not be deployed/enabled on that site; check the app version and console.
3. Ask:
   - "What renews in the next 90 days?" → should mention the renewal (act by 2026-12-31).
   - "Which contracts have a notice period I might miss?" → should mention the 60-day notice.
   - "Create reminders for everything due this quarter" → may create real Jira issues;
     use a scratch project or skip the creation part for the first pass.
4. Expected: the agent uses the app actions and cites the obligations; if it creates
   issues, verify the due dates.

Failure modes:

- Agent not listed → module not deployed/enabled, or Rovo hasn't picked up the app;
  refresh/reopen.
- Agent answers without using the app → it may be relying on general knowledge; ask it to
  use Obligation Radar and check the tool calls.
- Creation fails → same Jira project/permission issues as the dashboard.

## What to send me

- Exact tool/agent output or a screenshot for each test.
- Any error text (status + message).
- Whether the problem is MCP-only, Rovo-only, or both.

Decision: if a bonus track works, keep its demo segment. If it doesn't, cut the segment
and adjust the submission text so it doesn't claim a working bonus feature.