# SETUP

## 0. Node version

Forge requires **Node 22.x LTS (22.23.4+)** or **24.x**. Node 23 is not supported and
`forge` will fail in confusing ways.

```bash
node --version          # must be v22.x or v24.x
nvm install --lts
nvm use --lts
```

## 1. Install the CLI and log in

```bash
npm install -g @forge/cli
forge --version
forge login
```

`forge login` asks for your Atlassian email and an **API token with scopes**. Create one
at <https://id.atlassian.com/manage-profile/security/api-tokens>, select **Forge** as the
app, and keep the default scopes.

## 2. Register the app

```bash
cd obligation-radar
npm install
forge register
```

This writes a real `app.id` into `manifest.yml`. Commit that change.

## 3. Deploy and install

```bash
forge deploy
forge install --demo-site
```

The demo site is provisioned automatically and seeded with realistic data. It is active
for 90 days.

If `forge deploy` reports a manifest error, run `forge lint` first; it names the module
and property.

## 4. Try it

1. Open the demo site → Confluence.
2. Create a page, paste the contract from `examples/sample-contract.md`.
3. Page menu **⋯ → Extract obligations**.
4. Open **Apps → Obligation Radar** for the dashboard.
5. Set a Jira project key, then **Create reminders**.

## 5. Enable the MCP tools for an external client

External MCP exposure is off by default.

1. <https://admin.atlassian.com> → **Apps → Sites → your site → Connected apps**.
2. Select the Obligation Radar app.
3. Under **Tools**, enable `list-obligations`, `upcoming-renewals`, `create-reminders`.
4. The endpoint is:

   ```
   https://mcp.atlassian.com/forge/<appId>
   ```

   where `<appId>` is the UUID part of `app.id` in `manifest.yml`.

5. Add that URL as a remote MCP server in Claude Desktop, Cursor, or Codex. The client
   opens an OAuth consent screen; pick the site and approve.

## 6. Test the Rovo agent

In Confluence or Jira, open the Rovo chat panel and look for **Obligation Radar** in the
agent list. Try:

- "What renews in the next 90 days?"
- "Which contracts have a notice period I might miss?"
- "Create reminders for everything due this quarter"

## 7. Share with judges

```bash
forge install --upgrade   # make sure the site has the latest
```

Then use **Start sharing your app** in the Forge docs to produce an installation link, and
write the test steps into the Devpost submission. Test the link on a site that has never
had the app installed.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `forge: command not found` | global npm bin not on PATH | `npm bin -g`, add to PATH, or use `npx @forge/cli` |
| `Command failed due to validation error` | running outside the project dir | `cd obligation-radar` |
| Manifest error on `rovo:mcp` | module still in Preview on your site | check `forge lint` output; deploy bonuses separately |
| `llm` module rejected | LLM preview not enabled for the app | remove the `llm` module, deploy, re-add |
| Extraction returns `[]` | page has no contract text, or text under 80 chars | paste the contract into the page body |
| Jira 400 on create | project key wrong, or no Task issue type | set a valid key in the dashboard |
| MCP client cannot connect | external exposure not enabled | step 5 above |
| `forge` commands hang or `ENETUNREACH` on an IPv6 address | broken IPv6 on the network | prefix commands with `NODE_OPTIONS=--dns-result-order=ipv4first` |
| `forge deploy` times out at "Packaging app files" | `node_modules` in the upload | keep `.forgeignore`; it excludes `node_modules` |
| deploy asks for `MAJOR_VERSION_RULE` approval | module set changed (e.g. adding a webtrigger) | `forge deploy --approve MAJOR_VERSION_RULE` |
