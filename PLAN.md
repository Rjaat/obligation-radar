# PLAN — Codegeist 2026

**Deadline:** 22 Dec 2026, 12:00 PM Pacific = **23 Dec, 1:30 AM IST**.
**Today:** 14 Dec. That is 8 working days.

## Prize targets

| Target | Prize | How we hit it |
|---|---|---|
| Apps for Business Teams, 1st | $15,000 | Main entry |
| Best app with Atlassian MCP | $1,500 | `rovo:mcp` with 3 tools |
| Best Agents (Rovo) | $1,500 | `rovo:agent` using the same actions |

One submission can win one main prize plus one bonus. Realistic ceiling: **$16,500**.

## Judging, and what each 20% means here

| Criterion | Our answer |
|---|---|
| Technological implementation | Real pipeline: REST read → LLM → validation → storage → Jira write. Not a wrapper. |
| Design | Page action + dashboard, empty states, error states, "not stated" rendering. |
| Potential impact | Legal ops and procurement. The action-date calculation is the specific value. |
| Innovation | Abstention as a feature. Most contract tools summarise; this one refuses to invent. |
| Presentation | 4-minute video with a real contract, a real miss, and a real issue created. |

## Schedule

### Day 1 — 14 Dec (done)
- Scaffold repo, manifest, extraction core, validation, tests.
- Decide: Forge LLM, not an external endpoint. Judges must be able to install it.

### Day 2 — 15 Dec
- `forge register`, deploy to a demo site, get the content action rendering.
- Fix the LLM response shape against the real SDK. This is the main unknown.
- Confirm `rovo:mcp` and `rovo:agent` deploy without manifest errors.

### Day 3 — 16 Dec
- Dashboard: list, urgency badges, project key config.
- Create-reminders path end to end against a real Jira project.
- Seed a demo site with 3 contract pages.

### Day 4 — 17 Dec
- Prompt tuning on the 3 pages. Measure: does it invent a notice period when none exists?
- Add the "dropped items" surface so validation is visible, not silent.

### Day 5 — 18 Dec
- MCP: connect from an external client, verify OAuth and tool calls.
- Rovo agent: test the three conversation starters.

### Day 6 — 19 Dec
- Record the demo video. Script in `docs/DEMO-SCRIPT.md`.
- Write the Devpost description.

### Day 7 — 20 Dec
- Publish the installation link and test instructions.
- Fresh-eyes pass: install on a second site, follow our own instructions literally.

### Day 8 — 21 Dec
- Buffer. Submit early on 22 Dec, not at the deadline.

## Risks

| Risk | Mitigation |
|---|---|
| Forge LLM response shape differs from docs | `readLlmText` handles five shapes; verify on day 2 |
| `rovo:mcp` / `rovo:agent` manifest validation fails | Deploy them as a separate commit so the main app is never blocked |
| Judging install fails | Test the install link on a clean site; include screenshots as backup |
| LLM invents dates | Validation drops unquoted items; demo shows a null notice period |
| Time | Main app first, bonuses second. A working app with no bonus beats a broken app with three. |

## Definition of done

- [ ] Installs from a shared link on a site that is not ours
- [ ] Content action extracts from a real contract page
- [ ] Dashboard lists obligations with action dates
- [ ] Create-reminders opens real Jira issues
- [ ] MCP tools callable from an external client
- [ ] Rovo agent answers "what renews in 90 days?"
- [ ] Video under 5 minutes, public on YouTube
- [ ] Devpost submission complete before 22 Dec, 12:00 PM PT
