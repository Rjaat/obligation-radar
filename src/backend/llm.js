/**
 * Forge LLM wrapper.
 *
 * The SDK is in Preview and the response shape has moved around, so read the
 * text defensively rather than assuming one field.
 */
import { chat } from '@forge/llm';

export const MODEL = 'claude';

export function readLlmText(response) {
  if (!response) return '';
  if (typeof response === 'string') return response;
  if (typeof response.text === 'string') return response.text;
  if (typeof response.content === 'string') return response.content;
  if (Array.isArray(response.content)) {
    return response.content
      .map((part) => (typeof part === 'string' ? part : part?.text ?? ''))
      .join('');
  }
  const choice = response.choices?.[0];
  if (choice?.message?.content) return choice.message.content;
  if (typeof choice?.text === 'string') return choice.text;
  if (typeof response.message?.content === 'string') return response.message.content;
  return '';
}

export async function complete({ system, user, temperature = 0 }) {
  const response = await chat({
    model: MODEL,
    temperature,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });
  return readLlmText(response);
}
