/** Small date helpers. No dependencies, no timezone surprises. */

export function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function toIso(date) {
  return date.toISOString().slice(0, 10);
}

export function parseIso(value) {
  if (!isIsoDate(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(isoDate, days) {
  const dt = parseIso(isoDate);
  if (!dt) return null;
  dt.setUTCDate(dt.getUTCDate() + days);
  return toIso(dt);
}

export function subtractDays(isoDate, days) {
  return addDays(isoDate, -days);
}

/** Whole days from `today` to `isoDate`. Negative means already past. */
export function daysUntil(isoDate, today = new Date()) {
  const target = parseIso(isoDate);
  if (!target) return null;
  const base = new Date(Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  ));
  return Math.round((target.getTime() - base.getTime()) / 86_400_000);
}

const MONTHS = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

const MONTH_ALT =
  'January|February|March|April|May|June|July|August|September|October|November|December';

/** Explicit full dates in text as ISO strings: "1 March 2027", "March 1, 2027", "2027-03-01". */
export function extractIsoDates(text) {
  if (typeof text !== 'string' || !text) return [];
  const found = new Set();
  const add = (iso) => {
    if (isIsoDate(iso)) found.add(iso);
  };

  for (const m of text.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g)) {
    add(`${m[1]}-${m[2]}-${m[3]}`);
  }
  for (const m of text.matchAll(new RegExp(`\\b(\\d{1,2})\\s+(${MONTH_ALT})\\s+(\\d{4})\\b`, 'gi'))) {
    const month = MONTHS[m[2].toLowerCase()];
    add(`${m[3]}-${String(month + 1).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`);
  }
  for (const m of text.matchAll(new RegExp(`\\b(${MONTH_ALT})\\s+(\\d{1,2}),?\\s+(\\d{4})\\b`, 'gi'))) {
    const month = MONTHS[m[1].toLowerCase()];
    add(`${m[3]}-${String(month + 1).padStart(2, '0')}-${String(m[2]).padStart(2, '0')}`);
  }

  return [...found].sort();
}

/**
 * The date a human actually has to act.
 *
 * A contract that renews on 2027-03-01 with 60 days' notice must be cancelled by
 * 2026-12-31. That action date is the useful number, not the renewal date.
 */
export function actionDate(obligation) {
  if (!obligation || !obligation.dueDate) return null;
  const notice = Number.isInteger(obligation.noticeDays) ? obligation.noticeDays : 0;
  return subtractDays(obligation.dueDate, notice);
}

/** Add the derived action date and countdown to each obligation. */
export function enrichObligations(obligations) {
  return (obligations ?? []).map((obligation) => {
    const act = actionDate(obligation);
    return {
      ...obligation,
      actionDate: act,
      daysUntilAction: act ? daysUntil(act) : null,
    };
  });
}

/** The date a Jira issue should be due: the date to act, falling back to the due date. */
export function resolveDueDate(obligation, actionDate) {
  return actionDate || obligation?.dueDate || null;
}
