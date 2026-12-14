/** Forge storage. One record per page, plus a small index and app config. */
import { kvs } from '@forge/kvs';

const INDEX_KEY = 'or:index';
const CONFIG_KEY = 'or:config';

const pageKey = (pageId) => `or:page:${pageId}`;

export async function savePageExtraction({ pageId, pageTitle, spaceKey, obligations, model }) {
  const record = {
    pageId: String(pageId),
    pageTitle: pageTitle ?? 'Untitled',
    spaceKey: spaceKey ?? null,
    obligations,
    model: model ?? null,
    extractedAt: new Date().toISOString(),
  };
  await kvs.set(pageKey(pageId), record);

  const index = (await kvs.get(INDEX_KEY)) ?? [];
  const ids = new Set(index.map(String));
  ids.add(String(pageId));
  await kvs.set(INDEX_KEY, [...ids]);

  return record;
}

export async function getPageExtraction(pageId) {
  return (await kvs.get(pageKey(pageId))) ?? null;
}

export async function listExtractions() {
  const index = (await kvs.get(INDEX_KEY)) ?? [];
  if (!index.length) return [];
  const records = await Promise.all(index.map((id) => kvs.get(pageKey(id))));
  return records.filter(Boolean);
}

export async function deletePageExtraction(pageId) {
  await kvs.delete(pageKey(pageId));
  const index = (await kvs.get(INDEX_KEY)) ?? [];
  await kvs.set(INDEX_KEY, index.filter((id) => String(id) !== String(pageId)));
}

export async function getConfig() {
  return (await kvs.get(CONFIG_KEY)) ?? { projectKey: null };
}

export async function setConfig(patch) {
  const current = await getConfig();
  const next = { ...current, ...patch };
  await kvs.set(CONFIG_KEY, next);
  return next;
}
