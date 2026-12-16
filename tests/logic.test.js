import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  cashFlowSeries,
  categoryBreakdown,
  computeTotals,
  filterTransactions,
  formatCurrency,
  monthlySummary,
  savingsRate,
  validateTransaction,
} from '../src/lib/format.js';

const sample = [
  { id: '1', title: 'Monthly salary', amount: 2500, type: 'income', category: 'Salary', date: '2026-12-01', note: '' },
  { id: '2', title: 'Freelance landing page', amount: 450, type: 'income', category: 'Freelance', date: '2026-12-08', note: 'Client project' },
  { id: '3', title: 'Groceries', amount: 120.5, type: 'expense', category: 'Food', date: '2026-12-03', note: '' },
  { id: '4', title: 'Bus pass', amount: 30, type: 'expense', category: 'Transport', date: '2026-12-04', note: '' },
  { id: '5', title: 'Restaurant with friends', amount: 79.5, type: 'expense', category: 'Food', date: '2026-11-20', note: '' },
];

describe('computeTotals', () => {
  it('sums income and expenses and derives the balance', () => {
    assert.deepEqual(computeTotals(sample), {
      income: 2950,
      expense: 230,
      balance: 2720,
      count: 5,
    });
  });

  it('returns zeroes for an empty list', () => {
    assert.deepEqual(computeTotals([]), { income: 0, expense: 0, balance: 0, count: 0 });
  });
});

describe('filterTransactions', () => {
  it('filters by type and sorts newest first', () => {
    const expenses = filterTransactions(sample, { type: 'expense' });
    assert.deepEqual(expenses.map((tx) => tx.id), ['4', '3', '5']);
  });

  it('filters by category and month together', () => {
    const result = filterTransactions(sample, { category: 'Food', month: '2026-12' });
    assert.deepEqual(result.map((tx) => tx.id), ['3']);
  });

  it('searches title, category and note case-insensitively', () => {
    assert.deepEqual(
      filterTransactions(sample, { search: 'CLIENT' }).map((tx) => tx.id),
      ['2'],
    );
    assert.deepEqual(
      filterTransactions(sample, { search: 'food' }).map((tx) => tx.id),
      ['3', '5'],
    );
  });

  it('returns everything when no filters are set', () => {
    assert.equal(filterTransactions(sample, {}).length, sample.length);
    assert.equal(filterTransactions(sample).length, sample.length);
  });
});

describe('monthlySummary', () => {
  it('only counts transactions inside the given month', () => {
    assert.deepEqual(monthlySummary(sample, '2026-12'), {
      month: '2026-12',
      income: 2950,
      expense: 150.5,
      balance: 2799.5,
      count: 4,
    });
  });
});

describe('categoryBreakdown', () => {
  it('groups expenses by category, largest first, with percentages', () => {
    const breakdown = categoryBreakdown(sample, 'expense');
    assert.deepEqual(breakdown, [
      { category: 'Food', total: 200, count: 2, percentage: 86.96 },
      { category: 'Transport', total: 30, count: 1, percentage: 13.04 },
    ]);
  });

  it('returns an empty array when there is nothing to break down', () => {
    assert.deepEqual(categoryBreakdown([], 'expense'), []);
  });
});

describe('formatCurrency / validateTransaction', () => {
  it('formats MAD amounts', () => {
    assert.equal(formatCurrency(1234.5), 'MAD\u00a01,234.50');
    assert.equal(formatCurrency(0), 'MAD\u00a00.00');
  });

  it('accepts a valid transaction and rejects bad input', () => {
    const valid = {
      title: 'Coffee',
      amount: '4.50',
      type: 'expense',
      category: 'Food',
      date: '2026-12-15',
    };
    assert.equal(validateTransaction(valid), null);
    assert.match(validateTransaction({ ...valid, title: ' ' }), /title/);
    assert.match(validateTransaction({ ...valid, amount: '-3' }), /amount/);
    assert.match(validateTransaction({ ...valid, category: 'Nope' }), /category/);
  });
});

describe('cashFlowSeries / savingsRate', () => {
  it('returns the last N months oldest-first with zeroes for empty months', () => {
    const series = cashFlowSeries(sample, 3, new Date(2026, 11, 15));
    assert.deepEqual(series.map((m) => m.month), ['2026-10', '2026-11', '2026-12']);
    assert.deepEqual(series[0], { month: '2026-10', label: 'Oct', income: 0, expense: 0, net: 0 });
    assert.equal(series[2].income, 2950);
    assert.equal(series[2].expense, 150.5);
    assert.equal(series[2].net, 2799.5);
  });

  it('computes the share of income kept', () => {
    assert.equal(savingsRate(1000, 250), 75);
    assert.equal(savingsRate(0, 250), 0);
  });
});
