/** Resolvers for the UI Kit frontend. */
import { makeResolver } from '@forge/resolver';
import { extractFromPage } from './extract.js';
import { createReminders, listObligations } from './actions.js';
import { listProjects as fetchProjects } from './jira.js';
import { availableModels } from './llm.js';
import { enrichObligations } from '../lib/dates.js';
import {
  deletePageExtraction,
  getConfig,
  listExtractions,
  setConfig,
} from './store.js';

/**
 * Wrap a handler so a backend failure comes back as { error } instead of a
 * rejected bridge call. A rejected call would leave the UI on a spinner with
 * no explanation.
 */
const safe = (fn) => async (req) => {
  try {
    return await fn(req);
  } catch (error) {
    return { error: String(error?.message ?? error) };
  }
};

const handlers = {
  extract: safe(async (req) => {
    const pageId = req?.payload?.pageId ?? req?.context?.extension?.content?.id;
    if (!pageId) return { error: 'No page id in context.' };
    const result = await extractFromPage(String(pageId));
    return {
      pageId: result.page.pageId,
      pageTitle: result.page.title,
      spaceKey: result.page.spaceKey,
      obligations: enrichObligations(result.obligations).map((obligation) => ({
        ...obligation,
        pageId: result.page.pageId,
        pageTitle: result.page.title,
        spaceKey: result.page.spaceKey,
      })),
      dropped: result.dropped,
      note: result.note ?? null,
      parsed: result.parsed ?? true,
    };
  }),

  list: safe(async () => {
    const records = await listExtractions();
    const flat = await listObligations({});
    return {
      pages: records.map((record) => ({
        pageId: record.pageId,
        pageTitle: record.pageTitle,
        spaceKey: record.spaceKey,
        extractedAt: record.extractedAt,
        count: (record.obligations ?? []).length,
      })),
      obligations: flat.obligations,
    };
  }),

  listProjects: safe(async () => ({ projects: await fetchProjects() })),

  getConfig: safe(async () => getConfig()),

  saveConfig: safe(async (req) => {
    const projectKey = req?.payload?.projectKey?.trim() || null;
    return setConfig({ projectKey });
  }),

  createReminders: safe(async (req) => {
    const withinDays = Number(req?.payload?.withinDays ?? 90);
    const projectKey = req?.payload?.projectKey?.trim() || undefined;
    return await createReminders({ withinDays, projectKey });
  }),

  delete: safe(async (req) => {
    const pageId = req?.payload?.pageId;
    if (!pageId) return { error: 'No page id.' };
    await deletePageExtraction(String(pageId));
    return { ok: true };
  }),

  /** Diagnostic: which Claude models this site can call. */
  debugModels: safe(async () => ({ models: await availableModels() })),
};

export const handler = makeResolver(handlers);