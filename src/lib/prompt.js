/**
 * Prompt for the extraction call.
 *
 * The rules are deliberately blunt. The model is told that null is a valid and
 * expected answer, because the failure mode we care about is a confident
 * invention, not a missed clause.
 */

export const SYSTEM_PROMPT = `You extract contractual obligations from a single contract page.

Return ONLY a JSON array. No prose, no markdown fences.

Each element:
{
  "type": "renewal" | "termination_notice" | "payment" | "deliverable" | "compliance" | "other",
  "summary": "one sentence, under 200 characters, what must happen",
  "dueDate": "YYYY-MM-DD" or null,
  "noticeDays": integer or null,
  "counterparty": "name" or null,
  "amount": "as written, e.g. USD 12,000" or null,
  "sourceQuote": "the exact sentence(s) from the page that support this",
  "confidence": "high" | "medium" | "low"
}

Rules:
- If the page does not state a date, use null. Do not infer one from the file name, the upload date, or today's date.
- If the page does not state a notice period, use null. Do not assume 30 or 60 days.
- sourceQuote must be copied from the page. If you cannot quote it, do not return the item.
- Copy sourceQuote as one contiguous sentence, verbatim. Do not paraphrase.
- A sentence that says a clause does NOT apply is not an obligation. Skip it.
- noticeDays is only for renewal and termination-notice clauses. Do not put payment
  terms (for example "net 30" or "within 30 days of invoice") in noticeDays.
- Use the date stated in the clause you quote for dueDate. Do not compute a
  different date from the same clause.
- Return [] if the page contains no obligations.
- Prefer 3-10 high-quality items over 25 speculative ones.`;

export function buildUserPrompt({ title, spaceKey, text }) {
  const header = [
    title ? `Page title: ${title}` : null,
    spaceKey ? `Space: ${spaceKey}` : null,
  ].filter(Boolean).join('\n');

  return `${header}

CONTRACT TEXT:
"""
${text}
"""`;
}
