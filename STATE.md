# STATE — resume here

**Deadline:** Codegeist 2026, 22 Dec 2026 12:00 PM PT = **23 Dec, 1:30 AM IST**
**Current phase:** Day 1 complete — scaffolded, tests green, not yet deployed
**Status:** 🟡 code written, `forge register` / `deploy` / `install` still to run

## Key facts

| Item | Value |
|---|---|
| App | Obligation Radar |
| Category | Apps for Business Teams |
| Bonus targets | Best app with Atlassian MCP, Best Agents (Rovo) |
| Prize ceiling | $15,000 + $1,500 (one bonus) |
| Node requirement | 22.x LTS or 24.x — **23 is unsupported** |
| Forge CLI | not installed on this machine yet |
| `app.id` | placeholder in `manifest.yml`, filled by `forge register` |

## Next actions

1. [ ] `nvm install --lts && nvm use --lts` (must be 22 or 24)
2. [ ] `npm install -g @forge/cli && forge login`
3. [ ] `npm install && forge register` → commits a real `app.id`
4. [ ] `forge deploy && forge install --demo-site`
5. [ ] Verify the content action renders and the LLM call returns text
6. [ ] Seed the demo site with `examples/sample-contract.md`
7. [ ] Dashboard + create-reminders against a real Jira project
8. [ ] Enable MCP tools in admin, connect one external client
9. [ ] Test the Rovo agent
10. [ ] Record the video from `docs/DEMO-SCRIPT.md`
11. [ ] Submit on Devpost before 22 Dec 12:00 PM PT

## Known unknowns

- **Forge LLM response shape.** `readLlmText` handles five shapes defensively. Confirm on
  the first real call and delete the dead branches.
- **`rovo:mcp` / `rovo:agent` manifest validation.** Both are Preview. If either blocks
  `forge deploy`, deploy the main app first, then add the bonus modules in a second
  commit so the working app is never blocked.
- **`app.rovo` metadata.** Required for `rovo:mcp` apps from 5 Jan 2027. Not needed for
  this submission but add it if the app stays live.

## Decisions

| Date | Decision | Why |
|---|---|---|
| 14 Dec | Forge LLM, not an external endpoint | Judges must be able to install and test without our infrastructure |
| 14 Dec | `null` + "not stated" as a first-class UI state | The differentiator; also the honest behaviour |
| 14 Dec | Validation drops unquoted items | Prompt alone cannot guarantee no invention |
| 14 Dec | One app, three surfaces (UI, MCP, Rovo) | Same actions, three ways to reach them; hits two bonus tracks |
