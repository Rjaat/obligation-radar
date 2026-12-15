# STATE — resume here

**Deadline:** Codegeist 2026, 22 Dec 2026 12:00 PM PT = **23 Dec, 1:30 AM IST**
**Current phase:** Day 1 complete — end-to-end path verified (extract → dashboard → project picker → Jira issue). Next: video, submission, MCP/Rovo checks.
**Status:** 🟢 v3.3.0 live and end-to-end verified with a real Jira issue in LEO. User reports success; key/date confirmation pending.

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
| Deployed version | 3.3.0 (development) |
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
8. [x] Extraction verified: renewal 2027-03-01/60/2026-12-31 (16d), payment notice not stated, page titles on all rows, assignment kept verbatim. Deliverable due "not stated" by design (no date inference).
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
- **Jira issue key/URL and due-date confirmation** from the successful create-reminders run (user reports success, details pending).
- **Rovo/MCP preview modules** are not yet exercised end to end; test before the video.
- **Whether the site has any Jira projects the app can see.** The picker will answer this; if empty, create a team-managed project and reload.
- **Jira creation path (still unverified).** `createReminders`/Jira issue creation is still unverified end to end. Needs a real project key; expected 1 issue (renewal, 2026-12-31).
- **Confluence scope grant.** v3.0.0 upgraded both installs; the retest is the proof. If the 401 persists, clean-uninstall/reinstall rather than another upgrade.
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
| 15 Dec | Confluence v2 `/wiki/api/v2/pages/{id}?body-format=storage` + `read:page:confluence` | Old `/rest/api/content` returned 401 "scope does not match" with only `read:confluence-content.all`. v2 is the modern endpoint and its scope is explicit |
| 15 Dec | Scope bump = major version (3.0.0) | Forge treats a scope change as a major version; deploy needs `--approve MAJOR_VERSION_RULE` and an install upgrade to grant the scope |
| 15 Dec | Dashboard project picker (list/use) | Removes manual key hunting and answers whether the site has visible Jira projects; the app lists them with its own read:jira-work access |
| 15 Dec | Jira issue due date = action date, not due date | The renewal's due date is 2027-03-01 but the deadline to act is 2026-12-31; using dueDate would put the issue after the deadline. `resolveDueDate` prefers actionDate |
| 15 Dec | No date inference for deliverable ("90 days of Effective Date" → not stated) | The no-inference rule is the product; inventing 2026-05-30 would contradict it. Demo accepts either |
| 15 Dec | Verbatim quote check + date-vs-quote alignment | Catches paraphrased quotes and the renewal's 2027-01-01 error. Assignment kept after the model started quoting verbatim; drops now show reasons |
| 15 Dec | Sample contract aligned to demo: start 1 Mar 2026, expiry 1 Mar 2027, liability clause removed | The old file had a cap clause and a 3 Jan start, contradicting the demo's "no cap / 31 Dec" beats |
