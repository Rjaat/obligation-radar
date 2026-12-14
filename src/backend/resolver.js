/** Resolvers for the UI Kit frontend. */
import Resolver from '@forge/resolver';
import { extractFromPage } from './extract.js';
import { createReminders, listObligations } from './actions.js';
import { availableModels } from './llm.js';
import {
  deletePageExtraction,
  getConfig,
  listExtractions,
  setConfig,
} from './store.js';

const resolver = new Resolver();

resolver.define('extract', async (req) => {
  const pageId = req?.payload?.pageId ?? req?.context?.extension?.content?.id;
  if (!pageId) return { error: 'No page id in context.' };
  try {
    const result = await extractFromPage(String(pageId));
    return {
      pageId: result.page.pageId,
      pageTitle: result.page.title,
      spaceKey: result.page.spaceKey,
      obligations: result.obligations,
      dropped: result.dropped,
      note: result.note ?? null,
      parsed: result.parsed ?? true,
    };
  } catch (error) {
    return { error: String(error.message ?? error) };
  }
});

resolver.define('list', async () => {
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
});

resolver.define('getConfig', async () => getConfig());

resolver.define('saveConfig', async (req) => {
  const projectKey = req?.payload?.projectKey?.trim() || null;
  return setConfig({ projectKey });
});

resolver.define('createReminders', async (req) => {
  const withinDays = Number(req?.payload?.withinDays ?? 90);
  const projectKey = req?.payload?.projectKey?.trim() || undefined;
  try {
    return await createReminders({ withinDays, projectKey });
  } catch (error) {
    return { error: String(error.message ?? error) };
  }
});

resolver.define('delete', async (req) => {
  const pageId = req?.payload?.pageId;
  if (!pageId) return { error: 'No page id.' };
  await deletePageExtraction(String(pageId));
  return { ok: true };
});

/** Diagnostic: which Claude models this site can call. */
resolver.define('debugModels', async () => {
  try {
    return { models: await availableModels() };
  } catch (error) {
    return { error: String(error?.message ?? error) };
  }
});

export const handler = resolver.getDefinitions();
