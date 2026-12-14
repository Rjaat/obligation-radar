/** Read a Confluence page and reduce it to plain text. */
import api, { route } from '@forge/api';

const MAX_TEXT_CHARS = 60_000;

const ENTITIES = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
};

export function htmlToText(html) {
  if (typeof html !== 'string') return '';
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&[a-z#0-9]+;/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? entity)
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function fetchPage(pageId) {
  const res = await api.asApp().requestConfluence(
    route`/rest/api/content/${pageId}?expand=body.storage,space,version`,
    { headers: { Accept: 'application/json' } },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Confluence ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = await res.json();
  const raw = data?.body?.storage?.value ?? '';
  const text = htmlToText(raw);

  return {
    pageId: String(data.id),
    title: data.title ?? 'Untitled',
    spaceKey: data?.space?.key ?? null,
    version: data?.version?.number ?? null,
    text: text.length > MAX_TEXT_CHARS ? text.slice(0, MAX_TEXT_CHARS) : text,
    truncated: text.length > MAX_TEXT_CHARS,
  };
}
