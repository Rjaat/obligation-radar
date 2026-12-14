/**
 * The obligation contract.
 *
 * Every field that a contract may not state is nullable. `null` means "the
 * contract does not say", not "unknown" and not "none". The UI renders null as
 * "not stated" so a reviewer can tell the difference between an absent clause
 * and a missed extraction.
 */

export const OBLIGATION_TYPES = [
  'renewal',
  'termination_notice',
  'payment',
  'deliverable',
  'compliance',
  'other',
];

export const CONFIDENCE = ['high', 'medium', 'low'];

export const MAX_OBLIGATIONS = 25;
export const MAX_SUMMARY_CHARS = 240;
export const MAX_QUOTE_CHARS = 600;

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @typedef {Object} Obligation
 * @property {string}  type
 * @property {string}  summary
 * @property {string|null} dueDate      ISO date or null
 * @property {number|null} noticeDays   integer >= 0 or null
 * @property {string|null} counterparty
 * @property {string|null} amount
 * @property {string}  sourceQuote
 * @property {'high'|'medium'|'low'} confidence
 */
