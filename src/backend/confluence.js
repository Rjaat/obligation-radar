/** Read a Confluence page and reduce it to plain text. */
import api, { route } from '@forge/api';
import { normalizeV2Page } from '../lib/page-text.js';

export async function fetchPage(pageId) {
  // v2 with an explicit storage body: the old /rest/api/content endpoint needs
  // a different (legacy) scope and returns 401 on apps that only have the
  // modern content scope.
  const res = await api.asApp().requestConfluence(
    route`/wiki/api/v2/pages/${pageId}?body-format=storage`,
    { headers: { Accept: 'application/json' } },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Confluence ${res.status}: ${body.slice(0, 200)}`);
  }

  return normalizeV2Page(await res.json());
}