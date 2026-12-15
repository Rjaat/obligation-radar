/** Extraction pipeline: page -> model -> validated obligations -> storage. */
import { fetchPage } from './confluence.js';
import { complete, MODEL } from './llm.js';
import { savePageExtraction } from './store.js';
import { normalizeExtraction, parseJsonLoose } from '../lib/extract-core.js';
import { SYSTEM_PROMPT, buildUserPrompt } from '../lib/prompt.js';

export async function extractFromPage(pageId) {
  const page = await fetchPage(pageId);

  if (!page.text || page.text.length < 80) {
    return {
      page,
      obligations: [],
      dropped: [],
      model: MODEL,
      note: 'Page has too little text to extract from.',
    };
  }

  const raw = await complete({
    system: SYSTEM_PROMPT,
    user: buildUserPrompt({ title: page.title, spaceKey: page.spaceKey, text: page.text }),
  });

  const parsed = parseJsonLoose(raw);
  const { obligations, dropped } = normalizeExtraction(parsed, page.text);

  const record = await savePageExtraction({
    pageId: page.pageId,
    pageTitle: page.title,
    spaceKey: page.spaceKey,
    obligations,
    model: MODEL,
  });

  return {
    page,
    obligations,
    dropped,
    model: MODEL,
    parsed: parsed !== null,
    extractId: record.extractedAt,
  };
}
