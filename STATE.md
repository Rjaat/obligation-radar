# STATE — resume here

**Deadline:** Codegeist 2026, 22 Dec 2026 12:00 PM PT = **23 Dec, 1:30 AM IST**
**Current phase:** Day 1 — v2.6.0 deployed and installed. Running the first extraction test with the corrected sample.
**Status:** 🟢 v2.6.0 deployed + upgraded on Confluence and Jira. Extraction test pending.

## Key facts

| Item | Value |
|---|---|
| App | Obligation Radar |
| Category | Apps for Business Teams |
| Bonus targets | Best app with Atlassian MCP, Best Agents (Rovo) |
| Prize ceiling | $15,000 + $1,500 (one bonus) |
| Node requirement | 22.x LTS or 24.x — **23 is unsupported** |
| Forge CLI | not installed on this machine yet |
| `app.id` | `ari:cloud:ecosystem::app/f92c3a2c-61e5-4d1d-aeea-94a84c057fe2` |
| Deployed version | 2.6.0 (development) |
| Demo site | https://one-atlas-nhqn.atlassian.net |
| Installed on | Confluence + Jira |
| Runs on Atlassian | eligible |

## Next actions

1. [x] Node 22.24.0 via nvm
2. [x] Forge CLI 16.1.0, logged in
3. [x] `forge register` → app id committed
4. [x] `forge deploy` → v2.1.0, lint clean, Runs on Atlassian eligible
5. [x] Installed on Confluence and Jira at one-atlas-nhqn.atlassian.net
6. [x] v2.5.0 deployed and upgraded on both products
7. [x] Dashboard loads; model list includes claude-sonnet-5 (active)
8. [ ] Extract updated sample; verify renewal due 2027-03-01 / notice 60 / act by 2026-12-31, payment due "not stated", no liability row, no non-compete
9. [ ] Seed the demo site with `examples/sample-contract.md`
10. [ ] Dashboard + create-reminders against a real Jira project
11. [ ] Enable MCP tools in admin, connect one external client
12. [ ] Test the Rovo agent
13. [ ] Record the video from `docs/DEMO-SCRIPT.md`
14. [ ] Submit on Devpost before 22 Dec 12:00 PM PT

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
| 14 Dec | `forge deploy --no-verify` fallback | Pre-deployment check can exceed the 300s timeout on slow links |
| 14 Dec | No `webtrigger` module | It drops the Runs on Atlassian badge, which is a selling point. Diagnostics live in the dashboard instead |
| 14 Dec | `NODE_OPTIONS=--dns-result-order=ipv4first` | This network has broken IPv6; Forge CLI fails with ENETUNREACH otherwise |
| 15 Dec | `@forge/resolver` v2 must use `makeResolver`, not `new Resolver()` | The default import crashed the bundle at load (`out_namespaceObject is not a constructor`); every resolver call hung. Dashboard now shows errors instead of spinning |
| 15 Dec | Content action must enrich obligations with `actionDate`/`daysUntilAction` | It returned raw model objects, so the page UI showed "no date" even though the dashboard computed it. Shared via `enrichObligations` in `lib/dates.js` |
| 15 Dec | Sample contract aligned to demo: start 1 Mar 2026, expiry 1 Mar 2027, liability clause removed | The old file had a cap clause and a 3 Jan start, contradicting the demo's "no cap / 31 Dec" beats |
