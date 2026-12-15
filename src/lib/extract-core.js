/**
 * Turns model output into validated obligations.
 *
 * The model is allowed to be wrong; this layer is not allowed to pass bad data
 * through. Anything that fails validation is dropped and reported, never
 * silently repaired into a plausible-looking value.
 */
import {
  CONFIDENCE,
  ISO_DATE,
  MAX_OBLIGATIONS,
  MAX_QUOTE_CHARS,
  MAX_SUMMARY_CHARS,
  OBLIGATION_TYPES,
} from './schema.js';
import { extractIsoDates } from './dates.js';

/** Pull the first parseable JSON array or object out of a model response. */
export function parseJsonLoose(text) {
  if (typeof text !== 'string') return null;
  let body = text.trim();

  // Strip a fenced block if present.
  const fence = body.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) body = fence[1].trim();

  // Try every bracket that could start a value; prose often contains braces
  // that are not JSON, so the first candidate is not always the right one.
  for (let start = 0; start < body.length; start += 1) {
    const open = body[start];
    if (open !== '[' && open !== '{') continue;

    const close = open === '[' ? ']' : '}';
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = start; i < body.length; i += 1) {
      const ch = body[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') inString = true;
      else if (ch === open) depth += 1;
      else if (ch === close) {
        depth -= 1;
        if (depth === 0) {
          try {
            const parsed = JSON.parse(body.slice(start, i + 1));
            if (parsed && typeof parsed === 'object') return parsed;
          } catch {
            // Not JSON. Keep scanning from the next candidate.
          }
          break;
        }
      }
    }
  }
  return null;
}

function cleanString(value, max) {
  if (typeof value !== 'string') return null;
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (!trimmed) return null;
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}

function normalizeType(value) {
  if (typeof value !== 'string') return 'other';
  const key = value.toLowerCase().replace(/[\s-]+/g, '_');
  return OBLIGATION_TYPES.includes(key) ? key : 'other';
}

function normalizeDate(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!ISO_DATE.test(trimmed)) return null;
  return trimmed;
}

function normalizeNoticeDays(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value < 0 || value > 3650) return null;
    return Math.round(value);
  }
  const digits = String(value).replace(/[^\d.]/g, '');
  if (!digits) return null;
  const n = Number(digits);
  if (!Number.isFinite(n) || n < 0 || n > 3650) return null;
  return Math.round(n);
}

function normalizeConfidence(value) {
  if (typeof value === 'string' && CONFIDENCE.includes(value.toLowerCase())) {
    return value.toLowerCase();
  }
  return 'medium';
}

function squash(value) {
  return value.replace(/\s+/g, ' ').trim();
}

/** True only when the quote appears verbatim in the page text (whitespace-insensitive). */
export function isVerbatimQuote(quote, pageText) {
  if (typeof quote !== 'string' || typeof pageText !== 'string') return false;
  return squash(pageText).toLowerCase().includes(squash(quote).toLowerCase());
}

/**
 * A due date has to be supported by the quoted evidence.
 *
 * - No explicit date in the quote: keep the model's date.
 * - Date matches the quote: keep it.
 * - Renewal/termination with exactly one date in the quote that differs: use
 *   the quoted date. The quote is the evidence, and a single date is unambiguous.
 * - Anything else: drop the date rather than guess.
 */
function alignDueDate(type, dueDate, quote) {
  if (!dueDate) return null;
  const quoted = extractIsoDates(quote);
  if (!quoted.length) return dueDate;
  if (quoted.includes(dueDate)) return dueDate;
  if ((type === 'renewal' || type === 'termination_notice') && quoted.length === 1) {
    return quoted[0];
  }
  return null;
}

/**
 * Turns model output into validated obligations.
 *
 * @param {object} raw model item
 * @param {string} [pageText] page text the quote must be verbatim in
 * @returns {{obligation: import('./schema.js').Obligation|null, reason: string|null}}
 */
export function normalizeObligation(raw, pageText) {
  if (!raw || typeof raw !== 'object') return { obligation: null, reason: 'not an object' };

  const summary = cleanString(raw.summary ?? raw.description ?? raw.title, MAX_SUMMARY_CHARS);
  if (!summary) return { obligation: null, reason: 'missing summary' };

  const sourceQuote = cleanString(raw.sourceQuote ?? raw.quote ?? raw.evidence, MAX_QUOTE_CHARS);
  if (!sourceQuote) return { obligation: null, reason: 'missing source quote' };

  if (pageText && !isVerbatimQuote(sourceQuote, pageText)) {
    return { obligation: null, reason: 'quote not verbatim' };
  }

  const type = normalizeType(raw.type);
  const dueDate = alignDueDate(type, normalizeDate(raw.dueDate ?? raw.date), sourceQuote);
  const noticeDays = type === 'payment' ? null : normalizeNoticeDays(raw.noticeDays ?? raw.notice);

  return {
    obligation: {
      type,
      summary,
      dueDate,
      noticeDays,
      counterparty: cleanString(raw.counterparty ?? raw.party, 120),
      amount: cleanString(raw.amount, 80),
      sourceQuote,
      confidence: normalizeConfidence(raw.confidence),
    },
    reason: null,
  };
}

/**
 * @returns {{obligations: import('./schema.js').Obligation[], dropped: Array<{reason: string}>}}
 */
export function normalizeExtraction(raw, pageText) {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.obligations)
      ? raw.obligations
      : raw && typeof raw === 'object'
        ? [raw]
        : [];

  const obligations = [];
  const dropped = [];
  const seen = new Set();

  for (const item of list) {
    if (obligations.length >= MAX_OBLIGATIONS) {
      dropped.push({ reason: 'over limit' });
      continue;
    }
    const { obligation, reason } = normalizeObligation(item, pageText);
    if (!obligation) {
      dropped.push({ reason: reason ?? 'invalid' });
      continue;
    }
    const fingerprint = `${obligation.type}|${obligation.summary.toLowerCase()}|${obligation.dueDate ?? ''}`;
    if (seen.has(fingerprint)) {
      dropped.push({ reason: 'duplicate' });
      continue;
    }
    seen.add(fingerprint);
    obligations.push(obligation);
  }

  return { obligations, dropped };
}

/** Sort by the date a human must act, soonest first, undated last. */
export function sortByUrgency(obligations, actionDateFn) {
  return [...obligations].sort((a, b) => {
    const da = actionDateFn(a);
    const db = actionDateFn(b);
    if (da && db) return da.localeCompare(db);
    if (da) return -1;
    if (db) return 1;
    return a.summary.localeCompare(b.summary);
  });
}
