import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, formatFee, getCategoryStyle } from './formatters.js';

test('formatFee formats INR fees and handles zero/null cleanly', () => {
  assert.equal(formatFee(4999), '₹4,999');
  assert.equal(formatFee(0), 'Free');
  assert.equal(formatFee(null), 'Free');
});

test('formatDate formats valid ISO strings and falls back safely', () => {
  assert.match(formatDate('2026-12-03T10:30:00Z'), /2026/);
  assert.equal(formatDate(null), 'Recently updated');
  assert.equal(formatDate('not-a-date'), 'Recently updated');
});

test('getCategoryStyle maps known categories and provides safe fallback', () => {
  assert.equal(getCategoryStyle('Java Development').motif, 'nodes');
  assert.equal(getCategoryStyle('Web Development').motif, 'layers');
  assert.equal(getCategoryStyle('Data Science').motif, 'stack');
  assert.equal(getCategoryStyle('Cybersecurity').motif, 'shield');
  assert.equal(getCategoryStyle('Other').motif, 'nodes');
});
