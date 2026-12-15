/** Create Jira issues for obligations. One issue per obligation. */
import api, { route } from '@forge/api';
import { resolveDueDate } from '../lib/dates.js';
import { normalizeProjects } from '../lib/jira-projects.js';

function paragraph(text) {
  return { type: 'paragraph', content: [{ type: 'text', text }] };
}

function adf({ summary, obligation, pageTitle, pageUrl, actionDate }) {
  const lines = [
    obligation.sourceQuote ? `Contract: "${obligation.sourceQuote}"` : null,
    obligation.counterparty ? `Counterparty: ${obligation.counterparty}` : null,
    obligation.amount ? `Amount: ${obligation.amount}` : null,
    obligation.noticeDays !== null && obligation.noticeDays !== undefined
      ? `Notice period: ${obligation.noticeDays} days`
      : 'Notice period: not stated',
    actionDate ? `Act by: ${actionDate}` : 'Act by: not stated',
    pageTitle ? `Source page: ${pageTitle}` : null,
    pageUrl ? `Link: ${pageUrl}` : null,
    '',
    'Created by Obligation Radar. Verify against the contract before acting.',
  ].filter((line) => line !== null);

  return {
    type: 'doc',
    version: 1,
    content: lines.map((line) => paragraph(line)),
  };
}

export async function createIssue({ projectKey, obligation, pageTitle, pageUrl, actionDate }) {
  const fields = {
    project: { key: projectKey },
    summary: `[${obligation.type}] ${obligation.summary}`.slice(0, 240),
    description: adf({ summary: obligation.summary, obligation, pageTitle, pageUrl, actionDate }),
    issuetype: { name: 'Task' },
  };

  const due = resolveDueDate(obligation, actionDate);
  if (due) fields.duedate = due;

  const res = await api.asApp().requestJira(route`/rest/api/3/issue`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.errorMessages?.join('; ')
      ?? JSON.stringify(data?.errors ?? data).slice(0, 300);
    throw new Error(`Jira ${res.status}: ${message}`);
  }
  return { key: data.key, id: data.id, url: `${data.self ?? ''}` };
}

export async function listProjects() {
  const res = await api.asApp().requestJira(route`/rest/api/3/project`, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Jira ${res.status}: ${body.slice(0, 200)}`);
  }

  return normalizeProjects(await res.json().catch(() => null));
}

export async function createIssues({ projectKey, items }) {
  const created = [];
  const failed = [];
  for (const item of items) {
    try {
      created.push(await createIssue({ projectKey, ...item }));
    } catch (error) {
      failed.push({ summary: item.obligation?.summary, error: String(error.message ?? error) });
    }
  }
  return { created, failed };
}
