import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeProjects } from '../src/lib/jira-projects.js';

test('normalizeProjects reads an array', () => {
  const rows = normalizeProjects([
    { key: 'RADAR', name: 'Obligation Radar Test' },
    { key: 'ABC', name: 'Existing', projectTypeKey: 'software' },
  ]);
  assert.deepEqual(rows, [
    { key: 'ABC', name: 'Existing', projectType: 'software' },
    { key: 'RADAR', name: 'Obligation Radar Test', projectType: null },
  ]);
});

test('normalizeProjects reads the wrapped shape and drops rows without keys', () => {
  const rows = normalizeProjects({
    projects: [
      { key: 'XYZ', name: 'X' },
      { name: 'No key' },
      null,
    ],
  });
  assert.deepEqual(rows, [{ key: 'XYZ', name: 'X', projectType: null }]);
});

test('normalizeProjects handles an empty list', () => {
  assert.deepEqual(normalizeProjects([]), []);
  assert.deepEqual(normalizeProjects({ projects: [] }), []);
});