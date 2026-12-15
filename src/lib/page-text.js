/** Confluence page body -> plain text, and v2 response normalisation. */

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

/**
 * Normalise a Confluence v2 page response.
 *
 * `body-format=storage` returns the body in storage format (XO HTML), which is
 * what the extractor wants. The field can be an object with a `value` or, in
 * some responses, a bare string; handle both.
 */
export function normalizeV2Page(data, maxTextChars = MAX_TEXT_CHARS) {
  const body = data?.body ?? {};
  const storage = body.storage ?? body;
  const raw = typeof storage === 'string' ? storage : storage?.value ?? '';
  const text = htmlToText(raw);
  const truncated = text.length > maxTextChars;

  return {
    pageId: String(data.id),
    title: data.title ?? 'Untitled',
    // v2 returns spaceId, not the space key. The extractor only uses the key
    // as prompt context, so null is acceptable here.
    spaceKey: data?.space?.key ?? null,
    version: data?.version?.number ?? null,
    text: truncated ? text.slice(0, maxTextChars) : text,
    truncated,
  };
}