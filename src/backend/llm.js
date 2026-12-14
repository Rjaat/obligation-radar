/**
 * Forge LLM wrapper.
 *
 * Model IDs are specific (see Forge LLMs models). `temperature` is omitted on
 * purpose: several Claude models reject sampling parameters, and we want the
 * same request to work across tiers.
 */
import { chat, list } from '@forge/llm';

export const MODEL = 'claude-sonnet-5';

/** Content is `string | ContentPart[]`; flatten either into text. */
export function contentToText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === 'string' ? part : part?.text ?? ''))
      .join('');
  }
  return '';
}

/** Read the assistant text out of an LlmResponse, defensively. */
export function readLlmText(response) {
  if (!response) return '';
  if (typeof response === 'string') return response;

  const choice = response.choices?.[0];
  if (choice?.message) return contentToText(choice.message.content);
  if (choice?.text) return contentToText(choice.text);

  if (response.content !== undefined) return contentToText(response.content);
  if (typeof response.text === 'string') return response.text;
  return '';
}

export async function complete({ system, user, model = MODEL, maxTokens = 2000 }) {
  const response = await chat({
    model,
    max_completion_tokens: maxTokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });
  return readLlmText(response);
}

/** Debug helper: which models this site can actually use. */
export async function availableModels() {
  const response = await list();
  return response?.models ?? [];
}
