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
