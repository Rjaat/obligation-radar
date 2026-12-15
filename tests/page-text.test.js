import test from 'node:test';
import assert from 'node:assert/strict';

import { htmlToText, normalizeV2Page } from '../src/lib/page-text.js';

test('normalizeV2Page reads the storage body', () => {
  const page = normalizeV2Page({
    id: '4882433',
    title: 'Master Services Agreement',
    version: { number: 3 },
    body: { storage: { value: '<h1>Title</h1><p>Hello&nbsp;world</p>' } },
  });

  assert.equal(page.pageId, '4882433');
  assert.equal(page.title, 'Master Services Agreement');
  assert.equal(page.version, 3);
  assert.equal(page.spaceKey, null);
  assert.match(page.text, /Title/);
  assert.match(page.text, /Hello world/);
  assert.equal(page.truncated, false);
});

test('normalizeV2Page accepts a bare storage string', () => {
  const page = normalizeV2Page({ id: 1, title: 'T', body: { storage: '<p>raw</p>' } });
  assert.equal(page.text, 'raw');
});

test('normalizeV2Page handles a missing body', () => {
  const page = normalizeV2Page({ id: 2, title: 'Empty' });
  assert.equal(page.text, '');
  assert.equal(page.truncated, false);
});

test('normalizeV2Page truncates long bodies', () => {
  const page = normalizeV2Page(
    { id: 3, title: 'Big', body: { storage: { value: `<p>${'x'.repeat(1000)}</p>` } } },
    100,
  );
  assert.equal(page.text.length, 100);
  assert.equal(page.truncated, true);
});

test('htmlToText strips scripts and tags', () => {
  assert.equal(htmlToText('<script>bad()</script><p>ok</p>'), 'ok');
});