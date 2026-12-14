/**
 * Rovo actions.
 *
 * These are the same functions behind the MCP tools and the Rovo agent, so the
 * agent, an external MCP client, and the UI all read the same data.
 */
import { listExtractions, getConfig } from './store.js';
import { createIssues } from './jira.js';
import { actionDate, daysUntil } from '../lib/dates.js';

function flatten(record) {
  return (record.obligations ?? []).map((obligation) => {
    const act = actionDate(obligation);
    return {
      ...obligation,
      pageId: record.pageId,
      pageTitle: record.pageTitle,
      spaceKey: record.spaceKey,
      extractedAt: record.extractedAt,
      actionDate: act,
      daysUntilAction: act ? daysUntil(act) : null,
    };
  });
}

function sortByAction(items) {
  return items.sort((a, b) => {
    if (a.actionDate && b.actionDate) return a.actionDate.localeCompare(b.actionDate);
    if (a.actionDate) return -1;
    if (b.actionDate) return 1;
    return a.summary.localeCompare(b.summary);
  });
}

export async function listObligations(payload = {}) {
  const { spaceKey, pageId } = payload;
  const records = await listExtractions();
  const filtered = records.filter((record) => {
    if (pageId && String(record.pageId) !== String(pageId)) return false;
    if (spaceKey && record.spaceKey !== spaceKey) return false;
    return true;
  });
  const items = sortByAction(filtered.flatMap(flatten));
  return {
    count: items.length,
    pages: filtered.length,
    obligations: items,
  };
}

export async function upcomingRenewals(payload = {}) {
  const withinDays = Number.isFinite(Number(payload.withinDays)) ? Number(payload.withinDays) : 90;
  const { obligations } = await listObligations({ spaceKey: payload.spaceKey });
  const due = obligations.filter((item) => {
    if (!item.actionDate) return false;
    const days = daysUntil(item.actionDate);
    return days !== null && days >= 0 && days <= withinDays;
  });
  return {
    withinDays,
    count: due.length,
    obligations: due,
  };
}

export async function createReminders(payload = {}) {
  const withinDays = Number.isFinite(Number(payload.withinDays)) ? Number(payload.withinDays) : 90;
  const config = await getConfig();
  const projectKey = payload.projectKey || config.projectKey;

  if (!projectKey) {
    return {
      error: 'No Jira project key. Pass projectKey or set one in the Obligation Radar dashboard.',
    };
  }

  const { obligations } = await upcomingRenewals({ withinDays, spaceKey: payload.spaceKey });
  if (!obligations.length) {
    return { projectKey, withinDays, created: [], failed: [], message: 'Nothing due in that window.' };
  }

  const items = obligations.map((obligation) => ({
    obligation,
    pageTitle: obligation.pageTitle,
    pageUrl: null,
    actionDate: obligation.actionDate,
  }));

  const { created, failed } = await createIssues({ projectKey, items });
  return { projectKey, withinDays, created, failed };
}
