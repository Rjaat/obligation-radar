import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeExtraction,
  normalizeObligation,
  parseJsonLoose,
  sortByUrgency,
} from '../src/lib/extract-core.js';
import {
  actionDate,
  addDays,
  daysUntil,
  enrichObligations,
  extractIsoDates,
  isIsoDate,
  resolveDueDate,
  subtractDays,
} from '../src/lib/dates.js';

const good = {
  type: 'renewal',
  summary: 'Agreement renews for twelve months unless cancelled.',
  dueDate: '2027-03-01',
  noticeDays: 60,
  counterparty: 'Northwind Analytics',
  amount: null,
  sourceQuote: 'This Agreement shall automatically renew for successive twelve (12) month terms.',
  confidence: 'high',
};

test('parseJsonLoose reads a bare array', () => {
  assert.deepEqual(parseJsonLoose('[{"a":1}]'), [{ a: 1 }]);
});

test('parseJsonLoose strips a fenced block', () => {
  const text = 'Here you go:\n```json\n[{"a":1}]\n```\nDone.';
  assert.deepEqual(parseJsonLoose(text), [{ a: 1 }]);
});

test('parseJsonLoose survives prose with braces', () => {
  const text = 'The result {not json} is:\n[{"summary":"x"}]';
  assert.deepEqual(parseJsonLoose(text), [{ summary: 'x' }]);
});

test('parseJsonLoose returns null on garbage', () => {
  assert.equal(parseJsonLoose('no json here'), null);
  assert.equal(parseJsonLoose('[{"a": }]'), null);
  assert.equal(parseJsonLoose(null), null);
});

test('normalizeObligation keeps a valid item', () => {
  const { obligation, reason } = normalizeObligation(good);
  assert.equal(reason, null);
  assert.equal(obligation.type, 'renewal');
  assert.equal(obligation.dueDate, '2027-03-01');
  assert.equal(obligation.noticeDays, 60);
});

test('normalizeObligation rejects a missing summary', () => {
  const { obligation, reason } = normalizeObligation({ ...good, summary: '   ' });
  assert.equal(obligation, null);
  assert.match(reason, /summary/);
});

test('normalizeObligation rejects a missing quote', () => {
  const { obligation, reason } = normalizeObligation({ ...good, sourceQuote: '' });
  assert.equal(obligation, null);
  assert.match(reason, /quote/);
});

test('normalizeObligation rejects a malformed date instead of guessing', () => {
  const { obligation } = normalizeObligation({ ...good, dueDate: 'March 2027' });
  assert.equal(obligation.dueDate, null);
});

test('normalizeObligation coerces notice periods and rejects nonsense', () => {
  assert.equal(normalizeObligation({ ...good, noticeDays: '60 days' }).obligation.noticeDays, 60);
  assert.equal(normalizeObligation({ ...good, noticeDays: -5 }).obligation.noticeDays, null);
  assert.equal(normalizeObligation({ ...good, noticeDays: 'soon' }).obligation.noticeDays, null);
});

test('normalizeObligation maps unknown types to other', () => {
  assert.equal(normalizeObligation({ ...good, type: 'indemnity' }).obligation.type, 'other');
});

test('normalizeExtraction accepts a wrapper object', () => {
  const { obligations } = normalizeExtraction({ obligations: [good] });
  assert.equal(obligations.length, 1);
});

test('normalizeExtraction dedupes identical items', () => {
  const { obligations, dropped } = normalizeExtraction([good, { ...good }]);
  assert.equal(obligations.length, 1);
  assert.equal(dropped.length, 1);
  assert.equal(dropped[0].reason, 'duplicate');
});

test('normalizeExtraction caps the list', () => {
  const many = Array.from({ length: 40 }, (_, i) => ({ ...good, summary: `item ${i}` }));
  const { obligations, dropped } = normalizeExtraction(many);
  assert.equal(obligations.length, 25);
  assert.ok(dropped.some((d) => d.reason === 'over limit'));
});

test('normalizeExtraction handles null input', () => {
  const { obligations } = normalizeExtraction(null);
  assert.deepEqual(obligations, []);
});

test('isIsoDate rejects impossible dates', () => {
  assert.equal(isIsoDate('2027-02-28'), true);
  assert.equal(isIsoDate('2027-02-30'), false);
  assert.equal(isIsoDate('27-02-01'), false);
  assert.equal(isIsoDate('2027-2-1'), false);
});

test('date arithmetic crosses month and year boundaries', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(subtractDays('2027-03-01', 60), '2026-12-31');
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
});

test('daysUntil counts whole days', () => {
  const today = new Date(Date.UTC(2026, 11, 14));
  assert.equal(daysUntil('2026-12-14', today), 0);
  assert.equal(daysUntil('2026-12-24', today), 10);
  assert.equal(daysUntil('2026-12-04', today), -10);
});

test('actionDate subtracts the notice period', () => {
  assert.equal(actionDate({ dueDate: '2027-03-01', noticeDays: 60 }), '2026-12-31');
  assert.equal(actionDate({ dueDate: '2027-03-01', noticeDays: null }), '2027-03-01');
  assert.equal(actionDate({ dueDate: null, noticeDays: 60 }), null);
});

test('enrichObligations adds the action date and countdown', () => {
  const [dated] = enrichObligations([{ dueDate: '2027-03-01', noticeDays: 60 }]);
  assert.equal(dated.actionDate, '2026-12-31');
  assert.equal(dated.daysUntilAction, daysUntil('2026-12-31'));

  const [undated] = enrichObligations([{ dueDate: null, noticeDays: 60 }]);
  assert.equal(undated.actionDate, null);
  assert.equal(undated.daysUntilAction, null);
});

test('extractIsoDates parses natural and ISO dates', () => {
  assert.deepEqual(
    extractIsoDates('Expires 1 March 2027; starts March 1, 2026; due 2027-03-01'),
    ['2026-03-01', '2027-03-01'],
  );
});

test('normalizeObligation corrects a renewal date to the one date in its quote', () => {
  const quote =
    'This Agreement expires on 1 March 2027 and shall automatically renew for successive twelve (12) month terms unless either party gives written notice of non-renewal at least sixty (60) days before the end of the then-current term.';
  const { obligation, reason } = normalizeObligation(
    {
      type: 'renewal',
      summary: 'Either party must give 60 days notice to prevent automatic renewal.',
      dueDate: '2027-01-01',
      noticeDays: 60,
      sourceQuote: quote,
    },
    quote,
  );
  assert.equal(reason, null);
  assert.equal(obligation.dueDate, '2027-03-01');
  assert.equal(obligation.noticeDays, 60);
});

test('normalizeObligation does not use a payment term as notice', () => {
  const quote =
    'Customer will pay Supplier USD 12,000 per month, invoiced on the first business day of each month, payable within thirty (30) days of the invoice date.';
  const { obligation } = normalizeObligation(
    {
      type: 'payment',
      summary: 'Customer pays USD 12,000 per month.',
      dueDate: null,
      noticeDays: 30,
      sourceQuote: quote,
    },
    quote,
  );
  assert.equal(obligation.noticeDays, null);
  assert.equal(obligation.dueDate, null);
});

test('normalizeObligation drops a paraphrased quote when page text is supplied', () => {
  const pageText =
    'Neither party may assign this Agreement without the prior written consent of the other party, except to a successor in a merger.';
  const { obligation, reason } = normalizeObligation(
    {
      type: 'compliance',
      summary: 'Assignment requires consent.',
      sourceQuote:
        "Neither party may assign the Agreement without the other party's prior written consent, except to a merger successor.",
    },
    pageText,
  );
  assert.equal(obligation, null);
  assert.equal(reason, 'quote not verbatim');
});

test('normalizeObligation drops an ambiguous renewal date instead of guessing', () => {
  const quote = 'The Agreement begins on 1 March 2026 and expires on 1 March 2027.';
  const { obligation } = normalizeObligation(
    {
      type: 'renewal',
      summary: 'Renewal terms.',
      dueDate: '2027-01-01',
      noticeDays: 60,
      sourceQuote: quote,
    },
    quote,
  );
  assert.equal(obligation.dueDate, null);
});

test('normalizeExtraction drops non-verbatim items when page text is supplied', () => {
  const renewalQuote =
    'This Agreement expires on 1 March 2027 and shall automatically renew for successive twelve (12) month terms unless either party gives written notice of non-renewal at least sixty (60) days before the end of the then-current term.';
  const { obligations, dropped } = normalizeExtraction(
    [
      {
        type: 'renewal',
        summary: 'Renewal requires 60 days notice.',
        dueDate: '2027-03-01',
        noticeDays: 60,
        sourceQuote: renewalQuote,
      },
      {
        type: 'compliance',
        summary: 'Assignment requires consent.',
        sourceQuote:
          "Neither party may assign the Agreement without the other party's prior written consent, except to a merger successor.",
      },
    ],
    renewalQuote,
  );
  assert.equal(obligations.length, 1);
  assert.deepEqual(dropped, [{ reason: 'quote not verbatim' }]);
});

test('resolveDueDate prefers the action date', () => {
  assert.equal(resolveDueDate({ dueDate: '2027-03-01' }, '2026-12-31'), '2026-12-31');
  assert.equal(resolveDueDate({ dueDate: '2027-03-01' }, null), '2027-03-01');
  assert.equal(resolveDueDate({ dueDate: null }, null), null);
});

test('sortByUrgency puts soonest action first and undated last', () => {
  const items = [
    { summary: 'c', dueDate: null, noticeDays: null },
    { summary: 'b', dueDate: '2027-06-01', noticeDays: 0 },
    { summary: 'a', dueDate: '2027-01-01', noticeDays: 0 },
  ];
  const sorted = sortByUrgency(items, actionDate);
  assert.deepEqual(sorted.map((i) => i.summary), ['a', 'b', 'c']);
});
